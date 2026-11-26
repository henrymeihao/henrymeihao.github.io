import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePost, collectPosts, autoSummary } from '../scripts/content.mjs';

const post = (meta = '', body = '正文。') => `---\ntitle: 测试文章\ndate: 2026-10-27\nslug: test-post\ncategory: 工作与成长\nsummary: 一篇文章。\npublished: true\n${meta}---\n${body}`;

test('only explicitly published posts are eligible', () => {
  assert.equal(parsePost('私人草稿', 'private.md'), null);
  assert.equal(parsePost(post().replace('published: true', 'published: false'), 'draft.md'), null);
  assert.equal(parsePost(post().replace('published: true', 'published: "true"'), 'draft.md'), null);
});
test('posts on the same day are ordered by time, newest first, then by slug', () => {
  const p = (slug, time) => ({name:slug+'.md', text:post(time ? 'time: ' + time + '\n' : '').replace('test-post', slug)});
  const order = collectPosts([p('a-first', '09:00'), p('b-late', '15:31'), p('c-untimed'), p('d-late', '15:31')]).map(x => x.slug);
  assert.deepEqual(order, ['b-late', 'd-late', 'a-first', 'c-untimed']);
  assert.throws(() => parsePost(post('time: 25:00\n'), 'bad.md'), /time/);
});
test('rejects traversal and invalid dates before generating paths', () => {
  assert.throws(() => parsePost(post().replace('test-post', '../private'), 'bad.md'), /slug/);
  assert.throws(() => parsePost(post().replace('2026-10-27', '2026-02-30'), 'bad.md'), /date/);
  assert.throws(() => parsePost(post().replace('category: 工作与成长\n', ''), 'bad.md'), /category/);
  assert.throws(() => parsePost(post().replace('category: 工作与成长', 'category: 杂谈'), 'bad.md'), /category/);
});
test('renders Markdown and strips executable HTML', () => {
  const result = parsePost(post('', '# 标题\n\n**加粗**\n\n<script>alert(1)</script>\n\n[危险](javascript:alert%281%29)'), 'good.md');
  assert.match(result.html, /<strong>加粗<\/strong>/);
  assert.doesNotMatch(result.html, /<script|href="javascript:/);
  assert.equal(result.date, '2026-10-27');
});
test('posts without a summary get a one-line description that ends at a sentence', () => {
  const kept = '第一句话写得比较长，用来凑够长度。'.repeat(3);
  const body = `${kept}这一句超出上限会被截掉${'后面的内容'.repeat(16)}。\n\n第二段。`;
  const result = parsePost(post('', body).replace('summary: 一篇文章。\n', ''), 'auto.md');
  assert.equal(result.summary, kept);
  assert.equal(autoSummary('A &amp; B\n\nC'), 'A & B C');
  const noStop = autoSummary('没有句号'.repeat(40));
  assert.equal(noStop.length, 120);
  assert.match(noStop, /…$/);
});
test('duplicate slugs cannot silently overwrite an article', () => {
  assert.throws(() => collectPosts([{name:'a.md', text:post()}, {name:'b.md', text:post()}]), /Duplicate/);
});
test('an optional cover must be a sized, described image under /assets/', () => {
  const cover = (path, size = 'width: 1200\n  height: 675', alt = 'alt: 巨浪') => `cover:\n  path: ${path}\n  ${size}\n  ${alt}\n`;
  assert.equal(parsePost(post(), 'plain.md').cover, undefined);
  assert.deepEqual(parsePost(post(cover('/assets/posts/test-post/wave.jpg')), 'ok.md').cover, {path:'/assets/posts/test-post/wave.jpg', width:1200, height:675, alt:'巨浪'});
  assert.throws(() => parsePost(post(cover('/assets/../secret.jpg')), 'bad.md'), /cover\.path/);
  assert.throws(() => parsePost(post(cover('https://example.com/x.jpg')), 'bad.md'), /cover\.path/);
  assert.throws(() => parsePost(post(cover('/assets/posts/x.jpg', 'width: 1200')), 'bad.md'), /cover\.width/);
  assert.throws(() => parsePost(post(cover('/assets/posts/x.jpg', undefined, 'alt: ""')), 'bad.md'), /cover\.alt/);
});

test('reading size counts visible Chinese characters and Latin words, excluding markup and punctuation', () => {
  const result = parsePost(post('', '**你好** AI agent 2026。\n\n[链接](https://example.com/long-url) &amp; ![图片](https://example.com/photo.jpg)'), 'mixed.md');
  assert.equal(result.wordCount, 7);
  assert.equal(result.minutes, 1);
  assert.equal(result.excerpt, '你好 AI agent 2026。 链接 &');
  const long = parsePost(post('', '字'.repeat(901)), 'long.md');
  assert.equal(long.wordCount, 901);
  assert.equal(long.minutes, 3);
  assert.equal(long.excerpt.length, 260);
  assert.match(long.excerpt, /…$/);
  const media = parsePost(post('', '## 开篇\n\n这是图片之前的正文。\n\n![封面](https://example.com/photo.jpg)\n\n点击图片播放。\n\n## 下一节\n\n后续正文。'), 'media.md');
  assert.equal(media.excerpt, '这是图片之前的正文。');
});
test('section headings get numbered ids and plain-text entries for the table of contents', () => {
  const p = parsePost(post('', '## **一、开头**\n\n正文\n\n### 小节\n\n## 写在最后\n'), 'toc.md');
  assert.match(p.html, /<h2 id="section-1"><strong>一、开头<\/strong><\/h2>/);
  assert.match(p.html, /<h2 id="section-2">写在最后<\/h2>/);
  assert.deepEqual(p.toc, [{id:'section-1', text:'一、开头'}, {id:'section-2', text:'写在最后'}]);
});
