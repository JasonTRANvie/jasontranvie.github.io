'use strict';
(()=>{
 const query=new URLSearchParams(location.search);
 const reader=new URL('https://vrc-hoang-reader.pages.dev/doc');
 const id=query.get('id')||'', page=query.get('p')||'';
 const lang=query.get('lang')==='en'?'en':'vi';
 if(!/^[A-Z0-9]{3,20}$/.test(id)){location.replace('cong-trinh.html?lang='+lang);return}
 reader.searchParams.set('id',id);
 reader.searchParams.set('lang',lang);
 if(/^[1-9][0-9]{0,3}$/.test(page))reader.searchParams.set('p',page);
 const link=document.getElementById('continue');
 if(link)link.href=reader.href;
 location.replace(reader.href);
})();
