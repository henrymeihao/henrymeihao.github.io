---
time: 2026-11-29T00:57+08:00
kind: decision
paths: [scripts/projects.mjs, scripts/templates.mjs, scripts/build.mjs, src/assets/style.css, src/assets/projects/, tests/templates.test.mjs, README.md, docs/projects-showcase.md, docs/implementation.md]
relates: [20261129-0044-plain-project-descriptions]
---

# 补公开成果与可直接检查的展示

用户问还有哪些项目，并希望项目里增加能让人感受到质量的内容。本轮从公开仓库、已发表文章与实际运行结果补材料，不恢复已撤回的分类、技术标签或难点说明。

新增verify-protected-region独立校验工具，以及明确为个人参与的AIHOT菜单交互改进。AIHOT PR #323由henrymeihao提交，公开接口与页面均确认merged=true；不作为整站作品。其他没有确认公开展示的原型不纳入发布。

真实运行校验工具自带demo.py，保留全部前后图和JSON报告。展示改动40像素被检出、28,944个保护像素贴回后0差异；明确输入由程序构造且不调用模型，不能外推为真实AI成品的视觉质量或完整合成工具的评测。校验示例可展开、下载报告和原始图标，所有资产在构建清理前检查。

Code2Video补既有30秒代码科普动画，共4部，新增成片播放及制作文章入口；这部没有单独源码仓库，因此不虚构GitHub按钮。Table Talk和人生模拟增加具体练习/报告入口，帮助读者直接进入一次使用。4作品预览桌面改为2×2，小屏保持逐项排列。

备选为补更多泛泛介绍或把尚未公开的项目直接列出：前者不提供可检查结果，后者会混淆实际交付与原型状态。保留三重点顺序，其余条目为扁平列表；只补可核验材料，不编造使用人数、提效比例或反馈。

当前事实和证据归属docs/projects-showcase.md。38项测试和构建通过；原有浏览器检查更新为10项展示、4部作品，并逐一读取实际检查报告，确认40/0和保护像素数；新练习、报告与视频链接返回200。未新增依赖。

校验示例源码版本：verify-protected-region commit b776fe60cad8b2bdf248e15837434a9f18323eae，未修改脚本。
