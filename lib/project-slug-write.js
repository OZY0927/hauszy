import {doc,runTransaction,writeBatch} from 'firebase/firestore';
import {isAvailableProjectSlug,isProjectSlug,legacyProjectSlug,projectSlugCandidate} from './project-links.js';
import {isMystery,mysteryPublicRecord,slugField} from './listing-display.js';

// `write(batch,slug)` gets the newly reserved address, or null when the project keeps the one it has. A mystery project's
// address is kept in mysterySlug and made from its masked name; every other project's in publicSlug (lib/listing-display.js).
export async function commitProjectWithSlug(db,project,write){
 const field=slugField(project),current=project[field];
 if(project.status!=='Published'||(!isMystery(project)&&legacyProjectSlug(project.id))||(isProjectSlug(current)&&isAvailableProjectSlug(current))){
  const batch=writeBatch(db);
  write(batch,null);
  await batch.commit();
  return null;
 }
 // Reserve the slug and publish the project in a single commit. Reservations
 // survive archiving and deletion, so an old address can't point to a different project.
 const named=isMystery(project)?mysteryPublicRecord(project):project;
 return runTransaction(db,async transaction=>{
  // A mystery project arrives without an address only when it never had one or its masked name or area changed
  // (see keepsMysterySlug), so its saved address is never reused.
  const saved=(await transaction.get(doc(db,'projects',project.id))).data()?.[field];
  if(!isMystery(project)&&isProjectSlug(saved)&&isAvailableProjectSlug(saved)){
   write(transaction,saved);
   return saved;
  }
  for(let number=1;;number++){
   const slug=projectSlugCandidate(named,number);
   if(!isAvailableProjectSlug(slug))continue;
   const ref=doc(db,'projectSlugs',slug),owner=(await transaction.get(ref)).data();
   if(owner&&owner.projectId!==project.id)continue;
   if(!owner)transaction.set(ref,{projectId:project.id});
   write(transaction,slug);
   return slug;
  }
 });
}
