// Palm fronds for the developer section's 3D scene (drawn onto a texture in DeveloperAwardsTV): leaflets on both sides of
// a curved midrib, longest in the middle and shortest at the tip, each curving down under its own weight. Plain numbers,
// worked out once, in a 230 × 250 box with the stems meeting at the lower right.
function frond(p0,p1,p2,count,reach){
 const at=(t,i)=>(1-t)**2*p0[i]+2*(1-t)*t*p1[i]+t*t*p2[i];
 const tangent=t=>{const x=2*(1-t)*(p1[0]-p0[0])+2*t*(p2[0]-p1[0]),y=2*(1-t)*(p1[1]-p0[1])+2*t*(p2[1]-p1[1]),l=Math.hypot(x,y);return [x/l,y/l]};
 const r=n=>Math.round(n*10)/10,leaves=[];
 for(let i=1;i<=count;i++){
  const t=.06+i/(count+1)*.92,[bx,by]=[at(t,0),at(t,1)],[tx,ty]=tangent(t);
  const length=reach*Math.min(1,(t-.02)*3)*(1-t*.55);
  for(const side of [-1,1]){
   const angle=Math.atan2(ty,tx)+side*(1.05-t*.4),ux=Math.cos(angle),uy=Math.sin(angle);
   // The tip hangs lower than the leaflet's straight line: the curve bows down by a share of its length.
   const sag=length*.32,ex=bx+ux*length,ey=by+uy*length+sag*.55,mx=bx+ux*length*.5,my=by+uy*length*.5+sag*.35,w=length*.075;
   leaves.push({d:`M${r(bx)} ${r(by)}Q${r(mx-uy*w)} ${r(my+ux*w)} ${r(ex)} ${r(ey)}Q${r(mx+uy*w)} ${r(my-ux*w)} ${r(bx)} ${r(by)}Z`,shade:(i*2+(side>0?1:0))%4});
  }
 }
 return {leaves,stem:`M${p0[0]} ${p0[1]}Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`};
}
export const FROND_BOX=[230,250];
export const FRONDS=[frond([212,236],[150,196],[96,180],14,52),frond([214,232],[120,130],[18,52],26,82)];
export const FROND_SHADES=['#4d6a2c','#6f8f38','#3c5626','#86a145'];
