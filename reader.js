'use strict';
(function(){
  const root=document.documentElement;
  const here=root.lang;
  const url=new URL(location.href);
  const languages=Array.from(document.querySelectorAll('link[rel=alternate][hreflang]')).map(n=>n.hreflang).filter(x=>x!=='x-default');
  function supported(tag){
    const raw=(tag||'').toLowerCase().replaceAll('_','-');
    const exact=languages.find(n=>n.toLowerCase()===raw);
    if(exact)return exact;
    if(/^zh(-|$)/.test(raw))return /^zh-(hant|tw|hk|mo)(-|$)/.test(raw)?'zh-Hant':'zh-Hans';
    if(/^pt(-|$)/.test(raw))return 'pt-BR';
    return languages.find(n=>n===raw.split('-')[0]);
  }
  function page(lang,hash){
    const to=new URL(lang==='ko'?'index.html':lang+'.html',url);
    to.hash=hash||'';
    return to.href;
  }
  const manual=supported(url.searchParams.get('lang'));
  if(manual&&manual!==here){
    location.replace(page(manual,url.hash)); return;
  }
  if(!manual && here==='ko' && url.pathname.endsWith('/') && !url.hash){
    const detected=(navigator.languages||[navigator.language]).map(supported).find(Boolean)||'en';
    if(detected!==here){location.replace(page(detected));return}
  }
  function init(){
    const picker=document.querySelector('#reading-lang');if(!picker)return;
    picker.hidden=false;
    const links=Array.from(document.querySelectorAll('section[data-reading]'));
    function current(){
      let nearest='top';
      const y=Math.min(175,window.innerHeight*.24);
      for(const section of links) if(section.getBoundingClientRect().top<=y)nearest=section.id;
      return nearest;
    }
    // A keyboard focus change can scroll a sticky select into the viewport centre.
    // Keep the chapter from before Tab and restore the reader's actual place.
    let tabPlace=null;
    document.addEventListener('keydown',evt=>{
      if(evt.key!=='Tab')return;
      const captured=tabPlace={id:current(),y:window.scrollY};
      requestAnimationFrame(()=>{
        if(tabPlace!==captured)return;
        if(document.activeElement===picker&&Math.abs(window.scrollY-captured.y)>1)
          window.scrollTo({top:captured.y,behavior:'instant'});
        tabPlace=null;
      });
    },true);
    picker.addEventListener('change',function(){
      const lang=supported(picker.value);if(!lang||lang===here)return;
      const target=tabPlace?tabPlace.id:current(); location.assign(page(lang,target==='top'?'':target));
    });
    window.addEventListener('pageshow',()=>{picker.value=here});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

(function(){
 function scrollControl(){
   const nav=document.querySelector('.pagetools');
   if(!nav)return;
   let last=window.scrollY;
   function tick(){
     const pos=window.scrollY;
     if(pos<50||pos<last-3)nav.classList.remove('reading');
     if(pos>120&&pos>last+4&&!nav.contains(document.activeElement))nav.classList.add('reading');
     last=pos;
   }
   addEventListener('scroll',tick,{passive:true});
   addEventListener('keydown',e=>{if(e.key==='Tab')nav.classList.remove('reading')});
   document.addEventListener('click',e=>{
     if(e.target.closest('a,button,select,summary,label'))return;
     if(scrollY>120&&!String(getSelection()))nav.classList.toggle('reading');
   });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scrollControl);else scrollControl();
})();
