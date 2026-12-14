'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import Icon from './Icon';
import {useLocale} from '../lib/use-locale';
import {requestUISound} from '../lib/ui-sounds';
import {FRONDS,FROND_BOX,FROND_SHADES} from '../lib/palm-frond';

// A developer's awards on a vintage wooden television standing on a stone slab, drawn as a 3D model with Three.js
// (developer section of project pages). The set faces the visitor, turned only slightly to the right so a sliver of its
// left side and top shows; it has a wide walnut cabinet, a dark screen in a lighter wood frame, and a side panel with
// two dials over a speaker grille. The screen shows the award the way the first, flat version of this TV did (see
// drawScreen). The set powers on when it scrolls into view and, with two or more awards, changes channel
// to the next one every few seconds with a burst of static between; the dials turn with the channel. The top dial goes
// to the previous award and the bottom one to the next; the automatic changes carry on afterwards. These are real
// buttons laid over the 3D set, so they work with keyboard and screen readers, and the current award is also given as
// text for screen readers. It holds still while a dial has keyboard focus, while off screen, and for visitors who prefer
// reduced motion (no static or leaning). Each change of channel has a short static sound when the visitor has interface
// sounds on (see the channel cue in lib/ui-sounds). Without WebGL the award is shown as a plain card instead.
const HOLD=4200,TUNE=460,BOOT=1100;

// ——— Textures drawn on canvases ———
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function woodTexture(THREE,base,dark,light){
 const c=canvas(512,512),g=c.getContext('2d');
 g.fillStyle=base;g.fillRect(0,0,512,512);
 for(let i=0;i<150;i++){
  const y=Math.random()*512,amp=1.5+Math.random()*5,freq=.006+Math.random()*.016,phase=Math.random()*9;
  g.strokeStyle=Math.random()<.55?dark:light;g.globalAlpha=.05+Math.random()*.14;g.lineWidth=.6+Math.random()*2.2;
  g.beginPath();for(let x=0;x<=512;x+=8)g.lineTo(x,y+Math.sin(x*freq+phase)*amp);g.stroke();
 }
 g.globalAlpha=1;
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
// Sandstone: a warm beige with fine speckles and soft mottling.
function stoneTexture(THREE){
 const c=canvas(512,512),g=c.getContext('2d');
 g.fillStyle='#eee2d0';g.fillRect(0,0,512,512);
 for(let i=0;i<60;i++){const x=Math.random()*512,y=Math.random()*512,r=20+Math.random()*70,grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,Math.random()<.5?'rgba(255,248,236,.35)':'rgba(190,160,125,.18)');grad.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)}
 for(let i=0;i<4000;i++){g.fillStyle=Math.random()<.6?`rgba(150,120,90,${Math.random()*.16})`:`rgba(255,250,240,${Math.random()*.4})`;g.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*1.5,1+Math.random()*1.5)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
function grilleTexture(THREE){
 const c=canvas(128,384),g=c.getContext('2d');
 g.fillStyle='#4a3326';g.fillRect(0,0,128,384);g.fillStyle='#120a06';
 for(let y=5;y<384;y+=8)for(let x=5;x<128;x+=8){g.beginPath();g.arc(x,y,2.3,0,Math.PI*2);g.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

// ——— The picture on the screen ———
// The same picture as the first (flat) version of this TV: a green on-screen readout of the channel and award number,
// the year in large glowing figures (a star when there is none), the title and the organiser; a thin bar that fills
// while the award is on; and, with several awards, a rust news ticker of every award along the bottom. Scanlines, a
// slow rolling band, glare and a dark vignette sit over it all, and static fills it between channels.
const SW=1024,SH=600,MONO=`ui-monospace,'SFMono-Regular',Menlo,Consolas,monospace`;
const pad=n=>String(n).padStart(2,'0');
function wrap(g,text,width){
 const words=String(text).split(/\s+/),lines=[];let line='';
 for(const word of words){const test=line?line+' '+word:word;if(g.measureText(test).width>width&&line){lines.push(line);line=word}else line=test}
 if(line)lines.push(line);return lines;
}
const spaced=(g,px)=>{if('letterSpacing' in g)g.letterSpacing=px+'px'};
let noise=null;
function drawScreen(g,s,font,now){
 const {award,awards,index,count,power,bootT,tuning,reduced,countLabel,changedAt,playing}=s;
 const on=power!=='off';
 const bg=g.createRadialGradient(SW*.5,SH*.45,20,SW*.5,SH*.45,SW*.62);
 if(on){bg.addColorStop(0,'#3c2b21');bg.addColorStop(.58,'#1b130e');bg.addColorStop(1,'#090605')}
 else{bg.addColorStop(0,'#211813');bg.addColorStop(.6,'#0e0a08');bg.addColorStop(1,'#060403')}
 g.fillStyle=bg;g.fillRect(0,0,SW,SH);
 const crawlTop=count>1?SH*.87:SH;
 if(on){
  g.save();
  // Power on: a bright line that opens into the picture.
  if(power==='booting'&&!reduced){
   const p=Math.min(1,bootT),sx=p<.3?Math.max(.02,p/.3):1,sy=p<.3?.006:Math.min(1,.006+(p-.3)/.32);
   g.translate(SW/2,SH/2);g.scale(sx,sy);g.translate(-SW/2,-SH/2);
   if(p<.55){g.globalAlpha=1;g.filter=`brightness(${1+4*(1-p/.55)})`}
  }
  // A new channel settles in: stretched, skewed and blurred for a moment.
  const k=reduced?1:Math.min(1,(now-changedAt)/700);
  // On-screen readout.
  g.font=`600 26px ${MONO}`;spaced(g,3);g.textBaseline='alphabetic';
  g.shadowColor='rgba(120,255,150,.65)';g.shadowBlur=14;g.fillStyle='#a6f7b8';
  g.textAlign='left';g.fillText(`CH ${pad(index+1)}`,SW*.08,SH*.07+26);
  if(count>1){g.globalAlpha=.75;g.textAlign='right';g.fillText(countLabel.toUpperCase(),SW*.92,SH*.07+26);g.globalAlpha=1}
  g.textAlign='left';spaced(g,0);g.shadowBlur=0;
  g.save();
  if(k<1){const e=1-Math.pow(1-k,3);g.globalAlpha=Math.min(1,k*2);g.translate(SW/2,SH/2);g.transform(1,0,Math.tan((1-e)*.2),1+.35*(1-e),0,0);g.translate(-SW/2,-SH/2);g.filter=`blur(${(1-e)*6}px)`}
  // The award: year, title, organiser, centred in the space between the readout and the bar.
  const x=SW*.08,width=SW*.84;
  g.font=`400 48px ${font}`;const lines=wrap(g,award.title,width).slice(0,3);
  const organiser=award.organiser?String(award.organiser).toUpperCase():'';
  const block=128+18+lines.length*58+(organiser?52:0),top=SH*.07+40,bottom=crawlTop-30;
  let y=top+(bottom-top-block)/2+118;
  g.font=`600 150px ${font}`;spaced(g,-6);g.fillStyle='#DBB98F';g.shadowColor='rgba(219,185,143,.7)';g.shadowBlur=36;
  g.fillText(award.year||'★',x-4,y);spaced(g,0);y+=18+52;
  g.font=`400 48px ${font}`;g.fillStyle='#fff4e4';g.shadowColor='rgba(255,196,140,.45)';g.shadowBlur=20;
  for(const line of lines){g.fillText(line,x,y);y+=58}
  if(organiser){g.font=`500 25px ${font}`;spaced(g,4);g.fillStyle='#dcc1a0';g.fillText(organiser,x,y+8);spaced(g,0)}
  g.restore();
  // The bar that fills while this award is on.
  if(count>1){
   const by=crawlTop-24,bx=SW*.08,bw=SW*.84;
   g.fillStyle='rgba(255,238,214,.14)';g.fillRect(bx,by,bw,3);
   const f=playing?Math.min(1,(now-changedAt)/HOLD):0;
   g.fillStyle='#ffeed6';g.shadowColor='#ffeed6';g.shadowBlur=12;g.fillRect(bx,by,bw*f,3);g.shadowBlur=0;
  }
  g.restore();
  // The ticker: every award, crawling right to left.
  if(count>1){
   const grad=g.createLinearGradient(0,crawlTop,0,SH);grad.addColorStop(0,'#8a311c');grad.addColorStop(1,'#692515');
   g.fillStyle=grad;g.fillRect(0,crawlTop,SW,SH-crawlTop);
   g.font=`600 22px ${MONO}`;spaced(g,2);g.fillStyle='#fff1dc';g.textBaseline='middle';
   const items=awards.map(a=>`★ ${a.year?a.year+' · ':''}${a.title}`.toUpperCase()),gap=88;
   const widths=items.map(t=>g.measureText(t).width),run=widths.reduce((a,b)=>a+b+gap,0);
   let x0=-(reduced?0:(now/32000*run)%run);
   while(x0<SW){let xi=x0;items.forEach((t,i)=>{if(xi<SW&&xi+widths[i]>0)g.fillText(t,xi,crawlTop+(SH-crawlTop)/2);xi+=widths[i]+gap});x0+=run}
   spaced(g,0);g.textBaseline='alphabetic';
  }
 }
 // Scanlines, a slow rolling band, a slight flicker, glare and vignette.
 g.fillStyle='rgba(0,0,0,.3)';for(let y=0;y<SH;y+=3)g.fillRect(0,y,SW,1);
 if(on&&!reduced){
  const ry=((now%7000)/7000)*SH*1.4-SH*.3,rh=SH*.24,roll=g.createLinearGradient(0,ry,0,ry+rh);
  roll.addColorStop(0,'rgba(255,240,220,0)');roll.addColorStop(.5,'rgba(255,240,220,.07)');roll.addColorStop(1,'rgba(255,240,220,0)');
  g.fillStyle=roll;g.fillRect(0,ry,SW,rh);
  const f=now%5000;if(f>2400&&f<2520){g.fillStyle='rgba(0,0,0,.06)';g.fillRect(0,0,SW,SH)}
 }
 const glare=g.createRadialGradient(SW*.28,SH*.16,0,SW*.28,SH*.16,SW*.4);glare.addColorStop(0,'rgba(255,255,255,.16)');glare.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=glare;g.fillRect(0,0,SW,SH);
 const vig=g.createRadialGradient(SW/2,SH/2,SW*.3,SW/2,SH/2,SW*.62);vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=vig;g.fillRect(0,0,SW,SH);
 // Static between channels.
 if(tuning&&!reduced){
  if(!noise)noise=canvas(256,150);
  const n=noise.getContext('2d'),img=n.createImageData(256,150);
  for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255;img.data[i]=v;img.data[i+1]=v*.95;img.data[i+2]=v*.9;img.data[i+3]=255}
  n.putImageData(img,0,0);g.globalAlpha=.9;g.drawImage(noise,0,0,SW,SH);g.globalAlpha=1;
 }
}

// ——— The 3D scene ———
// Units: the cabinet is 4.6 wide, 2.6 high and 1.5 deep, its front at z = 0.75; its legs stand on the slab at y = -1.68.
const SCREEN={x:-.38,w:3.3,h:1.93},FLOOR=-1.68;
async function buildScene(host){
 const THREE=await import('three');
 const {RoundedBoxGeometry}=await import('three/examples/jsm/geometries/RoundedBoxGeometry.js');
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
 host.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(22,1,.1,100);
 camera.position.set(-.2,.6,10.1);camera.lookAt(.05,-.08,0);

 scene.add(new THREE.HemisphereLight(0xfff4e6,0x8a6a50,1.35));
 const key=new THREE.DirectionalLight(0xfff0dc,2.3);key.position.set(-5,7,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
 Object.assign(key.shadow.camera,{left:-5,right:5,top:4,bottom:-4,near:1,far:25});key.shadow.radius=8;key.shadow.bias=-.0004;scene.add(key);
 const rim=new THREE.DirectionalLight(0xffd6a8,.9);rim.position.set(6,3,-2);scene.add(rim);
 const fill=new THREE.PointLight(0xffe2c0,5,22);fill.position.set(3,1,7);scene.add(fill);

 // The stone slab the set stands on: wider than the TV, its top catching the light.
 const stone=stoneTexture(THREE);stone.repeat.set(2.4,.5);
 const slab=new THREE.Mesh(new RoundedBoxGeometry(6.6,.55,1.9,4,.05),new THREE.MeshStandardMaterial({map:stone,roughness:.92}));
 slab.position.set(.1,FLOOR-.275,-.05);slab.receiveShadow=true;scene.add(slab);
 // Behind the set, a sand-coloured arch rising from the slab, and a palm frond leaning in from the left. Both are flat,
 // unlit cut-outs (their colours stay exactly as drawn) that move with the camera like the rest of the scene.
 const archShape=new THREE.Shape();archShape.absellipse(0,0,4.1,3.7,0,Math.PI,false);
 const archCanvas=canvas(256,256),ag=archCanvas.getContext('2d'),agrad=ag.createRadialGradient(90,60,10,128,128,200);
 agrad.addColorStop(0,'#f3e6d4');agrad.addColorStop(1,'#e8d4b8');ag.fillStyle=agrad;ag.fillRect(0,0,256,256);
 const archTex=new THREE.CanvasTexture(archCanvas);archTex.colorSpace=THREE.SRGBColorSpace;
 const archGeo=new THREE.ShapeGeometry(archShape,64),uv=archGeo.attributes.uv,ap=archGeo.attributes.position;
 for(let i=0;i<ap.count;i++)uv.setXY(i,(ap.getX(i)+4.1)/8.2,ap.getY(i)/3.7);
 const arch=new THREE.Mesh(archGeo,new THREE.MeshBasicMaterial({map:archTex,toneMapped:false}));arch.position.set(-.1,FLOOR,-1.6);scene.add(arch);
 const palmCanvas=canvas(FROND_BOX[0]*3,FROND_BOX[1]*3),pg=palmCanvas.getContext('2d');pg.scale(3,3);
 FRONDS.forEach((f,j)=>{pg.globalAlpha=j?1:.85;f.leaves.forEach(leaf=>{pg.fillStyle=FROND_SHADES[leaf.shade];pg.fill(new Path2D(leaf.d))});pg.strokeStyle='#3f5524';pg.lineWidth=2;pg.stroke(new Path2D(f.stem))});
 const palmTex=new THREE.CanvasTexture(palmCanvas);palmTex.colorSpace=THREE.SRGBColorSpace;
 // Pivot at the frond's base (lower right of the drawing), so it sways from there.
 const palm=new THREE.Group();palm.position.set(-1.9,-1.1,-.6);scene.add(palm);
 const palmLeaf=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.5),new THREE.MeshBasicMaterial({map:palmTex,transparent:true,toneMapped:false,depthWrite:false}));
 palmLeaf.position.set(-.97,1.11,0);palm.add(palmLeaf);

 const tv=new THREE.Group();scene.add(tv);
 const set=new THREE.Group();tv.add(set);
 const shadowed=m=>{m.castShadow=true;m.receiveShadow=true;return m};
 const wood=woodTexture(THREE,'#a3562b','#4a1f0c','#d9935a');wood.repeat.set(1.8,1);
 const woodMat=new THREE.MeshStandardMaterial({map:wood,roughness:.38,metalness:.05});
 const innerMat=new THREE.MeshStandardMaterial({map:woodTexture(THREE,'#8a4a26','#4a230f','#c98a58'),roughness:.45});
 const darkMat=new THREE.MeshStandardMaterial({color:0x22140c,roughness:.7});
 const brass=new THREE.MeshStandardMaterial({color:0xc59a62,roughness:.3,metalness:.85});
 const chrome=new THREE.MeshStandardMaterial({color:0xd9d3cb,roughness:.22,metalness:1});

 const front=.75;
 set.add(shadowed(new THREE.Mesh(new RoundedBoxGeometry(4.6,2.6,1.5,6,.2),woodMat)));
 // The screen sits in a lighter wood frame, inside a dark surround.
 const frame=shadowed(new THREE.Mesh(new RoundedBoxGeometry(3.7,2.3,.12,5,.16),innerMat));frame.position.set(SCREEN.x,0,front+.02);set.add(frame);
 const surround=new THREE.Mesh(new RoundedBoxGeometry(3.48,2.1,.1,5,.14),new THREE.MeshStandardMaterial({color:0x140c08,roughness:.55}));surround.position.set(SCREEN.x,0,front+.06);set.add(surround);
 const screenCanvas=canvas(SW,SH),screenTex=new THREE.CanvasTexture(screenCanvas);screenTex.colorSpace=THREE.SRGBColorSpace;screenTex.anisotropy=8;
 const screenGeo=new THREE.PlaneGeometry(SCREEN.w,SCREEN.h,24,16),pos=screenGeo.attributes.position;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i)/(SCREEN.w/2),y=pos.getY(i)/(SCREEN.h/2);pos.setZ(i,.035*(1-x*x)*(1-y*y))}
 screenGeo.computeVertexNormals();
 const screen=new THREE.Mesh(screenGeo,new THREE.MeshBasicMaterial({map:screenTex,toneMapped:false}));screen.position.set(SCREEN.x,0,front+.115);set.add(screen);
 // Side panel: two dials (previous above, next below) over a speaker grille.
 const panel=new THREE.Mesh(new RoundedBoxGeometry(.62,2.3,.1,4,.08),darkMat);panel.position.set(1.84,0,front+.02);set.add(panel);
 const grille=new THREE.Mesh(new THREE.PlaneGeometry(.44,1.08),new THREE.MeshStandardMaterial({map:grilleTexture(THREE),roughness:.9}));grille.position.set(1.84,-.5,front+.075);set.add(grille);
 const dials=[.78,.3].map(y=>{
  const dial=new THREE.Group();dial.position.set(1.84,y,front+.07);
  const ring=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.19,.2,.06,48),darkMat));ring.rotation.x=Math.PI/2;dial.add(ring);
  const rim2=new THREE.Mesh(new THREE.TorusGeometry(.18,.017,12,48),brass);rim2.position.z=.035;dial.add(rim2);
  const knob=new THREE.Group();knob.position.z=.06;dial.add(knob);
  const cap=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.125,.135,.1,40),brass));cap.rotation.x=Math.PI/2;knob.add(cap);
  for(let i=0;i<16;i++){const rib=new THREE.Mesh(new THREE.BoxGeometry(.012,.03,.1),brass);const a=i/16*Math.PI*2;rib.position.set(Math.cos(a)*.132,Math.sin(a)*.132,0);rib.rotation.z=a;knob.add(rib)}
  const mark=new THREE.Mesh(new THREE.BoxGeometry(.02,.08,.02),darkMat);mark.position.set(0,.06,.055);knob.add(mark);
  set.add(dial);return {dial,knob};
 });
 // Antenna (short rods in a V, right of centre) and four splayed legs.
 const base=shadowed(new THREE.Mesh(new THREE.SphereGeometry(.2,32,16,0,Math.PI*2,0,Math.PI/2),darkMat));base.scale.set(1.2,.6,.9);base.position.set(1.0,1.3,-.1);set.add(base);
 const rods=[-.42,.5].map(tilt=>{
  const rod=new THREE.Group();rod.position.set(1.0,1.38,-.1);rod.rotation.z=tilt;
  const stick=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.014,.02,.85,10),chrome));stick.position.y=.42;rod.add(stick);
  const tip=new THREE.Mesh(new THREE.SphereGeometry(.03,16,12),chrome);tip.position.y=.86;rod.add(tip);
  set.add(rod);return rod;
 });
 const legMat=new THREE.MeshStandardMaterial({map:woodTexture(THREE,'#5a321c','#2a140a','#8a5530'),roughness:.5});
 for(const [x,z] of [[-1.75,.45],[1.75,.45],[-1.75,-.45],[1.75,-.45]]){
  const leg=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.09,.055,.42,16),legMat));
  leg.position.set(x+(x>0?.05:-.05),-1.48,z);leg.rotation.z=x>0?-.22:.22;set.add(leg);
 }

 // The camera. Settled, it frames the whole set on its slab, turned slightly to the right. In the scroll scene
 // (DeveloperShowcase) it starts close up, square-on to the screen, and pulls back and round to that view as the visitor
 // scrolls, while the frame slides so the set ends in the left half (the developer's details fill the right).
 const V=THREE.Vector3,START={pos:new V(SCREEN.x,.04,4.7),look:new V(SCREEN.x,0,0)},END={pos:new V(-.2,.6,10.1),look:new V(.05,-.08,0)};
 const camPos=new V(),camLook=new V(),v=new V();
 const place=(t,scrolled)=>{
  // Close up, the screen (and a sliver of its wooden frame) just fits the view, whatever its shape.
  const half=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),e=1-Math.pow(1-t,3);
  START.pos.z=.86+Math.max(SCREEN.h*.62/half,SCREEN.w*.58/(half*camera.aspect));
  const far=scrolled?19.5:10.1;
  END.pos.z=far;
  camPos.lerpVectors(START.pos,END.pos,e);camLook.lerpVectors(START.look,END.look,e);
  camera.position.copy(camPos);camera.lookAt(camLook);
  tv.rotation.set(0,.2*e,0);
  const w=host.clientWidth,h=host.clientHeight,shift=scrolled?.25*e:0;
  if(w&&h){if(shift)camera.setViewOffset(w,h,shift*w,0,w,h);else camera.clearViewOffset()}
 };
 place(1,false);

 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
 resize();
 // Where the two dials are on screen, for the buttons laid over them (in px of the canvas).
 const knobs=()=>{
  tv.updateMatrixWorld(true);camera.updateMatrixWorld();
  const w=host.clientWidth,h=host.clientHeight;
  return dials.map(({dial})=>{dial.getWorldPosition(v);v.project(camera);return {x:(v.x+1)/2*w,y:(1-v.y)/2*h,on:v.z<1}});
 };
 return {renderer,scene,camera,set,dials,rods,palm,screenCanvas,screenTex,resize,place,knobs,dispose(){renderer.dispose();renderer.domElement.remove();scene.traverse(o=>{o.geometry?.dispose();const m=o.material;if(m){m.map?.dispose();m.dispose()}})}};
}

// `motion` (optional) is a ref the scroll scene writes to: {scrolled, progress}. While `scrolled` is true the camera
// follows `progress` (0 close up on the screen, 1 settled); otherwise it stays settled.
export default function DeveloperAwardsTV({awards,label,motion}){
 const {t}=useLocale(),count=awards.length,many=count>1;
 const root=useRef(null),stage=useRef(null),knobRefs=useRef([]),timers=useRef([]),seen=useRef(false),live=useRef({});
 const [index,setIndex]=useState(0),[tuning,setTuning]=useState(false),[power,setPower]=useState('on');
 const [visible,setVisible]=useState(false),[paused,setPaused]=useState(false),[held,setHeld]=useState(false),[reduced,setReduced]=useState(false),[hiddenTab,setHiddenTab]=useState(false),[manual,setManual]=useState(false);
 const [ready,setReady]=useState(false),[noGL,setNoGL]=useState(false);

 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)'),update=()=>setReduced(media.matches);
  const tab=()=>setHiddenTab(document.hidden);
  update();tab();media.addEventListener('change',update);document.addEventListener('visibilitychange',tab);
  return()=>{media.removeEventListener('change',update);document.removeEventListener('visibilitychange',tab);timers.current.forEach(clearTimeout)};
 },[]);
 // Off until first seen, so the power-on plays where the visitor can watch it. Never switched off again.
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const observer=new IntersectionObserver(([entry])=>{
   setVisible(entry.isIntersecting);
   if(entry.isIntersecting){if(!seen.current){seen.current=true;setPower(p=>p==='off'?'booting':p)}}
   else if(!seen.current)setPower(p=>p==='on'&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'off':p);
  },{threshold:.3});
  observer.observe(el);return()=>observer.disconnect();
 },[]);
 useEffect(()=>{if(power!=='booting')return;live.current.bootAt=performance.now();const id=setTimeout(()=>setPower('on'),BOOT);return()=>clearTimeout(id)},[power]);

 const tune=useCallback(next=>{
  timers.current.forEach(clearTimeout);timers.current=[];
  if(reduced){setIndex(next);return}
  setTuning(true);
  timers.current.push(setTimeout(()=>setIndex(next),TUNE/2),setTimeout(()=>setTuning(false),TUNE));
 },[reduced]);
 // Changing award by hand keeps the automatic changes going: the next one comes a full hold later.
 const step=direction=>{setManual(true);tune((index+direction+count)%count)};

 const playing=many&&power==='on'&&visible&&!paused&&!held&&!reduced&&!hiddenTab;
 // An automatic change asks for the channel sound itself; the buttons get it from the site's click sounds (lib/ui-sounds).
 useEffect(()=>{if(!playing)return;const id=setTimeout(()=>{requestUISound('channel');tune((index+1)%count)},HOLD);return()=>clearTimeout(id)},[playing,index,count,tune]);

 const award=awards[index]||awards[0];
 // What the render loop reads (kept in a ref so the loop is not restarted on every change).
 Object.assign(live.current,{award,awards,index,count,power,tuning,playing,visible:visible&&!hiddenTab,reduced,countLabel:t('Award {index} of {count}',{index:index+1,count})});
 // When the award changes (or the changes start again), the bar on the screen starts filling from empty.
 useEffect(()=>{live.current.changedAt=performance.now()},[index,playing]);

 // The 3D scene: built once, drawn only while on screen.
 useEffect(()=>{
  const host=stage.current;if(!host)return;
  let scene=null,frame=0,disposed=false,last=0,size={w:0,h:0},pointer={x:0,y:0},lean={x:0,y:0},turn=0,shown=-1;
  const test=document.createElement('canvas');
  if(!(test.getContext('webgl2')||test.getContext('webgl'))){setNoGL(true);return}
  const font=getComputedStyle(document.body).fontFamily||'sans-serif';
  const move=e=>{const r=host.getBoundingClientRect();pointer={x:((e.clientX-r.left)/r.width-.5)*2,y:((e.clientY-r.top)/r.height-.5)*2}};
  const leave=()=>{pointer={x:0,y:0}};
  const loop=now=>{
   frame=requestAnimationFrame(loop);
   const s=live.current;if(!scene||!s.visible)return;
   if(now-last<1000/45)return;last=now;
   // The box may get its size only after the scene was built (or change without a resize event): keep the view in step.
   if(host.clientWidth!==size.w||host.clientHeight!==size.h){size={w:host.clientWidth,h:host.clientHeight};scene.resize()}
   const m=motion?.current,scrolled=!!m?.scrolled,progress=scrolled?Math.min(1,Math.max(0,m.progress||0)):1;
   scene.place(progress,scrolled);
   // The picture moves all the time (ticker, bar, rolling band), so it is redrawn every frame while on screen.
   drawScreen(scene.screenCanvas.getContext('2d'),{...s,changedAt:s.changedAt||now,bootT:s.power==='booting'?(now-(s.bootAt||now))/BOOT:1},font,now);
   scene.screenTex.needsUpdate=true;
   // A gentle lean towards the pointer once settled, a small jolt when the channel changes, the dials turning with it.
   if(!s.reduced){const k=progress;lean.x+=(pointer.y*.02*k-lean.x)*.06;lean.y+=(pointer.x*.035*k-lean.y)*.06}
   const jolt=s.tuning&&!s.reduced?Math.sin(now*.09)*.005:0;
   scene.set.rotation.set(lean.x+jolt,lean.y,jolt*.5);
   turn+=((-s.index*(Math.PI*2/Math.max(s.count,1)))-turn)*.12;scene.dials[0].knob.rotation.z=turn;scene.dials[1].knob.rotation.z=-turn;
   if(!s.reduced){scene.rods.forEach((rod,i)=>{rod.rotation.x=Math.sin(now*.0009+i*2)*.035*(s.tuning?3:1)});scene.palm.rotation.z=Math.sin(now*.0007)*.025}
   scene.renderer.render(scene.scene,scene.camera);
   // Keep the buttons over the dials (they move while the camera does); hide them until the set has settled in view.
   const spots=scene.knobs(),settled=progress>.85;
   spots.forEach((p,i)=>{const b=knobRefs.current[i];if(!b)return;b.style.transform=`translate(${p.x}px,${p.y}px) translate(-50%,-50%)`});
   if(settled!==!!shown){shown=settled?1:0;knobRefs.current.forEach(b=>{if(b){b.hidden=!settled}})}
  };
  // Three.js and the scene (textures, geometry, a WebGL context) are only built once the set comes near the screen:
  // on a project page it sits far down, and building it at load holds up the page's first interactions.
  const start=()=>{if(!disposed)buildScene(host).then(built=>{if(disposed){built.dispose();return}scene=built;setReady(true);frame=requestAnimationFrame(loop)}).catch(()=>setNoGL(true))};
  const approach='IntersectionObserver' in window?new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){approach.disconnect();start()}},{rootMargin:'1200px 0px'}):null;
  if(approach)approach.observe(host);else start();
  host.addEventListener('pointermove',move);host.addEventListener('pointerleave',leave);
  return()=>{disposed=true;approach?.disconnect();cancelAnimationFrame(frame);host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);scene?.dispose()};
 },[motion]);

 return <figure ref={root} className={`crt crt-3d is-${power}${tuning?' is-tuning':''}${playing?' is-playing':''}${noGL?' is-flat':''}`}
  onFocus={e=>{if(e.target.matches(':focus-visible'))setHeld(true)}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setHeld(false)}}>
  <figcaption className="crt-caption">{label}</figcaption>
  <div className="crt-set">
   <div ref={stage} className="crt-stage" aria-hidden="true"/>
   {/* The award as text: read by screen readers, and shown as a card where WebGL is not available. */}
   <div className="crt-text" aria-live={manual?'polite':'off'} aria-atomic="true">
    {many&&<span className="crt-count">{t('Award {index} of {count}',{index:index+1,count})}</span>}
    <p className="crt-text-title">{award.title}</p>
    {(award.organiser||award.year)&&<p className="crt-text-organiser">{[award.organiser,award.year].filter(Boolean).join(', ')}</p>}
   </div>
   {many&&!noGL&&ready&&<>
    <button ref={el=>{knobRefs.current[0]=el}} type="button" className="crt-knob" aria-label={t('Previous award')} onClick={()=>step(-1)}><Icon name="chevronLeft"/></button>
    <button ref={el=>{knobRefs.current[1]=el}} type="button" className="crt-knob" aria-label={t('Next award')} onClick={()=>step(1)}><Icon name="chevronRight"/></button>
   </>}
   {many&&noGL&&<div className="crt-flat-controls">
    <button type="button" className="crt-knob" aria-label={t('Previous award')} onClick={()=>step(-1)}><Icon name="chevronLeft"/></button>
    <button type="button" className="crt-knob" aria-label={t('Next award')} onClick={()=>step(1)}><Icon name="chevronRight"/></button>
   </div>}
  </div>
 </figure>;
}
