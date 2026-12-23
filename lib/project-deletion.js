import {doc,writeBatch} from 'firebase/firestore';
// Both records disappear together. Media is retained because its download URLs may be shared.
// A mystery project is published under its own key rather than its ID (lib/listing-display.js), so that copy goes too.
export async function deleteProjectDocuments(db,id,firestore={doc,writeBatch},mysteryKey=null){
 if(typeof id!=='string'||!id||id.includes('/'))throw Error('Invalid project ID.');
 const batch=firestore.writeBatch(db);
 for(const collection of ['projects','publicProjects'])batch.delete(firestore.doc(db,collection,id));
 if(typeof mysteryKey==='string'&&/^[\w-]{1,128}$/.test(mysteryKey)&&mysteryKey!==id)batch.delete(firestore.doc(db,'publicProjects',mysteryKey));
 await batch.commit();
}
