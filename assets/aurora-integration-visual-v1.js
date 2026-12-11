/* Integration diagram: illustrative architecture, not live telemetry. */
(()=>{
 'use strict';
 const root=document.querySelector('.intv1-explorer');
 if(!root)return;
 const original=document.querySelector('.intv1-original');
 const get=s=>root.querySelector(s);
 const graph=get('.intv1-graph'), motionButton=get('.intv1-motion');
 const modeButtons=[...root.querySelectorAll('.intv1-mode')];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const icons={
  stack:'<rect x="3" y="4" width="18" height="6"/><rect x="3" y="14" width="18" height="6"/><path d="M6 7h1m-1 10h1m4-10h7m-7 10h7"/>',
  normalize:'<path d="M3 5h18l-7 8v6l-4 2v-8zM3 5V3m6 2V3m6 2V3m6 2V3"/>',
  graph:'<path d="M5 5l7 7 7-7M5 19l7-7 7 7"/><circle cx="5" cy="5" r="2.5" fill="#0a0a0a"/><circle cx="19" cy="5" r="2.5" fill="#0a0a0a"/><circle cx="12" cy="12" r="3" fill="#0a0a0a"/><circle cx="5" cy="19" r="2.5" fill="#0a0a0a"/><circle cx="19" cy="19" r="2.5" fill="#0a0a0a"/>',
  verify:'<path d="M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6zM8 12l3 3 5-6"/>',
  endpoint:'<rect x="3" y="4" width="18" height="13"/><path d="M8 21h8m-4-4v4M6 8h3m-3 4h7"/>',
  plane:'<rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M9 9v12m3-9h6m-6 3h6m-6 3h4"/>',
  policy:'<path d="M5 4h14v16H5zM8 9l1 1 2-2m2 1h3m-8 5l1 1 2-2m2 1h3"/>',
  trust:'<path d="M6 4h12v16H6zM9 8h6m-6 3h6m-6 6h3"/><circle cx="17" cy="17" r="4" fill="#0a0a0a"/><path d="M15.5 17l1 1 2-2"/>',
  execute:'<path d="M4 5h16v14H4zM7 9l4 3-4 3m7 0h3"/>',
  specialist:'<rect x="6" y="6" width="12" height="12"/><rect x="9" y="9" width="6" height="6"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>'
 };
 const models={
  existing:{number:'01',title:'Keep the stack that already works.',intro:'Existing EDR and SIEM signals feed Aurora normalization and autonomous investigation, with governed response and verification where the integration supports them.',nodes:[
   ['Existing EDR / SIEM','Existing signals','stack','Your existing security infrastructure remains the source of its supported signals. Aurora is added alongside it rather than requiring wholesale replacement.'],
   ['Aurora normalization','Normalize evidence','normalize','Aurora normalizes supported existing signals and can add specialist evidence for the protected environment.'],
   ['Autonomous investigation','Develop the case','graph','The agent gathers and correlates relevant evidence to develop an evidence-grounded case. Investigation does not by itself grant execution authority.'],
   ['Governed response + verification','Where supported','verify','Response and independent verification depend on the capabilities of the integration and the configured authority boundaries.']
  ]},
  full:{number:'02',title:'A native, governed response path.',intro:'From Aurora Endpoint EDR through Control Plane and autonomous triage to deterministic Policy, Trust, bounded execution and independent verification.',nodes:[
   ['Aurora Endpoint EDR','Endpoint evidence','endpoint','The native endpoint supplies evidence from the protected device or system.'],
   ['Control Plane','Case and evidence','plane','The Control Plane coordinates the case record and records evidence, decisions and after-state.'],
   ['Autonomous triage','Investigate + initiate','graph','The agent investigates the case and initiates a typed response path; it does not hold the policy authority.'],
   ['Policy','Decide permission','policy','Deterministic Policy decides what is permitted, separating the agent’s reasoning from execution authority.',true],
   ['Trust','Sign permitted path','trust','Trust signs the permitted, typed response path. The signature does not substitute for independent verification.',true],
   ['Bounded execution','Endpoint or adapter','execute','An endpoint or supported adapter executes only the authorized, bounded path.'],
   ['Independent Verifier','Confirm after-state','verify','The independent verifier checks fresh system evidence and determines the actual after-state, rather than assuming command success means recovery.',true]
  ]},
  hybrid:{number:'03',title:'Complementary coverage, not replacement.',intro:'Existing EDR provides general host coverage alongside Aurora specialist coverage for Linux, edge, robot and ROS2 evidence and response.',nodes:[
   ['Existing EDR','General host coverage','stack','Keep the existing EDR for general host coverage where it already works.'],
   ['Aurora specialist coverage','Linux / edge / robot / ROS2','specialist','Add specialist evidence and response coverage for the protected Linux, edge and robotic environments where supported.']
  ]}
 };
 let mode='existing',selected=0,paused=false,visible=true,wireSvg=null,frameId=0;
 const svgNS='http://www.w3.org/2000/svg';
 function el(tag,cls,content){const x=document.createElement(tag);if(cls)x.className=cls;if(content!==undefined)x.textContent=content;return x;}
 function svg(tag,attrs={}){const x=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));return x;}
 function updateMotion(){const blocked=reduced.matches;motionButton.disabled=blocked||mode==='hybrid';motionButton.setAttribute('aria-pressed',String(paused||blocked));motionButton.textContent=mode==='hybrid'?'Parallel coverage':blocked?'Motion reduced':paused?'Resume motion':'Pause motion';if(wireSvg)wireSvg.dataset.motion=paused||blocked||!visible||document.hidden?'paused':'playing';}
 function updateDetail(i){selected=i;const node=models[mode].nodes[i];get('[data-int-detail-kicker]').textContent=`Component / ${String(i+1).padStart(2,'0')}`;get('[data-int-detail-title]').textContent=node[0];get('[data-int-detail-copy]').textContent=node[3];graph.querySelectorAll('.intv1-node').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));}
 function renderWires(){
  frameId=0;if(!wireSvg||mode==='hybrid')return;
  const r=graph.getBoundingClientRect();if(!r.width||!r.height)return;
  wireSvg.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);
  wireSvg.replaceChildren();
  const defs=svg('defs'), marker=svg('marker',{id:'intv1-arrowhead',markerWidth:6,markerHeight:6,refX:5,refY:3,orient:'auto',markerUnits:'userSpaceOnUse'});
  marker.append(svg('path',{d:'M0 0 L6 3 L0 6 Z',fill:'#989892'}));defs.append(marker);wireSvg.append(defs);
  const rects=[...graph.querySelectorAll('.intv1-node')].map(n=>{const q=n.getBoundingClientRect();return {x:q.x-r.x,y:q.y-r.y,w:q.width,h:q.height,cx:q.x-r.x+q.width/2,cy:q.y-r.y+q.height/2};});
  for(let i=0;i<rects.length-1;i++){
   const a=rects[i],b=rects[i+1];let x1,y1,x2,y2;
   if(Math.abs(a.cy-b.cy)<Math.min(a.h,b.h)*.45){const sign=Math.sign(b.cx-a.cx);x1=a.cx+sign*(a.w/2+2);x2=b.cx-sign*(b.w/2+3);y1=a.cy;y2=b.cy;}
   else{const sign=Math.sign(b.cy-a.cy);x1=a.cx;x2=b.cx;y1=a.cy+sign*(a.h/2+2);y2=b.cy-sign*(b.h/2+3);}
   const d=`M ${x1} ${y1} L ${x2} ${y2}`;
   wireSvg.append(svg('path',{d,class:'intv1-wire-base','marker-end':'url(#intv1-arrowhead)'}));
   const pulse=svg('path',{d,class:'intv1-wire-pulse'});pulse.style.animationDelay=`-${i*.23}s`;wireSvg.append(pulse);
  }
  updateMotion();
 }
 function scheduleWires(){if(!frameId)frameId=requestAnimationFrame(renderWires);}
 function selectMode(id){
  if(!Object.hasOwn(models,id))return;
  mode=id;const model=models[id];graph.dataset.mode=id;get('[data-int-mode-number]').textContent=model.number;get('[data-int-title]').textContent=model.title;get('[data-int-intro]').textContent=model.intro;
  modeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===id)));
  graph.replaceChildren();wireSvg=svg('svg',{class:'intv1-wires','aria-hidden':'true',focusable:'false'});graph.append(wireSvg);
  model.nodes.forEach((node,i)=>{
   if(id==='hybrid'&&i===1){const plus=el('span','intv1-plus','+');plus.setAttribute('aria-hidden','true');graph.append(plus);}
   const b=el('button','intv1-node');b.type='button';b.dataset.boundary=String(Boolean(node[4]));b.setAttribute('aria-pressed','false');
   const top=el('span','intv1-node-top');const icon=el('span','intv1-node-icon');icon.setAttribute('aria-hidden','true');icon.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[node[2]]}</svg>`;top.append(icon,el('span','',String(i+1).padStart(2,'0')));
   b.append(top,el('span','intv1-node-name',node[0]),el('span','intv1-node-role',node[1]));b.addEventListener('click',()=>updateDetail(i));b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')updateDetail(i);});b.addEventListener('focus',()=>updateDetail(i));graph.append(b);
  });
  updateDetail(0);updateMotion();scheduleWires();
 }
 for(const b of modeButtons)b.addEventListener('click',()=>selectMode(b.dataset.mode));
 motionButton.addEventListener('click',()=>{paused=!paused;updateMotion();});
 reduced.addEventListener('change',updateMotion);document.addEventListener('visibilitychange',updateMotion);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;updateMotion();}).observe(graph);
 if('ResizeObserver' in window)new ResizeObserver(scheduleWires).observe(graph);else window.addEventListener('resize',scheduleWires);
 // Reveal the enhancement only after the initial model and content are ready.
 selectMode('existing');root.hidden=false;original.hidden=true;scheduleWires();
})();
