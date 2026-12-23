// Clockwise outer contours and counter-clockwise counters, in 1,000 units per
// capital height. Outlines adapted from Manrope 800 (public/mystery/manrope-OFL.txt).
import glyphs from './mystery-glyphs.json' with {type:'json'};

const {sin,cos,PI}=Math;
const clamp=n=>Math.min(1,Math.max(0,n));

function polygon(path,points){
 path.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)path.lineTo(...points[i]);
 path.closePath();
}

function gradient(ctx,x1,y1,x2,y2,colors){
 const fill=ctx.createLinearGradient(x1,y1,x2,y2);
 colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color));
 return fill;
}

// Rotate within the slab, tilt the whole stack, then project orthographically.
// The planes stay parallel, so they can be painted back to front without WebGL.
export function sculpturePlanes(initial,count,progress){
 const rings=glyphs[initial]||glyphs.X;
 const n=Math.max(1,count),middle=(n-1)/2;
 const t=clamp(progress);
 const tilt=t*PI*(n===1 ? .34 : .5);
 const azimuth=.5-1.18*t+.28*sin(t*PI),elevation=Math.atan(.29+.17*t);
 const ca=cos(azimuth),sa=sin(azimuth),ce=cos(elevation),se=sin(elevation);
 const ct=cos(tilt),st=sin(tilt);
 const depth=n===1?320:Math.min(150,428/n);
 const pitch=depth*1.07+Math.min(228,720/Math.max(1,n-1))*t*t;
 const ground=500*ct+(middle*pitch+depth/2)*st+38*sin(PI*t);
 const layers=[];
 for(let i=0;i<n;i++){
  const offset=(middle-i)*pitch,roll=(i-middle)*.4/Math.max(1,n-1)*t;
  const cr=cos(roll),sr=sin(roll);
  function project(x,y,z=depth/2,shadow=false){
   const u=x*cr-y*sr,v=x*sr+y*cr,w=offset+z;
   let X=u,Y=v*st-w*ct,Z=v*ct+w*st;
   if(shadow){
    X+=(Z+ground)*(.88-.28*t);
    Y+=(Z+ground)*.41;
    Z=-ground;
   }
   return [X*ca+Y*sa,(X*sa-Y*ca)*se-Z*ce];
  }
  const origin=project(0,0),x=project(1,0),y=project(0,1);
  layers.push({
   matrix:[x[0]-origin[0],x[1]-origin[1],y[0]-origin[0],y[1]-origin[1],...origin],
   face:rings.map(ring=>ring.map(([x,y])=>project(x,y))),
   back:rings.map(ring=>ring.map(([x,y])=>project(x,y,-depth/2))),
   shadow:rings[0].map(([x,y])=>project(x,y,depth/2,true)),
  });
 }
 return layers;
}

function bounds(layers){
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(const {face,back} of layers){
  for(const ring of [face[0],back[0]])for(const [x,y] of ring){
   left=Math.min(left,x);right=Math.max(right,x);
   top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
 }
 return {x:(left+right)/2,y:(top+bottom)/2,bottom,size:Math.max(right-left,bottom-top)};
}

function drawShadow(ctx,layers,{bottom,x},width){
 ctx.save();
 ctx.filter='blur('+Math.max(2,width*.008)+'px)';
 ctx.fillStyle='rgba(48,29,14,.22)';
 const shadow=new Path2D();
 for(const layer of layers)polygon(shadow,layer.shadow);
 ctx.fill(shadow);
 ctx.translate(x,bottom-43);
 ctx.scale(1,.135);
 const contact=ctx.createRadialGradient(0,0,10,0,0,570);
 contact.addColorStop(0,'rgba(34,16,4,.46)');
 contact.addColorStop(1,'rgba(52,24,7,0)');
 ctx.fillStyle=contact;
 ctx.fillRect(-570,-570,1140,1140);
 ctx.restore();
}

function drawEdges(ctx,layer,rings,gold,pattern,t){
 layer.face.forEach((front,r)=>{
  const back=layer.back[r];
  front.forEach((a,i)=>{
   const j=(i+1)%front.length,b=front[j],c=back[j],d=back[i];
   // Skip edges facing away from the camera, including the inside of a counter.
   if((b[0]-a[0])*(d[1]-a[1])>=(b[1]-a[1])*(d[0]-a[0]))return;
   const dx=rings[r][j][0]-rings[r][i][0],dy=rings[r][j][1]-rings[r][i][1];
   const light=(.83*dy+(.85-1.1*t)*dx)/Math.hypot(dx,dy);
   const edge=new Path2D();
   polygon(edge,[a,b,c,d]);
   ctx.fillStyle=gold?'#dca362':pattern;
   ctx.strokeStyle=ctx.fillStyle;
   ctx.lineWidth=1.8;
   ctx.stroke(edge);ctx.fill(edge);
   // Shade across the depth, perpendicular to the edge even on diagonal strokes.
   const brightness=clamp((light+.68)*.56);
   const ex=b[0]-a[0],ey=b[1]-a[1];
   const along=((d[0]-a[0])*ex+(d[1]-a[1])*ey)/(ex*ex+ey*ey);
   const end=[d[0]-along*ex,d[1]-along*ey];
   ctx.fillStyle=gold
    ?gradient(ctx,...a,...end,['#fff3bc66','#79320d40','#5c250f80'])
    :gradient(ctx,...a,...end,[
      'rgba(255,222,193,'+(.09+.38*brightness)+')',
      'rgba(32,8,3,'+(.49-.58*brightness)+')',
      'rgba(24,6,1,'+(.76-.55*brightness)+')',
     ]);
   ctx.fill(edge);
  });
 });
}

function drawFace(ctx,layer,i,shape,stone,gold,t){
 ctx.save();
 ctx.transform(...layer.matrix);
 ctx.clip(shape);
 ctx.fillStyle='#8d3d20';
 ctx.fillRect(-600,-550,1200,1100);
 if(stone&&!gold){
  const size=800;
  ctx.drawImage(stone,60+(i*153)%201,20+(i*257)%382,896,size,-560,-500,1120,1000);
 }
 ctx.fillStyle=gold
  ?gradient(ctx,-480,370,500,-260,['#c48642','#e5b470','#fff3d4','#c58b46','#97602d','#eeb969'])
  :gradient(ctx,-460,500,410,-390,['rgba(255,236,214,'+(.19+.51*t)+')','#f4965f36','#e86c3917','#fac19512']);
 ctx.fillRect(-600,-550,1200,1100);
 if(i&&t>0){
  // Contact shadow cast onto the slab below, in its own coordinate space.
  ctx.save();
  ctx.translate(130*t,58*t);
  ctx.rotate(-.08*t);
  ctx.fillStyle='rgba(36,10,0,'+(t*.56)+')';
  ctx.fill(shape);
  ctx.restore();
 }
 ctx.lineWidth=5;
 ctx.strokeStyle=gold?'#fff7db91':'#ffdfbb65';
 ctx.stroke(shape);
 ctx.restore();
}

// Repaint only on scroll, resize, texture load or selection, never on an idle timer.
export function createSculpture(canvas,initial,count){
 const ctx=canvas.getContext('2d');
 if(!ctx)return null;
 const rings=glyphs[initial]||glyphs.X;
 const shape=new Path2D();
 for(const ring of rings)polygon(shape,ring);
 let stone=null,pattern='#984527',lastProgress=-1,lastIndex=-1;
 const image=new Image();
 image.onload=()=>{
  stone=image;
  pattern=ctx.createPattern(image,'repeat');
  if(lastProgress>=0)draw(lastProgress,lastIndex,true);
 };
 image.src='/mystery/marble.webp';
 function draw(progress,index,force=false){
  const width=Math.min(1300,Math.round(canvas.clientWidth*Math.min(2,window.devicePixelRatio)));
  if(!width)return;
  if(width!==canvas.width)canvas.width=canvas.height=width;
  else if(!force&&lastProgress===progress&&lastIndex===index)return;
  lastProgress=progress;lastIndex=index;
  const layers=sculpturePlanes(initial,count,progress);
  const frame=bounds(layers);
  const scale=width*(.74+.03*progress)/frame.size;
  ctx.resetTransform();
  ctx.clearRect(0,0,width,width);
  ctx.translate(width/2,width/2);
  ctx.scale(scale,scale);
  ctx.translate(-frame.x,-frame.y);
  ctx.lineJoin='round';
  drawShadow(ctx,layers,frame,width);
  for(let i=layers.length-1;i>=0;i--){
   const gold=i===index&&progress>.98;
   drawEdges(ctx,layers[i],rings,gold,pattern,progress);
   drawFace(ctx,layers[i],i,shape,stone,gold,progress);
  }
 }
 return {draw,dispose(){image.onload=null}};
}
