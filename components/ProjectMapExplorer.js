'use client';
import Link from 'next/link';
import {useEffect,useMemo,useRef,useState} from 'react';
import Icon from './Icon';
import {localizedHref} from '../lib/i18n';
import {useLocale} from '../lib/use-locale';
import {areaFor,LINE_COLOURS,LINE_STYLES,WALK_RADIUS,clusterPoints,formatDistance,projectsNear,smoothFeatures,walkMinutes} from '../lib/project-map';

// Full-screen drawn map of Penang for browsing projects. No map tiles are loaded: the land, district and area borders
// and transit lines all come from our own GeoJSON in public/map/ (see public/map/CREDITS.md). Leaflet only provides
// pan, zoom and the vector drawing.
const DATA=['/map/penang-districts.geojson','/map/penang-areas.geojson','/map/penang-transit.geojson','/map/penang-land.geojson','/map/penang-borders.geojson'];
// Bright palette from the site theme (app/globals.css): a soft sand sea (app/map.css), paper-white land, a deep sand
// coastline and graticule, and the brand rust as the accent for selections. STATION_FILL is the inside of station dots
// and the light dashes on existing rail.
const LAND='#FFFCF7',COAST='#B8946C',DISTRICT_EDGE='#A8876B',AREA_EDGE='#C8AE92',ACCENT='#96351E',GRID='#8A715F',STATION_FILL='#FFFCF7';
const AREA_ZOOM=11.75,STATION_LABEL_ZOOM=13.5;
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);

export default function ProjectMapExplorer({projects=[],error=false}){
 const {locale,t}=useLocale();
 const container=useRef(null),api=useRef(null);
 const [data,setData]=useState(null),[status,setStatus]=useState(error?'error':'loading');
 const [selected,setSelected]=useState(null);// {kind:'district'|'area'|'station',id}
 const [activeProject,setActiveProject]=useState(null);
 const [folded,setFolded]=useState(false);
 const hud=useRef(null);// cursor position readout, written directly so moving the mouse never re-renders React// the floating panel folded down to its header
 const legend=useRef(null);
 // The legend starts folded on phones, where it would cover most of the map.
 useEffect(()=>{if(legend.current&&matchMedia('(max-width: 800px)').matches)legend.current.open=false},[data]);

 // Each project's district and area, worked out once the borders have loaded.
 const placed=useMemo(()=>data?projects.map(p=>({...p,...areaFor([p.lng,p.lat],data.areas)})).filter(p=>p.area):[],[data,projects]);
 const districts=data?.districts.features.map(f=>f.properties)||[];
 const areaProps=data?.areas.features.map(f=>f.properties)||[];
 const stationFeatures=data?.transit.features.filter(f=>f.properties.kind==='station')||[];
 const lineById=Object.fromEntries((data?.transit.features||[]).filter(f=>f.properties.kind==='line').map(f=>[f.properties.id,f.properties]));
 const station=selected?.kind==='station'?stationFeatures.find(f=>f.properties.id===selected.id):null;
 const selection=selected&&(selected.kind==='station'?station?.properties:selected.kind==='district'?districts.find(d=>d.id===selected.id):areaProps.find(a=>a.id===selected.id));
 // A station lists the projects within walking distance, nearest first; a district or area lists its projects by name.
 const listed=!selected?[]:station?projectsNear(station.geometry.coordinates,placed):placed.filter(p=>selected.kind==='district'?p.district===selected.id:p.area===selected.id).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true,sensitivity:'base'}));
 const statusText=s=>t(s==='construction'?'Under construction':s==='existing'?'Existing rail':'Planned or proposed');
 const radius=formatDistance(WALK_RADIUS);
 const count=n=>n===1?t('1 project'):t('{count} projects',{count:n});

 useEffect(()=>{
  let cancelled=false;
  Promise.all(DATA.map(url=>fetch(url).then(r=>{if(!r.ok)throw Error(url);return r.json()}))).then(([districts,areas,transit,land,borders])=>{if(cancelled)return;
   // Every line and boundary is drawn as a soft curve through its points (see smoothLine in lib/project-map); station points stay as they are.
   const soft=c=>smoothFeatures(c);setData({districts:soft(districts),areas:soft(areas),transit:soft(transit),land:soft(land),borders:soft(borders)})}).catch(()=>{if(!cancelled)setStatus('error')});
  return()=>{cancelled=true};
 },[]);

 // Build the map once the shapes are in.
 useEffect(()=>{
  if(!data)return;
  let cancelled=false,map,observer;
  import('leaflet').then(({default:L})=>{
   if(cancelled)return;
   map=L.map(container.current,{zoomControl:false,attributionControl:false,minZoom:container.current.clientWidth<600?9:10,maxZoom:16,zoomSnap:.25,wheelPxPerZoomLevel:90,maxBounds:[[4.95,99.95],[5.75,100.75]],maxBoundsViscosity:.9});
   // Leave room for the floating panel (left on wide screens, along the bottom on phones) and the see-through header.
   const wide=innerWidth>800;
   map.fitBounds(L.geoJSON(data.districts).getBounds(),{paddingTopLeft:[wide?410:16,wide?116:96],paddingBottomRight:[wide?16:16,wide?16:140]});
   L.control.zoom({position:'topright',zoomInTitle:t('Zoom in'),zoomOutTitle:t('Zoom out')}).addTo(map);
   L.control.attribution({position:'bottomright',prefix:false}).addAttribution('Coast &amp; rail &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · Borders <a href="https://github.com/atifmustaffa/malaysia-geojson">malaysia-geojson</a>').addTo(map);
   for(const [name,z] of [['land',210],['grid',220],['borders',230],['areas',250],['selection',260],['glow',390],['transit',400],['stations',450],['labels',480]])map.createPane(name).style.zIndex=z;
   map.getPane('labels').style.pointerEvents='none';

   // Land: the district shapes (older survey) under today's OpenStreetMap island, so today's coastline shows as land.
   // Fills only; the coastline is drawn once, from the island outline and the mainland's outer edge.
   L.geoJSON(data.districts,{pane:'land',interactive:false,style:{stroke:false,fillColor:LAND,fillOpacity:1}}).addTo(map);
   // A latitude/longitude graticule every 0.05° (about 5.5 km), stronger every 0.25°, like a navigation display.
   for(let v=4.95;v<=5.75001;v+=.05){const major=Math.abs(v*4-Math.round(v*4))<1e-6;L.polyline([[v,99.95],[v,100.75]],{pane:'grid',interactive:false,color:GRID,weight:major?1:.6,opacity:major?.14:.06}).addTo(map)}
   for(let v=99.95;v<=100.75001;v+=.05){const major=Math.abs(v*4-Math.round(v*4))<1e-6;L.polyline([[4.95,v],[5.75,v]],{pane:'grid',interactive:false,color:GRID,weight:major?1:.6,opacity:major?.14:.06}).addTo(map)}
   const coast=data.land.features.find(f=>f.properties.kind==='coast');
   L.geoJSON(coast,{pane:'land',interactive:false,style:{fillColor:LAND,fillOpacity:1,color:COAST,weight:1.2,opacity:.7,lineJoin:'round',className:'pmap-coast'}}).addTo(map);
   for(const f of data.borders.features)L.geoJSON(f,{pane:f.properties.kind==='coast'?'land':'borders',interactive:false,style:f.properties.kind==='coast'?{color:COAST,weight:1.2,opacity:.7,lineJoin:'round',className:'pmap-coast'}:{color:f.properties.kind==='district'?DISTRICT_EDGE:AREA_EDGE,weight:f.properties.kind==='district'?1.3:1,lineJoin:'round',className:'pmap-border-'+f.properties.kind}}).addTo(map);
   // Newer land (Silicon Island, Andaman Island, …) is drawn like the rest of the land.
   for(const f of data.land.features.filter(f=>f.properties.kind==='named'))L.geoJSON(f,{pane:'land',interactive:false,style:{fillColor:LAND,fillOpacity:1,color:COAST,weight:f.properties.island?1.2:0,opacity:.7,lineJoin:'round',className:'pmap-coast'}}).addTo(map);

   // Areas take the clicks. Zoomed out, a click picks the whole district; zoomed in, the single area.
   const level=()=>map.getZoom()<AREA_ZOOM?'district':'area';
   const keyOf=(f,kind)=>kind==='district'?f.properties.district:f.properties.id;
   let hover=null;
   const areaStyle=f=>{
    const kind=level(),key=keyOf(f,kind),sel=api.current?.selected;
    const isSelected=sel&&sel.kind===kind&&sel.id===key,isHover=hover&&hover.kind===kind&&hover.id===key;
    return {fillColor:ACCENT,fillOpacity:isSelected?.14:isHover?.08:0,stroke:false,className:'pmap-area'};
   };
   const areas=L.geoJSON(data.areas,{pane:'areas',style:areaStyle,onEachFeature:(f,layer)=>layer.on({
    click:()=>{const kind=level();api.current.select({kind,id:keyOf(f,kind)},false)},
    mouseover:()=>{hover={kind:level(),id:keyOf(f,level())};areas.setStyle(areaStyle)},
    mouseout:()=>{hover=null;areas.setStyle(areaStyle)},
   })}).addTo(map);
   const outline=L.layerGroup().addTo(map);

   // Name labels: districts when zoomed out, areas when zoomed in.
   const label=(p,cls)=>L.marker([p.label[1],p.label[0]],{pane:'labels',interactive:false,keyboard:false,icon:L.divIcon({className:'pmap-label '+cls,html:`<span>${escapeHtml(p.name)}</span>`,iconSize:null})}).addTo(map);
   for(const f of data.districts.features)label(f.properties,'pmap-label-district');
   for(const f of data.areas.features.filter(f=>!f.properties.island))label(f.properties,'pmap-label-area');
   // Names on the newer land: the two islands at every zoom, the others once zoomed in.
   for(const f of data.land.features.filter(f=>f.properties.kind==='named'))label(f.properties,'pmap-label-named'+(f.properties.island?'':' is-minor'));

   // Transit lines and stations.
   const lineName=new Map();
   for(const f of data.transit.features.filter(f=>f.properties.kind==='line')){
    const p=f.properties,colour=LINE_COLOURS[p.id]||'#555',style=LINE_STYLES[p.status]||LINE_STYLES.proposed;
    lineName.set(p.id,p.name);
    // Neon: a blurred, pulsing halo in the line's colour under the line, and a pale core on top of the solid lines.
    if(p.status!=='existing')L.geoJSON(f,{pane:'glow',interactive:false,style:{color:colour,weight:style.weight+(p.status==='construction'?9:6),opacity:p.status==='construction'?.75:.5,lineCap:'round',lineJoin:'round',dashArray:style.dashArray,className:'pmap-glow is-'+p.status}}).addTo(map);
    const layer=L.geoJSON(f,{pane:'transit',style:{color:colour,lineCap:'round',lineJoin:'round',...style}}).addTo(map);
    if(p.status==='construction'||p.status==='planned')L.geoJSON(f,{pane:'transit',interactive:false,style:{color:'#FCF8F2',weight:1.6,opacity:.9,lineCap:'round',lineJoin:'round',dashArray:style.dashArray}}).addTo(map);
    if(p.status==='existing')L.geoJSON(f,{pane:'transit',interactive:false,style:{color:STATION_FILL,weight:1.4,dashArray:'5 7',opacity:.9}}).addTo(map);
    layer.bindTooltip(`<strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(t(p.status==='construction'?'Under construction':p.status==='existing'?'Existing rail':'Planned or proposed'))}${p.opening?' · '+escapeHtml(p.opening):''}</span>`,{sticky:true,className:'pmap-tip',direction:'top',offset:[0,-6]});
   }
   // Stations: every one is clickable and lists the projects within walking distance. Interchanges are larger and
   // ringed in ink. A wider, invisible circle on top makes the small markers easy to tap.
   for(const f of data.transit.features.filter(f=>f.properties.kind==='station')){
    const p=f.properties,[lng,lat]=f.geometry.coordinates,interchange=p.lines.length>1;
    const marker=L.circleMarker([lat,lng],{pane:'stations',interactive:false,radius:interchange?6:4.5,color:interchange?'#352A25':LINE_COLOURS[p.lines[0]]||'#8A7A6E',weight:interchange?2.5:2,fillColor:STATION_FILL,fillOpacity:1});
    marker.bindTooltip(escapeHtml(p.name),{permanent:true,direction:'right',offset:[7,0],className:'pmap-station-label'});
    marker.addTo(map);
    L.circleMarker([lat,lng],{pane:'stations',radius:11,stroke:false,fillOpacity:0,className:'pmap-station-hit'})
     .bindTooltip(escapeHtml(p.name),{direction:'top',offset:[0,-8],className:'pmap-tip'})
     .on('click',()=>api.current.select({kind:'station',id:p.id}))
     .addTo(map);
   }

   // Project pins, grouped into count bubbles where they would overlap.
   const pins=L.layerGroup().addTo(map);
   const drawPins=()=>{
    pins.clearLayers();
    const points=api.current.placed.map(p=>({p,xy:map.project([p.lat,p.lng],map.getZoom())}));
    for(const group of clusterPoints(points,58)){
     if(group.length===1){
      const p=group[0].p,active=api.current.activeProject===p.id;
      const icon=L.divIcon({className:'pmap-pin-wrap pmap-pin-marker',html:`<span class="pmap-pin${active?' is-active':''}">${escapeHtml(p.price||'h.')}</span>`,iconSize:null});
      L.marker([p.lat,p.lng],{icon,title:p.name,riseOnHover:true,zIndexOffset:active?1000:0}).on('click',()=>{api.current.select({kind:'area',id:p.area},false,p.id)}).addTo(pins);
     }else{
      const bounds=L.latLngBounds(group.map(({p})=>[p.lat,p.lng])),[lat,lng]=[group.reduce((s,{p})=>s+p.lat,0)/group.length,group.reduce((s,{p})=>s+p.lng,0)/group.length];
      const icon=L.divIcon({className:'pmap-pin-wrap pmap-cluster-marker',html:`<span class="pmap-cluster">${group.length}</span>`,iconSize:null});
      L.marker([lat,lng],{icon,title:t('Show {count} projects',{count:group.length}),zIndexOffset:500}).on('click',()=>{map.flyToBounds(bounds,{padding:[80,80],maxZoom:Math.min(16,map.getZoom()+3),animate:!reduceMotion()})}).addTo(pins);
     }
    }
   };
   const syncZoom=()=>{
    const z=map.getZoom(),el=container.current;el.dataset.level=z<AREA_ZOOM?'district':'area';
    if(z>=STATION_LABEL_ZOOM)el.dataset.stations='';else delete el.dataset.stations;
    areas.setStyle(areaStyle);drawPins();
   };
   const drawOutline=()=>{
    outline.clearLayers();const sel=api.current.selected;if(!sel)return;
    if(sel.kind==='station'){
     const f=data.transit.features.find(f=>f.properties.kind==='station'&&f.properties.id===sel.id);if(!f)return;
     const at=[f.geometry.coordinates[1],f.geometry.coordinates[0]];
     L.circle(at,{pane:'selection',interactive:false,radius:WALK_RADIUS,color:ACCENT,weight:2,dashArray:'2 10',lineCap:'round',fillColor:ACCENT,fillOpacity:.07,className:'pmap-radar'}).addTo(outline);
     L.circleMarker(at,{pane:'labels',interactive:false,radius:10,color:ACCENT,weight:3,fill:false,className:'pmap-ping'}).addTo(outline);
     return;
    }
    const features=sel.kind==='district'?data.districts.features.filter(f=>f.properties.id===sel.id):data.areas.features.filter(f=>f.properties.id===sel.id);
    // Both copies trace themselves in (app/map.css); pathLength=1 lets one animation fit any outline's size.
    for(const style of [{weight:7,opacity:.55,className:'pmap-glow pmap-trace'},{weight:2,className:'pmap-trace'}])
     L.geoJSON({type:'FeatureCollection',features},{pane:'selection',interactive:false,style:{color:ACCENT,fill:false,lineJoin:'round',...style}}).addTo(outline).eachLayer(l=>l.getElement?.()?.setAttribute('pathLength','1'));
   };
   map.on('zoomend',syncZoom);
   map.on('dragstart',()=>{container.current.dataset.dragging=''});
   map.on('dragend',()=>{setTimeout(()=>{if(container.current)delete container.current.dataset.dragging},60)});
   const readout=(lat,lng)=>{if(hud.current)hud.current.textContent=`${Math.abs(lat).toFixed(4)}°${lat<0?'S':'N'}  ${Math.abs(lng).toFixed(4)}°${lng<0?'W':'E'}  Z${map.getZoom().toFixed(2)}`};
   map.on('mousemove',e=>readout(e.latlng.lat,e.latlng.lng));
   map.on('zoomend moveend',()=>{const c=map.getCenter();readout(c.lat,c.lng)});
   {const c=map.getCenter();readout(c.lat,c.lng)}
   api.current={...api.current,map,L,drawPins,drawOutline,restyle:()=>areas.setStyle(areaStyle),fly:sel=>{
    const padding={paddingTopLeft:[innerWidth>800?420:40,innerWidth>800?160:150],paddingBottomRight:[40,innerWidth>800?40:260],animate:!reduceMotion()};
    if(sel.kind==='station'){const f=data.transit.features.find(f=>f.properties.kind==='station'&&f.properties.id===sel.id);if(f)map.flyToBounds(L.latLng(f.geometry.coordinates[1],f.geometry.coordinates[0]).toBounds(WALK_RADIUS*2.3),padding);return}
    const features=sel.kind==='district'?data.districts.features.filter(f=>f.properties.id===sel.id):data.areas.features.filter(f=>f.properties.id===sel.id);
    map.flyToBounds(L.geoJSON({type:'FeatureCollection',features}).getBounds(),{paddingTopLeft:[innerWidth>800?420:40,60],paddingBottomRight:[40,innerWidth>800?40:260],animate:!reduceMotion()});
   }};
   syncZoom();drawOutline();
   if('ResizeObserver' in window){observer=new ResizeObserver(()=>map.invalidateSize());observer.observe(container.current)}
   setStatus('ready');
  }).catch(()=>{if(!cancelled)setStatus('error')});
  return()=>{cancelled=true;observer?.disconnect();map?.remove();if(api.current)api.current={...api.current,map:null,drawPins:null,drawOutline:null,restyle:null,fly:null}};
 },[data]);// Built once per data load; t only labels the zoom buttons.

 // Keep the map's handlers pointed at the latest state.
 api.current={...api.current,selected,activeProject,placed,select:(sel,fly=true,projectId=null)=>{setSelected(sel);setFolded(false);setActiveProject(projectId);if(fly)api.current?.fly?.(sel)}};
 useEffect(()=>{api.current?.restyle?.();api.current?.drawOutline?.()},[selected]);
 useEffect(()=>{api.current?.drawPins?.()},[activeProject,placed]);
 useEffect(()=>{if(!selected)return;const close=e=>{if(e.key==='Escape')setSelected(null)};addEventListener('keydown',close);return()=>removeEventListener('keydown',close)},[selected]);

 const panelKey=selected?selected.kind+':'+selected.id:'intro';
 const regionName=r=>t(r==='mainland'?'Seberang Perai':'Penang Island');
 const district=selection&&(selected.kind==='area'?districts.find(d=>d.id===selection.district):selection);
 return <section className="pmap" aria-label={t('Interactive map of Penang projects and transit lines')}>
  <h1 className="pmap-sr">{t('Penang project map')}</h1>
  <svg className="pmap-defs" aria-hidden="true" focusable="false"><filter id="pmap-neon" filterUnits="userSpaceOnUse" x="-100000" y="-100000" width="200000" height="200000"><feGaussianBlur stdDeviation="4"/></filter></svg>
  <div className="pmap-canvas" ref={container}/>
  <div className="pmap-fx" aria-hidden="true"/>
  <output className="pmap-hud" ref={hud} aria-hidden="true"/>
  {status!=='ready'&&<p className={'pmap-status'+(status==='error'?' pmap-status-error':'')} role="status">{status==='error'?t('Map could not load. Please refresh to try again.'):t('Loading map…')}</p>}

  <aside className={'pmap-panel'+(selection?' is-open':'')+(folded?' is-folded':'')}>
   {selection?<>
    <div className="pmap-panel-head" key={'h'+panelKey}>
     {station?<div>
      <ul className="pmap-lines">{selection.lines.map(id=><li key={id} style={{'--c':LINE_COLOURS[id]}}>{lineById[id]?.name}</li>)}</ul>
      <h2>{selection.name}</h2>
      <p>{statusText(selection.status)} · {listed.length===1?t('1 project within {distance}',{distance:radius}):t('{count} projects within {distance}',{count:listed.length,distance:radius})}</p>
     </div>:<div><span className="pmap-eyebrow">{selected.kind==='area'?district?.name:regionName(selection.region)}</span><h2>{selection.name}</h2><p>{count(listed.length)}</p></div>}
     <div className="pmap-head-actions"><button type="button" className="pmap-fold" onClick={()=>setFolded(f=>!f)} aria-expanded={!folded} aria-controls="pmap-panel-body" aria-label={t(folded?'Show list':'Hide list')}><Icon name="chevronDown"/></button><button type="button" className="pmap-close" onClick={()=>{setSelected(null);setActiveProject(null)}} aria-label={t('Close list')}><Icon name="x"/></button></div>
    </div>
    <div className="pmap-panel-body" id="pmap-panel-body" key={'b'+panelKey}>
    {listed.length?<ul className="pmap-list">{listed.map((p,i)=><li key={p.id} className={p.id===activeProject?'is-active':undefined} style={{'--i':Math.min(i,12)}}>
     <Link prefetch={false} href={localizedHref(p.href,locale)} onMouseEnter={()=>setActiveProject(p.id)}><strong>{p.name}</strong><span>{p.price?t('From {price}',{price:p.price}):t('Price on enquiry')}</span>{station&&<small>{t('{distance} · about {minutes} min walk',{distance:formatDistance(p.metres),minutes:walkMinutes(p.metres)})}</small>}<Icon name="arrowUpRight"/></Link>
    </li>)}</ul>:<p className="pmap-empty">{station?t('No Hauszy projects within {distance} yet.',{distance:radius}):t('No Hauszy projects here yet.')}</p>}
    {station&&<p className="pmap-note">{selection.status==='proposed'&&<>{t('This line is only proposed: it has no approved route or opening date, and it may change or not be built.')} </>}{t('Distances are in a straight line; the walk itself can be longer.')}</p>}
    </div>
   </>:<>
    <div className="pmap-panel-head pmap-intro"><div><span className="pmap-eyebrow">{t('Project map')}</span><p>{t('Tap a district, area or station to see its projects.')}</p></div><button type="button" className="pmap-fold" onClick={()=>setFolded(f=>!f)} aria-expanded={!folded} aria-controls="pmap-panel-body" aria-label={t(folded?'Show list':'Hide list')}><Icon name="chevronDown"/></button></div>
    <div className="pmap-panel-body" id="pmap-panel-body" key={'b'+panelKey}>
    {['island','mainland'].map(region=><div className="pmap-districts" key={region} style={{'--i':region==='island'?0:4}}>
     <span className="pmap-eyebrow">{regionName(region)}</span>
     <ul>{districts.filter(d=>d.region===region).map(d=><li key={d.id}><button type="button" onClick={()=>api.current.select({kind:'district',id:d.id})}><span>{d.name}</span><small>{count(placed.filter(p=>p.district===d.id).length)}</small><Icon name="chevronRight"/></button></li>)}</ul>
    </div>)}
    </div>
   </>}
  </aside>

  {data&&<details className="pmap-legend" ref={legend} open>
   <summary>{t('Transit lines')}<Icon name="chevronDown"/></summary>
   <ul>{data.transit.features.filter(f=>f.properties.kind==='line').map(({properties:p})=><li key={p.id}><i className={'pmap-swatch is-'+p.status} style={{'--c':LINE_COLOURS[p.id]}}/><span>{p.name}</span></li>)}</ul>
   <p className="pmap-key"><span><i className="pmap-swatch is-construction"/>{t('Under construction')}</span><span><i className="pmap-swatch is-planned"/>{t('Planned or proposed')}</span><span><i className="pmap-swatch is-existing"/>{t('Existing rail')}</span></p>
   <small>{t('Station positions and proposed routes are approximate.')}</small>
  </details>}
 </section>;
}
