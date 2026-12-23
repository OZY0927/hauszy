// Cuts the district and area shapes in public/map/ to the coastline the /map base map draws (OpenFreeMap), so a
// highlighted area stops at the shore the visitor sees instead of the older survey's coast.
// Usage: node scripts/fit-map-to-basemap.mjs        (rerun after scripts/build-map-data.mjs)
// Sea comes from the `water` layer (class "ocean") of OpenFreeMap's OpenMapTiles vector tiles,
// © OpenStreetMap contributors (ODbL 1.0). Lakes and rivers are left inside their areas.
import {readFileSync,writeFileSync} from 'node:fs';
import {VectorTile} from '@mapbox/vector-tile';
import {PbfReader} from 'pbf';
import polygonClipping from 'polygon-clipping';

const ZOOM=13,BBOX=[100.12,5.08,100.62,5.62];// west, south, east, north: Penang with a margin
const dir=new URL('../public/map/',import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL(name,dir),'utf8'));
const write=(name,data)=>{const text=JSON.stringify(data);writeFileSync(new URL(name,dir),text);console.log(name,(text.length/1024).toFixed(1)+' KB')};
const round=n=>Math.round(n*1e5)/1e5;

// Tiles covering the box.
const tileX=lon=>Math.floor((lon+180)/360*2**ZOOM);
const tileY=lat=>{const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**ZOOM)};
const {tiles:[template]}=await (await fetch('https://tiles.openfreemap.org/planet')).json();
const jobs=[];for(let x=tileX(BBOX[0]);x<=tileX(BBOX[2]);x++)for(let y=tileY(BBOX[3]);y<=tileY(BBOX[1]);y++)jobs.push([x,y]);
console.log(jobs.length,'tiles at zoom',ZOOM);

// Douglas-Peucker on a ring (degrees; 0.00008° ≈ 9 m) keeps the coast close to the drawn one without the tile's every vertex.
function simplify(points,tolerance=0.00008){
 if(points.length<=4)return points;
 const keep=new Uint8Array(points.length);keep[0]=keep[points.length-1]=1;
 let far=0;for(let i=1;i<points.length-1;i++)if(Math.hypot(points[i][0]-points[0][0],points[i][1]-points[0][1])>Math.hypot(points[far][0]-points[0][0],points[far][1]-points[0][1]))far=i;
 keep[far]=1;
 const stack=far?[[0,far],[far,points.length-1]]:[[0,points.length-1]];
 while(stack.length){
  const [a,b]=stack.pop();let max=0,index=-1;
  const [ax,ay]=points[a],[bx,by]=points[b],dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1e-12;
  for(let i=a+1;i<b;i++){const d=Math.abs(dy*points[i][0]-dx*points[i][1]+bx*ay-by*ax)/len;if(d>max){max=d;index=i}}
  if(max>tolerance){keep[index]=1;stack.push([a,index],[index,b])}
 }
 return points.filter((_,i)=>keep[i]).map(([x,y])=>[round(x),round(y)]);
}
const polygons=g=>g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];

// Sea polygons from every tile, a few at a time to go easy on the free tile server.
const sea=[];
for(let i=0;i<jobs.length;i+=4)await Promise.all(jobs.slice(i,i+4).map(async([x,y])=>{
 const res=await fetch(template.replace('{z}',ZOOM).replace('{x}',x).replace('{y}',y));
 if(!res.ok)throw Error(`Tile ${x}/${y}: ${res.status}`);
 const layer=new VectorTile(new PbfReader(new Uint8Array(await res.arrayBuffer()))).layers.water;
 for(let j=0;layer&&j<layer.length;j++){const f=layer.feature(j);if(f.properties.class!=='ocean')continue;
  for(const p of polygons(f.toGeoJSON(x,y,ZOOM).geometry))sea.push(p.map(r=>simplify(r)).filter(r=>r.length>=4))}
}));
const ocean=polygonClipping.union(...sea.filter(p=>p.length));
console.log('sea pieces',sea.length,'→',ocean.length);

// Shoelace area in square degrees, to drop the slivers a cut leaves along the shore (under about 2,500 m²).
const ringArea=r=>Math.abs(r.reduce((s,[x,y],i)=>{const [nx,ny]=r[(i+1)%r.length];return s+x*ny-nx*y},0))/2;
const MIN_AREA=2e-7;
function cut(feature){
 const parts=polygonClipping.difference(polygons(feature.geometry),ocean)
  .map(([outer,...holes])=>[simplify(outer),...holes.map(h=>simplify(h)).filter(h=>h.length>=4&&ringArea(h)>=MIN_AREA)])
  .filter(([outer])=>outer.length>=4&&ringArea(outer)>=MIN_AREA);
 if(!parts.length)throw Error(`${feature.properties.id} lies entirely in the sea`);
 return {...feature,geometry:{type:'MultiPolygon',coordinates:parts}};
}

// Borders: keep each line only where it runs over land.
const inRing=([x,y],ring)=>{let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside}return inside};
const atSea=p=>ocean.some(([outer,...holes])=>inRing(p,outer)&&!holes.some(h=>inRing(p,h)));
function onLand(lines){
 const out=[];
 for(const line of lines){let run=[];
  for(let i=0;i<line.length;i++){
   // A segment counts as land when its midpoint is: keeps lines that meet the coast from being cut a vertex short.
   const mid=i?[(line[i-1][0]+line[i][0])/2,(line[i-1][1]+line[i][1])/2]:null;
   if(mid&&atSea(mid)){if(run.length>=2)out.push(run);run=[];continue}
   if(!run.length&&i)run.push(line[i-1]);run.push(line[i]);
  }
  if(run.length>=2)out.push(run);
 }
 return out;
}

const districts=read('penang-districts.geojson'),areas=read('penang-areas.geojson'),borders=read('penang-borders.geojson');
write('penang-districts.geojson',{...districts,features:districts.features.map(cut)});
write('penang-areas.geojson',{...areas,features:areas.features.map(cut)});
write('penang-borders.geojson',{...borders,features:borders.features.map(f=>f.properties.kind==='coast'?f:{...f,geometry:{type:'MultiLineString',coordinates:onLand(f.geometry.coordinates)}})});
