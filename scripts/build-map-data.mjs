// Builds the GeoJSON layers behind /map from downloaded source files.
// Usage: node scripts/build-map-data.mjs <source folder>
// The source folder holds:
//  - malaysia.district.min.geojson (github.com/atifmustaffa/malaysia-geojson, MIT)
//  - suburbs.json: Overpass `(rel["boundary"="administrative"]["admin_level"~"^(7|8|9|10)$"](5.10,100.15,5.60,100.60);rel["place"~"^(suburb|quarter|town|city|village)$"](…);rel["boundary"="place"](…););out geom;`
//  - mutiara.json: Overpass `rel["name"~"^LRT Laluan Mutiara \("];out body;>;out geom tags;`
//  - rail.json: Overpass `way["railway"~"^(rail|construction|...)$"](5.10,100.15,5.60,100.60);out geom tags;`
//  - osm/rel-<id>.json for each id in OSM below, and for 17461058 (The Light Waterfront): https://api.openstreetmap.org/api/0.6/relation/<id>/full.json
// Output goes to public/map/. See public/map/CREDITS.md for sources and licences.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {PROPOSED_LINES} from './map-lines.mjs';
import {TOWNSHIPS} from './map-townships.mjs';
import {buildAreas,relationPolygons} from './map-areas.mjs';
import {containsPoint} from '../lib/project-map.js';

const source=process.argv[2];
if(!source)throw Error('Pass the folder holding the downloaded source files.');
const read=name=>JSON.parse(readFileSync(join(source,name),'utf8'));
const out=new URL('../public/map/',import.meta.url);
mkdirSync(out,{recursive:true});
const write=(name,data)=>{const text=JSON.stringify(data);writeFileSync(new URL(name,out),text);console.log(name,(text.length/1024).toFixed(1)+' KB')};

const round=n=>Math.round(n*1e5)/1e5;
// Douglas-Peucker on [lon,lat] pairs; tolerance in degrees (0.00015° ≈ 16 m).
function simplify(points,tolerance=0.00015){
 if(points.length<=4)return points;
 const keep=new Uint8Array(points.length);keep[0]=keep[points.length-1]=1;
 // A closed ring starts and ends on one point, so split it at the vertex farthest from that point first.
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
const simplifyGeometry=g=>g.type==='Polygon'?{type:'Polygon',coordinates:g.coordinates.map(r=>simplify(r)).filter(r=>r.length>=4)}:{type:'MultiPolygon',coordinates:g.coordinates.map(p=>p.map(r=>simplify(r)).filter(r=>r.length>=4)).filter(p=>p.length)};
const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

// Point-in-polygon (ray casting) for assigning each area to its district.
const inRing=([x,y],ring)=>{let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside}return inside};
const polygons=g=>g.type==='Polygon'?[g.coordinates]:g.coordinates;
const contains=(g,p)=>polygons(g).some(([outer,...holes])=>inRing(p,outer)&&!holes.some(h=>inRing(p,h)));
function centroid(g){let x=0,y=0,n=0;for(const [outer] of polygons(g))for(const [px,py] of outer){x+=px;y+=py;n++}return [x/n,y/n]}
// A label point inside the largest polygon: the centroid if inside, else the nearest interior grid point.
function labelPoint(g){
 const largest=polygons(g).map(p=>p[0]).sort((a,b)=>b.length-a.length)[0];
 const geom={type:'Polygon',coordinates:[largest]};const c=centroid(geom);
 if(contains(geom,c))return c.map(round);
 const xs=largest.map(p=>p[0]),ys=largest.map(p=>p[1]);let best=null,bd=Infinity;
 for(let i=1;i<20;i++)for(let j=1;j<20;j++){const p=[Math.min(...xs)+(Math.max(...xs)-Math.min(...xs))*i/20,Math.min(...ys)+(Math.max(...ys)-Math.min(...ys))*j/20];if(contains(geom,p)){const d=Math.hypot(p[0]-c[0],p[1]-c[1]);if(d<bd){bd=d;best=p}}}
 return (best||c).map(round);
}

// Districts
const DISTRICT_REGION={'Timur Laut':'island','Barat Daya':'island','Seberang Perai Utara':'mainland','Seberang Perai Tengah':'mainland','Seberang Perai Selatan':'mainland'};
const districts=read('malaysia.district.min.geojson').features.filter(f=>f.properties.state_code==='PNG').map(f=>{const geometry=simplifyGeometry(f.geometry),name=f.properties.name;return {type:'Feature',properties:{id:slug(name),name,kind:'district',region:DISTRICT_REGION[name],label:labelPoint(geometry)},geometry}});
write('penang-districts.geojson',{type:'FeatureCollection',features:districts});

// Current coastline and new land, from OpenStreetMap multipolygon relations (osm/rel-<id>.json, fetched from
// https://api.openstreetmap.org/api/0.6/relation/<id>/full.json). The boundary files above predate the reclamations.
function relationRings(id){
 const {elements}=read(`osm/rel-${id}.json`),nodes=new Map(),ways=new Map();
 for(const e of elements){if(e.type==='node')nodes.set(e.id,[e.lon,e.lat]);else if(e.type==='way')ways.set(e.id,e.nodes)}
 const relation=elements.find(e=>e.type==='relation'&&e.id===id);
 const rings=role=>{
  // Join the member ways end to end into closed rings.
  const open=relation.members.filter(m=>m.type==='way'&&(role==='inner'?m.role==='inner':m.role!=='inner')).map(m=>[...ways.get(m.ref)]),closed=[];
  while(open.length){
   let ring=open.shift();
   while(ring[0]!==ring.at(-1)){
    const i=open.findIndex(w=>w[0]===ring.at(-1)||w.at(-1)===ring.at(-1));
    if(i<0)break;// an unclosed ring (data cut off at the edge): skip it
    const next=open.splice(i,1)[0];ring=ring.concat((next[0]===ring.at(-1)?next:next.reverse()).slice(1));
   }
   if(ring[0]===ring.at(-1)&&ring.length>=4)closed.push(ring.map(n=>nodes.get(n)));
  }
  return closed;
 };
 const outers=rings('outer'),inners=rings('inner');
 // Each inner ring goes into the outer ring that holds it.
 return outers.map(outer=>[outer,...inners.filter(inner=>inRing(inner[0],outer))]);
}
const multiPolygon=(polys,tolerance=0.00008)=>({type:'MultiPolygon',coordinates:polys.map(p=>p.map(r=>simplify(r,tolerance)).filter(r=>r.length>=4)).filter(p=>p.length)});
const OSM={island:12272811,andaman:13639411,silicon:20262807,gurneyBay:11785958,worldCity:18770157};
const islandShape=multiPolygon(relationRings(OSM.island).filter(([outer])=>outer.length>40));// the main island, without stray islets
const land=[{type:'Feature',properties:{id:'penang-island',kind:'coast'},geometry:islandShape}];

// Newer land missing from the boundary files, drawn as ordinary land with its name; each joins its nearest township.
const NAMED_LAND=[
 [OSM.silicon,'silicon-island','Silicon Island','barat-daya',true],
 [OSM.andaman,'andaman-island','Andaman Island','timur-laut',true],
 [OSM.gurneyBay,'gurney-bay','Gurney Bay','timur-laut',false],
 [OSM.worldCity,'penang-world-city','Penang World City','barat-daya',false],
];
for(const [id,slugId,name,district,island] of NAMED_LAND){
 const geometry=multiPolygon(relationRings(id),0.00005),label=labelPoint(geometry);
 land.push({type:'Feature',properties:{id:slugId,kind:'named',name,district,island,label},geometry});
 }
// Areas: townships. Real boundaries come from OpenStreetMap suburb and township relations (suburbs.json); townships
// without one (scripts/map-townships.mjs) share the land around them. See scripts/map-areas.mjs for how.
// Relations left out: mukims named only by number, places outside Penang, Silicon Island (added below from its own
// relation), and housing estates (place=quarter/hamlet), which are too small to be map areas.
// Central George Town is a wide administrative area holding several townships (Sungai Pinang, Jelutong …), so the
// townships inside it share its land instead.
const SKIP_RELATIONS=new Set(['Mukim 16','Mukim 17','Mukim 18','Mukim Parit Buntar','Beriah','Pulau Silikon','Central George Town']);
// OpenStreetMap spellings → the spellings used in Penang listings (and in scripts/map-townships.mjs).
const RELATION_NAMES={'Tanjong Bungah':'Tanjung Bungah','Batu Feringgi':'Batu Ferringhi','Tanjong Tokong':'Tanjung Tokong','Ayer Itam':'Air Itam','Tanjong Pinang':'Tanjung Pinang','Bandar Butterworth':'Butterworth','Bukit Ayer Itam':'Bukit Air Itam','Sungai Pinang':'Sungai Pinang (Balik Pulau)','Permatang Pasir':'Permatang Pasir (Balik Pulau)'};
const relationsByName=new Map();
for(const r of read('suburbs.json').elements){
 const t=r.tags,kind=t.place||(t.boundary==='administrative'?'admin':t.boundary);
 if(SKIP_RELATIONS.has(t.name)||['quarter','hamlet','neighbourhood'].includes(kind))continue;
 const name=RELATION_NAMES[t.name]||t.name,polys=relationPolygons(r);
 if(!polys.length)continue;
 relationsByName.set(name,[...(relationsByName.get(name)||[]),...polys]);
}
// Only the listed townships keep a boundary; other places' land is shared out among the listed ones.
const listedNames=new Set(TOWNSHIPS.map(([name])=>name));
for(const name of [...relationsByName.keys()])if(!listedNames.has(name))relationsByName.delete(name);
// The Light Waterfront (The Light City, OSM relation 17461058) is reclaimed land off Gelugor, and part of it.
// It overlaps Batu Uban's mapped boundary, so it is laid over the other boundaries last.
const lightWaterfront={name:'Gelugor',polygons:relationRings(17461058),last:true};
// Some towns are mapped only as their small centre (Balik Pulau, Sungai Bakap): a relation under 1 km² marks where the
// township is, and its area grows from there like a township without a boundary.
const km2=polys=>polys.reduce((sum,[outer,...holes])=>sum+[outer,...holes].reduce((a,r,n)=>{let t=0;for(let k=1;k<r.length;k++)t+=r[k-1][0]*r[k][1]-r[k][0]*r[k-1][1];return a+(n?-1:1)*Math.abs(t/2)},0),0)*111.3*110.6;
const townshipPoints=new Map(TOWNSHIPS.map(([name,lon,lat])=>[name,[lon,lat]]));
for(const [name,polys] of relationsByName)if(km2(polys)<1){
 relationsByName.delete(name);
 if(!townshipPoints.has(name)){const g={type:'MultiPolygon',coordinates:polys};townshipPoints.set(name,labelPoint(g))}
}
const rawDistrictShapes=read('malaysia.district.min.geojson').features.filter(f=>f.properties.state_code==='PNG');
const built=buildAreas({
 // On the island the coastline comes from OpenStreetMap (land, below), so areas there follow it rather than the
 // district file's older coast.
 districts:rawDistrictShapes.map(f=>({id:slug(f.properties.name),polygons:polygons(f.geometry),coastFromLand:DISTRICT_REGION[f.properties.name]==='island'})),
 relations:[...[...relationsByName].map(([name,polys])=>({name,polygons:polys})),lightWaterfront],
 townships:[...townshipPoints].map(([name,point])=>({name,point})),
 // All the land drawn on the map, so reclaimed land the district shapes predate (The Light City, Gurney Bay, Penang
 // World City, Seri Tanjung Pinang …) joins its nearest township too, and so do Silicon and Andaman Island.
 land:land.map(f=>polygons(f.geometry)),
});
// Simplified to about 24 m, which also removes the grid's stair steps.
const areaShape=a=>({type:'MultiPolygon',coordinates:a.polygons.map(p=>p.map(r=>simplify(r,0.00022)).filter(r=>r.length>=4)).filter(p=>p.length)});
// An area too small to survive simplification (a sliver of a few cells) is dropped.
const kept=built.filter(a=>{const ok=areaShape(a).coordinates.length>0;if(!ok)console.log('  too small, left out: '+a.name);return ok});
const rawAreaShapes=kept.map(a=>({properties:{name:a.name},geometry:areaShape(a)}));
const areas=kept.map((a,n)=>{
 const geometry=rawAreaShapes[n].geometry,label=contains(geometry,a.point)?a.point.map(round):labelPoint(geometry);
 return {type:'Feature',properties:{id:slug(a.name),name:a.name,kind:'area',district:a.district,label},geometry};
});
if(new Set(areas.map(a=>a.properties.id)).size!==areas.length)throw Error('Two areas share an id: give one a distinct name.');

write('penang-land.geojson',{type:'FeatureCollection',features:land});
write('penang-areas.geojson',{type:'FeatureCollection',features:areas});

// Borders as lines: only where two districts (or two areas) meet. Their outer edges follow the old coastline, so the
// coast is drawn from the OpenStreetMap island instead (and, on the mainland, from the districts' outer edges).
function sharedBorders(features,tolerance=0.0005){
 const rings=features.map(f=>polygons(f.geometry).map(p=>p[0]));
 // Spatial grid of every polygon's edges, so each vertex only checks nearby edges.
 const cell=0.01,grid=new Map(),key=(x,y)=>`${Math.floor(x/cell)},${Math.floor(y/cell)}`;
 rings.forEach((list,owner)=>list.forEach(ring=>{for(let i=1;i<ring.length;i++){const [a,b]=[ring[i-1],ring[i]];for(let x=Math.min(a[0],b[0])-tolerance;x<=Math.max(a[0],b[0])+tolerance+cell;x+=cell)for(let y=Math.min(a[1],b[1])-tolerance;y<=Math.max(a[1],b[1])+tolerance+cell;y+=cell){const k=key(x,y);if(!grid.has(k))grid.set(k,[]);grid.get(k).push([owner,a,b])}}}));
 const segmentDistance=([px,py],[ax,ay],[bx,by])=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;return Math.hypot(px-ax-t*dx,py-ay-t*dy)};
 const neighbour=(p,owner)=>{let best=-1,bd=tolerance;for(const [o,a,b] of grid.get(key(p[0],p[1]))||[]){if(o===owner)continue;const d=segmentDistance(p,a,b);if(d<bd){bd=d;best=o}}return best};
 const inner=[],outer=[];
 rings.forEach((list,owner)=>list.forEach(ring=>{
  const tags=ring.map(p=>neighbour(p,owner));
  // Start the walk at a change of neighbour so no run wraps around the ring's start.
  const start=Math.max(0,tags.findIndex((t,i)=>i>0&&t!==tags[i-1]));
  let run=[],current=null;
  const flush=()=>{if(run.length>=2){if(current===-1)outer.push({owner,coords:run});else if(current>owner)inner.push(run)}run=[]};
  for(let k=0;k<ring.length;k++){const i=(start+k)%ring.length,t=tags[i];if(t!==current){const last=run.at(-1);flush();if(last)run.push(last);current=t}run.push(ring[i])}
  flush();
 }));
 return {inner:inner.map(r=>simplify(r)),outer};
}
const rawDistricts=rawDistrictShapes;
const districtLines=sharedBorders(rawDistricts),areaLines=sharedBorders(rawAreaShapes);
const mainlandCoast=districtLines.outer.filter(({owner})=>DISTRICT_REGION[rawDistricts[owner].properties.name]==='mainland').map(r=>simplify(r.coords));
write('penang-borders.geojson',{type:'FeatureCollection',features:[
 {type:'Feature',properties:{kind:'district'},geometry:{type:'MultiLineString',coordinates:districtLines.inner}},
 {type:'Feature',properties:{kind:'area'},geometry:{type:'MultiLineString',coordinates:areaLines.inner}},
 {type:'Feature',properties:{kind:'coast'},geometry:{type:'MultiLineString',coordinates:mainlandCoast}},
]});

// Transit
const distance=(a,b)=>{const dx=(b[0]-a[0])*Math.cos(a[1]*Math.PI/180),dy=b[1]-a[1];return Math.hypot(dx,dy)*Math.PI/180*6371};
const lineCoords=way=>way.geometry.map(g=>[round(g.lon),round(g.lat)]);
function pointAt(coords,km){let d=0;for(let i=1;i<coords.length;i++){const s=distance(coords[i-1],coords[i]);if(d+s>=km){const t=(km-d)/s;return [round(coords[i-1][0]+(coords[i][0]-coords[i-1][0])*t),round(coords[i-1][1]+(coords[i][1]-coords[i-1][1])*t)]}d+=s}return coords.at(-1)}
const mutiara=read('mutiara.json').elements.filter(e=>e.type==='way');
const island=lineCoords(mutiara.find(w=>w.tags.railway==='construction')),strait=lineCoords(mutiara.find(w=>/Sentral/.test(w.tags.name)));
const features=[],stations=new Map();
const line=(id,name,mode,status,coordinates,extra={})=>features.push({type:'Feature',properties:{kind:'line',id,name,mode,status,...extra},geometry:{type:coordinates[0][0][0]===undefined?'LineString':'MultiLineString',coordinates}});
// Stations are merged by name, so a stop shared by several lines (Komtar, Penang Sentral, Alma …) is one interchange.
// The first line to name a station fixes its position: the Mutiara Line and KTM go first, as they are surveyed.
const STATUS_RANK={construction:0,existing:1,planned:2,proposed:3};
function stop(name,coordinates,lineId,status){
 const id=slug(name);let s=stations.get(id);
 if(!s){s={id,name,coordinates,lines:[],status};stations.set(id,s)}
 if(!s.lines.includes(lineId))s.lines.push(lineId);
 if(STATUS_RANK[status]<STATUS_RANK[s.status])s.status=status;
 return s.coordinates;
}

line('mutiara','Mutiara Line LRT','LRT','construction',island,{from:'Silicon Island',to:'Komtar',opening:'2031',source:'OpenStreetMap'});
line('mutiara-sentral','Mutiara Line LRT · Penang Sentral link','LRT','planned',strait,{from:'Macallum',to:'Butterworth Penang Sentral',opening:'2031',source:'OpenStreetMap'});
// OSM has the track but not the stations. Each sits on the track at a distance (km) from Silicon Island, set from
// an OpenStreetMap place search snapped to the track and MRT Corp's station worksites mapped in OSM; approximate.
const MUTIARA_STATIONS=[['Silicon Island',0],['Permatang Damar Laut',3.0],['Penang International Airport',5.0],['Sungai Tiram',6.4],['FIZ South',7.5],['FIZ North',8.6],['Jalan Tengah',9.6],['SPICE Arena',11.0],['Bukit Jambul',12.6],['Sungai Nibong',13.4],['Sungai Dua',14.6],['Batu Uban',15.5],['Jalan Universiti – USM',16.3],['Gelugor',17.05],['Penang Waterfront',18.2],['East Jelutong',19.5],['Sungai Pinang',20.6],['Bandar Sri Pinang',21.4],['Macallum',22.53],['Komtar',Infinity]];
for(const [name,km] of MUTIARA_STATIONS)stop(name,km===Infinity?island.at(-1):pointAt(island,km),'mutiara','construction');
stop('Macallum',pointAt(island,22.53),'mutiara-sentral','planned');
stop('Jalan Bagan Luar',pointAt(strait,4.3),'mutiara-sentral','planned');
stop('Butterworth Penang Sentral',strait.at(-1),'mutiara-sentral','planned');

// KTM main line (existing), from OSM main-line track without sidings or yards.
const rail=read('rail.json').elements.filter(e=>e.type==='way'&&e.tags.railway==='rail'&&!e.tags.service&&e.geometry);
line('ktm','KTM Komuter / ETS','Rail','existing',rail.map(w=>simplify(lineCoords(w),0.00008)),{source:'OpenStreetMap'});
for(const [name,lon,lat] of [['Tasek Gelugor',100.49791,5.48213],['Butterworth Penang Sentral',100.36657,5.39336],['Bukit Tengah',100.42161,5.36452],['Bukit Mertajam',100.44746,5.36636],['Simpang Ampat',100.48081,5.28593],['Nibong Tebal',100.47978,5.16945]])stop(name,[lon,lat],'ktm','existing');

// Proposed lines (scripts/map-lines.mjs): drawn straight from station to station, so the route is indicative.
// Station positions come from scripts/map-stations.json (OpenStreetMap search results, some placed by hand).
const located=JSON.parse(readFileSync(new URL('./map-stations.json',import.meta.url),'utf8'));
// The map covers Penang only: stops beyond the state border (the Kulim end of the Alma–Kulim BRT, in Kedah) are left
// out, and the line ends at its last stop in Penang. Stops within 500 m of the land (piers, jetties) count as inside.
const penangLand=[...districts,...land];
const inPenang=point=>penangLand.some(f=>containsPoint(f.geometry,point))||penangLand.some(f=>(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).some(([outer])=>outer.some(v=>distance(v,point)<.5)));
for(const l of PROPOSED_LINES){
 const coordinates=l.stops.flatMap(([name])=>{
  const at=stations.get(slug(name))?.coordinates||located[name]?.coordinates;
  if(!at)throw Error(`No position for ${name} (${l.name}): run scripts/geocode-stations.mjs or place it in scripts/map-stations.json`);
  if(!inPenang(at)){console.log(`  left out, outside Penang: ${name} (${l.name})`);return []}
  return [stop(name,at,l.id,'proposed')];
 });
 line(l.id,l.name,l.mode,'proposed',coordinates,{code:l.code,region:l.region,indicative:true,source:'Penang Transport Master Plan'});
}
for(const s of stations.values())features.push({type:'Feature',properties:{kind:'station',id:s.id,name:s.name,lines:s.lines,status:s.status},geometry:{type:'Point',coordinates:s.coordinates}});
write('penang-transit.geojson',{type:'FeatureCollection',features});

