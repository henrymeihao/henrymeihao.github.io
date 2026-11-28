import { readdir, readFile, writeFile, mkdir, cp, rm, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { collectPosts, escapeHtml as e } from './content.mjs';
import { projectCatalog } from './projects.mjs';
import { renderDiagrams } from './diagrams.mjs';
import { home, writing, about, guestbook, projects, article, notFound, searchIndex, site } from './templates.mjs';
import { buildFeed, buildSitemap } from './feed.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const contentPath = path.join(root,'content/posts');
await mkdir(contentPath,{recursive:true});
const names = (await readdir(contentPath)).filter(n=>n.endsWith('.md'));
const files = await Promise.all(names.map(async name=>({name,text:await readFile(path.join(contentPath,name),'utf8')})));
const posts = await renderDiagrams(collectPosts(files), path.join(root,'src/assets/diagrams'));
for (const post of posts) if (post.cover) await access(path.join(root,'src',post.cover.path)).catch(()=>{ throw new Error(`${post.slug}: cover ${post.cover.path} not found in src/assets`); });
const projectImages = new Set(['/assets/projects/og-projects.png', ...projectCatalog.flatMap(p => [p.image, ...(p.works ?? []).map(w => w.image), ...(p.proof ? [p.proof.source,p.proof.before.image,p.proof.after.image,p.proof.before.report,p.proof.after.report] : [])])]);
for (const image of projectImages) await access(path.join(root,'src',image)).catch(()=>{ throw new Error(`Project image ${image} not found in src/assets`); });
// Only these generated directories are removed, after validating all article metadata.
for (const name of ['writing','about','guestbook','projects','assets']) {
  const target = path.resolve(root,name);
  if (path.dirname(target)!==path.resolve(root)) throw new Error('Unsafe output path');
  await rm(target,{recursive:true,force:true});
  await mkdir(target,{recursive:true});
}
await cp(path.join(root,'src/assets'),path.join(root,'assets'),{recursive:true});
await writeFile(path.join(root,'index.html'),home(posts));
await writeFile(path.join(root,'writing/index.html'),writing(posts));
await writeFile(path.join(root,'about/index.html'),about(posts));
await writeFile(path.join(root,'projects/index.html'),projects(posts));
if (site.guestbook.url) await writeFile(path.join(root,'guestbook/index.html'),guestbook(posts));
await writeFile(path.join(root,'404.html'),notFound(posts));
for (const post of posts) {
  const folder = path.join(root,'writing',post.slug);
  await mkdir(folder,{recursive:true});
  await writeFile(path.join(folder,'index.html'),article(post,posts));
}
await writeFile(path.join(root,'feed.xml'),buildFeed(posts,site));
await writeFile(path.join(root,'search.json'),searchIndex(posts));
await writeFile(path.join(root,'sitemap.xml'),buildSitemap(posts,site));
await writeFile(path.join(root,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built ${posts.length} published articles + home, writing, about, guestbook, projects, 404 and RSS.`);
