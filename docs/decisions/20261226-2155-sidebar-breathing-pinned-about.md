---
time: 2026-12-26T21:55+08:00
kind: decision
paths: [src/assets/style.css, scripts/templates.mjs, tests/templates.test.mjs, docs/implementation.md]
relates: [20261128-2357-pinned-home-feed, 20261129-0002-projects-and-pin-labels]
---

# 侧栏呼吸留白、更新首页三篇置顶与刷新关于页

## 触发
用户附图红框标出侧栏「留言板」与「作品与实验」交界处，指出：「ui改一下，这边我感觉没有呼吸感」，并同时提出「https://henrymeihao.github.io/的置顶要改改」与「https://henrymeihao.github.io/about/ 个人介绍要改改」。经确认：侧栏不加分隔线仅增约 18px 留白；首页置顶更新为跨领域最新三篇代表作；关于页保留前两段经历并刷新 build 与 write 区块。

## 决定
- **侧栏留白**：将 `.primary-nav` 内边距由 `6px 12px 0` 调整为 `8px 12px 18px`，不添加水平分隔线，保持 `.sidebar-scroll` 的 `padding: 0 12px 20px` 不变，使静止状态与滚动吸顶状态下「留言板」与分类目录均保持稳定的 18px 视觉间距。同步递增 `style.css?v=20261226-3`。
- **首页置顶**：更新 `pinnedSlugs` 为 `['cross-agent-personal-memory-system', '2026-away-from-the-ide', 'why-i-consistently-oppose-meritocracy']`，覆盖作品与实验、AI 与工作、社会与思想三栏最新代表作；置顶标签、去重及 20 篇上限不变。
- **关于页内容**：保留前两段个人背景介绍，更新 `build`（Obsidian Context Bridge / QQ Mail MCP / SMS MCP 个人 AI 基础设施、Table Talk、Code2Video、人生模拟实验室，并链向 `/projects/`）与 `write`（近两月代表作 4 篇）。
- 当前事实归属 `docs/implementation.md`。

## 备选与后果
- 在主导航下方增加 1px 分隔线：用户明确选择不加分隔线，仅用纯净留白保持 Claude 风格的克制视觉；若后续导航项继续增加导致分组辨识不足，可重新评估。
- 将留白放在 `.sidebar-scroll` 的 `padding-top`：舍弃，因为滚动 18px 后吸顶分类标题仍会紧贴「留言板」底部。
- 保留旧置顶或仅替换第一篇：舍弃，旧置顶已落后于近期代表作。

## 验证
运行 `npm test`、`npm run build`，并通过 `npm run preview` + Playwright 1280×900 与 390×900 实测确认侧栏间距（静止与滚动后均为 18px 视觉留白）、首页前三篇置顶顺序与去重、关于页全部站内链接可达及无横向溢出。
