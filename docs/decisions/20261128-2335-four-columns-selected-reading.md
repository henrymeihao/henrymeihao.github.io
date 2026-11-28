---
time: 2026-11-28T23:35+08:00
kind: reversal
paths: [scripts/content.mjs, scripts/templates.mjs, src/assets/style.css, content/posts/, tests/content.test.mjs, tests/templates.test.mjs, README.md, docs/implementation.md]
relates: [20261127-0030-five-themes-navigation, 20261110-0310-home-excerpts-reading-metadata]
---

# 四个栏目与首页三篇选读

## 触发与问题
用户要求“帮我改一下”，给出“作品与实验、技术与行业、工作与社会、生活手记”的顺序，以及“看文章需要拿出什么证据，才能把它最想说的那句话讲成立”的归栏规则。原五主题让提到 AI 的作品与行业分析边界重叠；纯时间首页不容易同时呈现创作、判断和生活经历。

## 决定
当前行为归属 docs/implementation.md 的 Sidebar category folders and selected reading 一节。本条替换上一轮五主题和文章归属，保留默认展开、会话折叠记忆、组内时间排序及文章/搜索导航。
36 篇文章按支撑核心论点的证据归栏：作品与实验 8、技术与行业 6、工作与社会 15、生活手记 7。Coding Agent 管理者一文依靠工程方法和社区实践支撑判断，归技术与行业；阿里 Last Day 及生活、电影和游戏感悟归生活手记；离职职业判断与制度议题归工作与社会。所有源稿除 category 外保持不变。
首页增加轻量选读导航，仅三个标题链接：共享工作记忆、通用/专业 Agent、回北京一个月，按用户指定顺序。继续在下面显示原有最新 20 篇节选，不从时间流里移除选读文章。配置是 templates.mjs 的 selectedSlugs；只渲染实际存在的文章，无可用文章不渲染空栏。样式用现有字体、颜色和分隔线；缓存版本同步更新。

## 放弃的备选与后果
保留五主题：未解决以 AI 关键词归类的重叠。增加大卡片、人物介绍或推荐理由：超出用户“很轻的选读，只放三篇”的要求；用三个原始标题即可表达动作、问题和经历。选读会与时间流重复出现同一篇文章，换来完整时间顺序和稳定上限；选文需要手动维护。

## 验证
npm test：35 项通过，覆盖四栏顺序、选读顺序/转义/缺失选文、选读位于文章流前、最新文章顺序及上限不变、文章页和归档页无选读。
npm run build：生成 36 篇及完整站点；逐篇与 Git HEAD 对比，只有 category 改动。
npm run preview + .qa/check.mjs：Edge 1280×900 和 390×900 实测四栏、三篇顺序、20 篇时间流、选读跳转、无横向溢出、搜索 Obsidian 三条结果及关闭按钮；截图已目视核验。自动 Escape 关闭检查未通过（原搜索脚本未改），改用关闭按钮验证本轮导航不受影响；不宣称已修复该既有问题。未添加仓库依赖。
