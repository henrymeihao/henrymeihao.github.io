---
time: 2026-12-29T22:05+08:00
kind: reversal
paths: [scripts/templates.mjs, src/assets/style.css, src/assets/app.js, tests/templates.test.mjs, docs/implementation.md, README.md]
relates: [20261028-1230-large-title-with-collapsing-bar, 20261101-0400-sidebar-category-folders]
---

# 移除文章页顶部标题栏的下拉文章切换器

## 触发
用户在文章页截图中框选顶部标题栏右侧的下拉箭头以及展开的全部文章切换菜单，要求：「改一下，不要这个」。

## 决定
- 移除文章页顶部工具栏（`.page-toolbar`）中的 `<details class="title-menu">`、下拉箭头 `icons.down` 和 `<nav aria-label="切换文章">` 全部文章列表，改为只渲染纯文本标题 `<span class="page-name">`。
- 保留工具栏吸顶行为及主标题滚出视口后的淡入淡出效果（`.page-toolbar.title-shown .page-name`），并为 `.page-name` 保留单行省略号截断与移动端字号适配。
- 清理 `src/assets/style.css` 中 `.title-menu` 样式及 `src/assets/app.js` 中 `titleMenu` 的点击/Esc/搜索关闭逻辑，并同步更新模板中 `style.css` 与 `app.js` 的 `?v=` 缓存版本号。

## 放弃的备选
- 给下拉列表增加最大高度与滚动条、保留切换器：未采纳，因为侧栏已经有按栏目分组的文章目录，且全站已有 `⌘K` 搜索，工具栏再挂一份未分组长列表属于冗余交互，也不符合用户直接移除的要求。
- 连同整个 `.page-toolbar` 顶部栏一起移除：未采纳，因为用户只框选了下拉箭头与展开的切换列表，保留吸顶小标题栏仍有助于长文阅读时识别当前篇目，且保持移动端侧栏开关与正文顶部的视觉对齐。

## 后果
- 文章页顶栏不再提供下拉切换文章入口，切换文章统一通过侧栏目录、文末「接着读」或搜索对话框完成。
- 每篇生成的文章 HTML 不再重复嵌入一份全站文章切换列表，页面体积随之减小。
