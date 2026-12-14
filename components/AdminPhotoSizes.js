'use client';
import {useState} from 'react';
import {backfillPreviews,storagePhotos} from '../lib/firebase-client';
import Icon from './Icon';

// One-off catch-up: photos uploaded before the phone-sized previews existed only get them when their project or
// profile is saved again. This creates the missing ones for every project and developer profile in one go, so phones
// download the small copies instead of the 1200px preview. Photos that already have all their sizes are skipped.
export default function AdminPhotoSizes({projects=[],developers=[]}){
 const [busy,setBusy]=useState(false),[progress,setProgress]=useState(null),[status,setStatus]=useState({text:'',tone:''});
 const photos=[...new Set([...projects,...developers].flatMap(storagePhotos))];
 async function run(){
  if(busy||!photos.length)return;
  setBusy(true);setProgress([0,photos.length]);setStatus({text:'Checking photos…',tone:''});
  try{
   const checked=await backfillPreviews(photos,(done,total)=>setProgress([done,total]));
   setStatus({text:`Done. ${checked} photos checked; any missing phone sizes were created. Pages pick them up within a day.`,tone:'good'});
  }catch(error){setStatus({text:error?.message||'Something went wrong. Try again.',tone:'bad'})}
  finally{setBusy(false)}
 }
 return <div className="st-card">
  <div className="st-card-head"><div><h3><Icon name="images"/>Phone-sized photos</h3><p>Creates the small photo copies phones load, for photos uploaded before they existed. Safe to run again: photos that already have them are skipped.</p></div></div>
  <div className="st-card-body">
   <button type="button" className="st-btn primary" onClick={run} disabled={busy||!photos.length}><Icon name="images"/>{busy&&progress?`Working… ${progress[0]} of ${progress[1]}`:`Create missing sizes (${photos.length} photos)`}</button>
   <p className={`st-status ${status.tone}`} role="status">{status.text}</p>
  </div>
 </div>;
}
