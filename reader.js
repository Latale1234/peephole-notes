'use strict';
(()=>{
  const picker=document.getElementById('reading-lang'),bar=document.querySelector('.pagetools'),edition=document.documentElement.dataset.edition;
  if(!picker||!bar)return;
  const options=Array.from(picker.options),available=options.map(o=>o.value);
  function supported(tag){
    const raw=(tag||'').trim().toLowerCase().replaceAll('_','-');
    const exact=available.find(n=>n.toLowerCase()===raw);
    if(exact)return exact;
    if(/^zh(-|$)/.test(raw))return /^zh-(hant|tw|hk|mo)(-|$)/.test(raw)?'zh-Hant':'zh-Hans';
    if(/^pt(-|$)/.test(raw))return 'pt-BR';
    return available.find(n=>n===raw.split('-')[0]);
  }
  function path(code,id){
    const dst=new URL(options.find(o=>o.value===code).dataset.file,location.href);
    if(id&&id!=='top')dst.hash=id;
    return dst.href;
  }
  const lang=supported(new URL(location.href).searchParams.get('lang'));
  if(lang&&lang!==edition){location.replace(path(lang,location.hash));return}
  const sections=Array.from(document.querySelectorAll('[data-reading]'));
  function position(){
    let key='top';
    const cutoff=Math.min(170,innerHeight*.26);
    for(const section of sections)if(section.getBoundingClientRect().top<=cutoff)key=section.id;
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)key='downloads';
    return key;
  }
  let previous=null,last=scrollY;
  function capture(){previous={pos:position(),y:scrollY}}
  document.addEventListener('keydown',e=>{
    if(e.key!=='Tab')return;
    bar.classList.remove('reading');
    capture();
    const snap=previous;
    requestAnimationFrame(()=>{
      if(document.activeElement===picker&&previous===snap&&Math.abs(scrollY-snap.y)>1)scrollTo({top:snap.y,behavior:'instant'});
      if(document.activeElement!==picker)previous=null;
    });
  },true);
  picker.addEventListener('pointerdown',capture);
  picker.addEventListener('change',()=>{
    const code=supported(picker.value);
    if(!code||code===edition)return;
    const id=previous&&Math.abs(scrollY-previous.y)<100?previous.pos:position();
    location.assign(path(code,id));
  });
  addEventListener('pageshow',()=>{picker.value=edition;previous=null});
  addEventListener('scroll',()=>{
    const now=scrollY;
    if(now<65||now<last-3)bar.classList.remove('reading');
    else if(now>155&&now>last+4&&!bar.matches(':focus-within'))bar.classList.add('reading');
    last=now;
  },{passive:true});
  document.addEventListener('click',e=>{
    if(e.target.closest('a,button,select,summary,label,nav'))return;
    if(scrollY>155&&!String(getSelection()))bar.classList.toggle('reading');
  });
  picker.hidden=false;
})();
