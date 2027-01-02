'use strict';
(()=>{
const $=id=>document.getElementById(id);
const topics=JSON.parse($('topics').textContent);
const q=new URLSearchParams(location.search);
const lang=q.get('lang')==='en'?'en':'vi',vi=lang==='vi',tr=(v,e)=>vi?v:e;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const picked=topics.find(t=>t.id===q.get('id'));
const home=tr('vi.html','index.html'),cat='cong-trinh.html?lang='+lang+'&amp;kind=substack';
const href=(t,l=lang)=>'substack.html?lang='+l+(t?'&amp;id='+t.id:'');
const link=(u,s,attrs='')=>'<a href="'+u+'" '+attrs+'>'+s+'</a>';
const origin='https://nonameconomist.substack.com/archive',ext='target="_blank" rel="noopener noreferrer"';
const date=t=>'<time datetime="'+t.date+'">'+new Date(t.date+'T00:00:00Z').toLocaleDateString(tr('vi-VN','en-GB'),{day:'2-digit',month:tr('2-digit','short'),year:'numeric',timeZone:'UTC'})+'</time>';
const tag=t=>esc(tr(t.tagVi,t.tagEn)),note=t=>esc(tr(t.noteVi,t.noteEn));
const code=t=>t.lang==='both'?'VI / EN':t.lang.toUpperCase();
const edition=t=>t.editions[lang]||t.editions[t.lang];
const main=$('main'),langName=l=>l==='en'?'English':'Tiếng Việt';
document.documentElement.lang=lang;
$('home').href=home;
$('menu').innerHTML=link(home+'#research',tr('Nghiên cứu','Research'))+link(cat,tr('Thư viện','Library'))+link(href(),'Substack',picked?'':'aria-current="page"');
$('languages').innerHTML=['vi','en'].map(l=>link(href(picked,l),l.toUpperCase(),'lang="'+l+'" aria-label="'+langName(l)+'" title="'+langName(l)+'"'+(lang===l?' aria-current="page"':''))).join('');
$('bottom').innerHTML=link(home,'Trần Văn Hoàng')+link(origin,'No Name Economist · Substack ↗',ext)+link('#main',tr('Đầu trang ↑','Back to top ↑'));
const meta=t=>'<div class="meta"><b>'+tag(t)+'</b>'+date(t)+'<span>'+code(t)+'</span></div>';
function card(t,lead=false){
 const url=href(t),img=edition(t).cover,head=esc(t[lang]);
 const image=lead&&img?'<a aria-hidden="true" tabindex="-1" href="'+url+'"><img src="'+img+'" alt="" fetchpriority="high" width="1456" height="819" draggable="false"></a>':'';
 return '<article class="'+(lead?'lead':'row')+'">'+image+'<div>'+meta(t)+'<h2>'+link(url,head)+'</h2><p>'+note(t)+'</p>'+link(url,tr('Đọc bài','Read')+' <span aria-hidden="true">→</span>','class="more" aria-label="'+tr('Đọc bài','Read')+' · '+head+'"')+'</div></article>';
}
function list(){
 const cats=[...new Set(topics.map(t=>t.cat))].sort();
 const all=tr('Tất cả','All');
 main.className='frame archive';
 main.innerHTML='<div class="mast"><div><p class="kicker">'+tr('Góc nhìn kinh tế · Substack','Economic commentary · Substack')+'</p><h1>No Name Economist</h1></div><p>'+tr('Tôi viết trên Substack với bút danh <strong>Hoang Chan</strong>. Mười sáu bài đăng dưới đây được xếp thành 12 chủ đề, với các bản Việt và Anh đặt cạnh nhau.','I write on Substack as <strong>Hoang Chan</strong>. This collection brings together 16 posts on 12 topics, with Vietnamese and English editions grouped together.')+'</p></div>'+
 '<div class="filters"><div id="cats" role="group" aria-label="'+tr('Lĩnh vực','Subject')+'">'+[-1,...cats].map(id=>'<button data-cat="'+id+'" aria-pressed="'+(id===-1)+'">'+(id===-1?all:tag(topics.find(t=>t.cat===id)))+'</button>').join('')+'</div><label class="search"><svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input id="term" type="search" aria-label="'+tr('Tìm bài viết','Search essays')+'" placeholder="'+tr('Tìm bài viết…','Search essays…')+'"></label></div><p id="status" role="status"></p><div id="results"></div>';
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/\s+/g,' ');
 const data=topics.map(t=>norm([t.vi,t.en,t.noteVi,t.noteEn,t.tagVi,t.tagEn,...Object.values(t.editions).map(v=>$(v.key).content.textContent)].join(' ')));
 let selected=-1;
 function render(){
  const str=norm($('term').value.trim()),a=topics.filter((t,i)=>(selected===-1||t.cat===selected)&&data[i].includes(str));
  $('status').textContent=selected===-1&&!str?'':a.length?tr(a.length+' kết quả',a.length+(a.length===1?' result':' results')):tr('Chưa có kết quả. Thử từ khóa khác hoặc chọn Tất cả.','No results. Try another search or select All.');
  const lead=a[0]===topics[0]&&selected===-1&&!str;
  $('results').innerHTML=(lead?card(a[0],true):'')+'<div class="grid">'+a.slice(lead?1:0).map(t=>card(t)).join('')+'</div>';
 }
 const buttons=[...$('cats').querySelectorAll('button')];
 buttons.forEach(b=>b.addEventListener('click',()=>{selected=Number(b.dataset.cat);buttons.forEach(e=>e.setAttribute('aria-pressed',String(e===b)));render()}));
 $('term').addEventListener('input',render);render();
}
function reader(t){
 const ed=edition(t),actual=t.lang==='both'?lang:t.lang;
 const src=actual==='vi'?t.urlVi:t.urlEn;
 const related=t.id==='SS20260908'?'<aside class="report"><h2>'+tr('Báo cáo VEOR tháng 8/2026','August 2026 outlook reports')+'</h2><p>'+tr('Bài giới thiệu đăng ngày 08/09/2026. Hai ấn bản đầy đủ của VRC có số trang khác nhau.','This overview appeared on 8 September 2026. VRC published separate English and Vietnamese editions.')+'</p>'+
 ['VI','EN'].map(l=>link('https://vrc-hoang-reader.pages.dev/doc?id=VEOR2608'+l+'&amp;lang='+l.toLowerCase(),(l==='VI'?tr('Tiếng Việt · 24 trang · 15/09/2026','Vietnamese · 24 pages · 15 Sep 2026'):tr('Tiếng Anh · 18 trang','English · 18 pages'))+' ↗',ext)).join('')+'</aside>':'';
 const hint=actual!==lang?'<aside class="intro"><strong>'+esc(t[lang])+'</strong><p>'+note(t)+'</p><small>'+tr('Toàn văn bằng tiếng Anh.','Full text in Vietnamese.')+'</small></aside>':'';
 const swap=t.lang==='both'?link(href(t,vi?'en':'vi'),tr('Read in English','Đọc tiếng Việt'),'class="swap"'):'';
 document.title=ed.title+' · No Name Economist';
 document.querySelector('meta[name="description"]').content=tr(t.noteVi,t.noteEn);
 main.className='reading';
 main.innerHTML='<div class="frame trail">'+link(href(),'← No Name Economist')+swap+'</div><article><div class="opening">'+meta(t)+'<h1 lang="'+actual+'">'+esc(ed.title)+'</h1>'+(ed.subtitle?'<p class="subtitle" lang="'+actual+'">'+esc(ed.subtitle)+'</p>':'')+
 '<div class="byline"><strong>Hoang Chan</strong><span>'+ed.minutes+tr(' phút đọc',' min read')+'</span>'+link(esc(src),tr('Bản gốc trên Substack ↗','Original on Substack ↗'),ext)+'</div>'+hint+'</div><div id="copy" lang="'+actual+'"></div>'+related+'</article><section class="frame next"><div><h2>'+tr('Đọc tiếp','More essays')+'</h2>'+link(href(),tr('Tất cả bài viết →','All essays →'))+'</div><div class="grid" id="next"></div></section>';
 $('copy').append($(ed.key).content.cloneNode(true));
 const series=['SS20260830','SS20260901','SS20260903'];
 const score=x=>series.includes(t.id)&&series.includes(x.id)?0:x.cat===t.cat?1:2;
 $('next').innerHTML=topics.filter(x=>x!==t).sort((x,y)=>score(x)-score(y)).slice(0,2).map(x=>card(x)).join('');
}
if(picked)reader(picked);else list();
main.addEventListener('contextmenu',e=>{if(e.target.tagName==='IMG')e.preventDefault()});
})();
