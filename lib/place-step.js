// "Choose your Penang" scroll step: each half-screen of scroll past the top of the places section steps to the next
// place. Returns the place index (a finite integer in 0..count-1) and the progress within it (0..1), or null when the
// inputs can't produce one (a zero/unknown viewport height on a hidden or just-opening tab, or a non-finite box).
export function placeStep(placesTop,vh,count){
 if(!(vh>0)||!Number.isFinite(vh)||!Number.isFinite(placesTop)||!(count>0))return null;
 const raw=-placesTop/(vh*.5);
 if(!Number.isFinite(raw))return null;
 const idx=Math.min(count-1,Math.max(0,Math.floor(raw)));
 return {idx,step:Math.max(0,Math.min(1,raw-idx))};
}
