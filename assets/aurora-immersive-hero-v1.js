(() => {
  'use strict';
  const intro=document.querySelector('.mv-intro');
  const canvas=intro?.querySelector('.mv-intro-canvas');
  const hit=intro?.querySelector('.mv-intro-interact');
  if(!intro||!canvas||!hit)return;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const ease=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  let W=1,H=1,D=1,cx=1,cy=1,S=1,small=false,visible=true,raf=0,last=0,clock=0;
  let yaw=-.12,pitch=.12,roll=-.08,vy=0,vp=0,targetY=0,targetP=0,drag=null,pulse=-1;
  let frameNumber=0;
  // Aurora Fabric V2: an open, asymmetric woven sheet, not a closed logo loop.
  // Every thread is a continuous open curve sharing a common smooth surface.
  const strands=[]; const N=156,M=192;
  const backbone=(t,u)=>{
    const s=t*2-1;
    const twist=1.45*Math.sin(4.1*s+.15)+1.40*s+.8;
    const breadth=.85+.20*Math.cos(s*3.2-.7)+.15*Math.sin(s*5.4+.6);
    const v=u*breadth;
    const pleat=.17*Math.sin(4.8*s+u*3.8)+.13*Math.sin(7.1*s-u*4.2);
    const x=2.32*s+.38*v*Math.sin(2.4*s+.3)+.085*Math.sin(u*3+s*4);
    const y=.02+.61*Math.sin(6.4*s+2.0)+.19*Math.sin(2.4*s+.4)+.09*s
      +v*Math.cos(twist)+pleat*(.25+.75*u*u);
    const z=.47*Math.sin(4.8*s+.10)+.26*Math.sin(3.1*s+1.5)
      +v*Math.sin(twist)+.18*Math.cos(4.2*s+3.4*u);
    return [x,y,z];
  };
  for(let k=0;k<N;k++){
    const u=k/(N-1)*2-1;
    const pts=new Float32Array((M+1)*3);
    for(let j=0;j<=M;j++){const p=backbone(j/M,u);pts.set(p,j*3);}
    strands.push({pts,projected:new Float32Array((M+1)*3),u,accent:k%19===0||k===N-1});
  }
  const points=Array.from({length:16},(_,i)=>({strand:(i*19+7)%N,t:((i*37+13)%149)/149,speed:.017+(i%5)*.005,bright:i%5===0}));
  function fit(){
    intro.style.setProperty('--mv-viewport',`${document.documentElement.clientWidth}px`);
    const header=document.querySelector('.site-header');
    if(header)intro.style.setProperty('--mv-header-h',`${header.offsetHeight}px`);
    const r=canvas.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);
    small=W<850;D=Math.min(devicePixelRatio||1,1.75,Math.sqrt(3000000/(W*H)));
    canvas.width=Math.max(1,Math.round(W*D));canvas.height=Math.max(1,Math.round(H*D));
    ctx.setTransform(D,0,0,D,0,0);
    // Frame a continuous sculpture as an environment, not a small side asset.
    // The canvas never moves or changes size during scrolling.
    cx=W*(small ? .53 : .55);
    cy=H*(small ? .72 : .52);
    S=Math.max(40, small ? Math.max(W*.38,H*.27) : Math.max(W*.34,H*.50));
    paint();request();
  }
  let cp=1,sp=0,ca=1,sa=0,cr=1,sr=0;
  function project(x,y,z){
    const yy=y*cp-z*sp,zz=y*sp+z*cp;
    const xx=x*ca+zz*sa,zz2=-x*sa+zz*ca;
    const rx=xx*cr-yy*sr,ry=xx*sr+yy*cr;
    const scale=3.7/(3.7-zz2);
    return [cx+rx*S*scale,cy+ry*S*scale,zz2];
  }
  function node(x,y,r,alpha){ctx.fillStyle=`rgba(250,250,250,${alpha})`;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
  function paint(){
    cp=Math.cos(pitch);sp=Math.sin(pitch);ca=Math.cos(yaw);sa=Math.sin(yaw);cr=Math.cos(roll);sr=Math.sin(roll);
    ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
    // Soft illumination comes from the geometry, not a background image or color wash.
    const ambient=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(1,S*1.5));ambient.addColorStop(0,'rgba(170,170,170,.055)');ambient.addColorStop(1,'rgba(100,100,100,0)');ctx.fillStyle=ambient;ctx.fillRect(0,0,W,H);
    // No click deformation: pulses only modulate light, never vertices or paths.
    // A whole strand is stroked once, with continuously interpolated light.
    // This removes the old segmented-stroke seams and closed-loop pulse discontinuity.
    const sy=Math.sin(clock*.22),breath=1+sy*.012;
    const jobs=[];
    for(let k=0;k<N;k++){
      const s=strands[k],p=s.pts,q=s.projected;
      let depth=0;
      for(let j=0;j<=M;j++){
        const t=j/M,off=j*3;
        const a=project(p[off],p[off+1]*breath+.022*Math.sin(t*5-clock*.45+s.u*.7),p[off+2]+.019*Math.sin(t*6-clock*.29+s.u*.8));
        q[off]=a[0];q[off+1]=a[1];q[off+2]=a[2];depth+=a[2];
      }
      jobs.push({s,depth:depth/(M+1)});
    }
    jobs.sort((a,b)=>a.depth-b.depth);
    ctx.lineCap='round';ctx.lineJoin='round';
    for(const {s} of jobs){
      const q=s.projected;
      const g=ctx.createLinearGradient(q[0],0,q[M*3],0);
      let prev=0;
      for(let j=0;j<=M;j+=8){
        const f=j/M,off=j*3;
        const z=q[off+2],depth=ease(-.75,.9,z);
        const crest=.5+.5*Math.cos(f*10.2+s.u*1.9-1.0);
        const glint=Math.pow(crest,3);
        const band=.7+.3*Math.abs(s.u);
        const endFade=ease(0,.055,f)*(1-ease(.945,1,f));
        const light=pulse<0?0:Math.exp(-Math.pow((f-(pulse/2.1*1.25-.12))/.075,2));
        const gray=Math.round(165+depth*65+glint*22);
        const a=(.18+.34*depth+.16*glint)*(s.accent?1.7:1)*band;
        const alpha=clamp((a+light*.27)*endFade,0,.85);
        const offset=clamp((q[off]-q[0])/(q[M*3]-q[0]||1),prev,1);
        g.addColorStop(offset,`rgba(${gray},${gray},${gray},${alpha})`);
        prev=offset;
      }
      ctx.strokeStyle=g;ctx.lineWidth=s.accent?1.24:.72;
      ctx.beginPath();ctx.moveTo(q[0],q[1]);
      for(let j=1;j<=M;j++)ctx.lineTo(q[j*3],q[j*3+1]);ctx.stroke();
    }
    // Slow, sparse points of light travel along the same fabric, never detached.
    for(const n of points){const q=strands[n.strand].projected;const f=((n.t+clock*n.speed)%1),pos=f*M,j=Math.floor(pos),k=pos-j;
      const x=q[j*3]+(q[(j+1)*3]-q[j*3])*k,y=q[j*3+1]+(q[(j+1)*3+1]-q[j*3+1])*k,z=q[j*3+2];
      const a=(.22+ease(-.7,.8,z)*.55)*ease(0,.08,f)*(1-ease(.92,1,f));
      if(n.bright){ctx.shadowColor='rgba(255,255,255,.45)';ctx.shadowBlur=6;}
      node(x,y,n.bright?1.45:.85,a);ctx.shadowBlur=0;
    }
    frameNumber++;
  }
  function request(){if(!raf&&visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(frame)}
  function frame(t){raf=0;if(!visible||document.hidden||reduced.matches){last=0;return;}const dt=Math.min(.032,last?(t-last)/1000:.016);last=t;clock+=dt;
    // Damped rigid-body camera. Drag imparts angular momentum; release decays naturally.
    if(!drag){vy+=(-9.0*(yaw-(-.12+targetY))-4.3*vy)*dt;vp+=(-9.0*(pitch-(.12+targetP))-4.3*vp)*dt;yaw+=vy*dt;pitch+=vp*dt;}
    yaw=clamp(yaw,-.65,.65);pitch=clamp(pitch,-.45,.50);
    if(pulse>=0){pulse+=dt;if(pulse>2.1)pulse=-1;}
    paint();request();
  }
  function release(e){if(!drag)return;if(e&&e.pointerId!==drag.id)return;if(!drag.moved&&e?.type==='pointerup'){pulse=0;}drag=null;hit.classList.remove('is-dragging');request();}
  hit.addEventListener('pointerdown',e=>{if(reduced.matches||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,ts:performance.now(),moved:false};hit.setPointerCapture?.(e.pointerId);hit.classList.add('is-dragging');});
  hit.addEventListener('pointermove',e=>{if(reduced.matches)return;const r=hit.getBoundingClientRect();if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y,now=performance.now(),dt=Math.max(.016,(now-drag.ts)/1000);if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;const a=dx*.003,b=dy*.003;yaw=clamp(yaw+a,-.65,.65);pitch=clamp(pitch-b,-.45,.50);vy=clamp(a/dt,-1.2,1.2);vp=clamp(-b/dt,-1.2,1.2);drag.x=e.clientX;drag.y=e.clientY;drag.ts=now;}else if(e.pointerType==='mouse'){targetY=clamp((e.clientX-r.left)/r.width-.5,-.5,.5)*.16;targetP=clamp((e.clientY-r.top)/r.height-.5,-.5,.5)*-.14;}request();});
  hit.addEventListener('pointerup',release);hit.addEventListener('pointercancel',release);hit.addEventListener('lostpointercapture',release);
  hit.addEventListener('pointerleave',()=>{targetY=targetP=0;request()});
  hit.addEventListener('keydown',e=>{if(reduced.matches)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key)){e.preventDefault();if(e.key==='Enter'||e.key===' ')pulse=0;else if(e.key==='ArrowLeft')vy-=.65;else if(e.key==='ArrowRight')vy+=.65;else if(e.key==='ArrowUp')vp-=.65;else vp+=.65;request();}});
  // The artwork fades with the amount of hero remaining in the viewport.
  // The copy stays legible and scrolls naturally; no fixed layer survives the hero.
  let scrollRaf=0;
  function scroll(){if(scrollRaf)return;scrollRaf=requestAnimationFrame(()=>{scrollRaf=0;const r=intro.getBoundingClientRect(),header=document.querySelector('.site-header'),top=header?.getBoundingClientRect().bottom||0;const available=Math.max(1,innerHeight-top),left=r.bottom-top;const opacity=reduced.matches?1:ease(.30,.86,left/available);intro.style.setProperty('--mv-exit',String(opacity));});}
  new ResizeObserver(fit).observe(intro);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;if(visible)request();else if(raf){cancelAnimationFrame(raf);raf=0;}},{rootMargin:'0px'}).observe(intro);
  addEventListener('scroll',scroll,{passive:true});addEventListener('resize',()=>{fit();scroll()},{passive:true});
  reduced.addEventListener('change',()=>{if(reduced.matches){if(raf)cancelAnimationFrame(raf);raf=0;drag=null;vy=vp=0;targetY=targetP=0;pulse=-1;yaw=-.12;pitch=.12;paint();}else request();scroll();});
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else request();});
  document.fonts?.ready.then(fit);fit();scroll();
})();
