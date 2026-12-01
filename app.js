(function(){
'use strict';
const all=(Array.isArray(window.SIXNEWS_ARTICLES)?window.SIXNEWS_ARTICLES:[]).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))||Number(a.id||0)-Number(b.id||0));
const main=document.getElementById('main');
const search=document.getElementById('search');
const searchbox=document.getElementById('searchbox');
const searchButton=document.getElementById('search-button');
const progress=document.getElementById('read-progress');
const nav=document.querySelectorAll('#navigation a[data-category]');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const formatDate=s=>{const d=new Date(String(s)+'T12:00:00');return isNaN(d.getTime())?'':d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})};
const url=a=>'?story='+encodeURIComponent(a.slug);
const sectionURL=category=>category==='All'?'./':'?section='+encodeURIComponent(category);
function setActive(category){
  nav.forEach(n=>{const active=n.dataset.category===category;n.classList.toggle('active',active);if(active)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')});
}
function card(a){
  return `<a class="news-card" href="${url(a)}">
    <img src="${esc(a.image)}" alt="${esc(a.imageAlt||a.title)}" loading="lazy" decoding="async">
    <span class="eyebrow">${esc(a.category)}</span>
    <h3>${esc(a.title)}</h3>
    <p>${esc(a.deck)}</p>
    <span class="meta">${formatDate(a.date)} <span aria-hidden="true">·</span> ${esc(a.readingMinutes)} min read</span>
  </a>`;
}
function sideFeature(a){
  return `<a class="side-feature" href="${url(a)}">
    <img src="${esc(a.image)}" alt="" loading="lazy" decoding="async">
    <div><span class="eyebrow">${esc(a.category)}</span><h3>${esc(a.title)}</h3><span class="meta">${formatDate(a.date)}</span></div>
  </a>`;
}
function leadFeature(a){
  const label=a.slug.includes('liam-smith')?'LATEST UPDATE':'TOP STORY';
  return `<a class="lead" href="${url(a)}" aria-label="${esc(a.title)}">
    <div class="lead-visual"><img src="${esc(a.image)}" alt="${esc(a.imageAlt||a.title)}" fetchpriority="high"><span class="lead-flag">${label}</span></div>
    <div class="lead-copy"><span class="eyebrow">${esc(a.category)} <span aria-hidden="true">·</span> ${esc(a.location)}</span>
      <h2>${esc(a.title)}</h2><p>${esc(a.deck)}</p>
      <span class="meta">${formatDate(a.date)} <span aria-hidden="true">·</span> ${esc(a.readingMinutes)} min read</span>
    </div>
  </a>`;
}
function aside(current){
  const latest=all.filter(a=>!current||a.slug!==current.slug).slice(0,5);
  return `<aside class="aside ${current?'article-aside':''}" aria-label="More Greenwick news">
  <section class="sidebar-block">
    <h3>Just In <span class="live-dot" aria-hidden="true" style="margin-left:7px"></span></h3>
    ${latest.map(a=>`<a class="side-link" href="${url(a)}">${esc(a.title)}<span class="sub">${esc(a.category)} <span aria-hidden="true">·</span> ${formatDate(a.date)}</span></a>`).join('')}
  </section>
  <section class="sidebar-block"><h3>Across Greenwick</h3>
    <p class="aside-note">Reporting from Elderview, Silvershore, Westmarch, Northwell and Eldermoor — keeping Greenwick informed.</p>
    <img class="flag" src="assets/greenwick-flag.jpg" loading="lazy" alt="Flag of the Commonwealth of Greenwick">
  </section>
  </aside>`;
}
function home(category='All',query=''){
  progress.style.transform='scaleX(0)';
  const term=query.trim().toLocaleLowerCase();
  const matches=all.filter(a=>(category==='All'||category==='Latest'||a.category===category)&&(!term||[a.title,a.deck,a.category,a.location].join(' ').toLocaleLowerCase().includes(term)));
  setActive(term?'':category);
  const isLanding=category==='All'&&!term;
  const showLead=category!=='Latest'&&!term&&matches.length>0;
  const feature=showLead?matches[0]:null;
  const side=showLead?matches.slice(1,3):[];
  const remaining=showLead?matches.slice(1+side.length):matches;
  const heading=term?'Search Results':category==='All'?'Top Stories':category==='Latest'?'Just In':category;
  const desc=term?'Stories matching your search':category==='All'?'The stories shaping Greenwick today':category==='Latest'?'The latest from the 6NEWS newsroom':'Reporting and developments from across Greenwick';
  document.title=(category==='All'&&!term?'Latest News & Headlines':heading)+' | 6NEWS Greenwick';
  main.innerHTML=`
    <header class="home-head"><div><div class="kicker">6NEWS GREENWICK <span aria-hidden="true"> / </span> ${esc(category==='All'?'THE LATEST':category.toUpperCase())}</div>
    <h1>${esc(heading)}</h1><p class="home-sub">${esc(desc)}</p></div>
    <div class="home-date">LATEST EDITION<br>${all.length?formatDate(all[0].date):''}</div></header>
    ${term?`<p class="filter-result">Showing ${matches.length} ${matches.length===1?'story':'stories'} for “${esc(query)}”</p>`:''}
    ${feature?`<section class="lead-area ${side.length?'':'solo'}" aria-label="Featured news">${leadFeature(feature)}
       ${side.length?`<div class="side-stack">${side.map(sideFeature).join('')}<div class="briefing"><strong>The Greenwick briefing</strong><p>Politics, community affairs, sport, weather and more — reported together, all in one place.</p></div></div>`:''}
    </section>`:''}
    <div class="home-layout"><section>
      <div class="section-heading"><h2 class="rule-title">${showLead?'More News':term?'Matching Stories':category==='Latest'?'Latest Headlines':esc(category)+' News'}</h2><span class="section-label">${matches.length} ${matches.length===1?'STORY':'STORIES'}</span></div>
      ${remaining.length?`<div class="grid">${remaining.map(card).join('')}</div>`:'<div class="none">No matching stories yet. Try a different category or search.</div>'}
    </section>${aside(null)}</div>
    ${isLanding?`<section class="topic-strip"><div><span class="eyebrow">FROM THE COMMONWEALTH</span><h2>News that matters, from across Greenwick.</h2></div><a href="?section=Latest" data-go-section="Latest">Explore all headlines <span aria-hidden="true">↗</span></a></section>`:''}
  `;
}
function story(slug){
  const a=all.find(x=>x.slug===slug);
  if(!a){home();return}
  setActive(a.category);
  document.title=a.title+' | 6NEWS Greenwick';
  const resultTable=t=>`<section class="election-result-table" style="margin:26px 0;padding:20px;border:1px solid #8296a54d;border-radius:20px"><h3 style="font-size:22px;margin:0 0 14px">${esc(t.title)}</h3><div style="overflow-x:auto"><table style="width:100%;min-width:280px;border-collapse:collapse;font-size:16px"><caption style="caption-side:bottom;text-align:left;font-size:14px;line-height:1.6;padding-top:14px">${esc(t.note||'')}</caption><thead><tr>${t.headers.map((h,i)=>`<th scope="col" style="text-align:${i?'right':'left'};padding:12px 8px;border-bottom:2px solid #8296a54d">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(row=>`<tr>${row.map((cell,i)=>i?`<td style="text-align:right;padding:14px 8px;border-bottom:1px solid #8296a54d;font-weight:700;font-variant-numeric:tabular-nums">${esc(cell)}</td>`:`<th scope="row" style="text-align:left;padding:14px 8px;border-bottom:1px solid #8296a54d">${esc(cell)}</th>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  const body=(a.sections||[]).map(([heading,paragraphs])=>`<section><h2>${esc(heading)}</h2>${(paragraphs||[]).map(p=>`<p>${esc(p)}</p>`).join('')}${(a.resultTables||[]).filter(t=>t.after===heading).map(resultTable).join('')}</section>`).join('');
  const forecastTable=a.forecastTable;
  const forecast=forecastTable?`<section class="forecast-table-block" aria-labelledby="forecast-table-title" style="margin:28px 0;padding:24px;border:1px solid #8296a54d;border-radius:22px">
    <h2 id="forecast-table-title" style="margin:0 0 8px;font-size:24px">Westmarch election forecast</h2>
    <p style="margin:0 0 22px;font-size:14px;opacity:.8">Three-party preferred · Projected seats</p>
    <div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;min-width:340px;font-size:16px">
      <caption style="caption-side:bottom;text-align:left;padding-top:18px;font-size:14px;line-height:1.6">6NEWS editorial projection, 30 November 2026. These figures are forecasts, not survey findings or counted votes. A majority requires 15 of 28 seats.</caption>
      <thead><tr style="border-bottom:1px solid #8296a54d"><th scope="col" style="text-align:left;padding:12px 8px">Party</th><th scope="col" style="text-align:right;padding:12px 8px">3PP share</th><th scope="col" style="text-align:right;padding:12px 8px">Projected seats</th></tr></thead>
      <tbody>${forecastTable.map(r=>`<tr style="border-bottom:1px solid #8296a54d"><th scope="row" style="text-align:left;padding:18px 8px"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${esc(r.color)};margin-right:9px"></span>${esc(r.party)}<div aria-hidden="true" style="height:6px;background:#8296a526;border-radius:6px;margin-top:12px"><div style="width:${Math.max(0,Math.min(100,Number(r.share)))}%;height:100%;border-radius:6px;background:${esc(r.color)}"></div></div></th><td style="text-align:right;padding:18px 8px;font-weight:700;font-variant-numeric:tabular-nums">${esc(r.share)}%</td><td style="text-align:right;padding:18px 8px;font-weight:700;font-variant-numeric:tabular-nums">${esc(r.seats)}</td></tr>`).join('')}</tbody>
      <tfoot><tr style="border-top:2px solid #8296a54d"><th scope="row" style="text-align:left;padding:20px 8px">Teal–Liberal Coalition</th><td style="text-align:right;padding:20px 8px;font-weight:700">66%</td><td style="text-align:right;padding:20px 8px;font-weight:700">20 / 28</td></tr></tfoot>
    </table></div></section>`:'';
  const media=(a.media||[]).map(m=>`<figure class="media-shot"><img src="${esc(m.src)}" alt="${esc(m.alt||'Censored image')}" loading="lazy" decoding="async"><figcaption>${esc(m.caption||'Image')}</figcaption></figure>`).join('');
  const related=all.filter(b=>b.slug!==a.slug).sort((x,y)=>Number(y.category===a.category)-Number(x.category===a.category)||String(y.date).localeCompare(String(x.date))).slice(0,3);
  main.innerHTML=`<div class="article-layout">
    <article class="article"><header class="print-only print-header"><div class="print-identity"><div class="print-wordmark">6NEWS</div><div class="print-identity-text">GREENWICK<small>NEWS &amp; CURRENT AFFAIRS</small></div></div><div class="print-edition">ARTICLE COPY</div></header>
      <div class="crumb"><a href="./">6NEWS Home</a><span aria-hidden="true">/</span><a href="${sectionURL(a.category)}" data-go-section="${esc(a.category)}">${esc(a.category)}</a><span aria-hidden="true">/</span><span>${esc(a.location)}</span></div>
      <span class="eyebrow">${esc(a.category)} <span aria-hidden="true">·</span> ${esc(a.location)}</span>
      <h1>${esc(a.title)}</h1>
      <p class="deck">${esc(a.deck)}</p>
      <div class="authorbar"><strong>${esc(a.author)}</strong><span aria-hidden="true">·</span><time datetime="${esc(a.date)}">${formatDate(a.date)}</time><span aria-hidden="true">·</span><span>${esc(a.readingMinutes)} min read</span></div>
      ${forecast || `<figure class="hero"><img src="${esc(a.image)}" alt="${esc(a.imageAlt||a.title)}" fetchpriority="high"><figcaption>${esc(a.caption)}</figcaption></figure>`}
      ${media?`<section class="media-gallery" aria-label="Article photo gallery"><h2>Images from the story</h2><div class="media-grid">${media}</div></section>`:''}
      <div class="article-body">${body}</div>
      <footer class="print-only print-source"><div class="print-source-title">6NEWS GREENWICK</div><div>Original article: <span class="print-url">${esc(location.origin+location.pathname+"?story="+encodeURIComponent(a.slug))}</span></div></footer><div class="story-end"><p>6NEWS Greenwick reporting. Additional details will be added to this article when available.</p>
      <div class="article-end-links"><button type="button" class="btn" id="print">Print story</button><button type="button" class="btn" id="share">Copy story link</button><a class="btn" href="./">More 6NEWS stories</a></div></div>
      <h2 class="rule-title">More from 6NEWS</h2>
      <div class="related-grid">${related.map(card).join('')}</div>
    </article>${aside(a)}</div>`;
  const print=main.querySelector('#print');if(print)print.addEventListener('click',()=>window.print());
  const share=main.querySelector('#share');if(share)share.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);share.textContent='Link copied ✓'}catch(e){share.textContent='Copy from address bar'}});
  updateReadProgress();
}
function goCategory(category){
  if(!['All','Latest','Politics','Crime','Business','Sport','Weather','Technology'].includes(category))category='All';
  search.value='';const next=category==='All'?location.pathname:location.pathname+'?section='+encodeURIComponent(category);
  history.pushState({},'',next);home(category);window.scrollTo({top:0,behavior:'instant'});
}
function route(){
  const p=new URLSearchParams(location.search),slug=p.get('story'),term=p.get('q')||'',section=p.get('section')||'All';
  search.value=term;
  if(slug){story(slug)}else home(section,term);
}
function updateReadProgress(){
  if(!new URLSearchParams(location.search).has('story')){progress.style.transform='scaleX(0)';return}
  const max=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.transform='scaleX('+Math.min(1,Math.max(0,max>0?window.scrollY/max:0))+')';
}
nav.forEach(n=>n.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();goCategory(n.dataset.category);
}));
document.addEventListener('click',e=>{
  const section=e.target.closest('a[data-go-section]');
  if(section&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();goCategory(section.dataset.goSection);return}
  const link=e.target.closest('a[href^="?story="]');
  if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();const href=link.getAttribute('href');
  const slug=new URLSearchParams(href.slice(href.indexOf('?'))).get('story');
  history.pushState({},'',location.pathname+'?story='+encodeURIComponent(slug));
  story(slug);window.scrollTo({top:0,behavior:'instant'});
});
search.addEventListener('input',()=>{
  const term=search.value.trim();
  history.replaceState({},'',location.pathname+(term?'?q='+encodeURIComponent(term):''));
  home('All',term);
});
if(searchButton){searchButton.addEventListener('click',()=>{
  const open=searchbox.classList.toggle('open');searchButton.setAttribute('aria-expanded',String(open));if(open)search.focus();else search.blur()
})}
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)){e.preventDefault();searchbox.classList.add('open');searchButton.setAttribute('aria-expanded','true');search.focus()}
  if(e.key==='Escape'&&document.activeElement===search){search.blur();searchbox.classList.remove('open');searchButton.setAttribute('aria-expanded','false')}
});
window.addEventListener('scroll',updateReadProgress,{passive:true});
window.addEventListener('popstate',route);

/* Persist the reader's theme. Without a preference, follow their OS setting. */
const themeToggle=document.getElementById('theme-toggle');
const themePreferenceKey='sixnews-theme';
const themeQuery=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null;
function storedTheme(){try{const x=localStorage.getItem(themePreferenceKey);return x==='dark'||x==='light'?x:null}catch(e){return null}}
function renderTheme(theme){
  const dark=theme==='dark';
  document.documentElement.setAttribute('data-theme',dark?'dark':'light');
  document.documentElement.style.colorScheme=dark?'dark':'light';
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute('content',dark?'#0d1723':'#09233a');
  if(themeToggle){
    themeToggle.setAttribute('aria-pressed',String(dark));
    themeToggle.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');
    themeToggle.setAttribute('title',dark?'Light mode':'Dark mode');
  }
}
renderTheme(storedTheme()||(themeQuery&&themeQuery.matches?'dark':'light'));
if(themeToggle)themeToggle.addEventListener('click',()=>{
  const next=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
  try{localStorage.setItem(themePreferenceKey,next)}catch(e){}
  renderTheme(next);
});
if(themeQuery){
  const systemChanged=()=>{if(!storedTheme())renderTheme(themeQuery.matches?'dark':'light')};
  if(themeQuery.addEventListener)themeQuery.addEventListener('change',systemChanged);
  else if(themeQuery.addListener)themeQuery.addListener(systemChanged);
}

route();
})();
