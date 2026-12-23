'use client';
import {useEffect,useRef} from 'react';

// The developer section's backdrop: ten hard-edged concentric rings (an "echo rings" gradient) that step from the paper
// colour through a clay tint of the rust primary to a sand tint of the secondary, slowly rippling outward and back.
// It lies behind the whole section and a screen-tall layer inside it stays in view (position: sticky), so the rings keep
// their centre on screen while the TV scene is pinned. The tints are light enough that the rust labels and ink text keep
// at least 4.5:1 on every ring. Motion stops off screen, in a hidden tab and for reduced motion (the still frame is the
// one the animation starts from).

const PALETTE=[[252,248,242],[234,213,204],[232,210,183]]; // paper, clay (rust 18%), sand (secondary 60%)
const RINGS=10,EDGE=.95,AMOUNT=.61,CX=50,CY=48;

// Ring k of RINGS takes the palette colour at k/(RINGS-1), interpolated linearly across the whole palette.
const ringColour=k=>{
 const t=k/(RINGS-1)*(PALETTE.length-1),i=Math.min(PALETTE.length-2,Math.floor(t)),f=t-i;
 return 'rgb('+PALETTE[i].map((v,j)=>(v+(PALETTE[i+1][j]-v)*f).toFixed(1)).join(',')+')';
};
const COLOURS=Array.from({length:RINGS},(_,k)=>ringColour(k));

// Every modulation is exactly 0 at ph = 0, so the first animated frame is the still frame.
function rings(ph){
 const ripple=(1-Math.cos(ph*.9))*.5*AMOUNT; // in rings: boundaries swell outward and settle back, never wrapping
 const cx=CX+Math.sin(ph*.35)*1.6,cy=CY+(Math.cos(ph*.35)-1)*1.2; // a small orbit of the centre
 const stops=[];
 COLOURS.forEach((colour,k)=>{
  const from=k===0?0:(k+ripple)/RINGS*100+EDGE,to=k===RINGS-1?100:(k+1+ripple)/RINGS*100-EDGE;
  stops.push(`${colour} ${from}%`,`${colour} ${to}%`);
 });
 return `radial-gradient(circle at ${cx}% ${cy}%,${stops.join(',')})`;
}

export default function DeveloperBackdrop(){
 const layer=useRef(null);
 useEffect(()=>{
  const el=layer.current;if(!el)return;
  el.style.backgroundImage=rings(0);
  const still=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,visible=false,elapsed=0,last=0;
  const tick=now=>{
   elapsed+=Math.min(.1,(now-last)/1000);last=now;
   el.style.backgroundImage=rings(elapsed);
   frame=requestAnimationFrame(tick);
  };
  const update=()=>{
   const run=visible&&!still.matches&&document.visibilityState==='visible';
   if(run&&!frame){last=performance.now();frame=requestAnimationFrame(tick)}
   else if(!run&&frame){cancelAnimationFrame(frame);frame=0}
  };
  const seen=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
  seen.observe(el.parentElement);
  document.addEventListener('visibilitychange',update);still.addEventListener('change',update);
  return()=>{seen.disconnect();document.removeEventListener('visibilitychange',update);still.removeEventListener('change',update);cancelAnimationFrame(frame)};
 },[]);
 return <div className="developer-backdrop" aria-hidden="true"><div ref={layer} className="developer-backdrop-rings"/></div>;
}
