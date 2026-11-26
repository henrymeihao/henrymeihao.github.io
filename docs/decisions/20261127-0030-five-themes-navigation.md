---
time: 2026-11-27T00:30+08:00
kind: reversal
paths: [scripts/content.mjs, scripts/templates.mjs, src/assets/style.css, content/posts/, tests/content.test.mjs, tests/templates.test.mjs, README.md, docs/implementation.md]
relates: [20261110-0245-six-article-categories, 20261116-1130-writing-search-on-demand]
---

# 五个主题与独立搜索图标

## 触发与问题
用户要求“改我的博客”，列出 AI & Agent、技术与创造、工作与成长、社会与思考、生活与旅行五个主题，并提出“分别明确为「文章」和搜索图标，避免用户把两者都理解成文章检索”。原六类无法直接对应新的阅读主题，两个文字入口也容易混淆。

## 决定
当前行为归属 docs/implementation.md 的 Sidebar category folders 一节。本条替换六类名称和文章归属、侧栏两个入口的呈现；默认展开、会话记忆、时间排序、首页文章流和全文搜索保持有效。
按主要内容重新分类：行业观察归 AI & Agent；工程、产品和实验归技术与创造；职业及个人成长归工作与成长；社会、分配和文化归社会与思考；城市旅行记录归生活与旅行。原生活中的《阿里 Last Day》《戒掉比较瘾》《人是最终的目的》移入工作与成长。文章正文、日期、slug 均保留。
「文章」保留首页目的地；放大镜放在同一行右侧，保留 aria-label 和 title「搜索文章」，点击打开原全文搜索，无 JavaScript 时进入 /writing/。

## 放弃的备选与后果
- 保留六类或仅机械改名：不符合用户五主题要求，也会把个人成长继续留在生活记录里。
- 保留搜索文字入口：继续造成用户指出的理解重叠。
- 将「文章」改指 /writing/：会改变既有首页阅读入口；本轮只澄清导航呈现。
新分类仍为单层，每篇一个主题；AI 工程实践按文章主要问题划分，未来可根据内容增长重新评估边界。

## 验证
npm test 的 34 项测试通过，分类顺序测试覆盖五类及 & 的 HTML 转义；npm run build 生成 36 篇文章和所有页面。npm run preview 后用 Playwright/Edge 检查 1280×900 和 390×844：五主题顺序、默认展开、折叠、搜索图标位置、弹窗开关、Obsidian 关键词返回三条结果、直接进入 /writing/ 不弹窗、窄屏无横向溢出；截图已目视检查。逐篇与 Git HEAD 对比，除 category 外内容完全一致。未新增依赖。
