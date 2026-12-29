import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projectCatalog } from '../scripts/projects.mjs';
import { home, writing, article, about, guestbook, searchIndex, shiftHeadings, site, pinnedSlugs, projects } from '../scripts/templates.mjs';

const make = n => Array.from({length: n}, (_, i) => ({title:`文章${i}`, slug:`post-${i}`, date:'2026-10-27', category:'社会与思想', summary:'摘要', excerpt:'正文开头节选。', wordCount:1350, minutes:3, tags:[], html:'<h2>小节</h2><p>正文后半部分</p>'}));

test('sidebar groups articles into category folders, all open', () => {
  const posts = make(4);
  const categoryOrder = ['作品与实验', 'AI 与工作', '社会与思想', '生活与漫游'];
  posts.forEach((post, i) => { post.category = categoryOrder[i]; });
  const folders = html => [...html.matchAll(/<details class="sidebar-folder" data-category="([^"]+)"( open)?>/g)].map(m => m[1].replaceAll('&amp;', '&') + (m[2] ? ':open' : ''));
  assert.deepEqual(folders(home(posts)), categoryOrder.map(c => `${c}:open`));
  assert.deepEqual(folders(article(posts[0], posts)), categoryOrder.map(c => `${c}:open`));
  assert.equal((home(posts).match(/<span class="folder-count">1<\/span>/g) || []).length, 4);
});
test('sidebar keeps primary navigation fixed, pins category headings, and reveals long article titles on hover', () => {
  const html = article(make(1)[0], make(1));
  assert.match(html, /title="文章0"/);
  assert.ok(html.includes('<span class="article-nav-title"><span>文章0</span></span>'));
  assert.ok(html.indexOf('<nav class="primary-nav"') < html.indexOf('<div class="sidebar-scroll">'));
  assert.doesNotMatch(html, /class="article-dot"/);
  const css = readFileSync(new URL('../src/assets/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.primary-nav a \{[^}]*font-size:14px[^}]*font-weight:500/);
  assert.match(css, /\.primary-nav \{[^}]*gap:3px[^}]*padding:8px 12px 18px/);
  assert.match(css, /\.primary-nav a \{[^}]*padding:5px 10px[^}]*min-height:32px/);
  assert.match(css, /\.sidebar-scroll \{[^}]*padding:0 12px 20px/);
  assert.match(css, /#sidebar \{[^}]*height:100vh[^}]*height:100dvh[^}]*max-height:100dvh[^}]*overflow:hidden/);
  assert.match(css, /\.sidebar-scroll \{[^}]*min-height:0[^}]*flex:1[^}]*overflow-y:auto/);
  assert.match(css, /\.sidebar-bottom \{[^}]*flex-shrink:0/);
  assert.match(css, /\.sidebar-articles \{[^}]*margin:0[^}]*padding:0/);
  assert.match(css, /\.sidebar-folder > summary \{[^}]*font-size:12px[^}]*font-weight:600/);
  assert.match(css, /\.article-nav-link \{[^}]*min-height:30px[^}]*font-size:13px[^}]*font-weight:400/);
  assert.match(css, /\.article-nav-title \{[^}]*text-overflow:ellipsis/);
  assert.match(css, /\.sidebar-folder > summary \{[^}]*position:sticky[^}]*top:0/);
  assert.match(css, /\.article-nav-title\.is-overflowing > span \{[^}]*width:max-content/);
  assert.match(css, /\.article-nav-link:hover \.article-nav-title\.is-overflowing > span[^}]*animation:sidebar-title-marquee var\(--marquee-duration,3s\) linear \.35s 1 normal forwards/);
  assert.doesNotMatch(css, /sidebar-title-marquee[^}]*infinite|sidebar-title-marquee[^}]*alternate/);
  assert.match(css, /\.sidebar-folder > summary \{[^}]*width:100%[^}]*padding:5px 10px[^}]*color:var\(--muted\)/);
  assert.match(css, /\.sidebar-folder nav \{[^}]*gap:1px[^}]*margin:1px 0 0/);
  assert.match(css, /\.folder-count \{[^}]*margin-left:auto[^}]*tabular-nums/);
  assert.match(html, /style\.css\?v=20261229-1/);
  const app = readFileSync(new URL('../src/assets/app.js', import.meta.url), 'utf8');
  assert.match(app, /text\.scrollWidth-viewport\.clientWidth/);
  assert.match(app, /setProperty\('--marquee-duration',\(distance\/28\)\+'s'\)/);
  assert.match(app, /ResizeObserver/);
  assert.match(app, /is-overflowing/);
  assert.match(app, /sessionStorage\.removeItem\('meihao-sidebar-scroll'\)/);
  assert.match(app, /scrollArea\.scrollTop=0/);
  assert.doesNotMatch(app, /sessionStorage\.setItem\('meihao-sidebar-scroll'/);
  assert.match(html, /app\.js\?v=20261229-1/);
});
test('article toolbar shows only the escaped title without a dropdown article switcher', () => {
  const posts = make(2);
  posts[0].title = '标题 <测试> & 展示';
  const html = article(posts[0], posts);
  assert.match(html, /<header class="page-toolbar"><span class="page-name">标题 &lt;测试&gt; &amp; 展示<\/span><\/header>/);
  assert.doesNotMatch(html, /class="title-menu"|aria-label="切换文章"/);
  const css = readFileSync(new URL('../src/assets/style.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /\.title-menu/);
  assert.match(css, /\.page-name \{[^}]*overflow:hidden[^}]*text-overflow:ellipsis[^}]*white-space:nowrap/);
  assert.match(css, /html\[data-sidebar\] \.page-toolbar:not\(\.title-shown\) \.page-name \{ opacity:0; visibility:hidden; \}/);
  const app = readFileSync(new URL('../src/assets/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /title-menu|titleMenu/);
});
test('headings inside articles move down one level and stop at h6', () => {
  assert.equal(shiftHeadings('<h1>a</h1><h2 id="x">b</h2><h6>c</h6><p>h2</p>'), '<h2>a</h2><h3 id="x">b</h3><h6>c</h6><p>h2</p>');
});
test('home shows escaped excerpts and full-article links; article pages retain full text', () => {
  const posts = make(2);
  posts[0].excerpt = '节选含 <标签> & 文字。';
  const html = home(posts);
  assert.equal((html.match(/<h2 class="flow-heading">/g) || []).length, 2);
  assert.match(html, /节选含 &lt;标签&gt; &amp; 文字。/);
  assert.doesNotMatch(html, /正文后半部分|<h2>小节/);
  assert.equal((html.match(/>阅读全文 →<\/a>/g) || []).length, 2);
  assert.match(html, /href="\/writing\/post-0\/" aria-label="阅读全文：文章0"/);
  assert.match(article(posts[0], posts), /<h2>小节<\/h2><p>正文后半部分<\/p>/);
  for (const output of [html, article(posts[0], posts)]) {
    assert.match(output, /1,350 字/);
    assert.match(output, /预计阅读 3 分钟/);
  }
});
test('home feed shows at most homeLimit articles and links to the rest', () => {
  const many = home(make(site.homeLimit + 3));
  assert.equal((many.match(/<article class="flow-article"/g) || []).length, site.homeLimit);
  assert.match(many, /更早的文章/);
  const few = home(make(3));
  assert.equal((few.match(/<article class="flow-article"/g) || []).length, 3);
  assert.doesNotMatch(few, /更早的文章/);
});
test('article body text is in search.json, not in every page', () => {
  const posts = make(2);
  posts[1].html = '<p>只在第二篇正文里的词</p>';
  assert.doesNotMatch(article(posts[0], posts), /只在第二篇正文里的词/);
  assert.match(JSON.parse(searchIndex(posts))['/writing/post-1/'], /只在第二篇正文里的词/);
});
test('article pages carry share image and BlogPosting data that cannot break out of the script', () => {
  const [post] = make(1);
  post.title = '</script><b>标题';
  const html = article(post, [post]);
  assert.match(html, /<meta property="og:image" content="https:\/\/henrymeihao\.github\.io\/assets\/og-cover\.png">/);
  assert.match(html, /<meta property="article:published_time" content="2026-10-27T00:00:00\+08:00">/);
  const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1];
  assert.doesNotMatch(ld, /</);
  const data = JSON.parse(ld);
  assert.equal(data['@type'], 'BlogPosting');
  assert.equal(data.headline, '</script><b>标题');
  assert.equal(data.datePublished, '2026-10-27T00:00:00+08:00');
});
test('an article with its own cover uses it for the share card and BlogPosting image', () => {
  const [post] = make(1);
  post.cover = {path:'/assets/posts/post-0/wave.jpg', width:1200, height:675, alt:'海上的 "巨浪"'};
  const html = article(post, [post]);
  assert.match(html, /<meta property="og:image" content="https:\/\/henrymeihao\.github\.io\/assets\/posts\/post-0\/wave\.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="675"><meta property="og:image:alt" content="海上的 &quot;巨浪&quot;">/);
  assert.equal(JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]).image, 'https://henrymeihao.github.io/assets/posts/post-0/wave.jpg');
  assert.match(home([post]), /og-cover\.png/);
});
test('home has a descriptive document title', () => {
  assert.match(home(make(1)), /<title>Henry Mei · 关于 AI、产品与生活的个人写作<\/title>/);
  assert.match(home(make(1)), /<link rel="apple-touch-icon" href="\/assets\/apple-touch-icon\.png">/);
});
test('analytics scripts and the footer visit count appear only when configured', () => {
  const [post] = make(1);
  const thirdParty = /goatcounter|cloudflareinsights/;
  const saved = {...site.analytics};
  try {
    Object.assign(site.analytics, {goatcounter:'', cloudflareToken:''});
    assert.doesNotMatch(home([post]), thirdParty);
    Object.assign(site.analytics, {goatcounter:'example', cloudflareToken:'abc123'});
    for (const html of [home([post]), article(post, [post])]) {
      assert.match(html, /<footer class="footer">© \d{4} <a href="https:\/\/github\.com\/henrymeihao"[^>]*>Henry Mei<\/a> · All rights reserved<span class="visit-count" data-visit-count="https:\/\/example\.goatcounter\.com\/counter\/TOTAL\.json" hidden><\/span><\/footer>/);
      assert.match(html, /<script data-goatcounter="https:\/\/example\.goatcounter\.com\/count" async src="\/assets\/goatcounter-count\.js\?v=478f026"><\/script>/);
      assert.match(html, /data-cf-beacon="\{&quot;token&quot;:&quot;abc123&quot;\}"/);
    }
  } finally {
    Object.assign(site.analytics, saved);
  }
});
test('about, article and guestbook pages carry hidden comment threads, and every sidebar links to the guestbook page, only when configured', () => {
  const [post] = make(1);
  const saved = {...site.guestbook};
  try {
    Object.assign(site.guestbook, {url:'https://example.supabase.co', key:'sb_publishable_test'});
    const thread = (html, id, page, extra='') => assert.match(html, new RegExp(`<section class="comments${extra ? ' comments-all' : ''}" id="${id}" aria-labelledby="${id}-title" data-comments="https://example\\.supabase\\.co" data-comments-key="sb_publishable_test" data-comments-page="${page}"${extra} hidden>`));
    thread(about([post]), 'comments', '/about/');
    thread(article(post, [post]), 'comments', '/writing/post-0/');
    const sources = ' data-comments-sources="\\{&quot;/guestbook/&quot;:&quot;留言板&quot;,&quot;/about/&quot;:&quot;关于&quot;,&quot;/writing/post-0/&quot;:&quot;《文章0》&quot;\\}"';
    thread(guestbook([post]), 'guestbook', '/guestbook/', sources);
    assert.match(guestbook([post]), /<h1 id="guestbook-title">留言板<\/h1>/);
    assert.match(about([post]), /<p class="comments-intro">所有留言都会汇集到<a href="\/guestbook\/">留言板<\/a>。<\/p>/);
    for(const html of [about([post]),article(post,[post]),guestbook([post])]){
      assert.match(html, /class="comments-load-status" role="status"/);
      assert.match(html, /class="comments-retry" type="button" hidden>重新加载留言/);
    }
    assert.match(article(post, [post]), /<\/article><section class="comments"/);
    for (const html of [home([post]), article(post, [post]), about([post])]) assert.match(html, /<a href="\/guestbook\/" >/);
    assert.match(guestbook([post]), /<a href="\/guestbook\/" aria-current="page">/);
    assert.doesNotMatch(home([post]), /data-comments=/);
    Object.assign(site.guestbook, {url:'', key:''});
    assert.doesNotMatch(about([post]) + article(post, [post]), /data-comments|\/guestbook\//);
    assert.doesNotMatch(guestbook([post]), /data-comments/);
  } finally {
    Object.assign(site.guestbook, saved);
  }
});
test('the article index offers a search field instead of opening the search dialog on arrival', () => {
  assert.match(writing(make(2)), /<button type="button" class="search-launch" data-open-search hidden><svg[^>]*>.*?<\/svg><span>搜索标题、正文或标签<\/span><kbd aria-hidden="true">⌘ K<\/kbd><\/button>/);
});
test('search result rows show article titles without a misleading info icon', () => {
  const html = writing(make(2));
  assert.match(html, /<a class="search-result"[^>]*><span class="result-title">文章0<\/span>/);
  assert.doesNotMatch(html, /<a class="search-result"[^>]*><svg/);
  const css = readFileSync(new URL('../src/assets/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.search-result > svg\s*\{\s*display:\s*none/);
});

test('articles with four or more sections list them under the title; shorter ones do not', () => {
  const [post] = make(1);
  post.toc = [1,2,3,4].map(n => ({id:`section-${n}`, text:`第 ${n} 节 <b>`}));
  const long = article(post, [post]);
  assert.match(long, /<\/div><nav class="toc" aria-labelledby="toc-title"><p id="toc-title">目录<\/p><ol><li><a href="#section-1">第 1 节 &lt;b&gt;<\/a><\/li>/);
  assert.equal((long.match(/<li><a href="#section-/g) || []).length, 4);
  post.toc = post.toc.slice(0, 3);
  assert.doesNotMatch(article(post, [post]), /class="toc"/);
  assert.match(article(post, [post]), /<p class="article-next">喜欢这篇的话，可以用 <a href="\/feed\.xml">RSS<\/a> 订阅新文章/);
});


test('home pins three articles in the feed without duplicates and preserves the remaining order', () => {
  const posts = make(site.homeLimit + 3);
  pinnedSlugs.forEach((slug, i) => { posts[i + 5].slug = slug; });
  const ids = html => [...html.matchAll(/<article class="flow-article" id="([^"]+)"/g)].map(m => m[1]);
  const html = home(posts);
  const expected = [...pinnedSlugs, ...posts.filter(p => !pinnedSlugs.includes(p.slug)).map(p => p.slug)].slice(0, site.homeLimit);
  assert.deepEqual(ids(html), expected);
  assert.equal((html.match(/class="pin-label">置顶/g) || []).length, 3);
  assert.doesNotMatch(writing(posts), /class="pin-label"/);
  assert.equal(new Set(ids(html)).size, site.homeLimit);
  assert.match(html, /更早的文章/);
  assert.doesNotMatch(html, /selected-reading|selected-title|>选读</);
  assert.deepEqual(ids(home([posts[6], posts[0]])), [posts[6].slug, posts[0].slug]);
  assert.deepEqual(ids(home([])), []);
  assert.ok(writing(posts).indexOf('/writing/post-0/') < writing(posts).indexOf(`/writing/${pinnedSlugs[0]}/`));
});


test('projects have a dedicated page, global navigation and related published writing', () => {
  const posts = make(1);
  posts[0].slug = 'chatgpt-codex-shared-work-memory';
  posts[0].title = '共享 <工作> & 记忆';
  const html = projects(posts);
  assert.match(html, /<link rel="canonical" href="https:\/\/henrymeihao.github.io\/projects\/">/);
  assert.match(html, /href="\/projects\/" aria-current="page"/);
  assert.equal((html.match(/class="project-item /g) || []).length, 13);
  assert.match(html, /id="qq-mail-mcp"/);
  assert.match(html, /id="sms-mcp"/);
  assert.match(html, /href="\/writing\/chatgpt-codex-shared-work-memory\/">共享 &lt;工作&gt; &amp; 记忆/);
  assert.doesNotMatch(html, /href="\/writing\/obsidian-chatgpt-context-bridge\/"/);
  assert.match(html, /https:\/\/henrymeihao.github.io\/table-talk-web\//);
  assert.match(home(posts), /href="\/projects\/"/);
  assert.match(article(posts[0], posts), /href="\/projects\/"/);
});


test('portfolio highlights six curated builds in two sections and folds earlier experiments into an archive', () => {
  const posts = make(1);
  const html = projects(posts);
  assert.deepEqual(projectCatalog.filter(p=>p.featured).map(p=>p.id), ['context-bridge','qq-mail-mcp','sms-mcp','table-talk','code2video','life-simulation']);
  assert.equal((html.match(/class="project-item project-featured/g) || []).length, 6);
  assert.equal((html.match(/class="project-item project-compact"/g) || []).length, 7);
  assert.match(html, /<h2 id="band-ai-infra">个人 AI 基础设施<\/h2>/);
  assert.match(html, /<h2 id="band-interactive">交互作品与代码影像<\/h2>/);
  assert.match(html, /<details class="project-archive"><summary><span>更多实验与开源贡献<\/span><span class="archive-count">7<\/span><\/summary>/);
  assert.equal((html.match(/class="work-image"/g) || []).length, 4);
  for (const slug of ['miller-planet-js','kujira-js','kunpeng-js']) {
    assert.match(html, new RegExp(`href="https://henrymeihao.github.io/${slug}/"`));
    assert.match(html, new RegExp(`href="https://github.com/henrymeihao/${slug}"`));
  }
  assert.doesNotMatch(html, /class="sidebar-articles"/);
  assert.doesNotMatch(html, /project-categories|project-type|project-group|project-detail|project-stack|>难点<|>实现</);
  assert.match(html, /class="search-dialog"/);
  assert.match(home(posts), /class="sidebar-articles"/);
  assert.match(html, /property="og:image" content="https:\/\/henrymeihao.github.io\/assets\/projects\/og-projects.png"/);
  assert.match(html, /暂无公开成品图/);
  assert.match(html, /Alexander Shustov/);
  for (const p of projectCatalog) {
    assert.ok(p.description && p.result && p.image && p.alt && p.caption);
  }
  assert.equal(new Set(projectCatalog.map(p=>p.id)).size, projectCatalog.length);
});


test('projects link directly to useful examples and disclose reproducible proof and contribution scope', () => {
  const html = projects([]);
  assert.match(html, /table-talk-web\/cafe.html/);
  assert.match(html, /life-simulation-lab\/B_country.html/);
  assert.match(html, /ai-video-without-drawing-a-frame\/video.mp4/);
  assert.match(html, /id="verify-protected-region"/);
  assert.match(html, /28,944 个像素/);
  assert.match(html, /程序构造/);
  assert.match(html, /pixel-check\/before.json/);
  assert.match(html, /pixel-check\/after.json/);
  assert.match(html, /Edward-lyz\/codex-mixin\/pull\/230/);
  assert.match(html, /KKKKhazix\/AIHOT\/pull\/323/);
  assert.match(html, /非整站作品/);
});
