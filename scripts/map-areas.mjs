// Township areas for /map (used by scripts/build-map-data.mjs).
//
// Real boundaries come first: OpenStreetMap's suburb and township relations (Sungai Ara, Gelugor, Juru …). Where two
// overlap, the smaller wins. A township with no boundary of its own (Relau, Bukit Gambir, Jelutong …) takes its share
// of the area it sits in, and land no relation covers goes to the nearest township. "Nearest" is measured over land,
// cell by cell, inside one district, so borders bend around the coast and never jump across water or a district line.
//
// It works on a grid of about 28 m: every shape is filled into the grid, cells are labelled, and each label's cells are
// traced back into polygons (with holes) and simplified. Rendering smooths them into curves (lib/project-map.js).

const RES=0.00025;

// Rings of an Overpass `out geom` relation: member ways joined end to end; inner rings go into the outer that holds them.
export function relationPolygons(relation){
 const key=p=>p[0].toFixed(7)+','+p[1].toFixed(7);
 const join=role=>{
  const open=relation.members.filter(m=>m.type==='way'&&m.geometry&&(role==='inner'?m.role==='inner':m.role!=='inner')).map(m=>m.geometry.map(g=>[g.lon,g.lat])),closed=[];
  while(open.length){
   let ring=open.shift();
   while(key(ring[0])!==key(ring.at(-1))){
    const end=key(ring.at(-1)),i=open.findIndex(w=>key(w[0])===end||key(w.at(-1))===end);
    if(i<0)break;
    const next=open.splice(i,1)[0];ring=ring.concat((key(next[0])===end?next:next.reverse()).slice(1));
   }
   if(key(ring[0])===key(ring.at(-1))&&ring.length>=4)closed.push(ring);
  }
  return closed;
 };
 const inside=([x,y],ring)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const outers=join('outer'),inners=join('inner');
 return outers.map(o=>[o,...inners.filter(r=>inside(r[0],o))]);
}

// A grid over [minX,minY,maxX,maxY].
function makeGrid([minX,minY,maxX,maxY]){
 const w=Math.ceil((maxX-minX)/RES),h=Math.ceil((maxY-minY)/RES);
 return {w,h,minX,minY,x:i=>minX+(i+.5)*RES,y:j=>minY+(j+.5)*RES,col:x=>Math.floor((x-minX)/RES),row:y=>Math.floor((y-minY)/RES)};
}
// Calls set(index) for every cell whose centre is inside the polygons (even-odd, so holes stay empty).
function fill(grid,polys,set){
 const rings=polys.flat();
 for(let j=0;j<grid.h;j++){
  const y=grid.y(j),xs=[];
  for(const r of rings)for(let k=1;k<r.length;k++){const [x1,y1]=r[k-1],[x2,y2]=r[k];if((y1>y)!==(y2>y))xs.push(x1+(y-y1)*(x2-x1)/(y2-y1))}
  xs.sort((a,b)=>a-b);
  for(let k=0;k+1<xs.length;k+=2){
   const from=Math.max(0,Math.ceil((xs[k]-grid.minX)/RES-.5)),to=Math.min(grid.w-1,Math.floor((xs[k+1]-grid.minX)/RES-.5));
   for(let i=from;i<=to;i++)set(j*grid.w+i);
  }
 }
}
const polyArea=polys=>polys.reduce((sum,[outer,...holes])=>sum+[outer,...holes].reduce((a,r,n)=>{let s=0;for(let k=1;k<r.length;k++)s+=r[k-1][0]*r[k][1]-r[k][0]*r[k-1][1];return a+(n?-1:1)*Math.abs(s/2)},0),0);

// About 1 km in grid cells.
const HEAD_START=40;

// Breadth-first growth from labelled cells into unlabelled ones, only between cells for which `joins` holds, for at most
// `steps` cells outwards.
function grow(grid,label,frontier,joins,steps=Infinity){
 let queue=frontier;
 while(queue.length&&steps-->0){
  const next=[];
  for(const c of queue){
   const i=c%grid.w,j=(c-i)/grid.w;
   for(const n of [i>0?c-1:-1,i<grid.w-1?c+1:-1,j>0?c-grid.w:-1,j<grid.h-1?c+grid.w:-1])if(n>=0&&label[n]===-1&&joins(c,n)){label[n]=label[c];next.push(n)}
  }
  queue=next;
 }
}

// Traces the cells carrying `value` into GeoJSON polygons: boundary edges are chained with the area on their left, so
// outer rings run anticlockwise and holes clockwise; each hole joins the outer ring that holds it.
function trace(grid,label,value){
 const at=(i,j)=>i>=0&&j>=0&&i<grid.w&&j<grid.h?label[j*grid.w+i]:-2,edges=new Map(),k=(i,j)=>j*(grid.w+1)+i;
 const add=(a,b)=>{const list=edges.get(k(...a))||[];list.push(b);edges.set(k(...a),list)};
 for(let j=0;j<grid.h;j++)for(let i=0;i<grid.w;i++){
  if(label[j*grid.w+i]!==value)continue;
  if(at(i,j-1)!==value)add([i,j],[i+1,j]);
  if(at(i+1,j)!==value)add([i+1,j],[i+1,j+1]);
  if(at(i,j+1)!==value)add([i+1,j+1],[i,j+1]);
  if(at(i-1,j)!==value)add([i,j+1],[i,j]);
 }
 const rings=[];
 for(const [startKey,list] of edges){
  while(list.length){
   const first=list.pop(),start=[startKey%(grid.w+1),Math.floor(startKey/(grid.w+1))],ring=[start];
   let prev=start,cur=first;
   while(!(cur[0]===start[0]&&cur[1]===start[1])){
    ring.push(cur);
    const options=edges.get(k(...cur));
    // At a corner touched by two pieces, turn left, so pieces that only meet at a corner stay separate rings.
    let pick=0;
    if(options.length>1){const dx=cur[0]-prev[0],dy=cur[1]-prev[1];pick=Math.max(0,options.findIndex(o=>o[0]-cur[0]===-dy&&o[1]-cur[1]===dx))}
    prev=cur;cur=options.splice(pick,1)[0];
   }
   ring.push(start);
   // Keep only the corners where the direction changes.
   const corners=ring.filter((p,n)=>n===0||n===ring.length-1||(p[0]-ring[n-1][0])!==(ring[n+1][0]-p[0])||(p[1]-ring[n-1][1])!==(ring[n+1][1]-p[1]));
   rings.push(corners.map(([i,j])=>[grid.minX+i*RES,grid.minY+j*RES]));
  }
 }
 const signed=r=>{let s=0;for(let n=1;n<r.length;n++)s+=r[n-1][0]*r[n][1]-r[n][0]*r[n-1][1];return s/2};
 const inside=([x,y],ring)=>{let c=false;for(let a=0,b=ring.length-1;a<ring.length;b=a++){const [xi,yi]=ring[a],[xj,yj]=ring[b];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const outers=rings.filter(r=>signed(r)>0).map(r=>[r]),holes=rings.filter(r=>signed(r)<0);
 for(const h of holes){const o=outers.filter(([r])=>inside(h[0],r)).sort((a,b)=>signed(a[0])-signed(b[0]))[0];if(o)o.push(h)}
 return outers;
}

// districts: [{id, polygons, coastFromLand?}] (`coastFromLand`: keep only the part inside `land`, whose coastline is newer), relations: [{name, polygons, last?}] (real boundaries; `last` ones go over the rest), townships: [{name, point}], land: a
// list of polygons for land drawn beyond the district shapes (newer coastline and reclaimed land; optional).
// Returns [{name, district, polygons, point}] with one entry per area.
export function buildAreas({districts,relations,townships,land=[]}){
 const all=[...districts.flatMap(d=>d.polygons),...relations.flatMap(r=>r.polygons),...land.flat()].flat(2);
 const grid=makeGrid([Math.min(...all.map(p=>p[0])),Math.min(...all.map(p=>p[1])),Math.max(...all.map(p=>p[0])),Math.max(...all.map(p=>p[1]))]);
 const size=grid.w*grid.h,district=new Int16Array(size).fill(-1),zone=new Int32Array(size).fill(-1),label=new Int32Array(size).fill(-1);
 const onLand=new Uint8Array(size);for(const polys of land)fill(grid,polys,c=>{onLand[c]=1});
 districts.forEach((d,n)=>fill(grid,d.polygons,c=>{if(!d.coastFromLand||onLand[c])district[c]=n}));
 // Land outside every district shape joins the district it touches, spreading cell by cell over that land only.
 const extra=new Uint8Array(size);for(const polys of land)fill(grid,polys,c=>{if(district[c]<0)extra[c]=1});
 {const d=Int32Array.from(district),start=[];for(let c=0;c<size;c++)if(d[c]>=0)start.push(c);grow(grid,d,start,(a,b)=>extra[b]===1);for(let c=0;c<size;c++)district[c]=d[c]}
 // Real boundaries, largest first, so a smaller one inside a larger one keeps its own cells; `last` ones go on top.
 const zones=[...relations].sort((a,b)=>Boolean(a.last)-Boolean(b.last)||polyArea(b.polygons)-polyArea(a.polygons));
 zones.forEach((z,n)=>fill(grid,z.polygons,c=>{if(district[c]>=0)zone[c]=n}));
 const cellOf=([x,y])=>{const i=grid.col(x),j=grid.row(y);return i>=0&&j>=0&&i<grid.w&&j<grid.h?j*grid.w+i:-1};
 // Sources: every township point, plus each real boundary's own township (its listed point if inside it, else a cell
 // near its middle). A township inside another boundary splits that boundary with it.
 const areas=[],sources=[];
 const source=(name,cell,point)=>{
  if(cell<0||district[cell]<0)return;
  let n=areas.findIndex(a=>a.name===name);
  if(n<0){n=areas.length;areas.push({name,point})}
  if(label[cell]===-1){label[cell]=n;sources.push(cell)}
 };
 const listed=new Map(townships.map(t=>[t.name,t]));
 zones.forEach((z,n)=>{
  const own=listed.get(z.name),cells=[];
  for(let c=0;c<size;c++)if(zone[c]===n)cells.push(c);
  if(!cells.length)return;
  const ownCell=own&&cellOf(own.point);
  if(ownCell>=0&&zone[ownCell]===n)return source(z.name,ownCell,own.point);
  // The cell nearest the middle of the zone's own cells.
  let sx=0,sy=0;for(const c of cells){sx+=c%grid.w;sy+=Math.floor(c/grid.w)}
  const mx=sx/cells.length,my=sy/cells.length;
  const mid=cells.reduce((best,c)=>{const d=(c%grid.w-mx)**2+(Math.floor(c/grid.w)-my)**2;return d<best[1]?[c,d]:best},[cells[0],Infinity])[0];
  source(z.name,mid,[grid.x(mid%grid.w),grid.y(Math.floor(mid/grid.w))]);
 });
 // A township whose point lies outside its own boundary grows from both.
 for(const t of townships)source(t.name,cellOf(t.point),t.point);
 // First fill each real boundary from the townships inside it. Townships on land no boundary covers then get a head start
 // of about 1 km around them, so one beside a mapped boundary is not squeezed out. After that, the rest of that land goes
 // to whichever township reaches it first over land in the same district.
 grow(grid,label,sources,(a,b)=>district[a]===district[b]&&zone[a]>=0&&zone[a]===zone[b]);
 grow(grid,label,sources.filter(c=>zone[c]<0),(a,b)=>district[a]===district[b]&&zone[b]<0,HEAD_START);
 const edge=[];for(let c=0;c<size;c++)if(label[c]>=0)edge.push(c);
 grow(grid,label,edge,(a,b)=>district[a]===district[b]);
 // Land still unreached is cut off by sea (Andaman Island, Silicon Island): it joins the nearest township across the water.
 {const reach=Int32Array.from(label),start=[];for(let c=0;c<size;c++)if(label[c]>=0)start.push(c);grow(grid,reach,start,()=>true);
  for(let c=0;c<size;c++)if(label[c]<0&&(district[c]>=0||extra[c]))label[c]=reach[c]}
 return areas.map((a,n)=>{
  const counts=new Map();for(let c=0;c<size;c++)if(label[c]===n&&district[c]>=0)counts.set(district[c],(counts.get(district[c])||0)+1);
  const d=[...counts].sort((x,y)=>y[1]-x[1])[0];
  return {...a,district:d?districts[d[0]].id:null,polygons:trace(grid,label,n)};
 }).filter(a=>a.polygons.length);
}
