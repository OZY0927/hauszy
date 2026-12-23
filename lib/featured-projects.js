export const HOT_PROJECT_LIMIT=9;

// Admin picks are stored as an ordered list of project IDs in siteContent/about.featuredProjectIds.
export function featuredProjectIds(value){
 return Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'&&id))].slice(0,HOT_PROJECT_LIMIT):[];
}

// Keep the admin's order and show only published projects. With no usable picks, show a random published sample.
export function pickFeaturedProjects(projects,ids,limit=HOT_PROJECT_LIMIT,random=Math.random){
 const byId=new Map(projects.map(p=>[p.id,p])),chosen=featuredProjectIds(ids).map(id=>byId.get(id)).filter(Boolean).slice(0,limit);
 return chosen.length?{projects:chosen,handpicked:true}:{projects:sampleProjects(projects,limit,random),handpicked:false};
}

export function sampleProjects(projects,limit=HOT_PROJECT_LIMIT,random=Math.random){
 const result=[...projects];
 for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}
 return result.slice(0,Math.max(0,limit));
}
