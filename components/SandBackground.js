'use client';
import {useEffect,useRef} from 'react';

// Moving sand behind the developer section: fine grains blown sideways in gusts, a few longer wind streaks, over
// slow-drifting dune ridges (CSS, see .sand-bg in project-details.css). It only animates while on screen and the tab is
// visible; visitors who prefer reduced motion get a single still frame. Purely decorative.
const COLOURS=[[219,185,143],[196,160,118],[168,143,117],[150,53,30],[119,102,91]];
const WEIGHTS=[.42,.26,.18,.05,.09];
const pick=()=>{let r=Math.random();for(let i=0;i<WEIGHTS.length;i++){if((r-=WEIGHTS[i])<=0)return COLOURS[i]}return COLOURS[0]};

export default function SandBackground(){
 const box=useRef(null),canvas=useRef(null);
 useEffect(()=>{
  const el=box.current,cv=canvas.current,ctx=cv?.getContext('2d');if(!el||!ctx)return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width=0,height=0,grains=[],frame=0,running=false,visible=false,last=0;
  const grain=(anyX=true)=>{
   const [r,g,b]=pick(),streak=Math.random()<.09,size=streak?.9:Math.random()**2*2.2+.55;
   return {x:anyX?Math.random()*width:-20,y:Math.random()*height,size,streak,speed:(streak?2.6:.35+Math.random()*1.1)*(1+size*.25),drift:Math.random()*Math.PI*2,wave:.4+Math.random()*1.2,alpha:streak?.3+Math.random()*.25:.35+Math.random()*.5,colour:`${r},${g},${b}`};
  };
  const resize=()=>{
   const ratio=Math.min(devicePixelRatio||1,1.5);
   width=el.clientWidth;height=el.clientHeight;
   cv.width=Math.round(width*ratio);cv.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
   const count=Math.min(1200,Math.round(width*height/1100));
   grains=grains.slice(0,count);while(grains.length<count)grains.push(grain());
   if(!running)draw(performance.now(),0);
  };
  function draw(time,step){
   ctx.clearRect(0,0,width,height);
   // Gusts: the wind rises and falls on two slow, overlapping waves.
   const gust=Math.max(.15,.55+.45*Math.sin(time*.00035)+.3*Math.sin(time*.0011+1.7));
   for(const s of grains){
    if(step){
     s.x+=s.speed*gust*step;
     s.y+=Math.sin(s.drift+time*.0012*s.wave)*.22*step+(gust-.5)*.05*step;
     if(s.x>width+30)Object.assign(s,grain(false));else if(s.x<-40)s.x=width+20;
     if(s.y<-10)s.y=height+10;else if(s.y>height+10)s.y=-10;
    }
    if(s.streak){
     const length=8+s.speed*gust*7;
     ctx.strokeStyle=`rgba(${s.colour},${s.alpha})`;ctx.lineWidth=s.size;
     ctx.beginPath();ctx.moveTo(s.x-length,s.y);ctx.lineTo(s.x,s.y);ctx.stroke();
    }else{
     ctx.fillStyle=`rgba(${s.colour},${s.alpha})`;ctx.fillRect(s.x,s.y,s.size,s.size);
    }
   }
  }
  const loop=time=>{
   const step=Math.min((time-last)/16.7,3);last=time;
   draw(time,step);frame=requestAnimationFrame(loop);
  };
  const update=()=>{
   const go=!still&&visible&&!document.hidden;
   if(go&&!running){running=true;last=performance.now();frame=requestAnimationFrame(loop)}
   else if(!go&&running){running=false;cancelAnimationFrame(frame)}
  };
  const sizer=new ResizeObserver(resize);sizer.observe(el);
  const watcher=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});watcher.observe(el);
  document.addEventListener('visibilitychange',update);
  resize();
  return()=>{running=false;cancelAnimationFrame(frame);sizer.disconnect();watcher.disconnect();document.removeEventListener('visibilitychange',update)};
 },[]);
 return <div ref={box} className="sand-bg" aria-hidden="true"><span className="sand-dunes"/><span className="sand-dunes sand-dunes-far"/><canvas ref={canvas}/></div>;
}
