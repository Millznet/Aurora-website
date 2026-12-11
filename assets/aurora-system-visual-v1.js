
(()=>{'use strict';
const root=document.querySelector('.system-stage');
if(!root||!globalThis.NoraWorker)return;
const scene=root.querySelector('.sysv1-character');
const summaryTitle=root.querySelector('[data-summary-title]');
const summaryCopy=root.querySelector('[data-summary-copy]');
const summaryList=root.querySelector('[data-summary-list]');
const objectTitle=root.querySelector('[data-object-title]');
const objectCopy=root.querySelector('[data-object-copy]');
const objectVisual=root.querySelector('[data-object-visual]');
const sceneLabel=root.querySelector('[data-scene-label]');
const sceneContext=root.querySelector('[data-scene-context]');
const tabs=[...document.querySelectorAll('[data-system-stage]')];
const flowTitle=document.querySelector('[data-flow-title]');
const flowCopy=document.querySelector('[data-flow-copy]');
const flowList=document.querySelector('[data-flow-list]');
const metaPhase=document.querySelector('[data-meta-phase]');
const metaSignal=document.querySelector('[data-meta-signal]');
const metaResult=document.querySelector('[data-meta-result]');
const chain=[...document.querySelectorAll('[data-chain-step]')];
const authorityNote=document.querySelector('[data-authority-note]');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const stages=[
 {id:'evidence',label:'Evidence',hero:'01 / EVIDENCE',context:'SURROUNDING SYSTEM STATE',title:'Capture what changed.',copy:'Preserve the surrounding device and system state before assumptions compress what happened.',bullets:['Process tree, files, network connections and service state are captured together.','The case begins with preserved context, not a single isolated alert.','Aurora records enough structure for later investigation and review.'],objectTitle:'System evidence',objectCopy:'Illustrative evidence package assembled from related files, connections and process context.',visualTitle:'Evidence set',visualStatus:'Preserved',bars:[.82,.58,.71],badges:['files','processes','connections'],flowTitle:'Preserve the evidence first.',flowCopy:'Aurora treats the initial state as the foundation of the case. Evidence comes before interpretation so later response is grounded in what actually existed.',flowBullets:['Collected state is tied to the same case identifier throughout triage.','The preserved package can be reviewed later by operators and downstream systems.','Environmental context matters because suspicious activity rarely exists in isolation.'],metaPhase:'Case opened',metaSignal:'Related state captured',metaResult:'Evidence package ready',authority:'The agent starts with evidence and context. No action authority is required to preserve the state.',poseBase:{expression:'curious',inspect:.78,walk:0,display:0,gazeMix:1}},
 {id:'investigation',label:'Investigate',hero:'02 / INVESTIGATION',context:'CORRELATED CASE DEVELOPMENT',title:'Build the case.',copy:'Autonomously gather and correlate the surrounding evidence until the suspicious activity becomes a coherent case.',bullets:['Related processes, files and connections are examined together.','NORA uses the approved character rig here as the system investigator, not the homepage mascot implementation.','The result is a structured case rather than a loose pile of signals.'],objectTitle:'Correlated activity',objectCopy:'Evidence is stitched into a structured narrative that explains what changed and how the pieces relate.',visualTitle:'Case graph',visualStatus:'In progress',bars:[.46,.88,.67],badges:['lineage','timing','relationships'],flowTitle:'Autonomous investigation narrows the ambiguity.',flowCopy:'Aurora is not just forwarding alerts. It expands the case, checks adjacent evidence and produces a structured explanation that can be reviewed or acted on.',flowBullets:['Correlated evidence helps distinguish noisy anomalies from meaningful changes.','The case grows until the system can propose a response path with supporting context.','Environmental awareness makes the investigation specific to the protected machine and its normal behavior.'],metaPhase:'Case development',metaSignal:'Evidence correlated',metaResult:'Working hypothesis formed',authority:'The agent investigates independently, but authority remains external to the investigation itself.',poseBase:{expression:'focused',inspect:1,walk:.15,display:0,gazeMix:0}},
 {id:'policy',label:'Policy',hero:'03 / POLICY',context:'SEPARATE REASON FROM AUTHORITY',title:'Separate reason from authority.',copy:'Aurora can recommend a response path, but deterministic policy decides what the system is actually allowed to do.',bullets:['The investigation result does not imply permission.','Policy keeps response authority explicit, bounded and reviewable.','This separation is how Aurora stays useful without collapsing safety into one opaque agent decision.'],objectTitle:'Policy boundary',objectCopy:'Typed action proposals are checked against explicit authority before they can move forward.',visualTitle:'Policy check',visualStatus:'Bounded',bars:[.72,.36,.55],badges:['permissions','scope','approval'],flowTitle:'Policy controls authority.',flowCopy:'Aurora can reason about what should happen next, but deterministic policy decides what is permitted in the current environment.',flowBullets:['Allowed actions can vary by endpoint group, mode and engagement type.','The policy layer preserves operator control over authority boundaries.','Reasoning and permission are intentionally not the same thing.'],metaPhase:'Authority gate',metaSignal:'Action path evaluated',metaResult:'Permitted scope identified',authority:'Policy is the boundary between analysis and execution. It decides what is allowed.',poseBase:{expression:'normal',inspect:.32,walk:0,display:0,gazeMix:0}},
 {id:'execution',label:'Execute',hero:'04 / EXECUTION',context:'TYPED RESPONSE PATH',title:'Use a typed path.',copy:'When authority is available, Trust signs and an endpoint or supported adapter executes the approved response path.',bullets:['The response path is typed and bounded rather than improvised.','Execution can be local to an endpoint or delegated through an approved adapter.','The system records what was attempted, by what authority, and under which case.'],objectTitle:'Signed response',objectCopy:'The selected path is prepared for controlled execution and attached to the case record.',visualTitle:'Response plan',visualStatus:'Authorized',bars:[.93,.41,.77],badges:['signed','typed','bounded'],flowTitle:'Execution follows the approved path.',flowCopy:'Aurora executes through explicit, typed mechanisms so the resulting action is auditable and controlled rather than ambiguous.',flowBullets:['Trust signs the approved path before it is executed.','Execution details remain linked to the originating case and policy decision.','Operators can restrict which path types exist in the environment at all.'],metaPhase:'Controlled execution',metaSignal:'Typed path signed',metaResult:'Action initiated',authority:'Trust signs and the endpoint executes. The case record tracks the exact path used.',poseBase:{expression:'excited',inspect:0,walk:.18,display:1,gazeMix:0}},
 {id:'verification',label:'Verify',hero:'05 / VERIFICATION',context:'INDEPENDENT AFTER-STATE',title:'Check the real after-state.',copy:'Aurora checks fresh evidence after execution to determine whether the threat stopped and whether essential services still work.',bullets:['Command success is not assumed to equal recovery.','Verification is evidence-based and independent of the original command path.','If the situation is still abnormal, Aurora can re-triage with the new after-state.'],objectTitle:'After-state',objectCopy:'Fresh evidence confirms the actual system condition and supports retriage when needed.',visualTitle:'Independent check',visualStatus:'Verified',bars:[.69,.74,.89],badges:['after-state','retriage','report'],flowTitle:'Verification checks reality, not intent.',flowCopy:'Aurora verifies the after-state with new evidence. Recovery is measured by what changed in the environment, not by whether the command returned success.',flowBullets:['Independent verification catches cases where a command ran but the problem remains.','Fresh evidence can trigger retriage instead of false closure.','The Control Plane records both the action and the verified result.'],metaPhase:'Post-action review',metaSignal:'Fresh evidence checked',metaResult:'After-state classified',authority:'The verifier checks the result and the Control Plane records truth, including retriage if necessary.',poseBase:{expression:'happy',inspect:.18,walk:0,display:0,gazeMix:0}}
];
let selected=0,raf=0,last=0,clock=0,visible=true; const behavior=NoraWorker.createBehavior(); let gaze={x:0,y:0,active:0,tx:0,ty:0};
function renderObject(stage){
  objectVisual.innerHTML=`<div class="sysv1-visual-core"><div class="sysv1-visual-title"><span>${stage.visualTitle}</span><span>${stage.visualStatus}</span></div><div class="sysv1-visual-bars">${stage.bars.map(v=>`<i style="--fill:${Math.round(v*100)}%"></i>`).join('')}</div><div class="sysv1-badges">${stage.badges.map(b=>`<span>${b}</span>`).join('')}</div></div>`;
}
function renderSummary(stage){
  summaryTitle.textContent=stage.title; summaryCopy.textContent=stage.copy; objectTitle.textContent=stage.objectTitle; objectCopy.textContent=stage.objectCopy; sceneLabel.textContent=stage.hero; sceneContext.textContent=stage.context;
  summaryList.innerHTML=stage.bullets.map(x=>`<li>${x}</li>`).join(''); renderObject(stage);
  flowTitle.textContent=stage.flowTitle; flowCopy.textContent=stage.flowCopy; flowList.innerHTML=stage.flowBullets.map(x=>`<li>${x}</li>`).join(''); metaPhase.textContent=stage.metaPhase; metaSignal.textContent=stage.metaSignal; metaResult.textContent=stage.metaResult; authorityNote.textContent=stage.authority;
  tabs.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.systemStage===stage.id)));
  chain.forEach((node,i)=>node.dataset.active=String(i===selected|| (selected===4&&i===5) || (selected===3&&i===4)?true:false));
  // Map selected stage to authority emphasis
  const activeMap=[0,0,1,3,4];
  chain.forEach((node,i)=>node.dataset.active=String(i===activeMap[selected] || (selected===4&&i===5)));
}
function stagePose(base, t){
  const stage=stages[selected];
  const pulse=(t,up,hold,down)=>{const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)); const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);}; return smooth(t/up)*(1-smooth((t-up-hold)/down));};
  const pose={...base,...stage.poseBase,time:t};
  if(stage.id==='evidence'){pose.inspect=.68+Math.max(0,Math.sin(t*2.4))*.22; pose.expression='curious'; pose.gazeMix=Math.max(stage.poseBase.gazeMix,gaze.active); pose.gazeX=gaze.x; pose.gazeY=gaze.y;}
  else if(stage.id==='investigation'){pose.inspect=.84; pose.walk=.18; pose.expression='focused';}
  else if(stage.id==='policy'){pose.inspect=.22; pose.walk=0; pose.expression='normal';}
  else if(stage.id==='execution'){const cycle=(t%5.6); pose.display=NoraWorker.displayPose(Math.max(0,cycle-1.3),.8); pose.expression=pose.display>.02?'excited':'normal'; pose.hop=2.4*pose.display; pose.walk=.12*(1-pose.display);}
  else if(stage.id==='verification'){pose.inspect=.14; pose.expression=t%6<1.1?'happy':'focused';}
  if(reduced.matches){pose.walk=0; pose.inspect=0; pose.display=0; pose.hop=0;}
  return pose;
}
function frame(now){raf=0; if(document.hidden||!visible){last=0; return;} if(last) clock+=Math.min(.04,(now-last)/1000); last=now; const base=behavior.sample(clock); gaze.x += (gaze.tx-gaze.x)*0.14; gaze.y += (gaze.ty-gaze.y)*0.14; gaze.active += ((gaze.tx||gaze.ty?1:0)-gaze.active)*0.12; const pose=stagePose(base,clock); scene.innerHTML=NoraWorker.render({yaw:-16,elevation:.34,cameraShear:0,scale:.92,pose}).replace('viewBox="0 0 340 320"','viewBox="16 18 308 236"'); raf=requestAnimationFrame(frame);}
function refresh(){if(raf)cancelAnimationFrame(raf); raf=0; last=0; if(!reduced.matches&&visible&&!document.hidden){raf=requestAnimationFrame(frame);} else {const pose=stagePose({blink:0,palpLeft:0,palpRight:0,display:0,hop:0,expression:'normal',lookX:0},clock); scene.innerHTML=NoraWorker.render({yaw:-16,elevation:.34,cameraShear:0,scale:.92,pose}).replace('viewBox="0 0 340 320"','viewBox="16 18 308 236"');}}
function select(i){selected=i; renderSummary(stages[i]); refresh();}
for(const btn of tabs){btn.addEventListener('click',()=>select(stages.findIndex(s=>s.id===btn.dataset.systemStage)));}
const live=root.querySelector('.sysv1-live');
live.addEventListener('pointermove',e=>{const r=live.getBoundingClientRect(); gaze.tx=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width-.5)*2)); gaze.ty=Math.max(-1,Math.min(1,(.48-(e.clientY-r.top)/r.height)*2));});
live.addEventListener('pointerleave',()=>{gaze.tx=0;gaze.ty=0;});
const io=('IntersectionObserver' in window)?new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.target===root){visible=entry.isIntersecting; refresh();}})},{threshold:.15}):null; if(io) io.observe(root); else visible=true;
if(reduced.addEventListener) reduced.addEventListener('change',refresh); else reduced.addListener(refresh);
document.addEventListener('visibilitychange',refresh);
select(0);
})();
