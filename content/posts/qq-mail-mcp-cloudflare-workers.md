---
title: "用 Cloudflare Workers 免费层自建「严格只读 QQ 邮箱 MCP」，3 分钟接进 ChatGPT（附踩坑实录）"
date: 2026-12-26
time: "20:32"
slug: qq-mail-mcp-cloudflare-workers
category: 作品与实验
summary: "想让 ChatGPT 查旧 QQ 邮箱里的账单和发票，又不想买服务器、更不敢把 16 位授权码交给第三方托管？我用 Cloudflare Workers 免费层 + 单个 KV 写了个严格只读的 QQ Mail MCP，并记录了真机联调踩掉的 4 个实战坑。"
tags: [AI, MCP, Cloudflare Workers, OAuth, QQ邮箱]
published: true
---

最近一直想让 ChatGPT 帮我查一查旧 QQ 邮箱里的历史账单、发票和银行电子结单，但在 GitHub 和社区里找了一圈，发现现有方案几乎都踩中了至少一个痛点：

- **官方方案不覆盖旧邮箱**：ChatGPT 内置连接器只认 Gmail / Outlook；腾讯官方的 Agently Mail 分配的是隔离新邮箱（`@agent.qq.com`），读不到老 `@qq.com` 里的历史邮件。
- **高 Star 开源项目大多接不了 ChatGPT 网页/手机端**：市面上主流的邮箱 MCP 基本是本地 `stdio`，只适合 Claude Desktop / Cursor / Codex CLI，没法给 ChatGPT 自定义连接器用。
- **第三方托管站不敢交授权码**：QQ 邮箱的 16 位客户端授权码权限等同全量读写发信，交给第三方中转服务器心理实在过不去。
- **自建 VPS 网关又太重**：买服务器 + 域名 + 反代 + 数据库，就为了偶尔查几封邮件，维护成本太高。

干脆自己写了一个**纯 Cloudflare Workers 免费层、零邮件落盘、严格只读**的独立项目，现在已经跑通真实 ChatGPT OAuth 2.1 + PKCE 全链路并开源：

> GitHub 仓库：https://github.com/henrymeihao/qq-mail-mcp

---

## 一、核心架构：极简、无状态、严格只读

```text
ChatGPT / OAuth-capable MCP client
         | HTTPS / Streamable HTTP / OAuth 2.1 + PKCE
         v
Your Cloudflare Worker: qq-mail-mcp
  OAuth  : Workers OAuth Provider + dedicated OAUTH_KV
  Tools  : official TypeScript MCP SDK (5 read-only tools)
  IMAP   : ImapFlow (EXAMINE, UID SEARCH, BODY.PEEK)
  MIME   : PostalMime + parse5 (no remote resources)
         | implicit TLS (certificate verified, port 993)
         v
      imap.qq.com
```

整个设计刻意做了很多减法：

1. **只用免费层，零邮件落盘**：只需要 **1 个 Cloudflare Worker + 1 个专用 `OAUTH_KV`**（只存 OAuth client/grant/consent 状态），不需要 VPS、不需要自定义域名、不需要 Durable Objects / D1 / R2，也不用配 Cloudflare Zero Trust。QQ 邮箱地址、授权码和授权页密钥全放 Cloudflare Worker Secrets。
2. **架构级严格只读**：只暴露 5 个只读 MCP 工具，代码里压根没有 SMTP 发信、删除、移动和标已读的逻辑。每次调用通过 ImapFlow 建立短连接，用 IMAP `EXAMINE` 只读打开文件夹，用 `BODY.PEEK` 读取正文，**读完不会把未读邮件标成已读**，同时用 `UID + UIDVALIDITY` 防止邮箱重建导致读错邮件。
3. **防提示注入边界**：邮件正文属于典型的不可信外部输入，不加载远程图片和外链，所有返回结果都会显式标记为不可信外部数据。

目前暴露的 5 个只读工具：

| 工具 | 作用 |
| --- | --- |
| `list_mailboxes` | 列出可选 IMAP 文件夹（兼容中文文件夹名） |
| `search_emails` | 按关键词（主题/发件人/收件人头）、时间范围、未读状态检索并支持 `next_before_uid` 翻页 |
| `scan_email_bodies` | 无状态内存按需正文扫描（先按日期/发件人/主题缩圈，再扫描最多 20 封正文） |
| `read_email` | 按 `folder + uid + uid_validity` 读取纯文本正文与附件元数据（保持未读） |
| `read_text_attachment` | 读取小型 TXT/CSV/ICS/Markdown/JSON 或 HTML 附件（安全去脚本转纯文本） |

---

## 二、真机联调踩掉的 4 个硬坑

如果只跑本地 mock 测试很容易一路绿灯，真正把 Cloudflare Workers + QQ 邮箱 IMAP + Chrome + ChatGPT 串起来后，踩到了几个很有代表性的实战坑：

### 坑 1：QQ 邮箱 IMAP 会忽略服务端全文 `BODY` / `TEXT` 搜索
通用 IMAP MCP 直接把关键词丢给服务端 `TEXT` 或 `BODY` 搜索时，QQ 邮箱经常直接忽略或搜不出正文。  
**解法**：
- `search_emails` 将 `keyword` 显式展开为 `SUBJECT` / `FROM` / `TO` 头检索，保证结果稳定可预期；
- 新增无状态工具 `scan_email_bodies`：当关键词只出现在正文里时，先按日期、发件人或主题缩小候选范围，再在 Worker 内存中通过 `BODY.PEEK` 按需扫描最多 20 封邮件正文（跳过 >2 MiB 大邮件、限制单批总字节预算），返回命中片段和翻批游标，随用随丢不落盘。

### 坑 2：银行电子结单常见 HTML 附件
很多国内信用卡/银行月结单是 HTML 附件，直接当二进制跳过就没法查账单，直接丢原文又容易混进大量样式、脚本和追踪像素。  
**解法**：在 `read_text_attachment` 中支持 `text/html` / `application/xhtml+xml`（≤512 KiB），自动识别常见 UTF-8 / 中文编码，直接复用项目里已有的 `parse5` 剥离脚本、样式与外链，只输出干净的纯文本。

### 坑 3：Chrome 下 `Referrer-Policy: no-referrer` 导致 OAuth 表单同源 CSRF 报错
授权页一开始出于安全习惯设了 `Referrer-Policy: no-referrer`。结果在真实 Chrome 浏览器里提交同源 `<form method="post">` 时，浏览器按规范把 `Origin` 请求头抹成了 `null`，直接触发服务端的同源校验报错。  
**解法**：将授权页改为 `Referrer-Policy: same-origin`——同源提交恢复正常 `Origin` 头，跨域回跳 ChatGPT 时依然不泄露 Referrer。

### 坑 4：`CSP form-action 'self'` 拦截 OAuth 302 跨域回跳
表单校验通过、OAuth grant 也已经生成，但 Chrome 在严格执行 `Content-Security-Policy: form-action 'self'` 时，会连表单提交后返回的 **302 跨域跳转（跳回 `https://chatgpt.com`）** 一起拦下来。  
**解法**：动态把白名单回调域名加入 `form-action`（如 `'self' https://chatgpt.com https://chat.openai.com`），兼顾安全边界与浏览器兼容性。

---

## 三、3 分钟快速部署到你自己的 Cloudflare

README 里已经配好官方 **Deploy to Cloudflare** 一键部署按钮，不需要本地装命令行也能上线：

1. **准备 QQ 邮箱 16 位 IMAP 授权码**：登录 QQ 邮箱网页版 → 设置 → 账号与安全 → 安全设置 → 开启 IMAP/SMTP 并生成专用客户端授权码（不是 QQ 登录密码）。
2. **点击一键部署**：打开仓库 [henrymeihao/qq-mail-mcp](https://github.com/henrymeihao/qq-mail-mcp)，点击顶部的 **Deploy to Cloudflare** 按钮，Cloudflare 会自动克隆仓库并创建好 `OAUTH_KV`。
3. **填写 1 个变量 + 3 个机密**：部署完成后，打开 Cloudflare 控制台 → Workers & Pages → `qq-mail-mcp` → Settings → Variables and Secrets，配置：
   - `PUBLIC_ORIGIN`（纯文本变量）：你的 Worker HTTPS 地址，不带结尾斜杠或 `/mcp`（如 `https://qq-mail-mcp.<subdomain>.workers.dev`）
   - `MAIL_ADDRESS`（Secret）：你的完整 `@qq.com` 或 `@foxmail.com` 邮箱
   - `MAIL_AUTH_CODE`（Secret）：第 1 步生成的 16 位授权码
   - `OWNER_LOGIN_SECRET`（Secret）：自己用 `openssl rand -hex 32` 或密码管理器生成的 ≥32 位随机密钥（只在 Worker 授权页用，不是 QQ 授权码）
4. **接入 ChatGPT**：在 ChatGPT Settings → Apps / Connectors 中添加自定义 MCP Server：
   - **URL**：`https://qq-mail-mcp.<subdomain>.workers.dev/mcp`
   - **Authentication**：`OAuth`
   - 跳转授权页后输入 `OWNER_LOGIN_SECRET` 批准只读访问即可。

---

## 写在最后

这个项目的定位非常克制：**个人自用、极简无状态、严格只读**（刻意不做发信、不做多账号后台、不解析 PDF 等二进制附件），采用 `MITNC-1.0` 协议开源，欢迎有同样需求的朋友自部署或按需 Fork 修改。

> GitHub 地址：https://github.com/henrymeihao/qq-mail-mcp
