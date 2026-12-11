
/* NORA worker V4 — preserved solid shapes, fixed presentation and natural behavior, parametric 2.5D vector rig.
 * Geometry in model units; x right, y up, z forward. No external dependencies.
 * The original front face is deliberately preserved, including pixel optics.
 */
(function(root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NoraWorker = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function(){
  'use strict';
  const C={face:'#090909',rear:'#151515',top:'#303030',side:'#171717',edge:'#aaaaaa',white:'#eeeeee',leg:'#222222',legSide:'#141414',legTop:'#303030',sensor:'#eeeeee'};
  const W=340,H=320;
  // Lower the approved octagonal head about its lower edge; extend its depth.
  const headX=1.19, headY=1.06;
  const headPoint=([x,y])=>[x*headX,-44+(y+44)*headY];
  const HEAD=[[-48,44],[48,44],[65,27],[65,-31],[53,-44],[-53,-44],[-65,-31],[-65,27]].map(headPoint);
  const ABD=[[-36,29],[36,29],[48,17],[48,-19],[36,-29],[-36,-29],[-48,-19],[-48,17]].map(([x,y])=>[x*.62,y*.68-19]);
  // Same bent, broad silhouette as the approved SVG. No tapered insect limbs.
  const LEG_OUT=[[62,-41],[105,-45],[118,-73],[118,-84],[106,-84],[106,-77],[92,-63],[52,-63]];
  const LEG_IN=[[54,-28],[85,-31],[98,-59],[98,-74],[86,-74],[86,-63],[72,-49],[52,-49]];
  const parts=[];
  function area(p){return p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)/2;}
  function prism(id,poly,z0,z1,style,pivot=[0,0,0],extra={}){
    if(area(poly)<0) poly=poly.slice().reverse();
    const a=poly.map(p=>[p[0],p[1],z0]);
    const b=poly.map(p=>[p[0],p[1],z1]);
    const faces=[{v:b,kind:'front'},{v:a.slice().reverse(),kind:'back'}];
    for(let i=0;i<a.length;i++){let j=(i+1)%a.length;faces.push({v:[a[i],a[j],b[j],b[i]],kind:'side'});}
    parts.push({id,faces,style,pivot,...extra});
  }
  prism('abdomen',ABD,-101,-66,{front:C.rear,back:C.rear,side:C.side,top:'#292929',stroke:C.edge,width:2});
  // First pair is the large foreground pair. Second pair overlaps behind it.
  // Rear pairs are smaller and tucked under the abdomen, rather than fanning out.
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const z=[-3,-23,-43,-64][i];
      const silhouetteZ=[-3,-19,-35,-52][i];
      let outline=i===0?LEG_OUT:i===1?LEG_IN:LEG_IN.map(([x,y])=>[52+(x-52)*.76,-33+(y+28)*.9]);
      outline=outline.map(([x,y])=>[s*x,y]);
      // Correct the approved front-view silhouette for the oblique projection.
      if(i<2) outline=outline.map(([x,y])=>[x+s*(i===0?8:5),y+.34*silhouetteZ]);
      else outline=outline.map(([x,y])=>[s*(24+(Math.abs(x)-24)*.69),-30+(y+30)*.90]);
      if(i===1) outline=outline.map(([x,y])=>[x,y-7]);
      prism(`${s<0?'left':'right'}-leg-${i+1}`,outline,z-(i<2?17:12),z,{front:C.leg,back:'#1b1b1b',side:C.legSide,top:C.legTop,stroke:i<2?C.edge:'#777777',width:1.8},[s*(i===0?77:i===1?62:35),i===0?-47:-36,z],{leg:true,side:s,pair:i});
    }
  }
  prism('head',HEAD,-68,0,{front:C.face,back:C.rear,side:C.side,top:C.top,stroke:C.white,width:2.5},[0,0,-34]);
  for(const side of [-1,1]){
    const x=side*30;
    prism(`${side<0?'left':'right'}-pedipalp`,[[x-11.5,-47],[x+11.5,-47],[x+11.5,-59],[x-11.5,-59]],-8,1,{front:C.leg,back:C.leg,side:C.legSide,top:C.legTop,stroke:C.edge,width:1.8},[x,-44,-2],{palp:true,side});
  }
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const deg=x=>x*Math.PI/180;
  const sub=(a,b)=>a.map((x,i)=>x-b[i]);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  // Newell normal works for concave silhouette polygons as well as convex faces.
  function normalOf(v){let n=[0,0,0];for(let i=0;i<v.length;i++){let a=v[i],b=v[(i+1)%v.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1]);}return n;}
  const fmt=x=>Number(x.toFixed(2));
  function render(options={}){
    const angle=deg(options.yaw||0), co=Math.cos(angle),si=Math.sin(angle);
    const sy=clamp(options.elevation===undefined?.34:options.elevation,.06,.8),sx=options.cameraShear===undefined?0:options.cameraShear;
    const scale=options.scale===undefined?.88:options.scale;
    const anim=options.pose||{},time=Number(anim.time||0),walk=clamp(anim.walk||0,0,1),inspect=clamp(anim.inspect||0,0,1),hop=clamp(anim.hop||0,0,28),blink=clamp(anim.blink||0,0,1);
    const display=clamp(anim.display||0,0,1), expression=anim.expression||"normal";
    const lookX=clamp(anim.lookX||0,-3,3),lookY=clamp(anim.lookY||0,-3,3);
    // Cursor tracking is confined to the two optical highlights; the eye outline is unchanged.
    const gazeWeight=clamp(anim.gazeWeight||0,0,1);
    const gazeX=clamp(anim.gazeX||0,-1,1),gazeY=clamp(anim.gazeY||0,-1,1);
    const bob=hop+(walk?Math.abs(Math.sin(time*10))*1.8*walk:0);
    const view=[sx,sy,1];
    const rot=(p)=>{let [x,y,z]=p;z+=26;return [co*x-si*z,y,si*x+co*z];};
    function project(v){return [W/2+scale*(v[0]-sx*v[2]),210+scale*(-(v[1]+84)+sy*v[2])];}
    function modelPoint(p,part){
      let [x,y,z]=p;
      if(part.leg){
        const phase=time*10+part.pair*Math.PI+ (part.side===1?Math.PI:0);
        // Only the foremost left/right pair performs the raised-leg display.
        // Rotate whole limbs about their anchored roots. No geometry substitution.
        const lifted=part.pair===0?display:0;
        const a=Math.sin(phase)*.085*walk*(1-display)+part.side*lifted*1.55;
        const pivot=part.pivot,dx=x-pivot[0],dy=y-pivot[1];
        x=pivot[0]+dx*Math.cos(a)-dy*Math.sin(a);
        y=pivot[1]+dx*Math.sin(a)+dy*Math.cos(a)+Math.max(0,Math.sin(phase))*5*walk*(1-display);
        z+=Math.cos(phase)*3*walk*(1-display);
      }
      if(part.palp){
        const v=part.side<0?anim.palpLeft:anim.palpRight;
        const motion=v===undefined?Math.max(0,Math.sin(time*5+(part.side<0?0:Math.PI)))*inspect:clamp(v,0,1);
        y-=9*motion;
      }
      return [x,y+bob,z];
    }
    const faceData=[];
    for(const part of parts){
      for(const face of part.faces){
        const pts=face.v.map(v=>rot(modelPoint(v,part)));
        const normal=normalOf(pts);
        if(dot(normal,view)<=.001)continue;
        const n0=normalOf(face.v);
        let fill=part.style[face.kind]||part.style.side;
        if(face.kind==='side' && n0[1]>Math.abs(n0[0])*.4)fill=part.style.top;
        let edge=part.style.stroke;
        if(part.id==='head' && face.kind!=='front')edge=C.edge;
        // For each part, visible surface polygons are sorted back to front.
        const depth=pts.reduce((sum,p)=>sum+dot(p,view),0)/pts.length;
        faceData.push({part,face,pts,depth,fill,edge});
      }
    }
    faceData.sort((a,b)=>a.depth-b.depth);
    if(Math.abs(angle)<.20&&Math.abs(sx)<.32){
      // Draw the complete shell over the attached leg roots. Keep the solids intact.
      const layer=d=>d.part.id==='head'?2:d.part.palp?1:0;
      faceData.sort((a,b)=>layer(a)-layer(b)||a.depth-b.depth);
    }
    function polygon(pts,fill,stroke,width){const coords=pts.map(project).map(p=>p.map(fmt).join(',')).join(' ');return `<polygon points="${coords}" fill="${fill}" stroke="${stroke||'none'}" stroke-width="${fmt((width||0)*scale)}" stroke-linejoin="miter" stroke-miterlimit="3"/>`;}
    let out=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="NORA mechanical jumping spider">`;
    function decal(p,fill,stroke,width,part){return polygon(p.map(([x,y])=>rot(modelPoint([...headPoint([x,y]),.01],part))),fill,stroke,width);}
    function rect(x,y,w,h,fill,part){return decal([[x,y],[x+w,y],[x+w,y-h],[x,y-h]],fill,null,0,part);}
    function highlights(ex,focused,part){
      const baseX=ex+3+lookX,baseY=focused?0:13+lookY;
      const grayX=ex-11+lookX,grayY=focused?-11:-11+lookY;
      const whiteH=focused?8:10;
      if(!gazeWeight){
        return rect(baseX,baseY,10,whiteH,'#ffffff',part)+rect(grayX,grayY,6,5,'#777777',part);
      }
      // Keep a margin from the stepped eye outline at every tracked position.
      const targetX=ex-5+9*gazeX;
      const targetY=focused?-1+4*gazeY:4+7*gazeY;
      const x=baseX+(targetX-baseX)*gazeWeight;
      const y=baseY+(targetY-baseY)*gazeWeight;
      return rect(grayX,grayY,6,5,'#777777',part)+rect(x,y,10,whiteH,'#ffffff',part);
    }
    for(const d of faceData){
      out+=`<g data-part="${d.part.id}">${polygon(d.pts,d.fill,d.edge,d.part.style.width)}`;
      if(d.part.id==='head'&&d.face.kind==='front'){
        for(const ex of [-27,27]){
          // Pixel-stepped eyes identical to the approved front reference.
          if(blink>.84){out+=rect(ex-17,3,34,3,C.white,d.part);}
          else if(expression==='excited'){
            // Mirror inward-pointing pixel-like chevrons. Face and optics keep their original size.
            const sign=ex<0?1:-1;
            const chevron=[[-15,14],[-8,14],[15,0],[-8,-14],[-15,-14],[-15,-8],[2,0],[-15,8]];
            out+=decal(chevron.map(([x,y])=>[ex+sign*x,y]),C.white,null,0,d.part);
          }
          else if(expression==='happy'){
            const arch=[[-16,-7],[-16,1],[-10,1],[-10,7],[-5,7],[-5,13],[5,13],[5,7],[10,7],[10,1],[16,1],[16,-7],[9,-7],[9,-1],[3,-1],[3,5],[-3,5],[-3,-1],[-9,-1],[-9,-7]];
            out+=decal(arch.map(([x,y])=>[ex+x,y]),C.white,null,0,d.part);
          }
          else if(expression==='focused'){
            const eye=[[-18,5],[18,5],[18,-15],[12,-15],[12,-21],[-12,-21],[-12,-15],[-18,-15]];
            out+=decal(eye.map(([x,y])=>[ex+x,y]),'#000000',C.white,2.5,d.part);
            out+=highlights(ex,true,d.part);
          }
          else{
            const y=0;
            const eye=[[-12,18],[12,18],[12,13],[18,13],[18,-15],[12,-15],[12,-21],[-12,-21],[-12,-15],[-18,-15],[-18,13],[-12,13]];
            out+=decal(eye.map(([x,e])=>[ex+x,y+e]),'#000000',C.white,2.5,d.part);
            out+=highlights(ex,false,d.part);
          }
        }
        out+=rect(-58,-18,6,6,C.sensor,d.part)+rect(52,-18,6,6,C.sensor,d.part);
      }
      out+='</g>';
    }
    return out+'</svg>';
  }
  // One finite gesture: quick reaction, a true stationary hold, relaxed return.
  const RISE=.16, LOWER=.32;
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
  const quick=x=>1-Math.pow(1-clamp(x,0,1),2);
  function displayPose(t,hold=.8){
    if(t<0)return 0;
    if(t<RISE)return quick(t/RISE);
    if(t<RISE+hold)return 1;
    if(t<RISE+hold+LOWER)return 1-smooth((t-RISE-hold)/LOWER);
    return 0;
  }
  function createBehavior(random=Math.random){
    const rand=(lo,hi)=>lo+(hi-lo)*random();
    const pulse=(t,up,hold,down)=>smooth(t/up)*(1-smooth((t-up-hold)/down));
    let blinkAt,workAt,raiseAt,blinkStart,workStart,raiseStart,hold,first,cycles,workExpression,lookDirection,happyUntil;
    function reset(t=0){
      blinkAt=t+rand(1.6,2.8);workAt=t+rand(.6,1.4);raiseAt=t+rand(6,9);
      blinkStart=workStart=raiseStart=null;happyUntil=-Infinity;
      first=true;cycles=2;workExpression='normal';lookDirection=0;
    }
    reset();
    function sample(t){
      if(raiseStart!==null&&t-raiseStart>=RISE+hold+LOWER){
        raiseStart=null;raiseAt=t+rand(8,16);happyUntil=t+.55;
        blinkAt=Math.max(blinkAt,happyUntil+.2);
        workAt=t+.2;workStart=null;
      }
      if(raiseStart===null&&t>=raiseAt){
        raiseStart=t;hold=rand(.65,.85);blinkStart=null;
        // The current work bout is allowed to settle into the attention pose.
      }
      if(blinkStart!==null&&t-blinkStart>=.30){blinkStart=null;blinkAt=t+rand(4,7);}
      if(raiseStart===null&&t>=happyUntil&&blinkStart===null&&t>=blinkAt)blinkStart=t;
      if(workStart!==null&&t-workStart>=cycles*1.20){workStart=null;workAt=t+rand(.5,1.4);}
      if(raiseStart===null&&workStart===null&&t>=workAt){
        workStart=t;first=random()<.5;cycles=random()<.55?2:3;
        const choice=random();workExpression=choice<.18?'focused':choice<.35?'curious':'normal';
        lookDirection=random()<.5?-1:1;
      }
      let a=0,b=0,expression=t<happyUntil?'happy':'normal',lookX=0;
      if(workStart!==null){
        const age=t-workStart,p=age%1.20;
        a=pulse(p,.22,.07,.25);b=pulse(p-.60,.22,.07,.25);
        if(expression==='normal'&&age>.25&&age<1.05){
          expression=workExpression;
          if(expression==='curious')lookX=3*lookDirection*pulse(age-.25,.18,.35,.27);
        }
      }
      let display=0;
      if(raiseStart!==null){
        const age=t-raiseStart;
        display=displayPose(age,hold);
        // Smoothly reduce the working motion as the legs rise. No limb rotation added.
        a*=1-display;b*=1-display;
        expression=display===1||age<RISE+hold?'excited':'normal';lookX=0;
      }
      return {blink:raiseStart!==null||blinkStart===null?0:pulse(t-blinkStart,.07,.16,.07),
        palpLeft:first?a:b,palpRight:first?b:a,display,hop:2.4*display,expression,lookX};
    }
    return {sample,reset};
  }
  return {render,displayPose,createBehavior,width:W,height:H,geometry:()=>JSON.parse(JSON.stringify(parts)),parts:parts.map(({id,pivot,leg,palp})=>({id,pivot,leg:!!leg,palp:!!palp}))};
});

/* Stationary illustrative workflow. No live telemetry. */
(()=>{'use strict';
const el=document.querySelector('.au-nora-identity');if(!el||!globalThis.NoraWorker)return;
const holder=el.querySelector('.au-nora-character'),controls=el.querySelector('.au-nora-controls'),buttons=[...controls.querySelectorAll('button')],state=el.querySelector('.au-nora-state'),desc=el.querySelector('.au-nora-description'),object=el.querySelector('.au-nora-object-label');
const scenes=[
 {title:'01 / INVESTIGATE',desc:'Examines related processes, files and connections to understand suspicious activity.',object:'SYSTEM EVIDENCE'},
 {title:'02 / RESPOND',desc:'Selects a targeted defensive action. Aurora checks your permissions before carrying it out.',object:'RESPONSE PLAN'},
 {title:'03 / VERIFY',desc:'Checks fresh system evidence to determine whether the threat stopped and essential services still work.',object:'AFTER-STATE'}
];
const motion=matchMedia('(prefers-reduced-motion: reduce)'),behavior=NoraWorker.createBehavior();
let visible=true,raf=0,last=0,clock=0,drawAt=-Infinity,previous='';
// Mouse coordinates remain local to the page; no network calls or telemetry.
let pointer=null,gazeX=0,gazeY=0,gazeWeight=0;
function clearPointer(){pointer=null;}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'||e.pointerType==='pen')pointer={x:e.clientX,y:e.clientY};
},{passive:true});
document.addEventListener('pointerout',e=>{if(e.relatedTarget===null)clearPointer();},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')clearPointer();},{passive:true});
window.addEventListener('blur',clearPointer);
function gazePose(p,dt){
 let x=0,y=0,weight=0;
 const allowed=p.display===0&&p.expression!=='excited'&&p.expression!=='happy';
 if(pointer&&allowed&&!motion.matches){
   const svg=holder.querySelector('svg'),matrix=svg&&svg.getScreenCTM();
   if(matrix){
     const center=new DOMPoint(170,143.85).matrixTransform(matrix);
     const radius=Math.max(24,holder.clientWidth*.48);
     x=(pointer.x-center.x)/radius;y=(center.y-pointer.y)/radius;
     const length=Math.max(1,Math.hypot(x,y));x/=length;y/=length;weight=1;
   }
 }
 const blend=1-Math.exp(-Math.max(0,dt)/.095);
 const ease=(a,b)=>Math.abs(a-b)<.001?b:a+(b-a)*blend;
 gazeX=ease(gazeX,x);gazeY=ease(gazeY,y);gazeWeight=ease(gazeWeight,weight);
 return {...p,gazeX,gazeY,gazeWeight:allowed?gazeWeight:0};
}
function render(pose={},force=false){
 const p={display:0,blink:0,palpLeft:0,palpRight:0,hop:0,expression:"normal",lookX:0,gazeX:0,gazeY:0,gazeWeight:0,...pose};
 const key=Object.values(p).map(x=>typeof x==='number'?x.toFixed(4):x).join(',');if(!force&&key===previous)return;previous=key;
 // Stable, shallow front view. Keep the same visual depth as the approved design.
 holder.innerHTML=NoraWorker.render({yaw:0,cameraShear:0,elevation:.34,pose:p}).replace('viewBox="0 0 340 320"','viewBox="20 24 300 222"');
 holder.dataset.lift=p.display.toFixed(4);holder.dataset.blink=String(p.blink>.84);holder.dataset.expression=p.blink>.84?"blink":p.expression;
 holder.dataset.palpLeft=p.palpLeft.toFixed(4);holder.dataset.palpRight=p.palpRight.toFixed(4);
 holder.dataset.gazeX=p.gazeX.toFixed(4);holder.dataset.gazeY=p.gazeY.toFixed(4);holder.dataset.gazeWeight=p.gazeWeight.toFixed(4);
}
function frame(now){
 raf=0;if(document.hidden||motion.matches)return;
 const bounds=holder.getBoundingClientRect();
 if(bounds.bottom<=0||bounds.top>=innerHeight){last=0;raf=requestAnimationFrame(frame);return;}
 const dt=last?Math.min(.25,(now-last)/1000):0;clock+=dt;last=now;
 if(now-drawAt>=16){render(gazePose(behavior.sample(clock),dt));drawAt=now;}
 raf=requestAnimationFrame(frame);
}
function refresh(){
 if(raf)cancelAnimationFrame(raf);raf=0;last=0;drawAt=-Infinity;
 if(motion.matches||!visible||document.hidden){clearPointer();gazeX=gazeY=gazeWeight=0;behavior.reset(clock);render({},true);return;}
 raf=requestAnimationFrame(frame);
}
function select(i){el.dataset.stage=String(i);state.textContent=scenes[i].title;desc.textContent=scenes[i].desc;object.textContent=scenes[i].object;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));}
controls.hidden=false;buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));render({},true);select(0);
el.dataset.renderer='expressive-gaze-v1';
refresh();
if(motion.addEventListener)motion.addEventListener('change',refresh);else motion.addListener(refresh);
document.addEventListener('visibilitychange',refresh);
})();
