import { escapeHtml as e, categories } from './content.mjs';
import { projectCatalog } from './projects.mjs';
import { relatedPosts } from './related.mjs';

export const site = {name:'Henry Mei', url:'https://henrymeihao.github.io', description:'关于 AI、产品与生活的个人写作。', homeLimit:20, analytics:{goatcounter:'henrymeihao', cloudflareToken:'5486565d02e142088d55a0a4db1911b6'}, guestbook:{url:'https://hrjwekhotmpiarvkryli.supabase.co', key:'sb_publishable_CMID56hajLRUG7uk8u7Qpw_TEc_-oXB'}, cover:{path:'/assets/og-cover.png', width:1200, height:630, alt:'Henry Mei：关于 AI、产品与生活的个人写作'}};
const aboutDescription = '梅皓（Henry Mei）的个人博客。全栈工程师，在北京开发 C 端 Agent 应用，也写文章：AI 如何改变工作、收入分配与普通人的生活。';
// "<" is escaped so article text can never close the surrounding <script>.
const jsonLd = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g,'\\u003c')}</script>`;
const icon = body => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  panel: icon('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>'),
  projects: icon('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
  home: icon('<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>'),
  search: icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>'),
  about: icon('<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>'),
  guestbook: icon('<path d="M4 5h16v11H9l-5 4Z"/>'),
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>',
  down: icon('<path d="m7 10 5 5 5-5"/>'),
  caret: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9.5h10l-5 6z" fill="currentColor"/></svg>',
  sun: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'),
  link: icon('<path d="m10 13 4-4m-6 6-2 2a3.5 3.5 0 0 1-5-5l5-5a3.5 3.5 0 0 1 5 0m2 1 2-2a3.5 3.5 0 0 1 5 5l-5 5a3.5 3.5 0 0 1-5 0"/>'),
  close: icon('<path d="m6 6 12 12M6 18 18 6"/>'),
};
const articleLinks = (posts,path) => posts.map(p=>`<a class="article-nav-link" href="/writing/${p.slug}/" title="${e(p.title)}" ${path===`/writing/${p.slug}/`?'aria-current="page"':''}><span class="article-nav-title"><span>${e(p.title)}</span></span></a>`).join('');
// One collapsible folder per category, all open by default.
function articleFolders(posts,path) {
  return categories.map(c=>[c, posts.filter(p=>p.category===c)]).filter(([,items])=>items.length)
    .map(([c,items])=>`<details class="sidebar-folder" data-category="${e(c)}" open><summary>${e(c)}${icons.caret}<span class="folder-count">${items.length}</span></summary><nav aria-label="${e(c)}">${articleLinks(items,path)}</nav></details>`).join('');
}

const shortSearchText = p => [p.title,p.summary,...p.tags].join(' ').toLowerCase();
// Full article text lives in /search.json and is fetched when search first opens, so every page does not carry the whole site.
export const searchIndex = posts => JSON.stringify(Object.fromEntries(posts.map(p => [`/writing/${p.slug}/`, [shortSearchText(p), p.html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').toLowerCase()].join(' ')])));
function searchDialog(posts) {
  return `<dialog class="search-dialog" aria-label="搜索文章"><div class="search-dialog-header">${icons.search}<input id="dialog-search" type="search" role="combobox" aria-label="搜索文章" aria-autocomplete="list" aria-expanded="true" aria-controls="search-results" placeholder="搜索文章…" autocomplete="off"><button class="search-close icon-button" type="button" aria-label="关闭搜索">${icons.close}</button></div><div class="search-dialog-body"><p class="search-caption" id="search-caption" role="status">全部文章</p><div id="search-results" role="listbox" aria-label="搜索结果">${posts.map((p,i)=>`<a class="search-result" id="search-result-${i}" role="option" aria-selected="false" href="/writing/${p.slug}/" data-search="${e(shortSearchText(p))}"><span class="result-title">${e(p.title)}</span><time datetime="${p.date}">${p.date.replaceAll('-','.')}</time><span class="result-enter" aria-hidden="true">↵</span></a>`).join('')}</div><p class="search-no-results" hidden>没有找到相关文章，试试其他关键词。</p></div></dialog>`;
}

// Both services are optional: an empty code or token leaves the page free of third-party scripts.
// GoatCounter's count.js is self-hosted (copied from arp242/goatcounter@478f026) because gc.zgo.at is unreachable from some networks in China.
// The site-wide total is filled in by app.js and stays hidden if GoatCounter cannot be reached.
const visitCount = ({goatcounter}) => goatcounter ? `<span class="visit-count" data-visit-count="https://${goatcounter}.goatcounter.com/counter/TOTAL.json" hidden></span>` : '';
const analyticsScripts = ({goatcounter, cloudflareToken}) =>
  (goatcounter ? `<script data-goatcounter="https://${goatcounter}.goatcounter.com/count" async src="/assets/goatcounter-count.js?v=478f026"></script>` : '')
  + (cloudflareToken ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon="${e(JSON.stringify({token:cloudflareToken}))}"></script>` : '');

export function page({title,fullTitle,description=site.description,path='/',body,posts=[],articlePage=false,extraHead='',cover=site.cover,showArticleDirectory=true}) {
  const docTitle = fullTitle ?? `${title} · ${site.name}`;
  const topTitle = articlePage
    ? `<details class="title-menu"><summary><span>${e(title)}</span>${icons.down}</summary><nav aria-label="切换文章">${articleLinks(posts,path)}</nav></details>`
    : `<span class="page-name">${e(title)}</span>`;
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="theme-color" content="#ffffff"><title>${e(docTitle)}</title><meta name="description" content="${e(description)}">${path==='/'?'<meta name="google-site-verification" content="pNl9CRGlbQQ-jaw6VvUhfSV16C0Gmget6plpoohn-XU"><meta name="msvalidate.01" content="2DD35EA6E55AE5C29D97A06259947719">':''}<link rel="canonical" href="${site.url}${path}"><meta property="og:type" content="${articlePage?'article':'website'}"><meta property="og:site_name" content="${e(site.name)}"><meta property="og:title" content="${e(docTitle)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${site.url}${path}"><meta property="og:image" content="${site.url}${cover.path}"><meta property="og:image:width" content="${cover.width}"><meta property="og:image:height" content="${cover.height}"><meta property="og:image:alt" content="${e(cover.alt)}"><meta property="og:locale" content="zh_CN"><meta name="twitter:card" content="summary_large_image">${extraHead}<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="alternate" type="application/rss+xml" title="${e(site.name)} 的文章" href="/feed.xml"><script src="/assets/theme.js"></script><link rel="stylesheet" href="/assets/style.css?v=20261226-3"><script defer src="/assets/app.js?v=20261225-1"></script><script defer src="/assets/reading.js?v=20261028-5"></script></head>
<body class="${articlePage?'article-page':'plain-page'}${path==='/projects/'?' projects-page':''}" data-page="${path}"><a class="skip-link" href="#main">跳到内容</a>
<details class="drawer" open><summary aria-label="打开导航" aria-controls="sidebar">${icons.panel}</summary><div class="drawer-backdrop" aria-hidden="true"></div>
<aside id="sidebar" aria-label="网站导航"><div class="sidebar-head"><a class="wordmark" href="/">Henry Mei</a><button class="drawer-close icon-button" type="button" aria-label="关闭导航" hidden>${icons.panel}</button></div>
<nav class="primary-nav" aria-label="主导航"><div class="primary-nav-row"><a href="/" ${path==='/'?'aria-current="page"':''}>${icons.home}<span>文章</span></a><a class="sidebar-search" href="/writing/" data-open-search aria-label="搜索文章" title="搜索文章">${icons.search}</a></div><a href="/projects/" ${path==='/projects/'?'aria-current="page"':''}>${icons.projects}<span>项目</span></a><a href="/about/" ${path==='/about/'?'aria-current="page"':''}>${icons.about}<span>关于</span></a>${site.guestbook.url?`<a href="/guestbook/" ${path==='/guestbook/'?'aria-current="page"':''}>${icons.guestbook}<span>留言板</span></a>`:''}</nav><div class="sidebar-scroll">${showArticleDirectory?`<div class="sidebar-articles">${articleFolders(posts,path)}</div>`:''}</div>
<div class="sidebar-bottom"><a href="https://github.com/henrymeihao" target="_blank" rel="noopener noreferrer">GitHub</a><a href="/feed.xml">RSS</a><button class="theme-toggle icon-button" type="button" aria-label="切换深色模式" hidden>${icons.sun}</button></div></aside></details>
<div class="content-frame">${articlePage?`<header class="page-toolbar">${topTitle}</header>`:''}<div class="shell"><main id="main">${body}</main><footer class="footer">© ${new Date().getUTCFullYear()} <a href="https://github.com/henrymeihao" target="_blank" rel="noopener noreferrer">${e(site.name)}</a> · All rights reserved${visitCount(site.analytics)}</footer></div></div>${searchDialog(posts)}${analyticsScripts(site.analytics)}</body></html>`;
}

function related(post, posts) {
  const matches = relatedPosts(post, posts);
  if (!matches.length) return '';
  return `<nav class="related-reading" aria-label="相关阅读"><h2>接着读</h2>${matches.map(p => `<a href="/writing/${p.slug}/"><div class="related-title">${e(p.title)} <span aria-hidden="true">↗</span></div><p class="related-note">${e(p.note)}</p></a>`).join('')}</nav>`;
}
// On the home feed each article title is an <h2>, so headings inside articles move one level down.
export const shiftHeadings = html => html.replace(/<(\/?)h([1-6])(?=[\s>])/g, (_, slash, n) => `<${slash}h${Math.min(6, Number(n) + 1)}`);
// Long articles (four or more sections) get a contents list under the title.
const tableOfContents = ({toc=[]}) => toc.length >= 4 ? `<nav class="toc" aria-labelledby="toc-title"><p id="toc-title">目录</p><ol>${toc.map(s=>`<li><a href="#${s.id}">${e(s.text)}</a></li>`).join('')}</ol></nav>` : '';
// Shown where a reader finishes the article: how to follow new writing and where to reply.
const nextStep = () => `<p class="article-next">喜欢这篇的话，可以用 <a href="/feed.xml">RSS</a> 订阅新文章${site.guestbook.url?'，也欢迎在下面<a href="#comments">留言</a>聊聊':''}。</p>`;
function postMeta(post) {
  return `<div class="post-meta"><time datetime="${post.date}">${post.date.replaceAll('-','.')}</time><span>${post.wordCount.toLocaleString('zh-CN')} 字</span><span>预计阅读 ${post.minutes} 分钟</span></div>`;
}
function rows(posts,pinned=[]) {
  return posts.map(p=>`<article class="flow-article" id="${p.slug}" data-post data-search="${e(shortSearchText(p))}"><div class="flow-stick" aria-hidden="true"><div class="flow-title"><a href="/writing/${p.slug}/" tabindex="-1">${e(p.title)}</a></div></div><h2 class="flow-heading">${pinned.includes(p.slug)?'<span class="pin-label">置顶</span>':''}<a href="/writing/${p.slug}/">${e(p.title)}</a></h2>${postMeta(p)}<div class="prose"><p>${e(p.excerpt)}</p></div><a class="read-link" href="/writing/${p.slug}/" aria-label="${e(`阅读全文：${p.title}`)}">阅读全文 →</a></article>`).join('');
}
function list(posts,searchable=false,pinned=[]) {
  return `<section class="post-list" aria-label="文章列表"><h1 class="sr-only">文章</h1>${searchable?'<label class="search-label" hidden data-search-ui><span class="sr-only">搜索文章</span><input type="search" id="search" placeholder="搜索标题、摘要或标签" autocomplete="off"></label>':''}${posts.length?rows(posts,pinned):'<p class="empty-state">文章整理中。</p>'}<p class="search-empty" id="search-empty" role="status" hidden>没有找到相关文章。</p></section>`;
}
export const pinnedSlugs = ['cross-agent-personal-memory-system', '2026-away-from-the-ide', 'why-i-consistently-oppose-meritocracy'];
export function home(posts) {
  const pinned = pinnedSlugs.map(slug => posts.find(p => p.slug === slug)).filter(Boolean);
  const ordered = [...pinned, ...posts.filter(p => !pinnedSlugs.includes(p.slug))];
  const shown = ordered.slice(0, site.homeLimit);
  const more = posts.length > shown.length ? '<p class="more-posts"><a class="read-link" href="/writing/">更早的文章 →</a></p>' : '';
  return page({title:'文章',fullTitle:`${site.name} · ${site.description.replace(/。$/,'')}`,posts,body:list(shown,false,pinnedSlugs)+more});
}
const projectRepoLink = (repo, label='GitHub') => repo ? `<a href="https://github.com/henrymeihao/${e(repo)}" target="_blank" rel="noopener noreferrer">${e(label)} <span aria-hidden="true">↗</span></a>` : '';
function projectImage(project, eager=false, showCaption=false) {
  const cap = showCaption && project.caption ? `<figcaption>${project.source?`<a href="${e(project.source)}">${e(project.caption)}</a>`:e(project.caption)}</figcaption>` : '';
  return `<figure class="project-media"><a href="${e(project.image)}" target="_blank" rel="noopener" aria-label="放大：${e(project.alt)}"><img src="${e(project.image)}" alt="${e(project.alt)}" width="1200" height="750" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async"></a>${cap}</figure>`;
}
function projectLinks(project, posts) {
  const articles = (project.posts ?? []).map(slug => posts.find(p => p.slug === slug)).filter(Boolean);
  const quickExample = project.examples?.[0];
  const quickLink = quickExample ? `<a href="${e(quickExample.href)}"${quickExample.href.startsWith('http')?' target="_blank" rel="noopener noreferrer"':''}>${e(quickExample.label)} <span aria-hidden="true">${quickExample.href.startsWith('#')?'↓':'↗'}</span></a>` : '';
  return `<nav class="project-links" aria-label="${e(project.name)}的链接">${project.demo?`<a class="project-open" href="${e(project.demo)}" target="_blank" rel="noopener noreferrer">${e(project.demoLabel ?? '打开作品')} <span aria-hidden="true">↗</span></a>`:''}${quickLink}${projectRepoLink(project.repo)}</nav>${articles.length?`<div class="project-writing"><span>记录</span>${articles.map(p=>`<a href="/writing/${p.slug}/">${e(p.title)} →</a>`).join('')}</div>`:''}`;
}
function projectCard(project, posts, index) {
  const featured = Boolean(project.featured);
  const isPair = project.layout === 'pair';
  const heading = featured ? 'h3' : 'h3';
  const works = project.works?.length ? `<ul class="code2video-works" aria-label="Code2Video ${project.works.length} 部作品">${project.works.map(work=>`<li><a class="work-image" href="${e(work.demo)}" target="_blank" rel="noopener noreferrer"><img src="${e(work.image)}" alt="${e(work.alt)}" width="1200" height="675" loading="lazy" decoding="async"></a><h4>${e(work.name)}</h4><p>${e(work.note)}</p><nav aria-label="${e(work.name)}的链接"><a href="${e(work.demo)}" target="_blank" rel="noopener noreferrer">播放 ↗</a>${projectRepoLink(work.repo,'源码')}</nav></li>`).join('')}</ul>` : '';
  const proof = project.proof ? `<details class="project-proof"><summary>看一次实际检查：发现 ${project.proof.before.mismatchedPixels} 个像素改动</summary><p>${e(project.proof.note)}</p><div class="proof-images">${[['before','检查时'],['after','贴回后']].map(([key,label])=>`<figure><a href="${e(project.proof[key].image)}" target="_blank" rel="noopener"><img src="${e(project.proof[key].image)}" alt="${label}的仓库演示图" width="640" height="400" loading="lazy"></a><figcaption>${label}：${project.proof[key].mismatchedPixels} 个像素不同 · <a href="${e(project.proof[key].report)}" download>下载检查报告</a></figcaption></figure>`).join('')}</div><p>本例保护区域共 ${project.proof.protectedPixels.toLocaleString('zh-CN')} 个像素。 <a href="${e(project.proof.source)}" download="logo.png">下载原始图标</a></p></details>` : '';
  const cls = featured ? (isPair ? 'project-featured project-pair-card' : 'project-featured') : 'project-compact';
  const showCaption = !featured;
  return `<article class="project-item ${cls}" id="${e(project.id)}">${projectImage(project,index===0,showCaption)}<div class="project-info"><${heading}>${e(project.name)}</${heading}><p class="project-result">${e(project.result)}</p><p class="project-description">${e(project.description)}</p>${projectLinks(project,posts)}${proof}</div>${works}</article>`;
}
export function projects(posts=[]) {
  const aiInfra = projectCatalog.filter(p=>p.featured && p.section==='ai-infra');
  const aiHero = aiInfra.filter(p=>p.layout!=='pair').map((p,i)=>projectCard(p,posts,i)).join('');
  const aiPair = aiInfra.filter(p=>p.layout==='pair').map(p=>projectCard(p,posts,-1)).join('');
  const interactive = projectCatalog.filter(p=>p.featured && p.section==='interactive').map(p=>projectCard(p,posts,-1)).join('');
  const archived = projectCatalog.filter(p=>!p.featured);
  const archivedHtml = archived.map(p=>projectCard(p,posts,-1)).join('');
  const cover={path:'/assets/projects/og-projects.png',width:1200,height:630,alt:'Henry Mei 的项目：个人 AI 基础设施、旅行英语应用与 Code2Video 代码影像'};
  return page({title:'项目',path:'/projects/',description:'精选 6 个代表作：个人 AI 基础设施（Obsidian / QQ 邮箱 / 短信 MCP）与交互作品、代码影像，另有早期实验与开源贡献归档。',posts,showArticleDirectory:false,cover,body:`<section class="projects"><header class="projects-header"><p class="projects-kicker">SELECTED WORK</p><h1>项目</h1><p class="projects-intro">从自己的真实问题出发，精选 6 个代表作；早期小实验与开源贡献收在页底归档。</p></header><section class="project-band" aria-labelledby="band-ai-infra"><div class="project-band-head"><h2 id="band-ai-infra">个人 AI 基础设施</h2><p>跑在自己 Cloudflare 免费层的三套个人只读 MCP：笔记、邮箱、短信。</p></div><div class="project-highlights">${aiHero}${aiPair?`<div class="project-pair">${aiPair}</div>`:''}</div></section><section class="project-band" aria-labelledby="band-interactive"><div class="project-band-head"><h2 id="band-interactive">交互作品与代码影像</h2><p>可以直接打开体验的网页应用、模拟报告与纯代码渲染短片。</p></div><div class="project-highlights">${interactive}</div></section><details class="project-archive"><summary><span>更多实验与开源贡献</span><span class="archive-count">${archived.length}</span></summary><div class="project-archive-list">${archivedHtml}</div></details></section>`});
}
// The search dialog opens only when the reader asks for it; the page itself is the full article list.
export function writing(posts) { return page({title:'全部文章',path:'/writing/',description:`${site.name} 的全部 ${posts.length} 篇文章，关于 AI、产品与生活，可按标题和正文搜索。`,posts,body:`<section class="search-fallback"><h1>文章</h1><button type="button" class="search-launch" data-open-search hidden>${icons.search}<span>搜索标题、正文或标签</span><kbd aria-hidden="true">⌘ K</kbd></button><nav aria-label="全部文章">${articleLinks(posts,'/writing/')}</nav></section>`}); }
// The publishable key is meant to be public; the database only lets it read visible comments and call post_comment (supabase/comments.sql).
// The section stays hidden until app.js loads comments, so readers without JavaScript never see a form that cannot work. Once initialized, it stays visible even if loading fails.
// The composer mirrors Claude's message box: borderless textarea that grows, name field and round send button in one bar.
// With `sources` (page path → label) the thread lists comments from every page and labels each with where it was left.
function comments({url, key}, {page, id, title, level=2, intro='', empty, placeholder, sources}) {
  if (!url) return '';
  return `<section class="comments${sources?' comments-all':''}" id="${id}" aria-labelledby="${id}-title" data-comments="${e(url)}" data-comments-key="${e(key)}" data-comments-page="${e(page)}"${sources?` data-comments-sources="${e(JSON.stringify(sources))}"`:''} hidden><h${level} id="${id}-title">${title}</h${level}>${intro?`<p class="comments-intro">${intro}</p>`:''}<form class="composer"><label class="sr-only" for="${id}-content">${title}</label><textarea id="${id}-content" name="content" maxlength="500" rows="1" required placeholder="${placeholder}"></textarea><div class="composer-bar"><label class="sr-only" for="${id}-name">名字</label><input id="${id}-name" name="name" maxlength="24" placeholder="名字（选填）" autocomplete="nickname"><span class="composer-status" role="status"></span><button class="composer-send" type="submit" aria-label="发送" disabled>${icons.send}</button></div></form><p class="composer-hint">Enter 发送，Shift + Enter 换行</p><p class="comments-load-status" role="status"></p><button class="comments-retry" type="button" hidden>重新加载留言</button><ol class="comments-list" aria-label="${title}"></ol><p class="comments-empty" hidden>${empty}</p></section>`;
}
export function about(posts=[]) { return page({title:'关于',path:'/about/',description:aboutDescription,posts,body:'<section class="about"><h1>关于</h1><p>我是梅皓（Henry Mei），一名全栈工程师，现在在北京一家互联网大厂开发 C 端 Agent 应用。在此之前，我校招进入阿里巴巴，工作了两年多，负责天猫超市 C 端的前端开发。</p><p>我于 2024 年本科毕业于北京邮电大学计算机科学与技术专业，在校期间，先后在 Momenta 和微软实习。</p><h2>build</h2><p>我喜欢用 AI 把想法做成真正能用的东西，也一直在摸索怎样在开发中把 AI 用得更好。最近主要围绕个人 AI 基础设施、交互应用和代码影像折腾，完整作品放在<a href="/projects/">项目页</a>：</p><ul><li><a href="https://github.com/henrymeihao/obsidian-context-bridge" target="_blank" rel="noopener noreferrer">Obsidian Context Bridge</a>（连同 <a href="https://github.com/henrymeihao/qq-mail-mcp" target="_blank" rel="noopener noreferrer">QQ Mail MCP</a> 与 <a href="https://github.com/henrymeihao/sms-mcp" target="_blank" rel="noopener noreferrer">SMS MCP</a>）：把 Obsidian 笔记、邮箱与短信接进不同 AI 客户端的个人上下文基础设施。</li><li><a href="https://henrymeihao.github.io/table-talk-web/" target="_blank" rel="noopener noreferrer">Table Talk</a>：围绕 33 个真实旅行场景练口语接话的交互网页应用。</li><li><a href="/projects/#code2video">Code2Video</a>：不依赖视频生成模型，纯用代码写画面、镜头与声音做出的短片实验（《米勒星球的巨浪》《鲸鱼》《鲲鹏》等）。</li><li><a href="https://henrymeihao.github.io/life-simulation-lab/" target="_blank" rel="noopener noreferrer">人生模拟实验室</a>：跑了 23.5 万次模拟，看不同起点和选择在一个小世界里会带来什么。</li></ul><h2>write</h2><p>这里的文章记录我做项目的过程，以及对 AI 前沿与工作方式变化的观察。在技术之外，我也长期关注 AI 对社会的影响：它怎样改变工作、收入分配与普通人的生活；偶尔也写读书、电影和生活里的反思。</p><ul><li><a href="/writing/cross-agent-personal-memory-system/">《我把跨 Agent 的共享工作记录，做成了个人长期记忆系统》</a></li><li><a href="/writing/2026-away-from-the-ide/">《2026，我已经很久没打开 IDE 了》</a></li><li><a href="/writing/why-i-consistently-oppose-meritocracy/">《我为什么一贯反对优绩主义》</a></li><li><a href="/writing/paying-for-two-eras/">《我们正在为两个时代同时付费》</a></li></ul><p>可以在 <a href="https://github.com/henrymeihao" target="_blank" rel="noopener noreferrer">GitHub</a> 和 <a href="https://www.linkedin.com/in/henrymeihao/" target="_blank" rel="noopener noreferrer">LinkedIn</a> 找到我，也欢迎用 <a href="/feed.xml">RSS</a> 订阅更新。</p></section>'+comments(site.guestbook,{page:'/about/',id:'comments',title:'留言',intro:'所有留言都会汇集到<a href="/guestbook/">留言板</a>。',empty:'还没有留言，来做第一个吧。',placeholder:'说点什么…'})}); }
// The guestbook has its own thread (page /guestbook/) and shows every comment on the site, newest first, labelled by source.
export const commentSources = posts => ({'/guestbook/':'留言板','/about/':'关于',...Object.fromEntries(posts.map(p=>[`/writing/${p.slug}/`,`《${p.title}》`]))});
export function guestbook(posts=[]) { return page({title:'留言板',path:'/guestbook/',description:`给 ${site.name} 留言，也能看到关于页和每篇文章下的全部留言。`,posts,body:comments(site.guestbook,{page:'/guestbook/',id:'guestbook',title:'留言板',level:1,intro:'路过的朋友，留下点记录吧。关于页和每篇文章下的留言也都汇集在这里。',empty:'还没有留言，来做第一个吧。',placeholder:'说点什么…',sources:commentSources(posts)})+'<noscript><p class="comments-intro">留言板需要启用 JavaScript。</p></noscript>'}); }
export function article(post,posts=[]) {
  const url = `${site.url}/writing/${post.slug}/`;
  const published = `${post.date}T00:00:00+08:00`;
  const cover = post.cover ?? site.cover;
  const extraHead = `<meta property="article:published_time" content="${published}">${post.tags.map(t=>`<meta property="article:tag" content="${e(t)}">`).join('')}${jsonLd({'@context':'https://schema.org','@type':'BlogPosting',headline:post.title,description:post.summary,datePublished:published,inLanguage:'zh-CN',url,mainEntityOfPage:url,image:`${site.url}${cover.path}`,author:{'@type':'Person',name:site.name,url:`${site.url}/about/`},publisher:{'@type':'Person',name:site.name,url:`${site.url}/`},...(post.tags.length?{keywords:post.tags.join(', ')}:{})})}`;
  return page({title:post.title,description:post.summary,path:`/writing/${post.slug}/`,articlePage:true,posts,extraHead,cover,body:`<article class="single-article"><h1 class="article-heading">${e(post.title)}</h1>${postMeta(post)}${tableOfContents(post)}<div class="prose">${post.html}</div><div class="article-actions"><button class="copy-link icon-button" type="button" aria-label="复制文章链接" data-url="${url}" hidden>${icons.link}</button><span class="copy-status" role="status"></span></div>${nextStep()}${related(post,posts)}</article>${comments(site.guestbook,{page:`/writing/${post.slug}/`,id:'comments',title:'评论',empty:'还没有评论，来说点什么吧。',placeholder:'写下你的想法…'})}`});
}
export function notFound(posts=[]) { return page({title:'页面不存在',path:'/404.html',posts,body:'<section class="about"><h1>页面不存在</h1><p>这篇文章可能已被移除。</p><a class="read-link" href="/">← 回到文章</a></section>'}); }
