---
title: "用 Cloudflare Workers + D1 自建「严格只读个人短信 MCP」：零域名、不要常驻 Mac，接进 ChatGPT（附实战踩坑）"
date: 2026-12-26
time: "21:00"
slug: sms-mcp-cloudflare-workers
category: 作品与实验
summary: "把 QQ 邮箱接进 ChatGPT 之后，我又盯上了手机里的几千条历史短信（航班、账单、快递、银行动账）。调研完现有方案后，我决定自己用 Cloudflare Workers + D1 搭一个零域名、不要常驻 Mac mini、默认过滤验证码的严格只读 SMS MCP，并记录了 4 个实战坑。"
tags: [AI, MCP, Cloudflare Workers, D1, OAuth, 短信]
published: true
---

前一篇写了[用 Cloudflare Workers 免费层自建「严格只读 QQ 邮箱 MCP」](/writing/qq-mail-mcp-cloudflare-workers/)，跑通之后体验很顺手，于是顺理成章盯上了个人信息基础设施的下一个入口：**手机短信**。

航班变更、高铁车次、银行动账、信用卡账单、快递取件码……其实大量高价值结构化通知都散落在短信里。但把 GitHub 上现有的开源方案（包括设计非常成熟的 `project-nomos/imsg-mcp`）翻了一遍后，发现它们对我有两个硬门槛：

- **必须有一台 24 小时开机的 Mac**：苹果的 Messages 没有官方云端 API，所有本地方案都要靠一台不休眠的 Mac mini 常驻读 `~/Library/Messages/chat.db`。如果平时只有一台会合盖休眠的 MacBook，一合盖 ChatGPT 就查不到了。
- **远程模式强依赖自定义域名 + Cloudflare Zero Trust**：像 `imsg-mcp` 远程模式强校验 Cloudflare Access JWT，无法直接跑在免费的 `*.workers.dev` 上，必须买自定义域名并开通 Zero Trust。

换个思路其实很简单：邮件能做「零存储」，是因为邮件本身已经在腾讯 IMAP 服务器上；短信没有云端接口，只要我愿意把**筛选后的短信**维护在**自己私人的 Cloudflare D1** 里，就能彻底甩掉常驻 Mac mini、自定义域名和 Zero Trust：

- **历史短信**：一开始在本地一次性导出灌进 D1（支持 Mac `chat.db` 或 iPhone 本地未加密备份）；
- **新增短信**：靠 iPhone 自带的「快捷指令自动化」实时 `POST /ingest` 推上去；
- **查询消费**：ChatGPT 24 小时通过 OAuth 2.1 + PKCE 只读查询，毫秒级出结果。

现在我已经把 5,700+ 条真实历史短信导入并跑通了 ChatGPT 全链路，项目按同样克制的标准整理脱敏并开源：

> GitHub 仓库：https://github.com/henrymeihao/sms-mcp

---

## 一、核心架构：纯免费层 Workers + D1，严格只读

```text
[数据输入（不依赖常驻 Mac）]
  ① iPhone 快捷指令自动化（新短信实时推送）         ──┐
  ② Mac chat.db / iPhone 本地备份（历史导入与补漏） ──┴─▶ POST /ingest (Bearer INGEST_SECRET)
                                                              ↓
[你的 Cloudflare Worker: sms-mcp（免费 *.workers.dev）]
  Auth   : Workers OAuth Provider + 独立 OAUTH_KV（OAuth 2.1 + PKCE + DCR）
  Store  : Cloudflare D1（去重、品牌签名提取、默认过滤一次性验证码）
  Limit  : 原生 IP 限流（/oauth/register、/authorize、/ingest）
  Tools  : 官方 MCP SDK（5 个严格只读工具，无任何发信能力）
                                                              ↓
[消费端]
  ChatGPT 自定义 MCP（24/7 在线，毫秒级检索）
```

跟 `qq-mail-mcp` 一样，刻意守住几个安全边界：

1. **架构级严格只读**：服务端压根没有注册 `send_message` 或删除/修改工具，从根上消除 Prompt Injection 导致 AI 乱发短信的风险；所有返回体都显式携带 `untrusted_content: true`。
2. **双密钥严格隔离**：`OWNER_LOGIN_SECRET` 只用于 ChatGPT 连接时的 OAuth 授权页，`INGEST_SECRET` 只用于 `/ingest` 写入接口，二者互不通用。
3. **默认过滤一次性验证码**：在本地导入脚本与 Worker 写入入口双重默认跳过验证码短信，避免把一次性登录动态码长期存在云端。

目前暴露的 5 个只读工具：

| 工具 | 作用 |
| --- | --- |
| `get_sms_stats` | 返回总条数、时间跨度、来源分布、验证码过滤状态及 Top 15 发件品牌 |
| `list_recent_messages` | 按时间倒序分页浏览最新短信（复合时间+ID 确定性游标） |
| `search_messages` | 中英文全文检索（支持 2 字短中文及多词空格 AND 匹配） |
| `list_senders` | 按提取出的中文 `【品牌签名】` 或原始发件号码聚合统计 |
| `get_message_context` | 读取单条完整正文（最长 4000 字）及同一品牌/发件人的前后上下文 |

---

## 二、真机落地踩掉的 4 个实战坑

### 坑 1：现代 macOS/iOS 短信库 `text` 字段为空 + 64 位纳秒时间戳溢出
在 macOS 13+ 和较新 iOS 上，`chat.db` / `sms.db` 里很多短信的 `text` 列直接是 `NULL`，真正内容藏在 `attributedBody` 的二进制 `NSAttributedString`（`streamtyped`）字段里；另外 Apple 的 `date` 列存的是 2001 年起算的纳秒（18 位整数），超过了 JavaScript 的 `Number.MAX_SAFE_INTEGER`，Node 24 内置 `node:sqlite` 直接抛 `ERR_OUT_OF_RANGE`。  
**解法**：查询时用 `CAST(m.date AS TEXT)` 取出再用 `BigInt` 精确除 `1_000_000n`，并写了一个零原生依赖的 `streamtyped` UTF-8 解码器（同时兼容 `<128B` 单字节长度和 `>=128B` 的 `0x81` 小端两字节长度），整个导入脚本只依赖 Node 24 内置 `node:sqlite`，不需要编译任何 C++ 扩展。

### 坑 2：中文短关键词搜索为什么没有上 SQLite FTS5
直觉上做全文搜索会想建一张 FTS5 虚表，但落到中文个人短信场景有两个硬伤：FTS5 默认的 `unicode61` 分词器不会对中文分词（「中国国航」是一个整词，搜「国航」直接漏召回）；而 `trigram` 分词器只支持 3 个字符以上的词，像「国航」「招行」「账单」「快递」这类 2 字高频词全部搜不出来。  
**解法**：个人短信通常在几千到几万条量级，我把中文 `【品牌签名】` 抽成独立索引列，配合 `sent_at_ms` 倒序索引缩圈，再在 D1 SQLite 上做大小写不敏感的 `LIKE` 多词 AND 匹配——在 5,700+ 条真实短信上响应依然是毫秒级，2 字中文 100% 召回，还省掉了 FTS5 双倍存储和写入放大。

### 坑 3：内地 + 港区中英文混合短信，iOS 快捷指令如何全覆盖又不重复
iOS「信息」自动化不允许把触发条件全留空；如果只设「信息包含 `【`」，内地短信能全覆盖，但港区/国际英文和繁体短信（例如 `HSBC:`、港版银行、海外航司通知）往往没有 `【`。  
**解法**：先建 **1 个可复用的主捷径**（只填一次 URL 和 `Bearer` 请求头），再在「自动化」里挂 **2~3 条「立即运行」触发器**调用它：
- 信息包含 **` `（单个空格）**：覆盖英文及带空格的港区/国际通知；
- 信息包含 **`【`**：覆盖内地商业服务短信；
- 信息包含 **`。`**（或 `：`）：兜底无空格的繁体中文通知。

如果同一条短信同时命中两条触发器，或者后续你在 MacBook 上又跑了一遍 `sync:mac` 增量补齐，Worker 端通过 `body_hash` 在 **±2 分钟时间窗内自动去重并补全元数据**，数据库里始终只保留一条。

### 坑 4：验证码过滤要兼顾简/繁/英，但不能误杀快递取件码
一开始只写了简体和英文的验证码词，实际一跑发现港版银行常用的是繁体 `驗證碼`、`保安編碼`、`一次性密碼`、`切勿洩露`；同时如果规则写得太宽泛，又容易把快递柜的 `取件码`、航班电子客票号误杀掉。  
**解法**：收紧为「强 OTP 关键词（简/繁/英三语）+ 4~8 位码段或防泄露提示」才跳过，显式保护 `取件码 / 航班 / 账单 / 消费 / 还款` 等长期有价值通知。5,700+ 条真实历史导入实测自动拦截 460+ 条验证码，航班、银行和快递记录完整保留。

---

## 三、3 分钟部署到你自己的 Cloudflare

仓库已经配好官方 **Deploy to Cloudflare** 一键部署按钮，也可以用 Wrangler CLI：

1. **一键部署 Worker + KV + D1**：打开 [henrymeihao/sms-mcp](https://github.com/henrymeihao/sms-mcp)，点击顶部的 **Deploy to Cloudflare** 按钮（或用 `wrangler.local.jsonc` 手动创建 `OAUTH_KV` 和 `SMS_DB` 并执行 `migrations/0001_init.sql`）。
2. **配置变量与两个独立密钥**：在 Worker Settings → Variables and Secrets 填好 `PUBLIC_ORIGIN`（不含尾部斜杠或 `/mcp`）、可选时区偏移 `DEFAULT_TZ_OFFSET_MINUTES`（如 `480`），以及两个用 `openssl rand -hex 32` 独立生成的 Secret：`OWNER_LOGIN_SECRET` 和 `INGEST_SECRET`。
3. **一次性导入历史短信**：在 Mac 终端运行 `npm run sync:mac -- --dry-run` 预览统计，确认无误后导入（如果平时没开 iCloud 信息同步，也可以用 Finder 做一次临时未加密 iPhone 备份后跑 `npm run sync:iphone`）。
4. **配好 iPhone 快捷指令 + 接入 ChatGPT**：在 ChatGPT 添加自定义 MCP Server（`https://sms-mcp.<你的子域>.workers.dev/mcp`，OAuth），用 `OWNER_LOGIN_SECRET` 批准只读访问即可。

---

## 写在最后

加上之前的 Obsidian 记忆桥和 QQ 邮箱 MCP，个人日常最有价值的三个上下文入口（笔记、邮件、短信）现在都以极轻、只读、可控的方式跑在了自己的 Cloudflare 免费层上。项目采用 `MITNC-1.0` 协议开源，欢迎按需自部署或 Fork。

> GitHub 地址：https://github.com/henrymeihao/sms-mcp
