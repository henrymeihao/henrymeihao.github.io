const toggle=document.querySelector('.theme-toggle');
const media=matchMedia('(prefers-color-scheme: dark)');
const isDark=()=>document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':media.matches;
function updateToggle(){toggle.setAttribute('aria-label',isDark()?'切换浅色模式':'切换深色模式');toggle.setAttribute('aria-pressed',String(isDark()));}
toggle.hidden=false;updateToggle();media.addEventListener('change',updateToggle);
toggle.addEventListener('click',()=>{const theme=isDark()?'light':'dark';document.documentElement.dataset.theme=theme;try{localStorage.setItem('meihao-theme',theme);}catch{}updateToggle();});

const search=document.querySelector('#search');
if(search){
  document.querySelector('[data-search-ui]').hidden=false;
  search.addEventListener('input',()=>{const query=search.value.trim().toLowerCase();let found=0;document.querySelectorAll('[data-post]').forEach(row=>{row.hidden=!row.dataset.search.includes(query);if(!row.hidden)found++;});document.querySelector('#search-empty').hidden=found>0;});
}

const drawer=document.querySelector('.drawer');
const opener=drawer.querySelector('summary');
const sidebar=document.querySelector('#sidebar');
const close=document.querySelector('.drawer-close');
const frame=document.querySelector('.content-frame');
const scrollArea=document.querySelector('.sidebar-scroll');
const mobile=matchMedia('(max-width:760px)');
let desktopPreference=true;
try{desktopPreference=localStorage.getItem('meihao-sidebar')!=='closed';}catch{}
let expanded=!mobile.matches && desktopPreference;
close.hidden=false;
document.documentElement.classList.add('drawer-enhanced');
drawer.open=true;
function syncDrawer(){
  const modal=expanded&&mobile.matches;
  document.documentElement.dataset.sidebar=expanded?'open':'closed';
  document.body.classList.toggle('drawer-open',expanded);
  document.body.classList.toggle('drawer-modal',modal);
  sidebar.inert=!expanded;sidebar.setAttribute('aria-hidden',String(!expanded));frame.inert=modal;
  opener.setAttribute('aria-expanded',String(expanded));opener.setAttribute('aria-label',expanded?'关闭导航':'打开导航');
  if(modal){sidebar.setAttribute('role','dialog');sidebar.setAttribute('aria-modal','true');}
  else{sidebar.removeAttribute('role');sidebar.removeAttribute('aria-modal');}
}
function setDrawer(value){
  expanded=value;
  if(!mobile.matches){desktopPreference=value;try{localStorage.setItem('meihao-sidebar',value?'open':'closed');}catch{}}
  syncDrawer();(value?close:opener).focus({preventScroll:true});
}
opener.addEventListener('click',event=>{event.preventDefault();setDrawer(!expanded);});
close.addEventListener('click',()=>setDrawer(false));
document.querySelector('.drawer-backdrop').addEventListener('click',()=>setDrawer(false));
mobile.addEventListener('change',()=>{expanded=mobile.matches?false:desktopPreference;syncDrawer();if(sidebar.contains(document.activeElement)&&!expanded)opener.focus({preventScroll:true});});
syncDrawer();
const folders=[...sidebar.querySelectorAll('.sidebar-folder')];
// Folders the reader closed stay closed across pages, so the restored sidebar scroll lands on the same rows.
try{const closed=JSON.parse(sessionStorage.getItem('meihao-sidebar-folders-closed')||'[]');folders.forEach(folder=>{if(closed.includes(folder.dataset.category))folder.open=false;});}catch{}
folders.forEach(folder=>folder.addEventListener('toggle',()=>{try{sessionStorage.setItem('meihao-sidebar-folders-closed',JSON.stringify(folders.filter(f=>!f.open).map(f=>f.dataset.category)));}catch{}}));

// Keep the clipping edge fixed and move long sidebar titles at a constant pixel speed.
// Duration is derived from overflow distance, so every title moves at 28 pixels per second.
const titleMotion=matchMedia('(prefers-reduced-motion: reduce)');
sidebar.querySelectorAll('.article-nav-link').forEach(link=>{
  const viewport=link.querySelector('.article-nav-title');
  const text=viewport?.firstElementChild;
  if(!viewport||!text)return;
  let animation=null;
  let startTimer=null;
  const stop=()=>{
    clearTimeout(startTimer);
    startTimer=null;
    animation?.cancel();
    animation=null;
    text.style.transform='';
  };
  const start=()=>{
    stop();
    if(titleMotion.matches)return;
    const distance=Math.max(0,text.scrollWidth-viewport.clientWidth);
    if(distance<2)return;
    startTimer=setTimeout(()=>{
      animation=text.animate(
        [{transform:'translateX(0px)'},{transform:`translateX(-${distance}px)`}],
        {duration:distance/28*1000,easing:'linear',fill:'forwards'}
      );
    },180);
  };
  link.addEventListener('pointerenter',start);
  link.addEventListener('pointerleave',stop);
  link.addEventListener('focusin',start);
  link.addEventListener('focusout',event=>{if(!link.contains(event.relatedTarget))stop();});
  titleMotion.addEventListener('change',()=>{if(titleMotion.matches)stop();});
});
try{scrollArea.scrollTop=Number(sessionStorage.getItem('meihao-sidebar-scroll'))||0;}catch{}
sidebar.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{try{sessionStorage.setItem('meihao-sidebar-scroll',String(scrollArea.scrollTop));}catch{}}));
requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add('ui-ready')));

const titleMenu=document.querySelector('.title-menu');
document.addEventListener('click',event=>{if(titleMenu&&!titleMenu.contains(event.target))titleMenu.open=false;});
document.addEventListener('keydown',event=>{
  if(document.querySelector('.search-dialog')?.open)return;
  if(event.key==='Escape'&&titleMenu?.open){titleMenu.open=false;titleMenu.querySelector('summary').focus();return;}
  if(!expanded)return;
  if(event.key==='Escape'){event.preventDefault();setDrawer(false);}
  if(event.key==='Tab'&&mobile.matches){
    const items=[...sidebar.querySelectorAll('a[href],button:not([hidden]),summary')].filter(el=>el.getClientRects().length);
    const first=items[0],last=items.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
});
const copy=document.querySelector('.copy-link');
if(copy&&navigator.clipboard){copy.hidden=false;copy.addEventListener('click',async()=>{const status=document.querySelector('.copy-status');try{await navigator.clipboard.writeText(copy.dataset.url);status.textContent='链接已复制';}catch{status.textContent='未能复制，请复制地址栏链接。';}});}

const searchDialog=document.querySelector('.search-dialog');
const searchInput=document.querySelector('#dialog-search');
const results=[...searchDialog.querySelectorAll('.search-result')];
const resultTitles=results.map(row=>row.querySelector('.result-title').textContent);
let visibleResults=results, selectedIndex=0, searchReturnFocus=null, fullTextRequested=false;
// Rows carry title, summary and tags; article body text is fetched on first open and swapped in.
function loadFullText(){
  if(fullTextRequested)return;
  fullTextRequested=true;
  fetch('/search.json').then(r=>r.ok?r.json():Promise.reject()).then(index=>{
    results.forEach(row=>{const text=index[row.getAttribute('href')];if(text)row.dataset.search=text;});
    if(searchDialog.open)filterResults();
  }).catch(()=>{fullTextRequested=false;});
}
function selectResult(index){
  selectedIndex=visibleResults.length?Math.max(0,Math.min(index,visibleResults.length-1)):-1;
  results.forEach(row=>row.setAttribute('aria-selected',String(row===visibleResults[selectedIndex])));
  if(selectedIndex>=0)searchInput.setAttribute('aria-activedescendant',visibleResults[selectedIndex].id);
  else searchInput.removeAttribute('aria-activedescendant');
}
function filterResults(){
  const query=searchInput.value.trim().toLowerCase();
  const terms=query.split(/\s+/).filter(Boolean);
  results.forEach((row,i)=>{
    row.hidden=!terms.every(term=>row.dataset.search.includes(term));
    const label=row.querySelector('.result-title');label.replaceChildren();
    const title=resultTitles[i], at=query?title.toLowerCase().indexOf(query):-1;
    if(at>=0){label.append(title.slice(0,at));const mark=document.createElement('strong');mark.textContent=title.slice(at,at+query.length);label.append(mark,title.slice(at+query.length));}
    else label.textContent=title;
  });
  visibleResults=results.filter(row=>!row.hidden);selectResult(0);
  document.querySelector('#search-caption').textContent=query?`搜索结果 · ${visibleResults.length}`:'全部文章';
  document.querySelector('.search-no-results').hidden=visibleResults.length>0;
}
function openSearch(event){
  if(event&&(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey))return;
  event?.preventDefault();
  if(searchDialog.open)return;
  searchReturnFocus=mobile.matches&&expanded?opener:document.activeElement;
  if(mobile.matches&&expanded)setDrawer(false);
  if(titleMenu)titleMenu.open=false;
  loadFullText();
  filterResults();searchDialog.showModal();document.body.classList.add('search-open');searchInput.focus();
}
document.querySelectorAll('[data-open-search]').forEach(trigger=>{trigger.hidden=false;trigger.addEventListener('click',openSearch);});
searchInput.addEventListener('input',filterResults);
searchDialog.querySelector('.search-close').addEventListener('click',()=>searchDialog.close());
searchDialog.addEventListener('click',event=>{if(event.target===searchDialog){const r=searchDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)searchDialog.close();}});
searchDialog.addEventListener('close',()=>{document.body.classList.remove('search-open');if(searchReturnFocus?.isConnected&&!searchReturnFocus.closest('[inert]'))searchReturnFocus.focus({preventScroll:true});});
searchInput.addEventListener('keydown',event=>{
  if(event.isComposing)return;
  if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();selectResult(selectedIndex+(event.key==='ArrowDown'?1:-1));visibleResults[selectedIndex]?.scrollIntoView({block:'nearest'});}
  if(event.key==='Enter'){event.preventDefault();visibleResults[selectedIndex]?.click();}
});
results.forEach(row=>row.addEventListener('pointermove',()=>selectResult(visibleResults.indexOf(row))));
document.addEventListener('keydown',event=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openSearch();}});
// Windows and Linux readers open search with Ctrl+K.
if(!/Mac|iPhone|iPad/.test(navigator.platform))document.querySelectorAll('.search-launch kbd').forEach(key=>{key.textContent='Ctrl K';});

const visitCount=document.querySelector('[data-visit-count]');
if(visitCount){
  // GoatCounter formats the total with spaces or commas; keep only the digits.
  fetch(visitCount.dataset.visitCount).then(r=>r.ok?r.json():Promise.reject()).then(({count})=>{
    const total=Number(String(count).replace(/\D/g,''));
    if(!total)return;
    visitCount.textContent=` · ${total.toLocaleString('en-US')} ${total===1?'visit':'visits'}`;
    visitCount.hidden=false;
  }).catch(()=>{});
}

const comments=document.querySelector('[data-comments]');
if(comments){
  const api=comments.dataset.comments+'/rest/v1';
  const page=comments.dataset.commentsPage;
  // On the guestbook, comments from every page are listed together, each labelled with the page it was left on.
  const sources=comments.dataset.commentsSources?JSON.parse(comments.dataset.commentsSources):null;
  const headers={apikey:comments.dataset.commentsKey,'Content-Type':'application/json'};
  const form=comments.querySelector('.composer');
  const nameInput=form.elements.name;
  const contentInput=form.elements.content;
  const send=form.querySelector('.composer-send');
  const status=form.querySelector('.composer-status');
  const list=comments.querySelector('.comments-list');
  const empty=comments.querySelector('.comments-empty');
  const loadStatus=comments.querySelector('.comments-load-status');
  const retry=comments.querySelector('.comments-retry');
  // Error names raised by post_comment() in supabase/comments.sql.
  const errors={empty:'写点内容再发送吧。',too_long:'最多 500 字。',rate_limited:'发得有点频繁，过几分钟再来吧。',busy:'现在留言的人有点多，稍后再试。'};
  const pad=n=>String(n).padStart(2,'0');
  const stamp=iso=>{const d=new Date(iso);return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;};
  const render=comment=>{
    const item=document.createElement('li');
    const meta=document.createElement('div');
    meta.className='comments-meta';
    const name=document.createElement('span');
    name.className='comments-name';
    name.textContent=comment.display_name;
    const time=document.createElement('time');
    time.dateTime=comment.created_at;
    time.textContent=stamp(comment.created_at);
    meta.append(name,time);
    if(sources){
      const path=comment.page??page, label=sources[path], here=path===page;
      const source=document.createElement(label&&!here?'a':'span');
      source.className='comments-source';
      source.textContent=label??'已下线的文章';
      if(label&&!here)source.href=path+'#comments';
      meta.append(source);
    }
    const text=document.createElement('p');
    text.textContent=comment.content;
    item.append(meta,text);
    return item;
  };
  let sending=false;
  const sync=()=>{
    contentInput.style.height='auto';
    contentInput.style.height=`${Math.min(contentInput.scrollHeight,240)}px`;
    send.disabled=sending||!contentInput.value.trim();
  };
  try{nameInput.value=localStorage.getItem('meihao-comment-name')||'';}catch{}
  // Keep the destination and composer usable even if the comment service is slow or unreachable.
  comments.hidden=false;
  if(location.hash===`#${comments.id}`)comments.scrollIntoView();
  const load=async()=>{
    loadStatus.textContent='正在加载留言…';
    retry.hidden=true;
    try{
      const response=await fetch(`${api}/comments?select=id,created_at,page,display_name,content${sources?'':`&page=eq.${encodeURIComponent(page)}`}&order=created_at.desc&limit=100`,{headers,signal:AbortSignal.timeout(12000)});
      if(!response.ok)throw new Error('load_failed');
      const rows=await response.json();
      list.replaceChildren(...rows.map(render));
      empty.hidden=rows.length>0;
      loadStatus.textContent='';
    }catch{
      loadStatus.textContent='留言暂时加载失败，请检查网络后重试。';
      retry.hidden=false;
    }
  };
  retry.addEventListener('click',load);
  load();
  form.addEventListener('click',event=>{if(!event.target.closest('input,button'))contentInput.focus();});
  contentInput.addEventListener('input',()=>{status.textContent='';sync();});
  // Touch keyboards keep Enter for new lines; the send button posts there.
  const touch=matchMedia('(hover:none)');
  contentInput.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&!touch.matches){event.preventDefault();form.requestSubmit();}});
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const content=contentInput.value.trim();
    if(!content||sending)return;
    sending=true;sync();
    status.textContent='发送中…';
    try{
      const response=await fetch(`${api}/rpc/post_comment`,{method:'POST',headers,signal:AbortSignal.timeout(12000),body:JSON.stringify({p_page:page,p_name:nameInput.value,p_content:content})});
      const body=await response.json();
      if(!response.ok)throw new Error(body.message);
      list.prepend(render(body[0]));
      empty.hidden=true;
      contentInput.value='';
      status.textContent='已发送，谢谢你。';
      try{localStorage.setItem('meihao-comment-name',nameInput.value.trim());}catch{}
    }catch(error){
      status.textContent=errors[error.message]||'没发出去，稍后再试一次。';
    }finally{
      sending=false;sync();
    }
  });
  sync();
}
