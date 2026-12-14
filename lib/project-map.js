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

// Softens a line into a gentle curve that still passes through every one of its points: a centripetal Catmull-Rom
// spline (it never loops or overshoots at a sharp turn), sampled more finely on longer stretches. Used for the transit
// lines (drawn station to station) and for the coast, land and boundary shapes, so the whole map reads as soft curves.
// Shapes traced in detail barely change; two-point lines, such as the Skycab, stay straight. `closed` treats the
// points as a GeoJSON ring (last point repeats the first), so the curve also bends smoothly where the ring closes.
export function smoothLine(points,step=.0015,closed=false){
 const ring=closed&&points.length>3&&points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1];
 const pts=ring?points.slice(0,-1):points;
 if(pts.length<3)return points;
 const count=pts.length,at=i=>ring?pts[(i+count)%count]:pts[Math.max(0,Math.min(count-1,i))];
 const gap=(a,b)=>Math.max(Math.hypot(b[0]-a[0],b[1]-a[1])**.5,1e-9);
 const out=[pts[0]];
 for(let i=0;i<(ring?count:count-1);i++){
  const p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2),t1=gap(p0,p1),t2=t1+gap(p1,p2),t3=t2+gap(p2,p3);
  const n=Math.min(24,Math.max(1,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step)));
  for(let k=1;k<=n;k++){
   const t=t1+(t2-t1)*k/n,lerp=(a,b,ta,tb)=>a.map((v,j)=>ta===tb?v:((tb-t)*v+(t-ta)*b[j])/(tb-ta));
   const a1=lerp(p0,p1,0,t1),a2=lerp(p1,p2,t1,t2),a3=lerp(p2,p3,t2,t3),b1=lerp(a1,a2,0,t2),b2=lerp(a2,a3,t1,t3);
   out.push(k===n?p2:lerp(b1,b2,t1,t2));
  }
 }
 return out;
}
// A GeoJSON geometry with smoothLine applied to every line and polygon ring in it.
export function smoothGeometry(g,step){
 if(!g)return g;
 const line=l=>smoothLine(l,step),ring=r=>smoothLine(r,step,true);
 switch(g.type){
  case 'LineString':return {...g,coordinates:line(g.coordinates)};
  case 'MultiLineString':return {...g,coordinates:g.coordinates.map(line)};
  case 'Polygon':return {...g,coordinates:g.coordinates.map(ring)};
  case 'MultiPolygon':return {...g,coordinates:g.coordinates.map(p=>p.map(ring))};
  default:return g;
 }
}
// A feature collection with every shape smoothed (see smoothGeometry).
export const smoothFeatures=(collection,step)=>({...collection,features:collection.features.map(f=>({...f,geometry:smoothGeometry(f.geometry,step)}))});
