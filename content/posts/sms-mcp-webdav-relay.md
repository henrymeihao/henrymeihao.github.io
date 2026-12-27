---
title: "不挂 VPN、不买域名，把 iPhone 短信接进 Cloudflare：用坚果云 WebDAV 给 SMS MCP 加了一层中转收件箱"
date: 2026-12-28
time: "00:50"
slug: sms-mcp-webdav-relay
category: 作品与实验
summary: "上一篇把个人短信接进了 Cloudflare Workers + D1，真机配 iPhone 快捷指令时立刻撞上国内无法直连 *.workers.dev 的现实问题。不想买域名、不想手机常开代理，也不想把短信长期堆在网盘污染笔记库，我给 sms-mcp 加了一层坚果云 WebDAV 中转收件箱：手机免 VPN 直传，Cloudflare Cron 每 5 分钟拉进 D1 并立刻删除暂存文件。"
tags: [AI, MCP, Cloudflare Workers, WebDAV, 坚果云, 短信]
published: true
---

上一篇[《用 Cloudflare Workers + D1 自建「严格只读个人短信 MCP」》](/writing/sms-mcp-cloudflare-workers/)里，我用 Mac `chat.db` 一次性灌进了 5,700+ 条历史短信，并设计了用 iPhone 快捷指令自动化实时 `POST /ingest` 推送新增短信的方案。

逻辑在纸面上很顺，直到真正在手机上配完快捷指令、关掉代理测了一把，才立刻撞上一个非常现实的墙：**国内移动网络和宽带在不挂 VPN 的情况下，根本直连不上 Cloudflare 免费的 `*.workers.dev`。**

手机平时不可能 24 小时挂着代理，一旦忘记开，新来的航班变更、银行动账、快递通知就全丢在半路上了。

---

## 一、三条出路的取舍：为什么把坚果云只当「快递驿站」

摆在面前的解法其实就三个：

1. **给 Worker 绑一个自定义域名**：国内屏蔽的是 `*.workers.dev` 默认后缀，不是 Cloudflare 本身。绑自定义域名（Custom Domains）就能毫秒级直连、几乎零代码改动——但代价是要花钱买并维护一个域名，违背了我当初「零域名、全免费层」的前提。
2. **干脆把所有短信长期直接存在坚果云里**：甚至存成 Markdown 顺手交给之前的 [Obsidian Context Bridge（OCB）](/writing/cross-agent-personal-memory-system/) 一起读。这个念头刚冒出来就被我否掉了，原因很实际：
   - **检索能力退化太多**：WebDAV 没有全文搜索接口，也没有时间游标分页和品牌聚合；短信攒到几千条后，单目录 `PROPFIND` 不仅慢，还会撞上坚果云的单目录列表截断和 30 分钟频控。
   - **绝不能污染个人笔记库**：把快递、扣款和运营商通知灌进 `obsidian` 目录，不仅会干扰 OCB 的语义召回，本地 Obsidian 也会被同步出一堆碎文件。
   - **隐私风险**：把所有银行账单和漏网验证码永久明文留在网盘和各端同步目录里，暴露面太大。
3. **坚果云只做中转收件箱（Queue）**：这是最后落地的方案。手机端只管把新短信免 VPN 直传进坚果云一个独立的空目录；Cloudflare Worker 每 5 分钟跑一次 Cron 把它拉进 D1，确认入库（或被验证码规则跳过）后**立刻 `DELETE` 删掉网盘原文件**。

这样一来，坚果云平时始终是空的，只当一个国内直连极稳的「快递驿站」：手机不需要 VPN、不需要买域名、不需要常驻 Mac，同时完整保留了 D1 的中英文检索、品牌聚合、验证码过滤和 Mac 历史短信去重合并。唯一的代价是同步延迟从秒级变成了最多 5 分钟，对日常检索短信来说基本无感。

---

## 二、升级后的整体架构

```mermaid
flowchart TB
    subgraph Phone["手机端（国内免 VPN 直连）"]
        SMS["iPhone 收到新短信"]
        Shortcut["快捷指令自动化（1 张卡片 PUT JSON）"]
    end

    subgraph Relay["坚果云 WebDAV（仅做临时中转）"]
        Inbox[("/dav/sms-mcp-inbox/*.json\n与 OCB 的 obsidian 目录彻底隔离")]
    end

    subgraph Mac["历史与增量补齐（可选）"]
        ChatDB["Mac chat.db / iPhone 本地备份\nPOST /ingest/batch（Bearer）"]
    end

    subgraph Worker["Cloudflare Worker（sms-mcp）"]
        Cron["Cron 定时任务（每 5 分钟）\nPROPFIND → GET → 入库 → DELETE"]
        Ingest["统一入库管线\n简繁英 OTP 过滤 · 品牌提取 · ±2min 跨源去重"]
        Auth["OAuth 2.1 + PKCE + IP 限流\n5 个严格只读 MCP 工具"]
    end

    subgraph Storage["Cloudflare 存储"]
        D1[("D1（sms-mcp-db）\n唯一持久化短信库 + 搜索索引")]
        KV[("KV（OAUTH_KV）\nOAuth 授权状态")]
    end

    Client["ChatGPT / MCP 客户端（严格只读）"]

    SMS --> Shortcut
    Shortcut -->|"PUT Basic Auth"| Inbox
    Cron <-->|"拉取并消费删除"| Inbox
    Cron --> Ingest
    ChatDB --> Ingest
    Ingest --> D1
    Client <--> Auth
    Auth <--> KV
    Auth <--> D1
```

原有的 `POST /ingest` 和 `POST /ingest/batch` 接口继续保留，Mac 上偶尔跑一次 `npm run sync:mac` 时依然能和手机经坚果云同步过来的短信自动去重合并。

---

## 三、落地时顺手补齐的 5 个工程细节

### 1. 与 OCB 彻底隔离，以及坚果云网页版的一个新变化
因为同一个坚果云账号还在跑 OCB，这次特意做到**目录隔离 + 密码隔离**：在根目录建全新的 `sms-mcp-inbox`（不放进 `obsidian`），并单独签发一把专属应用密码。

实际配置时顺手踩到一个新变化：**坚果云网页版的「安全选项 → 第三方应用管理」现在已经移除了「添加应用」按钮**，页面只提示下载客户端，必须在 **坚果云 Mac 桌面端或手机 App** 的「设置 → 第三方应用管理」里才能新建应用密码。

### 2. 严控子请求上限与坚果云 WebDAV 频控
Cloudflare Workers 免费层单次调用最多允许 **50 次子请求**，同时坚果云免费版 WebDAV 也有 30 分钟 600 次请求的频控（且与 OCB 共享配额）。

我在 [src/webdav.js](https://github.com/henrymeihao/sms-mcp/blob/main/src/webdav.js) 里把每次 Cron 的处理上限锁在 **20 个文件**以内：
- 1 次 `PROPFIND` + 最多 20 次 `GET` + 20 次 `DELETE` = **41 次子请求**，严格落在 50 次安全线内；如果某次堆积超过 20 条，剩余文件自动留给 5 分钟后的下一轮。
- 空闲状态下每 5 分钟只发 **1 次 `PROPFIND`**（每 30 分钟仅 6 次，占免费配额的 1%），0 次 D1 写入，与 OCB 共用账号完全不会打架。

### 3. 没传 `sent_at` 也能保住秒级时间戳
为了把 iPhone 快捷指令缩到最简，JSON 请求体里可以只传 `sender`、`body`、`source` 三个字段，不手动拼 `sent_at`。如果直接拿 Cron 执行时间当短信时间，每条短信都会被往后推迟 0～5 分钟。

解法很简单：Worker 在 `GET` 读取文件时，若 JSON 里缺省 `sent_at`，就自动回退使用坚果云返回的 **`Last-Modified`** 响应头（即手机上传成功的精确时间），既省了快捷指令字段，又不丢时间精度，也保证后续和 Mac `chat.db` 的 ±2 分钟去重窗口能稳稳对齐。

### 4. 瞬时故障不丢数据，毒丸文件不堵队列
队列消费最怕两种极端——出错乱删丢短信，或者一个坏文件卡死整个队列：
- **D1 瞬时错误或 WebDAV 429/5xx**：立刻中止本轮循环，**不删文件**，等下轮 Cron 自动重试；因为 D1 写入层本身按 `body_hash` + 时间窗幂等去重，即使部分重试也不会重复入库。
- **半截上传 vs 毒丸文件**：如果 JSON 解析失败且文件修改时间距今**不足 60 秒**，先保留（`deferred`）防止撞上刚写一半的文件；超过 **60 秒**仍无法解析或超过 64 KB 上限的毒丸文件，自动删除清理，避免每 5 分钟反复重拉浪费配额。
- **XML 与路径防护**：零第三方依赖手写了一套严格解析器，直接拒绝 `<!DOCTYPE` / `<!ENTITY`，忽略目录、隐藏文件、非 `.json` 后缀和跨源 `href`。

### 5. 把 iPhone 快捷指令从 4 张卡片压回 1 张卡片
一开始我给快捷指令设计了 4 张卡片：「如果包含验证码则停止」→「格式化日期」→「生成随机数」→「获取 URL 内容」，真到手机上点一遍发现太繁琐，普通人很难配对。

最后精简成**极简 1 张卡片**：直接在原有的「获取 URL 内容」上改 3 处即可——
1. **URL** 写成 `https://dav.jianguoyun.com/dav/sms-mcp-inbox/` + 内联变量 `当前日期` + `.json`，点一下蓝色的 `当前日期` 把格式改为自定义 **`yyyyMMddHHmmss`**（**关键坑**：千万别用带冒号 `:` 的默认或 ISO 8601 格式，坚果云遵循跨平台文件名规范，带冒号会被拒）；
2. **方法**从 `POST` 改成 **`PUT`**；
3. **头部 `Authorization`** 换成坚果云的 `Basic <Base64(邮箱:应用密码)>`。

至于验证码过滤，Worker 入库管线本来就会在 5 分钟内拦掉并立刻删文件，手机端不写 `如果` 判断也能放心跑。

---

## 四、三把钥匙隔离与快速上手

升级后整个系统一共三套凭证，彼此完全隔离：
- **坚果云专属应用密码**：仅用于 `sms-mcp-inbox` 临时收件箱读写；
- **`INGEST_SECRET`**：仅用于 Mac 本地导入与手动触发接口 `POST /ingest/sync-webdav`；
- **`OWNER_LOGIN_SECRET`**：仅用于 ChatGPT OAuth 授权页（且 MCP 保持严格只读）。

如果你也已经在用 `sms-mcp`，只需要 3 步就能切到免 VPN 同步：

1. 在坚果云根目录新建 `sms-mcp-inbox`，并在坚果云客户端「设置 → 第三方应用管理」新建 `sms-mcp` 应用密码。
2. 在 `wrangler.local.jsonc` 填入 `"WEBDAV_INBOX_DIR": "sms-mcp-inbox"`，写入两个 Secret 并重新部署：
   ```bash
   npx wrangler secret put WEBDAV_USERNAME -c wrangler.local.jsonc
   npx wrangler secret put WEBDAV_PASSWORD -c wrangler.local.jsonc
   npm run deploy:local
   ```
3. 终端生成手机端要填的 `Authorization` 整行值，粘贴到快捷指令即可：
   ```bash
   echo "Basic $(printf '%s' '你的坚果云邮箱:你的专属应用密码' | base64)"
   ```

不想等 5 分钟看效果的话，可以直接调这次新增的手动拉取接口验收：
```bash
curl -X POST \
  -H "Authorization: Bearer <你的 INGEST_SECRET>" \
  https://sms-mcp.<你的子域>.workers.dev/ingest/sync-webdav
```

---

## 写在最后

这次改动连同新增的 WebDAV 解析与消费单测（18 项单测 + 28 项 Miniflare 全链路集成测试）都已经推送到 GitHub `main` 分支。把「国内直连」交给坚果云、「边缘计算与检索」交给 Cloudflare、「个人数据主权」留在自己的免费层账号里，这套个人 AI 基础设施拼图算是真正能在国内日常无感跑起来了。

> GitHub 仓库：https://github.com/henrymeihao/sms-mcp
