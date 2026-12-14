// Helpers for the /map page (components/ProjectMapExplorer.js). Pure functions, so they run in tests without a browser.

// Line colours, glowing on the dark map (components/ProjectMapExplorer.js). All are warm tones around the site's
// terracotta and sand, so the map keeps the brand palette: the Mutiara Line (being built) is the brightest, a sand
// gold; proposed lines step through copper, rose, plum, olive and moss; existing KTM rail stays a quiet taupe.
export const LINE_COLOURS={
 mutiara:'#F4C77E','mutiara-sentral':'#F4C77E',ktm:'#A08E80',
 'ayer-itam':'#E8823F','tanjung-tokong':'#D0708A','george-town-tram':'#C9B25C','george-town-butterworth':'#E0523F',
 'raja-uda-bukit-mertajam':'#B77AA6','raja-uda-kepala-batas':'#EBB0A2','skycab':'#FF9A76',
 'brt-batu-kawan':'#9DAE63','brt-kulim':'#D9A05B',
};
// Line style by status: solid while being built or running, dashed once approved, dotted while only proposed.
export const LINE_STYLES={
 construction:{weight:5,opacity:1},
 existing:{weight:4,opacity:.95},
 planned:{weight:4,opacity:.9,dashArray:'9 7'},
 proposed:{weight:3.5,opacity:.85,dashArray:'1 8'},
};

// Ray casting: is [x,y] inside the ring?
function inRing([x,y],ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside}
 return inside;
}
const polygons=g=>g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
export const containsPoint=(geometry,point)=>polygons(geometry).some(([outer,...holes])=>inRing(point,outer)&&!holes.some(h=>inRing(point,h)));

// The area and district a [lng,lat] point falls in. A point just off the simplified coastline (a seafront project)
// goes to the nearest area label within about 3 km; anything farther out is left off the area lists.
export function areaFor(point,areas,maxDegrees=.03){
 const inside=areas.features.find(f=>containsPoint(f.geometry,point));
 if(inside)return {area:inside.properties.id,district:inside.properties.district};
 let best=null,distance=Infinity;
 for(const f of areas.features){const [x,y]=f.properties.label,d=Math.hypot(x-point[0],y-point[1]);if(d<distance){distance=d;best=f}}
 return best&&distance<=maxDegrees?{area:best.properties.id,district:best.properties.district}:{area:null,district:null};
}

// Groups screen points ({xy:{x,y}}) that sit within `radius` pixels of a group's first point. Input order is kept,
// so the same points at the same zoom always give the same groups.
export function clusterPoints(points,radius=56){
 const groups=[];
 for(const point of points){
  const group=groups.find(g=>Math.hypot(g[0].xy.x-point.xy.x,g[0].xy.y-point.xy.y)<radius);
  if(group)group.push(point);else groups.push([point]);
 }
 return groups;
}

// Walking distance from a station. Distances are straight-line (haversine); the walking time allows for streets
// not running straight, at an easy 80 m a minute.
export const WALK_RADIUS=1000;
export function metresBetween([lng1,lat1],[lng2,lat2]){
 const r=Math.PI/180,a=Math.sin((lat2-lat1)*r/2)**2+Math.cos(lat1*r)*Math.cos(lat2*r)*Math.sin((lng2-lng1)*r/2)**2;
 return 2*6371000*Math.asin(Math.sqrt(a));
}
export const walkMinutes=metres=>Math.max(1,Math.round(metres*1.25/80));
export const formatDistance=metres=>metres<1000?`${Math.round(metres/10)*10} m`:`${+(metres/1000).toFixed(1)} km`;
// Projects within the radius of a station, nearest first.
export function projectsNear(station,projects,radius=WALK_RADIUS){
 return projects.map(p=>({...p,metres:metresBetween(station,[p.lng,p.lat])})).filter(p=>p.metres<=radius).sort((a,b)=>a.metres-b.metres);
}
