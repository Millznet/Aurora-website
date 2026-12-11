/* Illustrative only: no commands, network calls or live telemetry. */
(()=>{
'use strict';
const demo=document.querySelector('[data-verification-demo]');if(!demo)return;
const $=s=>demo.querySelector(s),branches=$('.verv2-branches'),run=$('[data-run]'),reset=$('[data-reset]'),caption=$('[data-caption]');
const fallback=document.querySelector('.verification-cases'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const cases={a:{observation:'Unsafe condition still present',verdict:'Not recovered',next:'Retriage and record the result. Do not declare recovery.'},b:{observation:'Unsafe condition removed',verdict:'Recovered',next:'Record the independently verified after-state.'}};
let timer=0,phase='ready';
function clear(){if(timer){clearTimeout(timer);timer=0;}}
function setPhase(p){phase=p;branches.dataset.phase=p;}
function ready(){clear();setPhase('ready');for(const k of Object.keys(cases)){$(`[data-observation="${k}"]`).textContent='Not yet checked';$(`[data-verdict="${k}"]`).textContent='Unverified';$(`[data-next="${k}"]`).textContent='Await fresh evidence.';}run.disabled=false;run.innerHTML='Compare after-states <span aria-hidden="true">↗</span>';reset.disabled=true;caption.textContent='Same command receipt. Two possible results.';}
function finish(){clear();setPhase('done');for(const [k,v] of Object.entries(cases)){$(`[data-observation="${k}"]`).textContent=v.observation;$(`[data-verdict="${k}"]`).textContent=v.verdict;$(`[data-next="${k}"]`).textContent=v.next;}run.disabled=false;run.innerHTML='Compare again <span aria-hidden="true">↗</span>';reset.disabled=false;caption.textContent='Case A: not recovered. Case B: recovered. The execution receipt is identical.';}
function check(){if(phase==='checking')return;ready();setPhase('checking');for(const k of Object.keys(cases)){$(`[data-observation="${k}"]`).textContent='Examining fresh evidence…';$(`[data-verdict="${k}"]`).textContent='Checking';}run.disabled=true;run.textContent='Checking after-states…';reset.disabled=false;caption.textContent='Independent verifier examining each condition.';if(motion.matches)finish();else timer=setTimeout(finish,700);}
run.addEventListener('click',check);reset.addEventListener('click',ready);const change=()=>{if(motion.matches&&phase==='checking')finish();};if(motion.addEventListener)motion.addEventListener('change',change);else motion.addListener(change);
ready();demo.hidden=false;if(fallback)fallback.hidden=true;
})();
