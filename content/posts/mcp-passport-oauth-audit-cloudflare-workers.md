---
title: "实测 20 个官方 Remote MCP 的 OAuth 2.1 合规度（仅 5 个全绿），以及我做的开源身份网关 MCP Passport"
date: 2026-12-29
time: "21:20"
slug: mcp-passport-oauth-audit-cloudflare-workers
category: 作品与实验
summary: "把个人笔记、QQ 邮箱和短信都做成 Cloudflare Workers MCP 之后，多客户端混用远程 MCP 暴露出一堆 OAuth 坑。我写了个零依赖 CLI（mcp-passport-cli）实测 20 个主流大厂官方 Remote MCP，发现仅 5/20 全绿，并开源了支持多账号别名、DCR 桥接与后台静默续期的自托管网关 MCP Passport。"
tags: [AI, MCP, OAuth, Cloudflare Workers, 开源]
published: true
---

前几天陆续写了[用 Cloudflare Workers 免费层自建「严格只读 QQ 邮箱 MCP」](/writing/qq-mail-mcp-cloudflare-workers/)和[自建「严格只读个人短信 MCP」](/writing/sms-mcp-cloudflare-workers/)，把自己的个人 Context 三件套跑通了。但当我真正在日常里同时混用 **Claude Code、Codex CLI、Cursor 和 ChatGPT / `claude.ai`** 去接各种第三方远程 MCP 时，很快撞上了三堵特别磨人的墙：

- **同 URL 多账号死锁**（`anthropics/claude-code#27302`，800+ 赞至今仍未关闭）：Claude 以 Remote MCP URL 作为唯一主键。只要你想同时挂工作号和个人号的 Notion、Gmail 或 GitHub，添加第二个相同 URL 会直接报错已存在。
- **企业 DCR 墙与每日 OAuth 断连**（`openai/codex#17265`、`anthropics/claude-code#65036`）：很多大厂服务器不支持动态客户端注册（RFC 7591 DCR），在第三方标准客户端里根本走不通自动登录；就算连上了，客户端也不一定能稳妥处理旋转刷新令牌（rotating `refresh_token`），结果几乎每天都要重新授权。
- **排错像开黑盒**：服务端但凡少一个 `WWW-Authenticate` 参数、多一个尾斜杠 `/` 或漏了 CORS 预检头，客户端往往只报一个干巴巴的 `401 Unauthorized`，根本分不清是客户端 Bug 还是服务端不合规范。

为了搞清楚到底是客户端毛病多，还是大厂服务端本身实现参差不齐，我写了一个零依赖诊断 CLI（[`mcp-passport-cli`](https://www.npmjs.com/package/mcp-passport-cli)），在 **2026 年 12 月 29 日**对 **20 个主流大厂官方一手 Remote MCP 端点**跑了一轮实时体检，并顺手把解法做成了跑在 Cloudflare Workers 免费层上的开源身份网关 **[MCP Passport](https://github.com/henrymeihao/mcp-passport)**。

> GitHub 仓库：https://github.com/henrymeihao/mcp-passport  
> 英文原版实测报告：[docs/oauth-audit-2026.md](https://github.com/henrymeihao/mcp-passport/blob/main/docs/oauth-audit-2026.md)（同步发布于 [DEV.to](https://dev.to/henrymeihao/i-audited-20-official-remote-mcp-servers-for-oauth-21-only-520-pass-cleanly-2c36)）

![MCP Passport Demo](https://raw.githubusercontent.com/henrymeihao/mcp-passport/main/docs/demo.gif)

---

## 一、核心结论：20 个官方 Remote MCP 里只有 5 个全绿

这 20 个端点全部是各平台官方发布的一手 Remote MCP（覆盖 Linear、Figma、Atlassian、GitHub、Slack、Notion、Stripe、Cloudflare、Supabase、Vercel、Sentry 等），每一条都可以用下面这行命令在 2 秒内复现：

```bash
npx mcp-passport-cli https://mcp.slack.com/mcp
# 如需接入 CI 输出 JSON（存在 FAIL 时退出码为 2）：
npx mcp-passport-cli doctor https://mcp.example.com/mcp --json
```

围绕 MCP Authorization 规范（OAuth 2.1、RFC 9728、RFC 8414、PKCE `S256`、RFC 7591 DCR / CIMD、`refresh_token`、尾斜杠容错、浏览器 CORS 预检）共检查 9 项，实测结果很有意思：

- **仅 5 / 20（25%）全绿 9/9 通过（0 警告 0 失败）**：**Linear、Figma、Atlassian（`/v2/mcp`）、Square、Canva**。
- **4 / 20（20%）在客户端注册环节直接 FAIL**：**GitHub、Box、Asana、Slack** 均未声明 RFC 7591 `registration_endpoint` 或 CIMD。
- **7 / 17 非根路径端点（41%）踩尾斜杠 404 陷阱**：**Notion、Cloudflare Bindings、PayPal、Intercom、Supabase、Asana、Slack** 在客户端给元数据路径多拼一个 `/` 时直接返回 HTTP `404`。
- **9 / 20（45%）缺少面向 `https://claude.ai` 的浏览器 CORS 预检头**：**Sentry、Neon、PostHog、Stripe、Vercel、Supabase、Zapier、Asana、Slack** 在 `OPTIONS` 响应中漏掉了 `Access-Control-Allow-Origin`。

*(说明：CLI 刻意区分了**规范硬缺失 `FAIL`** 与 **边缘兼容警告 `WARN`**。例如 Notion、Sentry、Stripe 都是 `0 failed`，只在尾斜杠或纯浏览器 CORS 场景给警告。)*

---

## 二、20 个官方 Remote MCP 完整实测明细（2026-12-29）

| # | 平台 | 官方 Remote MCP 端点 | 结果 (P/W/F) | DCR / CIMD | 尾斜杠 `/` | CORS (`claude.ai`) | 关键发现 |
| :-: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | **Linear** | `https://mcp.linear.app/mcp` | **9 / 0 / 0** | Pass | Pass | Pass | 完整 OAuth 2.1 + DCR + CIMD + CORS |
| 2 | **Figma** | `https://mcp.figma.com/mcp` | **9 / 0 / 0** | Pass | Pass | Pass | 完整 OAuth 2.1 + DCR + CIMD + CORS |
| 3 | **Atlassian (v2)** | `https://mcp.atlassian.com/v2/mcp` | **9 / 0 / 0** | Pass | Pass | Pass | `/v2/mcp` 全绿 *(旧版 `/v1/mcp` 缺 RFC 9728)* |
| 4 | **Square** | `https://mcp.squareup.com/mcp` | **9 / 0 / 0** | Pass | Pass | Pass | 完整 OAuth 2.1 + DCR + CORS |
| 5 | **Canva** | `https://mcp.canva.com/mcp` | **9 / 0 / 0** | Pass | Pass | Pass | 完整 OAuth 2.1 + DCR + CORS |
| 6 | **Notion** | `https://mcp.notion.com/mcp` | **8 / 1 / 0** | Pass | Warn | Pass | RFC 9728 路径加尾斜杠返回 404 |
| 7 | **Cloudflare Bindings** | `https://bindings.mcp.cloudflare.com/mcp` | **8 / 1 / 0** | Pass | Warn | Pass | RFC 9728 路径加尾斜杠返回 404 |
| 8 | **PayPal** | `https://mcp.paypal.com/mcp` | **8 / 1 / 0** | Pass | Warn | Pass | RFC 9728 路径加尾斜杠返回 404 |
| 9 | **Intercom** | `https://mcp.intercom.com/mcp` | **8 / 1 / 0** | Pass | Warn | Pass | RFC 9728 路径加尾斜杠返回 404 |
| 10 | **Sentry** | `https://mcp.sentry.dev/mcp` | **8 / 1 / 0** | Pass | Pass | Warn | `OPTIONS` 204 缺 `ACAO` |
| 11 | **Neon** | `https://mcp.neon.tech/mcp` | **8 / 1 / 0** | Pass | Pass | Warn | `OPTIONS` 204 缺 `ACAO` |
| 12 | **PostHog** | `https://mcp.posthog.com/mcp` | **8 / 1 / 0** | Pass | Pass | Warn | `OPTIONS` 401 缺 `ACAO` |
| 13 | **Stripe** | `https://mcp.stripe.com` | **7 / 1 / 0** | Pass | — *(根路径)* | Warn | `OPTIONS` 204 缺 `ACAO` |
| 14 | **Vercel** | `https://mcp.vercel.com` | **7 / 1 / 0** | Pass | — *(根路径)* | Warn | `OPTIONS` 204 缺 `ACAO` |
| 15 | **Supabase** | `https://mcp.supabase.com/mcp` | **7 / 2 / 0** | Pass | Warn | Warn | 尾斜杠 404 + `OPTIONS` 缺 `ACAO` |
| 16 | **Zapier** | `https://mcp.zapier.com/api/mcp/mcp` | **7 / 2 / 0** | Pass | Pass | Warn | `401 WWW-Authenticate` 缺 `resource_metadata` + CORS |
| 17 | **GitHub** | `https://api.githubcopilot.com/mcp` | **8 / 0 / 1** | **Fail** | Pass | Pass | `github.com/login/oauth` 有 RFC 8414，但无 DCR / CIMD |
| 18 | **Box** | `https://mcp.box.com/` | **7 / 0 / 1** | **Fail** | — *(根路径)* | Pass | 未暴露 DCR / CIMD |
| 19 | **Asana** | `https://mcp.asana.com/v2/mcp` | **6 / 2 / 1** | **Fail** | Warn | Warn | 无 DCR/CIMD + 尾斜杠 404 + `OPTIONS` 401 CORS |
| 20 | **Slack** | `https://mcp.slack.com/mcp` | **5 / 3 / 1** | **Fail** | Warn | Warn | 无 DCR/CIMD + `resource` 路径不匹配（`mcp.slack.com` vs `/mcp`）+ 尾斜杠 404 + CORS |

*(补充实测：Hugging Face `https://huggingface.co/mcp` 为 8P/1W/0F，支持完整 OAuth 2.1 + DCR + CIMD + CORS，唯一的警告是因为它同时允许匿名 HTTP 200 公开访问；Cloudflare Observability 与 Bindings 表现一致，同样是 8P/1W/0F。)*

---

## 三、失败背后反复出现的 3 类真实工程问题

### 1. 企业级 IdP 依然拒绝匿名动态注册（DCR）

很多人会疑惑：“我平时在 VS Code 或 `claude.ai` 里连 GitHub、Slack 明明好好的，为什么工具报 FAIL？”

原因在于大型官方客户端提前和大厂签过合作、内置了预注册的静态 `client_id`。但一旦你换用 Codex CLI、开源 Agent 框架或者自己写的标准 MCP 客户端，只要按规范走 RFC 7591 DCR / CIMD 自动发现，遇到 GitHub、Slack、Box、Asana 和 Microsoft Entra ID 就会当场撞墙。

### 2. 尾斜杠 404 陷阱极其普遍

非根路径端点里超过四成（41%）对 `/.well-known/oauth-protected-resource/<path>/` 严格区分有无尾斜杠。更致命的是，当客户端在 OAuth 握手时往 RFC 8707 `resource` 参数末尾多加了一个 `/` 去请求 Microsoft Entra ID 时，会直接触发 `AADSTS9010010` 报错。其实服务端只要兼容带/不带 `/` 并统一归一化 `resource`，5 行代码就能消掉一大类跨客户端鉴权 Bug。

### 3. 本地 CLI 跑通了，但浏览器端 MCP 忘了配 CORS

近一半服务端（9/20）在 `OPTIONS` 预检里漏了面向 `https://claude.ai` 的 `Access-Control-Allow-Origin`。如果开发团队只在本地用 Claude Code 或 Cursor 联调，这个问题永远不会暴露，直到用户换到纯网页端 MCP 客户端才直接被浏览器拦死。

---

## 四、用 Cloudflare Workers 搭一层自己的解法：MCP Passport

与其等各家客户端和企业 IdP 慢慢对齐规范，不如自己在 Cloudflare Workers 免费层上架一层极轻的**个人 MCP 身份网关**（MIT 开源，支持一键 Deploy to Cloudflare）：

```text
Claude Code ──┐                                        ┌── /a/work-notion/mcp ──▶ 上游 Notion MCP（工作号）
Codex CLI   ──┼── 标准 MCP OAuth 2.1 + DCR + PKCE ─────┤
Cursor      ──┤   (RFC 9728 / RFC 8414 / RFC 8707)     ├── /a/personal-notion/mcp ▶ 上游 Notion MCP（个人号 · 只读）
claude.ai   ──┘                                        └── /a/corp-slack/mcp ───▶ 上游 Slack MCP（静态 OAuth 桥接）
                          │
              [ Cloudflare Worker: MCP Passport ]
              • 每别名独立 RFC 8707 Audience 隔离与工具名前缀改写
              • AES-256-GCM 加密 Token 保险箱（按别名 AAD 绑定）
              • Single-flight 并发防刷 + 30 分钟 Cron 后台续期
              • Fail-closed 只读护栏（tools/list 隐藏 + tools/call -32003 拦截）
```

核心解决了四件事：

1. **多账号别名隔离 + 自动工具前缀**：把同一个上游 URL 映射为 `/a/work-notion/mcp` 和 `/a/personal-notion/mcp`，下游工具自动加前缀 `work_notion_*` / `personal_notion_*`，既绕开 Claude 的同 URL 去重限制，又防止模型串号发错邮件。
2. **一次上游登录，全客户端共享 + 后台静默续期**：在 `/admin` 里完成一次上游授权，Token 用 AES-256-GCM（HKDF + 按别名 AAD 绑定）存在你自己的 Cloudflare KV 里；内部用 single-flight 锁防止多客户端并发把旋转 `refresh_token` 刷废，配合 30 分钟 Cron 自动保活。
3. **非 DCR 厂商静态应用桥接**：内置 Microsoft Entra ID、Slack、Google、GitHub 与通用 OAuth2 模板，下游统一暴露标准 MCP OAuth 2.1 + DCR + PKCE，并自动清洗尾斜杠。
4. **按别名开关 Fail-Closed 只读护栏**：给工作号或高敏服务勾上 Read-Only，写工具既不会出现在 `tools/list` 里，即便被强行调用也会在 `tools/call` 阶段直接返回 `-32003` 拦截。

![MCP Passport Admin Dashboard](https://raw.githubusercontent.com/henrymeihao/mcp-passport/main/docs/admin-dashboard.png)

目前我自己的线上实例已经把 OCB、`qq-mail-mcp`（只读）和 `sms-mcp`（只读）全部收口到 MCP Passport 后面统一管理，跨客户端不用再反复折腾登录。项目自带单元测试、Miniflare 全链路 E2E 以及零依赖诊断 CLI：

- **5 秒先测一下你常用的远程 MCP**：`npx mcp-passport-cli https://mcp.slack.com/mcp`
- **源码与一键部署**：https://github.com/henrymeihao/mcp-passport

如果你在用其他官方或自建 Remote MCP 遇到奇怪的 401 或断连，欢迎跑一下 CLI 看看结果，也欢迎在 GitHub 提 Issue 一起补齐更多 IdP 适配。
