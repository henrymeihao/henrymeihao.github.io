---
time: 2026-11-29T00:39+08:00
kind: reversal
paths: [scripts/templates.mjs, src/assets/style.css, tests/templates.test.mjs, docs/projects-showcase.md, docs/implementation.md]
relates: [20261129-0028-project-evidence-showcase]
---

# 移除项目页首四类导航

用户指出页面没有体现想展示的项目与能力，并明确“不需要说分成了这四大类”，引用页首四个类别链接。本轮按该明确指示移除页首类别导航及其样式，不再用一个分类栏抢在作品之前；其余项目内容、重点项目与系列保留，未擅自重排用户希望强调的能力。
当前行为归属 docs/projects-showcase.md；上一条证据展示安排继续有效，仅撤回页首分类导航。备选为更换四个类别名称，但这仍保留用户要求去掉的结构，因此不采用。
验收使用原有37项测试、构建与本地桌面/手机预览，检查页首不再生成类别导航且作品、图片、全文搜索与首页置顶继续正常。删除后没有新增依赖。
