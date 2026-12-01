/* REEVA - Kit de costura (aguja, alfiler, botón, estrella, parche, tijeras). Necesita que navbar.js haya creado el header antes. */
(function(){
  const NS='http://www.w3.org/2000/svg';
  const KEY='reeva_sew:'+location.pathname;
  const COLORS=[['Red','#CB1B03'],['Teal','#25799B'],['Navy','#163c4c'],['Sky blue','#A2C5D8'],['Cream','#F7E6CB']];
  const IGNORE='a,button,input,select,textarea,label,summary,[role="button"],header,.sew-tray,.sew-pill,.drawer,.scrim,.modal,.mmenu,.toast';
  let tool='off', color=COLORS[0][1], strokes=[], cur=null, down=false, lastHole=null;

  /* ---------- Capa SVG que cubre toda la página ---------- */
  document.body.style.position='relative';
  const layer=document.createElementNS(NS,'svg');
  layer.setAttribute('class','sew-layer'); layer.setAttribute('aria-hidden','true');
  document.body.appendChild(layer);
  try{ strokes=JSON.parse(localStorage.getItem(KEY))||[]; }catch(e){ strokes=[]; }
  const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(strokes)); }catch(e){} };

  const mk=(n,a)=>{ const el=document.createElementNS(NS,n); for(const k in a) el.setAttribute(k,a[k]); return el; };
  function pathD(p){ let d='M'+p[0]+' '+p[1]; for(let i=2;i<p.length;i+=2) d+=' L'+p[i]+' '+p[i+1]; if(p.length===2) d+=' l.01 0'; return d; }
  const star5=r=>{const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;p.push((q*Math.cos(a)).toFixed(1)+','+(q*Math.sin(a)).toFixed(1));}return p.join(' ');};
  function stamp(s,fresh){
    const g=mk('g',{transform:`translate(${s.p[0]} ${s.p[1]}) rotate(${s.a||0})`,class:fresh?'sew-hole pop':'sew-hole'});
    g.appendChild(mk('ellipse',{cx:1.5,cy:3,rx:17,ry:16,fill:'rgba(22,60,76,.18)'}));
    if(s.t==='b'){
      g.appendChild(mk('circle',{r:16,fill:s.k,stroke:'#163c4c','stroke-width':1.5}));
      g.appendChild(mk('circle',{r:11.5,fill:'none',stroke:'rgba(255,255,255,.7)','stroke-width':1.2,'stroke-dasharray':'3 2.5'}));
      [[-4,-4],[4,-4],[-4,4],[4,4]].forEach(([x,y])=>g.appendChild(mk('circle',{cx:x,cy:y,r:1.9,fill:'#1c2e35'})));
      g.appendChild(mk('path',{d:'M-4 -4L4 4M4 -4L-4 4',stroke:s.c,'stroke-width':1.8,'stroke-linecap':'round'}));
    }else if(s.t==='st'){
      g.appendChild(mk('polygon',{points:star5(21),fill:s.k,stroke:'#163c4c','stroke-width':1.6,'stroke-linejoin':'round'}));
      g.appendChild(mk('polygon',{points:star5(14),fill:'none',stroke:s.c,'stroke-width':1.6,'stroke-dasharray':'3.5 2.5'}));
    }else{
      g.appendChild(mk('rect',{x:-19,y:-19,width:38,height:38,rx:3,fill:s.k,stroke:'#163c4c','stroke-width':1.5}));
      g.appendChild(mk('rect',{x:-15,y:-15,width:30,height:30,rx:2,fill:'none',stroke:s.c,'stroke-width':1.8,'stroke-dasharray':'4 3'}));
    }
    return g;
  }
  function drawStroke(s,fresh){
    const g=mk('g',{});
    if(s.t==='b'||s.t==='st'||s.t==='pa'){ g.appendChild(stamp(s,fresh)); }
    else if(s.t==='s'){
      if(s.c==='#F7E6CB'||s.c==='#A2C5D8') g.appendChild(mk('path',{d:pathD(s.p),fill:'none',stroke:'rgba(22,60,76,.5)','stroke-width':5.4,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':'11 8'}));
      g.appendChild(mk('path',{d:pathD(s.p),fill:'none',stroke:'rgba(22,60,76,.22)','stroke-width':3.4,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':'11 8',transform:'translate(1.2 1.8)'}));
      g.appendChild(mk('path',{d:pathD(s.p),fill:'none',stroke:s.c,'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':'11 8'}));
      g.appendChild(mk('circle',{cx:s.p[0],cy:s.p[1],r:4,fill:s.c}));
    }else{
      for(let i=0;i<s.p.length;i+=2){
        const h=mk('g',{class:fresh&&i===s.p.length-2?'sew-hole pop':'sew-hole',transform:`translate(${s.p[i]} ${s.p[i+1]})`});
        h.appendChild(mk('circle',{r:7,fill:'rgba(22,60,76,.10)'}));
        h.appendChild(mk('circle',{r:4.4,fill:'#1c2e35'}));
        h.appendChild(mk('circle',{r:4.4,fill:'none',stroke:'rgba(255,255,255,.8)','stroke-width':1.3}));
        h.appendChild(mk('circle',{cx:-1.1,cy:-1.1,r:1.3,fill:'rgba(255,255,255,.35)'}));
        g.appendChild(h);
      }
    }
    return g;
  }
  function renderAll(){ layer.replaceChildren(...strokes.map(s=>drawStroke(s,false))); }
  renderAll();

  /* ---------- Cursor y botón en el header ---------- */
  const actions=document.querySelector('.nav__icons');
  const btn=document.createElement('button'); btn.type='button'; btn.className='sew-btn'; btn.id='sewBtn';
  btn.setAttribute('aria-label','Open sewing kit'); btn.setAttribute('aria-expanded','false');
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20 19 5"/><ellipse cx="18.2" cy="5.8" rx="1.1" ry="2.1" transform="rotate(45 18.2 5.8)"/><path d="M20.5 3.5c2 1 1.5 3.5-.5 4.5" stroke-dasharray="1.6 2.2"/><path d="M3 13c3 2 3-3 6-1M12 21c2-1 3 1 5 0" stroke-dasharray="2 2"/></svg><span class="sew-dot" id="sewDot"></span>';
  actions.insertBefore(btn,actions.firstChild);

  const TOOLS={needle:[`<path d="M4 28 26 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="25.5" cy="6.5" rx="1.5" ry="3.2" transform="rotate(45 25.5 6.5)" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M27 4c3 1 3 5-1 6" fill="none" stroke="#CB1B03" stroke-width="1.8" stroke-linecap="round"/>`,'Needle'],pin:[`<path d="M5 27 21 11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="8" r="5" fill="#CB1B03"/><circle cx="22.6" cy="6.6" r="1.5" fill="#fff" opacity=".6"/>`,'Pin'],button:[`<circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12.5" cy="13" r="1.5"/><circle cx="19.5" cy="13" r="1.5"/><circle cx="12.5" cy="19" r="1.5"/><circle cx="19.5" cy="19" r="1.5"/>`,'Button'],star:[`<polygon transform="translate(16 17)" points="${star5(13)}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,'Star'],patch:[`<rect x="6" y="6" width="20" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3.5 2.5"/>`,'Patch'],scissors:[`<circle cx="9" cy="24" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="23" cy="24" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11.5 21 22 5M20.5 21 10 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,'Scissors'],off:[`<path d="M9 4v18l5-4 4 8 4-2-4-8h7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,'Normal']};
  TOOLS.super=[`<g fill="none" stroke="#B8860B" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="24" r="4"/><circle cx="23" cy="24" r="4"/><path d="M11.5 21 22 5M20.5 21 10 5" stroke-width="2.4"/></g><polygon transform="translate(26 7)" points="${star5(5.5)}" fill="#E0A800"/>`,'Super'];
  const tray=document.createElement('div'); tray.className='sew-tray'; tray.id='sewTray'; tray.hidden=true;
  tray.setAttribute('role','dialog'); tray.setAttribute('aria-label','Sewing kit');
  tray.innerHTML=`
    <button type="button" class="x-btn" id="sewX" aria-label="Close sewing kit">×</button>
    <h2>Sewing kit</h2>
    <p class="sew-sub">Sew, pierce, stamp or cut. It all stays on the page.</p>
    <div class="sew-tools" role="group" aria-label="Tools">${Object.entries(TOOLS).map(([k,[i,l]])=>`<button type="button" data-tool="${k}" aria-pressed="${k==='off'}"><svg viewBox="0 0 32 32" aria-hidden="true">${i}</svg><span>${l}</span></button>`).join('')}</div>
    <div class="sew-colors" role="group" aria-label="Thread color"><span>Thread</span>${COLORS.map(([n,h],i)=>`<button type="button" class="swatch${i===0?' on':''}" data-color="${h}" style="--sw:${h}" aria-label="${n} thread"></button>`).join('')}</div>
    <div class="sew-actions"><button type="button" id="sewUndo">Undo</button><button type="button" id="sewClear">Clear all</button></div>
    <p class="sew-hint">Drag with the needle to stitch. Click or drag with the pin to make holes. Click to stamp a button, star or patch, and click a piece with the scissors to cut it. Press Esc to go back to normal. <b>On touch screens, switch to Normal to scroll.</b></p>`;
  document.body.appendChild(tray);

  const CUR={
    needle:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cpath d='M3 29 26 6' stroke='white' stroke-width='5' stroke-linecap='round'/%3E%3Cpath d='M3 29 26 6' stroke='%23163c4c' stroke-width='2.4' stroke-linecap='round'/%3E%3Cellipse cx='26' cy='6' rx='1.4' ry='3' transform='rotate(45 26 6)' fill='white' stroke='%23163c4c' stroke-width='1.4'/%3E%3Cpath d='M27.5 4.5c3 1 3 5-1 6' fill='none' stroke='%23CB1B03' stroke-width='1.8' stroke-linecap='round'/%3E%3C/svg%3E") 3 29, crosshair`,
    pin:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cpath d='M3 29 21 11' stroke='white' stroke-width='5' stroke-linecap='round'/%3E%3Cpath d='M3 29 21 11' stroke='%238a98a0' stroke-width='2.4' stroke-linecap='round'/%3E%3Ccircle cx='24.5' cy='7.5' r='5.5' fill='%23CB1B03' stroke='white' stroke-width='1.5'/%3E%3Ccircle cx='22.8' cy='5.8' r='1.6' fill='white' opacity='.7'/%3E%3C/svg%3E") 3 29, crosshair`
  };
  CUR.super=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Ccircle cx='9' cy='24' r='4' fill='%23fff6d6' stroke='%23B8860B' stroke-width='2'/%3E%3Ccircle cx='23' cy='24' r='4' fill='%23fff6d6' stroke='%23B8860B' stroke-width='2'/%3E%3Cpath d='M11.5 21 22 5M20.5 21 10 5' stroke='%23B8860B' stroke-width='2.6' stroke-linecap='round'/%3E%3Cpath d='M25 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1z' fill='%23E0A800'/%3E%3C/svg%3E") 16 8, crosshair`;
  CUR.scissors=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Ccircle cx='9' cy='24' r='4' fill='white' stroke='%23163c4c' stroke-width='2'/%3E%3Ccircle cx='23' cy='24' r='4' fill='white' stroke='%23163c4c' stroke-width='2'/%3E%3Cpath d='M11.5 21 22 5M20.5 21 10 5' stroke='%23163c4c' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E") 16 8, crosshair`;
  const pill=document.createElement('div'); pill.className='sew-pill'; pill.hidden=true;
  pill.innerHTML='<span id="sewPillTxt"></span><button type="button" id="sewScroll">Scroll</button><button type="button" id="sewDone">Done</button>';
  document.body.appendChild(pill);
  if(!matchMedia('(pointer:coarse)').matches) pill.querySelector('#sewScroll').remove();
  const scrollBtn=pill.querySelector('#sewScroll');
  if(scrollBtn) scrollBtn.onclick=()=>{ const on=document.body.classList.toggle('sew-scroll'); scrollBtn.textContent=on?'Draw':'Scroll'; };
  pill.querySelector('#sewDone').onclick=()=>setTool('off');
  let cuts=[]; const restoreBtn=document.createElement('button'); restoreBtn.type='button'; restoreBtn.textContent='Restore page'; restoreBtn.hidden=true;
  pill.insertBefore(restoreBtn,pill.querySelector('#sewDone'));
  function updatePill(){ pill.hidden=tool==='off'&&!cuts.length; pill.querySelector('#sewPillTxt').textContent=tool==='off'?'Page cut':'Tool: '+TOOLS[tool][1]; restoreBtn.hidden=!cuts.length; }
  function setTool(t){
    tool=t; document.body.classList.remove('tool-needle','tool-pin','sewing');
    if(t!=='off'){ document.body.classList.add('tool-'+t,'sewing'); document.body.style.setProperty('--sew-cursor',CUR[t]||'crosshair'); }
    document.body.classList.remove('sew-scroll'); if(scrollBtn) scrollBtn.textContent='Scroll';
    updatePill();
    tray.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===t)));
    document.getElementById('sewDot').classList.toggle('on',t!=='off');
  }
  function openTray(open){
    tray.hidden=!open; btn.setAttribute('aria-expanded',String(open));
    if(open){ const r=btn.getBoundingClientRect(); tray.style.top=(r.bottom+12)+'px'; tray.style.right=Math.max(12,window.innerWidth-r.right-8)+'px'; }
  }
  btn.addEventListener('click',()=>openTray(tray.hidden));
  document.getElementById('sewX').addEventListener('click',()=>openTray(false));
  tray.addEventListener('click',e=>{
    const t=e.target.closest('[data-tool]'); if(t) setTool(t.dataset.tool);
    const c=e.target.closest('[data-color]'); if(c){ color=c.dataset.color; tray.querySelectorAll('[data-color]').forEach(x=>x.classList.toggle('on',x===c)); if(tool!=='needle') setTool('needle'); }
  });
  document.getElementById('sewUndo').addEventListener('click',undo);
  document.getElementById('sewClear').addEventListener('click',()=>{ strokes=[]; save(); renderAll(); });
  function undo(){ if(!strokes.length) return; strokes.pop(); save(); renderAll(); }
  window.addEventListener('resize',()=>{ if(!tray.hidden) openTray(true); });

  /* ---------- Dibujo ---------- */
  const pt=e=>{ const r=document.body.getBoundingClientRect(); return [Math.round(e.clientX-r.left),Math.round(e.clientY-r.top)]; };
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function segDist(p,x1,y1,x2,y2){ const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy; let t=l?((p[0]-x1)*dx+(p[1]-y1)*dy)/l:0; t=Math.max(0,Math.min(1,t)); return Math.hypot(p[0]-x1-t*dx,p[1]-y1-t*dy); }
  function near(s,p){ const q=s.p; if(s.t==='s'){ if(q.length===2) return dist(p,q)<14; for(let i=0;i<q.length-2;i+=2) if(segDist(p,q[i],q[i+1],q[i+2],q[i+3])<14) return true; return false; } for(let i=0;i<q.length;i+=2) if(dist(p,[q[i],q[i+1]])<20) return true; return false; }
  function cut(p){ for(let i=strokes.length-1;i>=0;i--) if(near(strokes[i],p)){ strokes.splice(i,1); save(); renderAll(); return; } }
  document.addEventListener('pointerdown',e=>{
    if(tool==='off'||e.button>0||e.target.closest(IGNORE)||document.body.classList.contains('sew-scroll')) return;
    e.preventDefault(); const p=pt(e);
    if(tool==='super') return;
    if(tool==='scissors'){ cut(p); return; }
    if(tool==='button'||tool==='star'||tool==='patch'){
      const K=['#CB1B03','#25799B','#A2C5D8','#F7E6CB','#163c4c'].filter(x=>x!==color);
      const st={t:tool==='button'?'b':tool==='star'?'st':'pa',p:[p[0],p[1]],c:color,k:K[Math.floor(Math.random()*K.length)],a:Math.round(Math.random()*30-15)};
      strokes.push(st); layer.appendChild(drawStroke(st,true)); save(); return;
    }
    down=true;
    cur={t:tool==='needle'?'s':'h',c:color,p:[p[0],p[1]]}; lastHole=p;
    strokes.push(cur);
    const node=drawStroke(cur,true); cur.node=node; layer.appendChild(node);
  });
  document.addEventListener('pointermove',e=>{
    if(!down||!cur) return;
    const p=pt(e);
    if(cur.t==='s'){
      const n=cur.p.length, last=[cur.p[n-2],cur.p[n-1]];
      if(dist(p,last)<4) return;
      cur.p.push(p[0],p[1]);
      const ds=cur.node.querySelectorAll('path'); ds.forEach(x=>x.setAttribute('d',pathD(cur.p)));
    }else if(dist(p,lastHole)>=16){
      cur.p.push(p[0],p[1]); lastHole=p;
      const g=drawStroke({t:'h',p:[p[0],p[1]]},true); cur.node.appendChild(g.firstChild);
    }
  });
  const end=()=>{ if(!down) return; down=false; if(cur){ delete cur.node; save(); } cur=null; };
  document.addEventListener('pointerup',end); document.addEventListener('pointercancel',end);
  document.addEventListener('selectstart',e=>{ if(down) e.preventDefault(); });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && tool!=='off'){ setTool('off'); }
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&tool!=='off'){ e.preventDefault(); undo(); }
  });

  /* ---------- Super tijeras (secreto: 3 clics seguidos en el logo) ---------- */
  let unlocked=false; try{ unlocked=localStorage.getItem('reeva_super')==='1'; }catch(e){}
  const superBtn=tray.querySelector('[data-tool="super"]'); superBtn.hidden=!unlocked;
  const CUT_SEL='h1,h2,h3,h4,p,li,img,figure,blockquote,.btn,.stat-card,.env-card,.step,.cc-card,.product-card,.pcard,.footer__big,.ally,.calc-box,.hero-content,.footer-logo,.cat-tabs,.shop-tools,.maker-note';
  const NOCUT='header,.sew-tray,.sew-pill,.drawer,.scrim,.modal,.mmenu,.toast,.sew-unlock';
  const cutSvg=document.createElementNS(NS,'svg'); cutSvg.setAttribute('class','sew-cut'); cutSvg.setAttribute('aria-hidden','true');
  const cutLine=mk('line',{stroke:'#E0A800','stroke-width':3,'stroke-dasharray':'10 7','stroke-linecap':'round'}); cutSvg.appendChild(cutLine);
  document.body.appendChild(cutSvg);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches; let cutA=null;
  function banner(){ const b=document.createElement('div'); b.className='sew-unlock'; b.setAttribute('role','status'); b.innerHTML='<b>Super scissors unlocked</b><span>Drag a line across anything on the page to cut it. Use Restore page to sew it back.</span>'; document.body.appendChild(b); setTimeout(()=>b.classList.add('out'),4200); setTimeout(()=>b.remove(),4800); }
  function unlock(){ unlocked=true; try{ localStorage.setItem('reeva_super','1'); }catch(e){} superBtn.hidden=false; openTray(true); setTool('super'); banner(); }
  const logo=document.querySelector('header .nav__logo');
  if(logo){ let n=0,tm; logo.addEventListener('click',e=>{
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    e.preventDefault(); n++; clearTimeout(tm);
    if(n>=3){ n=0; unlock(); } else tm=setTimeout(()=>{ n=0; location.href=logo.getAttribute('href')||'index.html'; },380);
  }); }
  function sliceEl(el,a,b){
    const r=el.getBoundingClientRect(), par=el.offsetParent; if(!par||r.width<8||r.height<8) return;
    const ax=a.x-r.left, ay=a.y-r.top; let dx=b.x-a.x, dy=b.y-a.y; const L=Math.hypot(dx,dy)||1; dx/=L; dy/=L;
    const nx=-dy, ny=dx, K=4000, A=[ax-dx*K,ay-dy*K], B=[ax+dx*K,ay+dy*K];
    const poly=sd=>'polygon('+[A,B,[B[0]+nx*K*sd,B[1]+ny*K*sd],[A[0]+nx*K*sd,A[1]+ny*K*sd]].map(q=>q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px').join(',')+')';
    const clone=el.cloneNode(true); clone.removeAttribute('id'); clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
    clone.setAttribute('aria-hidden','true'); clone.setAttribute('inert',''); clone.dataset.cut='clone';
    const pr=par.getBoundingClientRect();
    Object.assign(clone.style,{position:'absolute',left:(r.left-pr.left-par.clientLeft+par.scrollLeft)+'px',top:(r.top-pr.top-par.clientTop+par.scrollTop)+'px',width:r.width+'px',height:r.height+'px',margin:'0',boxSizing:'border-box',pointerEvents:'none',transform:'none',clipPath:poly(-1)});
    const rec={el,clone,style:el.getAttribute('style')}; cuts.push(rec);
    el.dataset.cut='1'; el.parentNode.insertBefore(clone,el.nextSibling); el.style.clipPath=poly(1);
    [[el,1],[clone,-1]].forEach(([node,sd])=>{
      if(reduce){ node.style.visibility='hidden'; return; }
      const an=node.animate([
        {transform:'translate(0,0) rotate(0deg)',opacity:1},
        {transform:`translate(${nx*sd*14}px,${ny*sd*14}px) rotate(${sd*1.5}deg)`,opacity:1,offset:.22},
        {transform:`translate(${nx*sd*60}px,${ny*sd*60+520}px) rotate(${sd*(14+Math.random()*10)}deg)`,opacity:0}
      ],{duration:1500+Math.random()*300,easing:'cubic-bezier(.4,0,.9,.5)',fill:'forwards'});
      an.onfinish=()=>{ an.cancel(); node.style.visibility='hidden'; };
    });
  }
  function superCut(a,b){
    const len=Math.hypot(b.x-a.x,b.y-a.y), steps=Math.ceil(len/14), found=new Set(), r0=document.body.getBoundingClientRect(); let changed=false;
    for(let i=0;i<=steps;i++){
      const x=a.x+(b.x-a.x)*i/steps, y=a.y+(b.y-a.y)*i/steps;
      const hit=document.elementsFromPoint(x,y).find(el=>el!==document.body&&el!==document.documentElement&&!(el instanceof SVGElement));
      const t=hit&&hit.closest(CUT_SEL);
      if(t&&!t.closest(NOCUT)&&!t.dataset.cut&&!t.querySelector('.leaflet-container')&&getComputedStyle(t).position!=='fixed') found.add(t);
      const q=[Math.round(x-r0.left),Math.round(y-r0.top)];
      for(let k=strokes.length-1;k>=0;k--) if(near(strokes[k],q)){ strokes.splice(k,1); changed=true; }
    }
    const all=[...found]; all.filter(el=>!all.some(o=>o!==el&&o.contains(el))).forEach(el=>sliceEl(el,a,b));
    if(changed){ save(); renderAll(); } updatePill();
  }
  restoreBtn.onclick=()=>{ cuts.forEach(({el,clone,style})=>{ el.getAnimations().forEach(x=>x.cancel()); clone.remove(); if(style==null) el.removeAttribute('style'); else el.setAttribute('style',style); delete el.dataset.cut; }); cuts=[]; updatePill(); };
  document.addEventListener('pointerdown',e=>{
    if(tool!=='super'||e.button>0||e.target.closest(NOCUT)||document.body.classList.contains('sew-scroll')) return;
    cutA={x:e.clientX,y:e.clientY};
    ['x1','x2'].forEach(k=>cutLine.setAttribute(k,cutA.x)); ['y1','y2'].forEach(k=>cutLine.setAttribute(k,cutA.y));
    cutSvg.classList.add('on');
  });
  document.addEventListener('pointermove',e=>{ if(!cutA) return; cutLine.setAttribute('x2',e.clientX); cutLine.setAttribute('y2',e.clientY); });
  const endCut=e=>{ if(!cutA) return; const a=cutA; cutA=null; cutSvg.classList.remove('on'); if(e.type==='pointercancel') return; const b={x:e.clientX,y:e.clientY}; if(Math.hypot(b.x-a.x,b.y-a.y)>=30) superCut(a,b); };
  document.addEventListener('pointerup',endCut); document.addEventListener('pointercancel',endCut);
  document.addEventListener('click',e=>{ if(tool==='super'&&!e.target.closest(NOCUT)){ e.preventDefault(); e.stopPropagation(); } },true);
})();
