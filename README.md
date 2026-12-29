# MEIHAO · 个人博客

线上地址：https://henrymeihao.github.io/

静态个人博客，Node.js 构建，GitHub Pages 从 `main` 分支根目录发布。无第三方字体。访问统计用 GoatCounter 和 Cloudflare Web Analytics，见下文「访问统计」。旧文章已从当前网站移除，可通过 Git 历史恢复。

## 发一篇文章

私密草稿继续放在 Obsidian。**这是公开仓库，不要把私人内容作为草稿提交到这里**，`published: false` 只是不生成网页，不能隐藏 GitHub 中的源文件。

1. 选好要公开的文章后，放入 `content/posts/英文短名.md`。
2. 添加以下开头，正文使用普通 Markdown：

```markdown
---
title: 你的文章标题
date: 2026-10-27
time: "15:30"
slug: your-article-slug
category: 工作与社会
summary: 用一两句话介绍这篇文章。
tags: [AI, 产品]
published: true
---

这里写正文。
```

`summary` 会作为搜索引擎和分享卡片里的描述，建议每篇都写；不写时取正文开头一段（120 字内，在句号处截断）。分享卡片默认用全站封面 `og-cover.png`；想让某篇用自己的图，在开头加可选的 `cover`，图片放在 `src/assets/posts/英文短名/` 下：

```yaml
cover:
  path: /assets/posts/your-article-slug/cover.jpg
  width: 1200
  height: 675
  alt: 图片内容的一句话描述
```

四项都要写，路径只能指向 `/assets/` 下的 jpg 或 png，文件不存在时构建失败。`slug` 只能用小写英文字母、数字和连字符。`category` 决定文章在侧栏哪个文件夹里，必须是 `作品与实验`、`技术与行业`、`工作与社会`、`生活手记` 之一，不填或填错会构建失败；要增减文件夹，改 `scripts/content.mjs` 里的 `categories`。文章发布后尽量保留 slug，避免链接变化。日期填写实际发布日期。同一天发布多篇时，用可选的 `time: "HH:MM"` 写上发布时间，晚发的排在前面；不写按 00:00 算，时间相同再按 slug 排序。只有 `published: true` 的文章会生成；首页把三篇文章按 `scripts/templates.mjs` 的 `pinnedSlugs` 顺序置顶并显示「置顶」标记，其余按日期倒序排列，共展示最多 20 篇文章的开头节选（置顶文章不重复出现）（最多约 260 字符，尽量在句末截断），点击「阅读全文」进入文章页（上限是 `scripts/templates.mjs` 里的 `site.homeLimit`，更早的文章从侧栏、搜索和 `/writing/` 进入）。首页和文章页的标题下显示字数和预计阅读时间：中文单字、英文单词及数字串各计一个单位，不计标点和空白，按每分钟约 450 字估算，至少 1 分钟。文章标题在滚动时吸顶，由下一篇自然接替。左上角按钮展开导航侧栏；「文章」进入首页文章流，旁边的放大镜图标打开搜索。

3. 在仓库目录执行：

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

浏览 `http://127.0.0.1:4173` 检查后停止预览。提交文章和重新生成的页面，再推送到 `main`：

```powershell
git status --short
git add content/posts src/assets/diagrams index.html writing about guestbook assets 404.html feed.xml sitemap.xml robots.txt search.json
git commit -m "Publish new writing"
git push origin main
```

GitHub Pages 会自动发布这次提交。修改文章后也需要重新 build。删除文章源文件后重新 build，会同时移除旧文章页面。

## 修改样式和介绍

正文支持 Mermaid fenced code blocks：构建时用无头 Chromium 把每张图渲染成 SVG，存到 `src/assets/diagrams/`（文件名是图表源码、渲染设置和 Mermaid 版本的哈希），文章里换成懒加载的图片，读者不需要下载 Mermaid 脚本。已经渲染过的图直接复用，只有新增或改过的图才会启动浏览器；第一次在新电脑上渲染前运行一次 `npx playwright install chromium`。不再使用的 SVG 会在构建时删除。`src/assets/diagrams/` 由构建维护，和页面一起提交，不手改。发布以选定的原稿为准，不替换配图或删改图表。

- `src/assets/style.css`：主题与响应式样式。
- `src/assets/app.js`：主题切换、文章搜索（正文索引在构建生成的 `search.json`，首次打开搜索时加载；`/writing/` 进入时不自动弹出，点页面上的搜索框、侧栏「搜索文章」或按 ⌘K / Ctrl+K 打开）。
- `src/assets/og-cover.png`：分享卡片封面图（1200×630）。
- `scripts/templates.mjs`：页面布局、首页与关于页文字。
- `scripts/content.mjs`：文章读取和校验。
- `scripts/build.mjs`：生成页面与 RSS。

改完后运行 `npm.cmd test` 和 `npm.cmd run build`，将源码与生成页面一起提交。不要只改根目录的生成文件，下次构建会覆盖它。

生成器只清理 `writing/`、`about/`、`guestbook/`、`assets/` 四个输出目录；不要在这些目录保存源稿。

## 访问统计

统计配置在 `scripts/templates.mjs` 的 `site.analytics`：

- `goatcounter`：GoatCounter 站点代码（`代码.goatcounter.com` 里的“代码”）。填写后每个页面加载 GoatCounter 计数脚本，脚注显示「© 年份 Henry Mei · All rights reserved · N visits」，名字链接到 GitHub，N 是全站总访问数（GoatCounter 的 visits：同一人 8 小时内重复打开同一页只算一次），来自 `https://代码.goatcounter.com/counter/TOTAL.json`。GoatCounter 的 Settings 里要勾选 “Allow adding visitor counts on your website”，否则取不到数字，脚注只显示版权。总数最多缓存 4 小时，新访问不会立刻体现。
- `cloudflareToken`：Cloudflare Web Analytics 的站点 token（JS snippet 里 `data-cf-beacon` 的 `token`）。填写后加载 Cloudflare 统计脚本，数据只在 Cloudflare 控制台查看。

留空的服务不会出现在页面里。本地预览（127.0.0.1）不计入 GoatCounter。

GoatCounter 的计数脚本放在本站 `src/assets/goatcounter-count.js`，是官方 `count.js` 在 commit 478f026 时的原样副本，因为官方脚本地址 `gc.zgo.at` 在国内网络下打不开。升级时从 GoatCounter 仓库重新复制，并同步改 `scripts/templates.mjs` 里的 `?v=`。

## 留言板与文章评论

侧栏「留言板」进入独立页面 `/guestbook/`：可以直接留言，下面按时间倒序列出全站最新 100 条留言，每条右侧标明来源（留言板、关于，或《文章标题》，点击跳到那里的留言区；文章已下线时显示「已下线的文章」）。关于页底部和每篇文章「接着读」之后也各有留言区，只显示本页的留言。三处共用 Supabase 项目 henrymeihao-blog 的 `comments` 表，用 `page` 列区分（留言板是 `/guestbook/`，关于页是 `/about/`，文章是 `/writing/英文短名/`）。项目地址和公开的 publishable key 在 `scripts/templates.mjs` 的 `site.guestbook`；两项留空就不生成留言板页，也不显示留言区和侧栏入口。数据库结构、权限和限流写在 `supabase/comments.sql`，在新项目的 SQL Editor 运行一次即可重建。

- 输入框仿照 Claude 的消息框：电脑上 Enter 发送、Shift + Enter 换行；手机上 Enter 换行，用右下角按钮发送。
- 隐藏一条：Supabase 控制台 → Table Editor → `comments`，把那一行的 `hidden` 改成 `true`。
- 限制：内容最多 500 字，名字最多 24 字；同一 IP 10 分钟全站最多 5 条，全站 1 分钟最多 20 条。
- 文章改了 slug，旧评论不会跟过去，需要在 Table Editor 里改 `page`。
- 留言区在 JavaScript 初始化后显示；加载失败或超过 12 秒会提示并提供「重新加载留言」。发送失败保留输入内容，不自动重发。
- Supabase 免费项目连续一周没有请求会被暂停，暂停后需要到控制台恢复。

## 阅读界面

侧栏逐篇列出文章，点击进入独立文章页，不使用首页锚点。桌面端记住侧栏的展开状态，手机端默认收起。独立文章页顶部固定标题栏，滚动过主标题后显示当前文章标题；正文底部可复制文章链接。首页显示文章节选；文章页和 RSS 保留全文。

归栏规则：看文章需要拿出什么证据，才能把它最想说的那句话讲成立。作品与实验以做出的产品及过程为证据；技术与行业解释技术或行业变化；工作与社会讨论职业、公司和制度；生活手记记录亲历、细节及作品带来的感受。Table Talk 归作品与实验，《阿里 Last Day》归生活手记，《进大厂是为了出大厂》归工作与社会。

左侧「项目」进入 `/projects/`。Context Bridge、Table Talk 和 Code2Video 作为重点项目，其他作品直接接在后面，不加分类标题。Code2Video 收录米勒星球、鲸鱼、鲲鹏和代码科普动画，保留现有播放、源码或制作文章入口。项目页隐藏文章目录，仍可全文搜索。

`scripts/projects.mjs` 的 `projectCatalog` 维护项目的封面、用途介绍、产出、源码、演示与相关文章；`featured` 决定重点展示，`works` 保存系列作品。文章关联只显示已经发布且仍存在的文章。封面用真实作品截图，结构/流程图明确标注性质；资源出处与摄影署名见 `src/assets/projects/credits.json`。项目页使用独立分享封面。新增项目图片缺失时构建失败。项目与文章栏目独立，不自动罗列全部 GitHub 仓库。

项目可用 `examples` 添加直达具体体验的入口，用 `proof` 展示可复现的检查前后图与报告。当前页面还展示图片原样校验工具及已合并的 AIHOT 个人贡献；贡献不写成整站作者。示例、模拟与实际用户效果必须区分。
