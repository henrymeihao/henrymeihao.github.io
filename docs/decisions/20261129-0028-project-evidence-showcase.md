---
time: 2026-11-29T00:28+08:00
kind: reversal
paths: [scripts/projects.mjs, scripts/templates.mjs, scripts/build.mjs, src/assets/style.css, src/assets/projects/, tests/templates.test.mjs, README.md, docs/projects-showcase.md, docs/implementation.md]
relates: [20261129-0002-projects-and-pin-labels]
---

# 项目页从纯文字目录转为作品证据展示

## 触发
用户指出“证据密度”不足，建议封面、技术信息、重点项目、系列分类、公开演示、项目页隐藏文章目录和独立OG；进一步要求“弥勒、鲸鱼、鲲鹏可以合成一个，本质上是code2video”，并选择“一并改版：封面、技术信息、重点项目和分组”。

## 决定
原十项等权文字条目改为八项目，三个重点与其余分组；Code2Video作为一个系列容纳三部动画。技术和难点据公开README、代码与博文核对，图片以真实公开截图为主，结构图、流程图与成品截图明确区分。当前设计与验证归属 docs/projects-showcase.md。
本条替换上一条记录中的纯文字单列及十个独立项目安排，保留独立页面、全站项目入口、已发布相关文章解析、构建生成和sitemap。项目页移除文章目录，但保留全文搜索。分享封面与描述按本页单独设置。

## 放弃的备选和后果
只改三个动画名称：没有解决用户已确认的证据密度问题。自动播放视频：增加首屏下载量和动效负担。为没有公开成品的Skill生成伪截图：会把示意误当成质量证据，因此保留明确的机制图和公开成品缺口。重新部署NOVA TERRA：检查发现Pages已部署且能实际渲染，只补入口。
新增图片约0.9MB，非首张延迟加载，未新增依赖。项目清单仍需维护；两项图像工具尚不能通过公开成品判断效果。

## 证据
37项测试、全站构建和本地预览通过；.qa/showcase-check.mjs覆盖四个视口/主题组合、所有图片解码、搜索、类别导航、无JS、侧栏与首页回归。公开作品链接与截图来源见设计记录及credits.json；不将本地验收写成线上已发布。
