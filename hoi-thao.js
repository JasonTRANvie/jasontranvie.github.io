(()=>{
'use strict';
const topics=Array.from(document.querySelectorAll('article[id]'));
const links=Array.from(document.querySelectorAll('aside ol a'));
const langs=Array.from(document.querySelectorAll('.langs a'));
let current='',pending=false;
function track(){
 pending=false;
 const active=topics.filter(a=>a.getBoundingClientRect().top<Math.min(innerHeight*.35,280)).pop();
 const id=scrollY<65?'':innerHeight+scrollY>=document.documentElement.scrollHeight-5?topics.at(-1).id:active?.id||'';
 if(id===current)return;
 current=id;
 for(const link of links){
  if(link.hash==='#'+current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
 }
}
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(track)}},{passive:true});
addEventListener('resize',track);track();
const params=new URLSearchParams(location.search);
for(const group of document.querySelectorAll('[data-switch]')){
 const options=Array.from(group.querySelectorAll('button[aria-controls]'));
 function pick(b){
  for(const x of options){
   const on=x===b;
   x.setAttribute('aria-pressed',String(on));
   document.getElementById(x.getAttribute('aria-controls')).hidden=!on;
  }
  params.set(group.dataset.switch,b.dataset.value)
 }
 for(const b of options)b.addEventListener('click',()=>pick(b));
 const preset=options.find(b=>b.dataset.value===params.get(group.dataset.switch));
 if(preset)pick(preset)
}
for(const l of langs)l.addEventListener('click',event=>{
 if(l.getAttribute('aria-current')){event.preventDefault();return}
 const u=new URL(l.href);
 u.hash=current;
 for(const name of ['year','shock'])if(params.has(name))u.searchParams.set(name,params.get(name));
 l.href=u.href;
});
})();
