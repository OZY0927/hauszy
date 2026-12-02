// Colours for the "Project category" (project.mode) badge on listing cards. The admin picks them in
// Categories & options; they are saved in the public siteContent/about document as categoryColors {name: '#rrggbb'}.
// A category with no saved colour gets a stable one from this palette, so badges still differ before any are set.
export const CATEGORY_PALETTE=['#2563eb','#16a34a','#d97706','#9333ea','#dc2626','#0891b2','#db2777','#4d7c0f'];
const HEX=/^#[0-9a-f]{6}$/i;
export const validColor=value=>typeof value==='string'&&HEX.test(value)?value.toLowerCase():null;
export function defaultCategoryColor(name){
 let hash=0;for(const ch of String(name).trim().toLowerCase())hash=(hash*31+ch.codePointAt(0))>>>0;
 return CATEGORY_PALETTE[hash%CATEGORY_PALETTE.length];
}
export function categoryColor(colors,name){return validColor(colors?.[name])||defaultCategoryColor(name)}
// Black or white text, whichever reads better on the badge colour.
export function categoryTextColor(hex){
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b>.36?'#111111':'#ffffff';
}
// Keeps only valid colours for names that are still in the list.
export function cleanCategoryColors(colors,names){
 return Object.fromEntries(names.map(name=>[name,validColor(colors?.[name])]).filter(([,c])=>c));
}
// normaliseProject() fills an empty category with 'Project'; that placeholder gets no badge.
export function withCategoryColors(projects,colors){
 return projects.map(p=>p.mode&&p.mode!=='Project'?{...p,modeColor:categoryColor(colors,p.mode)}:p);
}
