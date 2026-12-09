// The developer directory's hover preview (components/pages/DevelopersPage.js, started by DeveloperMotion): a portrait
// card fixed in the middle of the screen showing the hovered developer's logo.
//  Reveal   an ink blot spreads from the centre on a WebGL canvas (~400ms, ease-out): its edge is torn with fractal
//           noise, the logo smears and darkens with a little grain along the moving edge, and it settles as a sharp
//           rectangle. Leaving the list (or moving onto a developer without a logo) runs the same blot in reverse.
//  Swap     moving between developers while the card is up crossfades the logo inside the rectangle (~150ms) with a
//           short smear, rather than replaying the blot.
//  Plain    reduced motion, no WebGL, or a logo the browser won't hand to WebGL (another site without CORS) uses a
//           200ms opacity fade on a plain image instead.
// Each logo is drawn onto its card at its own proportions: on the logo's own background colour when it has one, otherwise
// on sand, or on brand red when the logo itself is light. Every logo on the page is loaded up front.
const VERTEX=`attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}`;
const FRAGMENT=`precision highp float;
varying vec2 v;
uniform sampler2D uA,uB;
uniform float uMix,uProgress,uSmear,uTime,uAspect;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p*=2.03;a*=.5;}return s;}
void main(){
 vec2 p=(v-.5)*vec2(uAspect,1.);
 float d=length(p)/length(vec2(uAspect,1.)*.5);
 float settle=1.-smoothstep(.7,1.,uProgress);
 float torn=(fbm(p*4.5+3.7)-.5)*.6*settle;
 float field=d+torn-(uProgress*1.45-.25);
 float mask=uProgress>=1.?1.:1.-smoothstep(-.006,.006,field);
 float edge=(1.-smoothstep(0.,.2,abs(field)))*settle;
 float smear=edge+uSmear*.7;
 vec2 shift=vec2(fbm(p*7.+uTime*.6),fbm(p*7.-9.1-uTime*.6))-.5;
 vec2 uv=clamp(v+shift*.14*smear,0.,1.);
 vec3 col=mix(texture2D(uB,uv).rgb,texture2D(uA,uv).rgb,uMix);
 col*=1.-edge*.32;
 col+=(hash(v*vec2(911.,577.)+fract(uTime*7.))-.5)*.16*edge;
 gl_FragColor=vec4(col*mask,mask);
}`;
const REVEAL=400,SWAP=150,FADE=200;
const easeOut=t=>1-Math.pow(1-t,3);

// Plate colour behind a logo: its own edge colour when it is opaque, else sand, or brand red for a light logo.
function plateColour(img,sand,red){
 try{
  const n=32,c=document.createElement('canvas');c.width=c.height=n;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,n,n);
  const px=ctx.getImageData(0,0,n,n).data;let edge=0,clear=0,r=0,g=0,b=0,lum=0,solid=0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=(y*n+x)*4,a=px[i+3];
   if(x===0||y===0||x===n-1||y===n-1){edge++;if(a<128)clear++;else{r+=px[i];g+=px[i+1];b+=px[i+2]}}
   if(a>=128){solid++;lum+=(.2126*px[i]+.7152*px[i+1]+.0722*px[i+2])/255}
  }
  const opaque=edge-clear;
  if(clear/edge<.05)return `rgb(${Math.round(r/opaque)},${Math.round(g/opaque)},${Math.round(b/opaque)})`;
  return solid&&lum/solid>.7?red:sand;
 }catch{return sand}
}

export function logoPreview(root,preview,{reduced}){
 const canvas=preview.querySelector('canvas'),plain=preview.querySelector('img');
 const css=getComputedStyle(document.documentElement);
 const sand=css.getPropertyValue('--secondary').trim()||'#e9dcc6',red=css.getPropertyValue('--primary').trim()||'#9a3412';
 const context=!reduced&&canvas?.getContext('webgl',{premultipliedAlpha:true,antialias:false}),gl=context&&!context.isContextLost()?context:null,cleanups=[];
 const card={w:0,h:0};

 // Program, a full-screen triangle pair and the uniforms.
 let program,u={};
 if(gl){
  const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s};
  program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,VERTEX));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,FRAGMENT));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))program=null;
  else{
   gl.useProgram(program);
   const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
   const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
   for(const name of ['uA','uB','uMix','uProgress','uSmear','uTime','uAspect'])u[name]=gl.getUniformLocation(program,name);
   gl.uniform1i(u.uA,0);gl.uniform1i(u.uB,1);
  }
 }
 const webgl=!!program;
 preview.classList.toggle('is-webgl',webgl);

 // Size the canvas to the card (CSS sets the card's size) at up to twice the screen's pixel density.
 const resize=()=>{
  const box=preview.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
  card.w=Math.max(1,Math.round(box.width*dpr));card.h=Math.max(1,Math.round(box.height*dpr));
  if(webgl){canvas.width=card.w;canvas.height=card.h;gl.viewport(0,0,card.w,card.h);gl.uniform1f(u.uAspect,card.w/card.h)}
 };
 resize();

 // Every logo is loaded up front and drawn onto a card-shaped texture. A logo that fails with CORS is loaded again
 // without it and shown as a plain image.
 const logos=new Map();
 const compose=img=>{
  const c=document.createElement('canvas');c.width=card.w;c.height=card.h;const ctx=c.getContext('2d');
  ctx.fillStyle=plateColour(img,sand,red);ctx.fillRect(0,0,c.width,c.height);
  const pad=Math.round(c.width*.14),scale=Math.min((c.width-pad*2)/img.naturalWidth,(c.height-pad*2)/img.naturalHeight);
  const w=img.naturalWidth*scale,h=img.naturalHeight*scale;ctx.drawImage(img,(c.width-w)/2,(c.height-h)/2,w,h);
  return c;
 };
 const load=src=>{
  if(logos.has(src))return logos.get(src).ready;
  const entry={src,ready:null,texture:null,plain:!webgl};
  const fetchImage=cors=>new Promise(resolve=>{const img=new Image();img.decoding='async';if(cors)img.crossOrigin='anonymous';img.onload=()=>resolve(img.naturalWidth?img:null);img.onerror=()=>resolve(null);img.src=src});
  entry.ready=(async()=>{
   if(webgl){
    const img=await fetchImage(true);
    if(img)try{
     const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,compose(img));
     for(const [k,val] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,val);
     entry.texture=t;return entry;
    }catch{}
   }
   entry.plain=true;await fetchImage(false);return entry;
  })();
  logos.set(src,entry);return entry.ready;
 };
 for(const link of root.querySelectorAll('[data-preview]'))load(link.dataset.preview);

 // Animation state: t runs 0→1 for the blot (progress is t eased), mix 0→1 for a crossfade between textures.
 let target=0,t=0,mix=1,swapStart=0,current=null,previous=null,frame=0,last=0,token=0,mode='off';
 const draw=now=>{
  gl.uniform1f(u.uProgress,easeOut(t));gl.uniform1f(u.uMix,mix);gl.uniform1f(u.uSmear,Math.sin(Math.PI*mix)*(mix<1?1:0));gl.uniform1f(u.uTime,now/1000);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,current.texture);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,(previous||current).texture);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,6);
 };
 const loop=now=>{
  const dt=last?now-last:16;last=now;
  t=target>t?Math.min(target,t+dt/REVEAL):Math.max(target,t-dt/REVEAL);
  if(mix<1)mix=Math.min(1,(now-swapStart)/SWAP);
  if(current?.texture)draw(now);
  canvas.style.visibility=t>0?'visible':'hidden';
  frame=t!==target||mix<1?requestAnimationFrame(loop):0;if(!frame)last=0;
 };
 const run=()=>{if(!frame)frame=requestAnimationFrame(loop)};

 // Plain mode: an image faded in and out (reduced motion, no WebGL, or a logo WebGL can't use).
 const showPlain=entry=>{plain.src=entry.src;plain.style.background='';preview.classList.add('is-plain')};
 const hidePlain=()=>preview.classList.remove('is-plain');

 const show=src=>{
  const my=++token;
  load(src).then(entry=>{
   if(my!==token)return;
   if(!webgl||entry.plain){target=0;run();showPlain(entry);mode='plain';current=null;return}
   hidePlain();
   if(mode==='gl'&&t>=.98&&current&&current!==entry){previous=current;current=entry;mix=0;swapStart=performance.now()}
   else{current=entry;previous=null;mix=1}
   mode='gl';target=1;run();
  });
 };
 const hide=()=>{token++;mode='off';target=0;if(webgl)run();hidePlain()};

 // Hover: the row under the pointer, kept in step while the page scrolls under a still pointer.
 let active=null,px=-1,py=-1;
 const pick=link=>{if(link===active)return;active=link;if(link)show(link.dataset.preview);else hide()};
 const over=e=>pick(e.target.closest?.('[data-preview]')??null);
 const move=e=>{px=e.clientX;py=e.clientY};
 const leave=()=>{px=py=-1;pick(null)};
 const scrolled=()=>{if(px<0)return;const link=document.elementFromPoint(px,py)?.closest?.('[data-preview]');pick(link&&root.contains(link)?link:null)};
 // A new card size needs new textures: drop them and load again.
 const resized=()=>{const w=card.w;resize();if(webgl&&card.w!==w){for(const e of logos.values())if(e.texture)gl.deleteTexture(e.texture);logos.clear();current=previous=null;t=target=0;active=null;canvas.style.visibility='hidden';for(const link of root.querySelectorAll('[data-preview]'))load(link.dataset.preview)}};
 root.addEventListener('pointerover',over);root.addEventListener('pointermove',move);root.addEventListener('pointerleave',leave);
 addEventListener('scroll',scrolled,{passive:true});addEventListener('resize',resized);
 cleanups.push(()=>{token++;cancelAnimationFrame(frame);root.removeEventListener('pointerover',over);root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',leave);removeEventListener('scroll',scrolled);removeEventListener('resize',resized);hidePlain();if(webgl)for(const e of logos.values())if(e.texture)gl.deleteTexture(e.texture);canvas.style.visibility='hidden'});
 return()=>{for(const fn of cleanups)fn()};
}
