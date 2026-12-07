(()=>{const $=s=>document.querySelector(s),theme=$('#theme'),menu=$('#menu'),sidebar=$('#sidebar'),backdrop=$('#backdrop');theme.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('monolith-theme',next)}catch{}});const sectionMenu=$('#section-menu'),mobile=matchMedia('(max-width:760px)');let navTrigger=menu;function nav(open,restore=true){open=open&&mobile.matches;sidebar.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));sectionMenu.setAttribute('aria-expanded',String(open));backdrop.hidden=!open;document.body.classList.toggle('nav-open',open);if(open){const current=sidebar.querySelector('[aria-current=page]');if(current)current.focus({preventScroll:true});}else if(restore&&sidebar.contains(document.activeElement)&&navTrigger)navTrigger.focus({preventScroll:true});}for(const trigger of [menu,sectionMenu])trigger.addEventListener('click',()=>{navTrigger=trigger;nav(!sidebar.classList.contains('open'))});mobile.addEventListener('change',()=>nav(false,false));backdrop.addEventListener('click',()=>nav(false));sidebar.addEventListener('click',e=>{if(e.target.closest('a'))nav(false)});document.querySelectorAll('.wrap-code').forEach(button=>button.addEventListener('click',()=>{const block=button.closest('.code');const nowrap=block.classList.toggle('no-wrap');button.setAttribute('aria-pressed',String(!nowrap));}));document.querySelectorAll('.copy').forEach(button=>{let timer;const label=button.querySelector('span');button.addEventListener('click',async()=>{const code=button.closest('.code').querySelector('code').textContent;let success=false;try{await navigator.clipboard.writeText(code);success=true;}catch{const t=document.createElement('textarea');t.value=code;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{success=document.execCommand('copy')}catch{}t.remove()}label.textContent=success?'Copied':'Failed';button.classList.toggle('copied',success);clearTimeout(timer);timer=setTimeout(()=>{label.textContent='Copy';button.classList.remove('copied')},1600)})});const dialog=$('#search-dialog'),input=$('#query'),results=$('#results');let index=null,selected=0,rows=[];function render(){if(!index){results.textContent='Loading…';return}const q=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let hits=index.map(p=>{const title=p.title.toLowerCase(),heads=p.headings.join(' ').toLowerCase(),body=p.text.toLowerCase();let score=0;for(const term of q){const s=(title.includes(term)?8:0)+(heads.includes(term)?4:0)+(body.includes(term)?1:0);if(!s)return null;score+=s}return {...p,score}}).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,12);results.replaceChildren();rows=[];selected=0;for(const p of hits){const a=document.createElement('a');a.className='result';a.href=p.url;const title=document.createElement('strong');title.textContent=p.title;const sub=document.createElement('small');sub.textContent=p.group+' · '+p.description;a.append(title,sub);results.append(a);rows.push(a)}if(!rows.length){const p=document.createElement('div');p.className='search-empty';p.textContent='No matching documentation. Try a different term.';results.append(p)}select(0,false)}function select(i,scroll=true){if(!rows.length)return;selected=(i+rows.length)%rows.length;rows.forEach((a,j)=>a.classList.toggle('selected',j===selected));if(scroll)rows[selected].scrollIntoView({block:'nearest'})}async function open(){if(dialog.open)return;if(sidebar.classList.contains("open"))nav(false,false);dialog.showModal();input.value='';input.focus();render();if(!index){try{const r=await fetch('/assets/search.json');if(!r.ok)throw new Error();index=await r.json();render()}catch{results.textContent='Search could not load. Use the documentation navigation.'}}}$('#search-button').addEventListener('click',open);$('#close-search').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});input.addEventListener('input',render);input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();select(selected+1)}else if(e.key==='ArrowUp'){e.preventDefault();select(selected-1)}else if(e.key==='Enter'&&rows.length){e.preventDefault();rows[selected].click()}});document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(dialog.open)dialog.close();else open()}if(e.key==='Escape'&&sidebar.classList.contains('open'))nav(false)});
function initCodePreviews(){
  const previewHeight=192;
  const records=[];
  let frame=0;
  function refresh(){
    frame=0;
    for(const record of records){
      const {block,pre,button}=record;
      const needsPreview=mobile.matches&&pre.scrollHeight>previewHeight+24;
      const collapsed=needsPreview&&!record.expanded;
      block.classList.toggle('is-code-collapsed',collapsed);
      button.hidden=!needsPreview;
      button.setAttribute('aria-expanded',String(!collapsed));
      button.textContent=collapsed?'Expand code':'Collapse code';
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(refresh)}
  const observer='ResizeObserver' in window?new ResizeObserver(schedule):null;
  document.querySelectorAll('article .code').forEach((block,index)=>{
    const pre=block.querySelector('pre'),code=pre&&pre.querySelector('code');
    if(!pre||!code)return;
    if(!pre.id)pre.id='code-preview-'+(index+1);
    const button=document.createElement('button');
    button.type='button';
    button.className='code-preview-toggle';
    button.hidden=true;
    button.setAttribute('aria-controls',pre.id);
    block.appendChild(button);
    const record={block,pre,button,expanded:false};
    records.push(record);
    button.addEventListener('click',()=>{
      record.expanded=!record.expanded;
      if(!record.expanded)pre.scrollTop=0;
      refresh();
      if(!record.expanded&&button.getBoundingClientRect().top<0)button.scrollIntoView({block:'nearest'});
    });
    if(observer)observer.observe(code);
    const wrap=block.querySelector('.wrap-code');
    if(wrap)wrap.addEventListener('click',schedule);
  });
  mobile.addEventListener('change',schedule);
  window.addEventListener('resize',schedule,{passive:true});
  if(document.fonts)document.fonts.ready.then(schedule);
  refresh();
}
initCodePreviews();
const links=[...document.querySelectorAll('.toc nav a')];if(links.length&&'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){links.forEach(a=>a.classList.toggle('active',a.hash==='#'+entry.target.id))}},{rootMargin:'-80px 0px -65% 0px'});for(const h of document.querySelectorAll('article h2[id],article h3[id]'))observer.observe(h)}})();
