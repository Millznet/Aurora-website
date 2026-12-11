/* NORA worker — V4 solid geometry + recovered December 10 Expressions corrections.
 * 20% extended-body candidate: 20% greater body depth. Head rear, abdomen and rear leg pair spacing adjusted; motion unchanged.
 * Standalone gaze correction: smoothly move the white highlights across the existing eye interiors. Original neutral optics, geometry and body behavior are unchanged.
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
  prism('abdomen',ABD,-121.4,-75.5,{front:C.rear,back:C.rear,side:C.side,top:'#292929',stroke:C.edge,width:2});
  // First pair is the large foreground pair. Second pair overlaps behind it.
  // Rear pairs are smaller and tucked under the abdomen, rather than fanning out.
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const z=[-3,-28,-53,-78][i];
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
  prism('head',HEAD,-77.5,0,{front:C.face,back:C.rear,side:C.side,top:C.top,stroke:C.white,width:2.5},[0,0,-38.75]);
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
    const angle=deg((((options.yaw||0)+180)%360+360)%360-180), co=Math.cos(angle),si=Math.sin(angle);
    const sy=clamp(options.elevation===undefined?.34:options.elevation,.06,.8),sx=options.cameraShear===undefined?0:options.cameraShear;
    const scale=options.scale===undefined?.88:options.scale;
    const anim=options.pose||{},time=Number(anim.time||0),walk=clamp(anim.walk||0,0,1),inspect=clamp(anim.inspect||0,0,1),hop=clamp(anim.hop||0,0,28),blink=clamp(anim.blink||0,0,1);
    const display=clamp(anim.display||0,0,1), expression=anim.expression||"normal";
    const lookX=clamp(anim.lookX||0,-3,3),lookY=clamp(anim.lookY||0,-3,3);
    const gazeX=clamp(anim.gazeX||0,-1,1),gazeY=clamp(anim.gazeY||0,-1,1),gazeMix=clamp(anim.gazeMix||0,0,1);
    const lerp=(a,b,t)=>a+(b-a)*t;
    // New in-place walk: alternating four-leg support groups, 60% stance.
    // Each solid limb swivels at its existing root, never translates away from it.
    const gaitTime=Number(anim.gaitTime??time*1.55);
    const walking=walk*(1-display);
    const bob=hop+walking*.72*(1-Math.cos(gaitTime*Math.PI*4))/2;
    const view=[sx,sy,1];
    const rot=(p)=>{let [x,y,z]=p;z+=26;return [co*x-si*z,y,si*x+co*z];};
    function project(v){return [W/2+scale*(v[0]-sx*v[2]),210+scale*(-(v[1]+84)+sy*v[2])];}
    function modelPoint(p,part){
      let [x,y,z]=p;
      if(part.leg){
        const pivot=part.pivot;
        const phase=((gaitTime+(part.pair%2===0?0:.5)+(part.side===1?.5:0))%1+1)%1;
        const swing=phase>=.60;
        const u=swing?(phase-.60)/.40:phase/.60;
        const easing=u*u*(3-2*u);
        // Sweep steadily backward during stance; return smoothly with raised feet.
        const sweep=swing?-1+2*easing:1-2*u;
        const lift=swing?Math.pow(Math.sin(Math.PI*u),1.25):0;
        const lifted=part.pair===0?display:0;
        // The original fast, solid front-leg raise (1.55 rad) takes priority.
        const roll=part.side*(lift*(part.pair<2?.15:.23)*walking+1.55*lifted);
        const swivel=part.side*sweep*(part.pair<2?.24:.32)*walking;
        const dx=x-pivot[0],dy=y-pivot[1],dz=z-pivot[2];
        const rx=dx*Math.cos(roll)-dy*Math.sin(roll);
        const ry=dx*Math.sin(roll)+dy*Math.cos(roll);
        x=pivot[0]+rx*Math.cos(swivel)-dz*Math.sin(swivel);
        y=pivot[1]+ry;
        z=pivot[2]+rx*Math.sin(swivel)+dz*Math.cos(swivel);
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
      // Recovered website correction: front shell covers attached leg roots.
      const layer=d=>d.part.id==='head'?2:d.part.palp?1:0;
      faceData.sort((a,b)=>layer(a)-layer(b)||a.depth-b.depth);
    }
    function polygon(pts,fill,stroke,width){const coords=pts.map(project).map(p=>p.map(fmt).join(',')).join(' ');return `<polygon points="${coords}" fill="${fill}" stroke="${stroke||'none'}" stroke-width="${fmt((width||0)*scale)}" stroke-linejoin="miter" stroke-miterlimit="3"/>`;}
    let out=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="NORA mechanical jumping spider">`;
    function decal(p,fill,stroke,width,part){return polygon(p.map(([x,y])=>rot(modelPoint([...headPoint([x,y]),.01],part))),fill,stroke,width);}
    function rect(x,y,w,h,fill,part){return decal([[x,y],[x+w,y],[x+w,y-h],[x,y-h]],fill,null,0,part);}
    // The neutral optics are preserved exactly. Pointer-driven targets use the
    // interior of the wide region of each stepped eye, not its outline or shell.
    function optics(ex,focused,part){
      const whiteY=focused?0:13, whiteH=focused?8:10;
      const neutralX=ex+3+lookX,neutralY=whiteY+lookY;
      const grayX=ex-11+lookX,grayY=-11+lookY;
      if(gazeMix<=0){
        return rect(neutralX,neutralY,10,whiteH,'#ffffff',part)+rect(grayX,grayY,6,5,'#777777',part);
      }
      // +/- gaze is normalized in screen space; interpolate into a safe box.
      // Normal white square: x [-14,4], top y [-3,11]. Focused: x [-14,4], top y [-5,3].
      const tx=ex-5+9*gazeX,ty=focused?-1+4*gazeY:4+7*gazeY;
      const wx=lerp(neutralX,tx,gazeMix),wy=lerp(neutralY,ty,gazeMix);
      // The dim secondary reflection moves less, behind the primary highlight.
      const gx=lerp(grayX,ex-11+1.5*gazeX,gazeMix),gy=lerp(grayY,-11+gazeY,gazeMix);
      return rect(gx,gy,6,5,'#777777',part)+rect(wx,wy,10,whiteH,'#ffffff',part);
    }
    for(const d of faceData){
      out+=`<g data-part="${d.part.id}" data-surface="${d.face.kind}">${polygon(d.pts,d.fill,d.edge,d.part.style.width)}`;
      if(d.part.id==='head'&&d.face.kind==='front'){
        for(const ex of [-27,27]){
          // Pixel-stepped eyes identical to the approved front reference.
          if(blink>.84){out+=rect(ex-17,3,34,3,C.white,d.part);}
          else if(expression==='excited'){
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
            out+=optics(ex,true,d.part);
          }
          else{
            const y=0;
            const eye=[[-12,18],[12,18],[12,13],[18,13],[18,-15],[12,-15],[12,-21],[-12,-21],[-12,-15],[-18,-15],[-18,13],[-12,13]];
            out+=decal(eye.map(([x,e])=>[ex+x,y+e]),'#000000',C.white,2.5,d.part);
            out+=optics(ex,false,d.part);
          }
        }
        out+=rect(-58,-18,6,6,C.sensor,d.part)+rect(52,-18,6,6,C.sensor,d.part);
      }
      out+='</g>';
    }
    return out+'</svg>';
  }
  // Recovered Expressions scheduler: fast rise, stationary hold, slower lower.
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
      if(raiseStart===null&&t>=raiseAt){raiseStart=t;hold=rand(.65,.85);blinkStart=null;}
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
        display=displayPose(age,hold);a*=1-display;b*=1-display;
        expression=display===1||age<RISE+hold?'excited':'normal';lookX=0;
      }
      return {blink:raiseStart!==null||blinkStart===null?0:pulse(t-blinkStart,.07,.16,.07),
        palpLeft:first?a:b,palpRight:first?b:a,display,hop:2.4*display,expression,lookX};
    }
    return {sample,reset};
  }
  return {render,displayPose,createBehavior,width:W,height:H,geometry:()=>JSON.parse(JSON.stringify(parts)),parts:parts.map(({id,pivot,leg,palp})=>({id,pivot,leg:!!leg,palp:!!palp}))};
});
