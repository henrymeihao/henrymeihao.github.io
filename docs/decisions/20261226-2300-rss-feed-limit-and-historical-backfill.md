---
time: 2026-12-26T23:00+08:00
kind: decision
paths: [scripts/feed.mjs, scripts/templates.mjs, tests/feed.test.mjs, docs/implementation.md]
relates: [20261028-1502-full-text-rss-and-home-semantics]
---

# RSS 限制输出最新 20 篇以支持历史文章补录

## 触发
用户确认按方案 A 将 11 篇 2023–2026 年初的精选历史文章按原写作日期补录到博客，并要求提前防止 `feed.xml` 一次性向 RSS 订阅者推送大量历史未读条目。

## 决定
- 在 `scripts/templates.mjs` 的 `site` 配置中新增 `feedLimit: 20`（与 `homeLimit: 20` 对齐）。
- `scripts/feed.mjs` 的 `buildFeed` 在 `site.feedLimit` 为正整数时仅输出按发布时间倒序排列的最新 N 篇全文；`sitemap.xml` 与站内搜索 `search.json` 继续保留全部已发布文章。
- 当前事实归属 `docs/implementation.md`。

## 备选与后果
- 继续在 `feed.xml` 输出全站文章：舍弃，一次性补录 11 篇历史文章会在阅读器产生 11 个全新 GUID 导致刷屏，且全站 XML 体积线性膨胀。
- 新增 `archive: true` 字段屏蔽 RSS：当前仅精选补录 11 篇，不需要引入额外 frontmatter 状态与侧栏分层复杂度；若未来补录上百篇，可再引入。
- 副作用：新订阅者从 RSS 只能拉取最近 20 篇，更早文章从网站侧栏、`/writing/` 与站内搜索访问。

## 验证
`tests/feed.test.mjs` 新增单元测试验证 `site.feedLimit` 正确截断旧文章；`npm test` 与 `npm run build` 验证 `feed.xml` 恰好包含 20 篇且不含 2023–2026.01 补录文章，同时 `sitemap.xml` 包含全部 60 篇文章。
