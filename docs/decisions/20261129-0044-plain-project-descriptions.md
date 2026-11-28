---
time: 2026-11-29T00:44+08:00
kind: reversal
paths: [scripts/projects.mjs, scripts/templates.mjs, src/assets/style.css, src/assets/projects/og-projects.png, tests/templates.test.mjs, README.md, docs/projects-showcase.md, docs/implementation.md]
relates: [20261129-0039-remove-project-category-strip, 20261129-0028-project-evidence-showcase]
---

# 项目只讲做了什么、用途和解决的问题

## 触发与决定
用户继续指出“创意编程、Web应用啥的。不需要”，并明确“不要写难点。只写这个项目干了啥，有啥用，解决怎么问题”。本轮彻底移除项目分组标题与条目类别，并将下方五项改为直接排列；同时删除实现、难点及技术标签，逐项改写为用途介绍。具体产出、预览、播放/源码/文章链接和Code2Video三部作品保留，三个重点顺序不变。分享图说明改为“作品预览 · 项目用途 · 制作记录”。
当前行为归属 docs/projects-showcase.md。本决定替换旧记录中按类型分组、技术与难点说明的要求；上次仅移除页首类别栏不足以涵盖用户意图，本轮覆盖所有对应展示及已失效字段和样式。
备选为换分类名或换“难点”的说法，仍然保留用户不想要的信息，因此不采用。用户关于AI时代的表述在本轮作为项目页表达取向，不扩展为技术事实判断或全局写作规则。

## 验证
npm test 37项、npm run build通过。原有预览检查覆盖八项目、三个重点、三部作品、图片解码、搜索、无JS、无溢出和首页置顶；新增反向检查保证类别、分组、技术标签和实现/难点段落不再渲染。页面重新生成，源文件和生成文件同一提交。
