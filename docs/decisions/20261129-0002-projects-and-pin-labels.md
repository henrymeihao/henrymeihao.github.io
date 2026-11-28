---
time: 2026-11-29T00:02+08:00
kind: decision
paths: [scripts/projects.mjs, scripts/templates.mjs, scripts/build.mjs, scripts/feed.mjs, src/assets/style.css, tests/templates.test.mjs, tests/feed.test.mjs, README.md, AGENTS.md, docs/implementation.md]
relates: [20261128-2357-pinned-home-feed, 20261116-1130-standalone-guestbook-page]
---

# 独立项目页与置顶标记

## 触发与问题
用户要求“给我把左边增加一个【项目】的按钮，在这个新页面里面，展示我的build的项目”，随后补充“三篇置顶要标记一下置顶”。文章分类无法替代独立的作品展示入口，首页置顶排序也需要可见解释。

## 决定
全站侧栏在文章和关于之间增加项目，打开静态 /projects/，当前路线有选中状态。页面沿用博客单列阅读布局，以类型、名称、简短介绍和作品/源码/相关文章链接展示公开成果。清单由 scripts/projects.mjs 单独维护，不依赖运行时GitHub请求。来源是已有公开博文、关于页和GitHub公开仓库及README。
首批10项：Obsidian Context Bridge、Table Talk、人生模拟实验室、Photo Study Coach、照片撕纸拼贴、Pixel-safe Image Compositor、米勒星球、鲸鱼、鲲鹏、NOVA TERRA。共享记忆与上下文桥作为一个项目，关联两篇文章；文章关联只渲染仍在公开文章集合里的目标。作品按钮只为已知公开演示添加，不把安装型Skill伪装成在线应用。
构建安全清理并生成projects目录，sitemap纳入该页面（无猜测lastmod），AGENTS和README补充生成路径。项目源代码处在既有scripts排除目录中。首页三篇标题前加小号“置顶”标记，其余文章及其他页面不加。样式缓存版本同步增加。
当前事实归属 docs/implementation.md 的Project portfolio章节；本条补充前一条首页置顶决定，不改变其排序、上限、去重与搜索对齐。

## 备选及后果
只在关于页加作品链接：不满足独立页面要求。自动罗列全部GitHub仓库：包含学习资料、重复演示及不适合作品展示的内容，也增加远端依赖。每篇文章生成一个项目：同一个工程会被重复展示。采用人工维护的公开作品清单，未来新增项目需更新该清单；不自动发布私人项目。

## 验证
npm test 36项通过，覆盖全站入口、页面选中、项目相关公开文章、缺失文章不生成死链、sitemap和3个置顶标记。npm run build生成36篇文章及项目页。
本地npm run preview，Playwright/Edge在1280×900和390×900实测导航进入项目、10项目、3置顶、20篇去重、选读区块消失、32px悬停对齐及无横向溢出；桌面与手机项目页截图已目视检查。5个演示链接HTTP均为200。未新增仓库依赖。
