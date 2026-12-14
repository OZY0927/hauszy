// Looks up each proposed station in OpenStreetMap's Nominatim search and saves the result to
// scripts/map-stations.json, which scripts/build-map-data.mjs reads. Stations already in that file are kept, so
// hand-corrected positions survive a rerun. Usage: node scripts/geocode-stations.mjs
// Nominatim's usage policy allows at most one request a second; this waits 1.1 s between requests.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {MUTIARA_STOPS,PROPOSED_LINES} from './map-lines.mjs';

const file=new URL('./map-stations.json',import.meta.url);
const saved=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const VIEWBOX='100.15,5.62,100.75,5.05';

async function search(q){
 await wait(1100);
 const url=`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=my&bounded=1&viewbox=${VIEWBOX}&q=${encodeURIComponent(q)}`;
 const response=await fetch(url,{headers:{'User-Agent':'property-map-station-lookup/1.0','Accept-Language':'en'}});
 if(!response.ok)throw Error(`${response.status} for ${q}`);
 const [hit]=await response.json();
 return hit?{coordinates:[+(+hit.lon).toFixed(5),+(+hit.lat).toFixed(5)],match:hit.display_name.split(',').slice(0,3).join(','),type:`${hit.category}/${hit.type}`,query:q}:null;
}

const mutiara=MUTIARA_STOPS.map(([name,near])=>[`Mutiara: ${name}`,name,near]);
for(const [key,name,near] of [...mutiara,...PROPOSED_LINES.flatMap(line=>line.stops.map(([name,near])=>[name,name,near]))]){
 if(saved[key])continue;
 const queries=[near&&`${name}, ${near}`,name,near].filter(Boolean);
 let hit=null;
 for(const q of queries){hit=await search(q);if(hit)break}
 saved[key]=hit?{...hit,source:'nominatim'}:{coordinates:null,source:'missing'};
 console.log(key.padEnd(40),hit?`${hit.coordinates} ← ${hit.query} → ${hit.match} (${hit.type})`:'NOT FOUND');
 writeFileSync(file,JSON.stringify(saved,null,1)+'\n');
}
