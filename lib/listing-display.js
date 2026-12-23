import {penangArea} from './penang-areas.js';

// Two optional ways a published project can show on the website, set in the project editor:
// - Coming soon: listed on /projects with a badge, but its card can't be opened and its project page answers "not found".
//   It appears nowhere else (home page, map, developer pages, guides, sitemap, llms.txt, structured data).
// - Mystery: shown under a masked name ("The S Residences") with only basic facts. It has a short project page (kept out
//   of search engines) and a map marker placed on its general area, never on its own pin.
// A project can be both; it then shows as a masked card that can't be opened, on the listing only.
export const isComingSoon=project=>project?.comingSoon===true;
export const isMystery=project=>project?.mystery===true;
// Normal projects: everywhere on the site, as before.
export const isStandardProject=project=>!isComingSoon(project)&&!isMystery(project);
// Projects whose card opens a project page (and that can take enquiries).
export const hasProjectPage=project=>!isComingSoon(project);

export const MYSTERY_NAME_LIMIT=80;
// "Sunway Valley" → "S", "The Light Collection" → "L" (a leading "The" is skipped), accents dropped ("Émeraude" → "E").
// A name with no Latin letter or digit gets "X" so the real name never shows through.
export function mysteryInitial(name){
 const text=String(name??'').normalize('NFKD').replace(/\p{Diacritic}/gu,'').trim().replace(/^the\s+/i,'');
 const letter=text.match(/[A-Za-z0-9]/);
 return letter?letter[0].toUpperCase():'X';
}
export const autoMysteryName=name=>`The ${mysteryInitial(name)} Residences`;
// The name visitors see: the admin's own masked name when given, otherwise "The [initial] Residences".
export function mysteryName(project){
 const own=typeof project?.mysteryName==='string'?project.mysteryName.trim():'';
 return own||autoMysteryName(project?.name);
}

// Everything a mystery project sends to the public copy (Firestore publicProjects, readable by anyone). It is built from
// this list only, so the real name, developer, photos, exact location, headline, summary, facilities, FAQs, video and
// every other field stay in the admin-only record. Layouts keep their name, size, rooms and price, never floor plans.
const MYSTERY_FIELDS=['type','mode','tenure','tag','construction','vp','price','priceMax'];
const MYSTERY_UNIT_FIELDS=['name','size','bedrooms','bathrooms','price'];
export function mysteryPublicRecord(record){
 const area=penangArea(record?.mysteryArea);
 return {
  status:record?.status??null,
  mystery:true,
  comingSoon:isComingSoon(record),
  name:mysteryName(record),
  location:area?.name??'Penang',
  mysteryArea:area?.id??null,
  ...Object.fromEntries(MYSTERY_FIELDS.map(key=>[key,record?.[key]??null])),
  units:(Array.isArray(record?.units)?record.units:[]).map(unit=>Object.fromEntries(MYSTERY_UNIT_FIELDS.map(key=>[key,unit?.[key]??null]))),
  sectionVisibility:record?.sectionVisibility??null,
  fieldVisibility:record?.fieldVisibility??null,
  publicSlug:record?.mysterySlug??null,
 };
}
// The document to write to publicProjects for a saved project record.
export const publicProjectRecord=record=>isMystery(record)?mysteryPublicRecord(record):record;

// A mystery project's address comes from its masked name and area ("the-s-residences-bayan-lepas") and is kept apart
// from the project's normal address, so switching between the two never shows one under the other.
export const slugField=project=>isMystery(project)?'mysterySlug':'publicSlug';
// A new masked name or area gets a new address: the old one could hint at the initial the admin chose to hide.
export const keepsMysterySlug=(previous,next)=>!!previous&&mysteryName(previous)===mysteryName(next)&&(previous.mysteryArea??null)===(next.mysteryArea??null);

// A mystery project is published under its own random key, never under its real project ID. Older projects were public
// at /projects/<id>/, and the map from those IDs to their old named addresses ships with the site, so the real ID would
// lead straight to the real name. The key stays while the project remains a mystery; turning mystery on again makes a new one.
const isKey=value=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export const mysteryKeyFor=(previous,makeKey=()=>crypto.randomUUID())=>isMystery(previous)&&isKey(previous.mysteryKey)?previous.mysteryKey:makeKey();
// The publicProjects document a saved record is published under.
export function publicDocId(record){
 if(!isMystery(record))return record.id;
 if(!isKey(record.mysteryKey))throw Error('This mystery project has no public key yet. Open it in the editor and save it again.');
 return record.mysteryKey;
}
// Every publicProjects document the given records may have been published under: removing the ones not in use keeps a
// project from staying public under its real ID once it becomes a mystery, and the reverse.
export const publicDocIds=(...records)=>[...new Set(records.flatMap(record=>[record?.id,record?.mysteryKey]).filter(id=>typeof id==='string'&&/^[\w-]{1,128}$/.test(id)))];
