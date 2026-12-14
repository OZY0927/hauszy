import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOWNSHIPS_BY_DISTRICT} from '../scripts/map-townships.mjs';
import {areaFor,clusterPoints,formatDistance,LINE_COLOURS,LINE_STYLES,projectsNear,walkMinutes} from '../lib/project-map.js';

const load=name=>JSON.parse(readFileSync(new URL(`../public/map/${name}`,import.meta.url),'utf8'));
const districts=load('penang-districts.geojson'),areas=load('penang-areas.geojson'),transit=load('penang-transit.geojson');

test('map data covers the 5 districts and exactly one area per listed township, each in its own district',()=>{
 assert.equal(districts.features.length,5);
 const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const listed=Object.entries(TOWNSHIPS_BY_DISTRICT).flatMap(([district,towns])=>towns.map(([name,lon,lat])=>({id:slug(name),district,point:[lon,lat]})));
 assert.equal(areas.features.length,listed.length);
 for(const t of listed){
  assert.equal(areas.features.find(f=>f.properties.id===t.id)?.properties.district,t.district,t.id);
  assert.equal(areaFor(t.point,areas).area,t.id,t.id+' centre');
 }
 const ids=new Set(districts.features.map(f=>f.properties.id));
 for(const f of areas.features){assert.ok(ids.has(f.properties.district),f.properties.name);assert.equal(f.properties.label.length,2)}
});

test('projects fall in the right area and district',()=>{
 assert.deepEqual(areaFor([100.3296,5.4137],areas),{area:'george-town',district:'timur-laut'});// KOMTAR tower
 // Township areas: each township's own centre falls in its own area.
 assert.equal(areaFor([100.3170,5.3700],areas).area,'gelugor');// The Light City, reclaimed land
 assert.equal(areaFor([100.2930,5.2970],areas).district,'barat-daya');// Penang airport
 assert.equal(areaFor([100.4470,5.3660],areas).district,'seberang-perai-tengah');// Bukit Mertajam station
 assert.deepEqual(areaFor([100.0,5.0],areas),{area:null,district:null});// open sea
 // The new islands join the nearest township.
 assert.equal(areaFor([100.2600,5.2660],areas).district,'barat-daya');// Silicon Island
 assert.equal(areaFor([100.3215,5.4485],areas).district,'timur-laut');// Andaman Island
});

test('the current coastline and the newer named land are drawn',()=>{
 const land=load('penang-land.geojson').features,ids=land.map(f=>f.properties.id);
 for(const id of ['penang-island','silicon-island','andaman-island','gurney-bay','penang-world-city'])assert.ok(ids.includes(id),id);
 const kinds=load('penang-borders.geojson').features.map(f=>f.properties.kind);
 assert.deepEqual(kinds.sort(),['area','coast','district']);
});

test('every transit line has a colour and a style, and every station a line',()=>{
 const lines=transit.features.filter(f=>f.properties.kind==='line'),ids=new Set(lines.map(f=>f.properties.id));
 for(const {properties:p} of lines){assert.ok(LINE_COLOURS[p.id],p.id);assert.ok(LINE_STYLES[p.status],p.status)}
 const stations=transit.features.filter(f=>f.properties.kind==='station');
 assert.ok(stations.length>=30);
 for(const {properties:p} of stations)assert.ok(p.id&&p.lines.length&&p.lines.every(id=>ids.has(id)),p.name);
 assert.equal(new Set(stations.map(s=>s.properties.id)).size,stations.length,'station ids are unique');
 assert.deepEqual(stations.find(s=>s.properties.id==='komtar').properties.lines.sort(),['ayer-itam','george-town-tram','mutiara','tanjung-tokong']);
});

test('pins closer than the radius share a group; the rest stay apart',()=>{
 const at=(x,y)=>({xy:{x,y}});
 const groups=clusterPoints([at(0,0),at(10,10),at(200,0),at(30,-20)],56);
 assert.deepEqual(groups.map(g=>g.length),[3,1]);
});

test('a station lists projects within walking distance, nearest first',()=>{
 const komtar=[100.32981,5.41458];
 const near=projectsNear(komtar,[{id:'far',lng:100.36,lat:5.39},{id:'b',lng:100.334,lat:5.4146},{id:'a',lng:100.3302,lat:5.4148}]);
 assert.deepEqual(near.map(p=>p.id),['a','b']);
 assert.ok(near[0].metres<100&&near[1].metres>400&&near[1].metres<500);
 assert.equal(formatDistance(455),'460 m');assert.equal(formatDistance(1000),'1 km');assert.equal(formatDistance(1250),'1.3 km');
 assert.equal(walkMinutes(640),10);
});

test('transit lines are smoothed into curves that still pass through every station point',async()=>{
 const {smoothLine}=await import('../lib/project-map.js');
 const points=[[100.30,5.40],[100.32,5.43],[100.36,5.42],[100.37,5.46]],curve=smoothLine(points);
 assert.ok(curve.length>points.length*3);
 for(const p of points)assert.ok(curve.some(c=>c[0]===p[0]&&c[1]===p[1]),`keeps ${p}`);
 // Stays within the stations' bounding box (no overshoot loops).
 for(const [x,y] of curve)assert.ok(x>=100.299&&x<=100.371&&y>=5.399&&y<=5.461);
 assert.deepEqual(smoothLine([[1,2],[3,4]]),[[1,2],[3,4]]);
});

test('boundary shapes are smoothed as closed rings that keep their corners and stay closed',async()=>{
 const {smoothGeometry}=await import('../lib/project-map.js');
 const square=[[0,0],[.01,0],[.01,.01],[0,.01],[0,0]],{coordinates:[ring]}=smoothGeometry({type:'Polygon',coordinates:[square]});
 assert.deepEqual(ring[0],ring.at(-1));
 assert.ok(ring.length>square.length*3);
 for(const p of square)assert.ok(ring.some(c=>c[0]===p[0]&&c[1]===p[1]),`keeps ${p}`);
 assert.deepEqual(smoothGeometry({type:'Point',coordinates:[1,2]}),{type:'Point',coordinates:[1,2]});
});
