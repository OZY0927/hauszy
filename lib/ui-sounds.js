import {LOCALES,translate} from './i18n.js';
// Short, quiet synthesized cues; no audio files, tracking, or network requests.
// Each part of the site has its own voice so the cues are easy to tell apart.
// Tone layers: [frequency, delay, duration, level, wave, pitch bend reached at the end].
const TONES={
 hover:[[1400,0,.03,.22,'sine',.9]],
 tick:[[560,0,.065,.6]],
 // Wooden tap for property cards and type tiles.
 tap:[[310,0,.05,.7,'triangle',.7],[1240,0,.018,.25,'sine',.8]],
 // Two-step glassy click for tabs.
 tab:[[740,0,.045,.55,'triangle',.9],[1110,.025,.05,.3,'triangle',.95]],
 switch:[[220,0,.035,.4,'square',.8]],
 // Keypad beep for the loan calculator.
 key:[[1200,0,.035,.35,'square',1],[1800,0,.025,.2,'sine',1]],
 open:[[440,0,.1,.6],[660,.035,.14,.45]],
 close:[[520,0,.085,.5],[390,.025,.1,.35]],
 // Rising and falling arpeggio for the site menu.
 menuOpen:[[523,0,.12,.55,'triangle'],[659,.04,.12,.45,'triangle'],[784,.08,.16,.35,'triangle']],
 menuClose:[[784,0,.1,.45,'triangle'],[659,.035,.1,.4,'triangle'],[523,.07,.14,.3,'triangle']],
 // Small bell for saving, a falling bubble for removing.
 save:[[1046,0,.2,.6,'sine',1],[2887,0,.1,.16,'sine',1],[1568,.06,.2,.4,'sine',1]],
 unsave:[[700,0,.1,.55,'sine',.55]],
 // Two plucked notes for comparing.
 compare:[[392,0,.07,.55,'triangle',.98],[587,.06,.09,.45,'triangle',.98]],
 // Bubble pop for removing a filter chip.
 pop:[[900,0,.06,.6,'sine',.45]],
 select:[[620,0,.07,.5],[740,.025,.09,.3]],
 reset:[[480,0,.09,.45],[360,.035,.12,.3]],
 apply:[[520,0,.1,.5],[650,.04,.12,.4],[780,.08,.15,.3]],
 navigate:[[420,0,.07,.3],[560,.03,.09,.2]],
 shutter:[[180,0,.03,.3,'triangle',.7]],
 slide:[[640,.05,.04,.3]],
 chime:[[784,0,.12,.5],[1175,.05,.18,.4]],
 // The low clunk of an old TV's channel knob (see channel in NOISE for the static).
 channel:[[110,0,.05,.6,'square',.55],[220,.004,.03,.25,'triangle',.7]],
 // The project map (/map) sounds like a navigation display: square-wave blips and a sonar ping, so it is easy to tell
 // apart from the paper and wood cues elsewhere.
 mapHover:[[1760,0,.022,.16,'square',1.04]],
 mapStation:[[1318,0,.26,.5,'sine',.985],[2637,0,.06,.18,'sine',1],[1318,.1,.18,.16,'sine',.985]],
 mapSelect:[[392,0,.05,.4,'square',1.5],[784,.045,.1,.3,'triangle',1]],
 mapPin:[[988,0,.045,.38,'square',1],[1480,.035,.07,.28,'square',1]],
 mapZoomIn:[[300,0,.14,.3,'triangle',2]],
 mapZoomOut:[[600,0,.14,.3,'triangle',.5]],
 hudOpen:[[660,0,.04,.32,'square',1],[990,.035,.06,.26,'square',1]],
 hudClose:[[990,0,.04,.28,'square',1],[660,.035,.06,.26,'square',1]],
};
// Noise layers are filtered noise sweeps: [delay, duration, level, from Hz, to Hz, filter Q, filter type].
// A cue may have tone and noise layers; both play together.
const NOISE={
 // A rising swish plus a soft flap reads as a card pulled out and flipped open; a falling
 // swish reads as it sliding back into the drawer.
 pageOpen:[[0,.16,.8,1300,3800,1.1],[.12,.07,.45,2600,1700,1.6]],
 pageClose:[[0,.12,.6,3200,1400,1.2],[.09,.05,.3,1500,1100,1.8]],
 // A long low rustle for a floor plan sheet unrolling.
 unroll:[[0,.24,.7,600,2400,.9],[.2,.05,.35,1800,900,1.6]],
 // The filter panel slides out with a soft thump at the end, and back in.
 drawerOpen:[[0,.18,.6,400,1600,.9],[.16,.04,.45,300,300,2.5,'lowpass']],
 drawerClose:[[0,.15,.55,1600,450,.9],[.12,.04,.45,250,250,2.5,'lowpass']],
 // Two crisp clicks, like a camera shutter, for opening photos.
 shutter:[[0,.012,.9,5000,5000,.7,'highpass'],[.05,.018,.7,3500,3500,.7,'highpass']],
 // A quick swipe for stepping through gallery photos.
 slide:[[0,.1,.45,900,3000,1]],
 // An airy whoosh when leaving for another page.
 navigate:[[0,.16,.45,600,2400,.8]],
 // A tiny mechanical click under view toggles.
 switch:[[0,.012,.5,4000,4000,.7,'highpass'],[.04,.012,.35,3000,3000,.7,'highpass']],
 // An old TV changing channel (the awards TV in the developer section): the knob's click, a burst of broad static
 // that sinks as the picture locks in, and a low hum under it.
 channel:[[0,.01,.8,3200,3200,.8,'highpass'],[.012,.24,1,5200,2400,.45],[.02,.2,.4,700,420,.8]],
 // Zooming the project map: an airy sweep up or down under the tone.
 mapZoomIn:[[0,.18,.4,500,2600,.9]],
 mapZoomOut:[[0,.18,.4,2600,500,.9]],
};
export const SOUND_NAMES=[...new Set([...Object.keys(TONES),...Object.keys(NOISE)])];
export const PAPER_SOUNDS=['pageOpen','pageClose','unroll'];
const noiseBuffers=new WeakMap();
// One shared grain of noise per audio context: soft hiss with sparse crackles for a dry, papery texture.
function noiseGrain(context){
 let buffer=noiseBuffers.get(context);
 if(!buffer){
  const rate=context.sampleRate||44100,length=Math.ceil(rate*.4);
  buffer=context.createBuffer(1,length,rate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*.55+(Math.random()<.02?(Math.random()*2-1)*.45:0);
  noiseBuffers.set(context,buffer);
 }
 return buffer;
}
function playNoise(context,layers,start){
 const buffer=noiseGrain(context);
 for(const [delay,duration,level,from,to,q,type='bandpass'] of layers){
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain(),at=start+delay;
  source.buffer=buffer;
  filter.type=type;filter.Q.setValueAtTime(q,at);
  filter.frequency.setValueAtTime(from,at);filter.frequency.exponentialRampToValueAtTime(to,at+duration);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.06*level,at+duration*.3);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  source.connect(filter);filter.connect(gain);gain.connect(context.destination);
  source.start(at,Math.random()*.2);source.stop(at+duration+.01);
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
 }
}
function playTones(context,layers,start){
 for(const [frequency,delay,duration,level,wave='sine',bend=.96] of layers){
  const oscillator=context.createOscillator(),gain=context.createGain(),at=start+delay;
  oscillator.type=wave;oscillator.frequency.setValueAtTime(frequency,at);
  oscillator.frequency.exponentialRampToValueAtTime(frequency*bend,at+duration);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.025*level,at+.006);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  oscillator.connect(gain);gain.connect(context.destination);
  oscillator.start(at);oscillator.stop(at+duration+.01);
  oscillator.onended=()=>{oscillator.disconnect();gain.disconnect()};
 }
}

// Cues for things that happen on their own (not a click), such as the awards TV changing channel. SiteSounds plays
// them only while sounds are on and audio is already unlocked by the visitor's own earlier click or tap: like hover
// cues, a request never unlocks audio or waits for a later gesture.
export const SOUND_REQUEST='hauszy:sound';
export function requestUISound(name){
 try{document.dispatchEvent(new CustomEvent(SOUND_REQUEST,{detail:{name}}))}catch{/* No document: nothing to play. */}
}

export function playUISound(context,name='tick'){
 const start=context.currentTime+.005;
 if(!TONES[name]&&!NOISE[name])name='tick';
 if(NOISE[name])playNoise(context,NOISE[name],start);
 if(TONES[name])playTones(context,TONES[name],start);
}

// Project map (/map) items that blip when the mouse moves onto them.
export function mapHoverTarget(target,relatedTarget){
 const item=target.closest('.pmap-station-hit,.pmap-pin-marker,.pmap-cluster-marker,.pmap-districts button,.pmap-list a,.pmap-legend li');
 return item&&!(relatedTarget&&item.contains(relatedTarget))?item:null;
}

export function navigationHoverTarget(target,relatedTarget){
 const item=target.closest('.hz-header a,.hz-header button,.hz-header summary,.hz-drawer a,.hz-drawer button');
 return item&&!item.matches(':disabled,[aria-disabled="true"]')&&!item.closest('[inert]')&&!(relatedTarget&&item.contains(relatedTarget))?item:null;
}

// Buttons matched by their accessible name, in every language the site is offered in (English first).
const labelled=(...labels)=>[...new Set(labels.flatMap(label=>Object.keys(LOCALES).map(locale=>`[aria-label="${translate(locale,label)}"]`)))].join(',');
// Project links in every translated copy (/zh/projects…, /ko/projects…).
const TRANSLATED_PROJECT_LINKS=Object.values(LOCALES).filter(l=>l.prefix).map(l=>`a[href^="${l.prefix}/projects"]`).join(',');
const CLOSE_FILTERS=labelled('Close filters and sorting'),CLOSE_DIALOGS=labelled('Close facilities','Close floor plan');

export function interactionSound(element){
 if(element.matches('.site-sound-toggle')||element.closest('.background-music'))return null;
 if(element.matches('.compare-remove'))return 'unsave';
 if(element.matches('.crt-knob'))return 'channel';
 // Project map (/map): stations ping, areas and pins blip, zoom sweeps, the panel and legend open like a display.
 if(element.matches('.pmap-station-hit'))return 'mapStation';
 if(element.matches('.pmap-area')||element.matches('.pmap-districts button'))return 'mapSelect';
 if(element.matches('.pmap-pin-marker'))return 'mapPin';
 if(element.matches('.pmap-cluster-marker')||element.matches('.leaflet-control-zoom-in'))return 'mapZoomIn';
 if(element.matches('.leaflet-control-zoom-out'))return 'mapZoomOut';
 if(element.matches('.pmap-fold'))return element.getAttribute('aria-expanded')==='true'?'hudClose':'hudOpen';
 if(element.matches('.pmap-close'))return 'hudClose';
 if(element.matches('.pmap-legend summary'))return element.parentElement.open?'hudClose':'hudOpen';
 if(element.matches('.crt-power'))return 'switch';
 if(element.matches('.save,.property-tile-save,.catalog-list-save')||element.matches('.enquiry-card button[aria-pressed]'))return element.getAttribute('aria-pressed')==='true'?'unsave':'save';
 if(element.matches('.catalog-floating-trigger,.catalog-filter-toggle'))return element.getAttribute('aria-expanded')==='true'?'drawerClose':'drawerOpen';
 if(element.matches('.catalog-sidebar-backdrop,'+CLOSE_FILTERS))return 'drawerClose';
 if(element.matches('.catalog-active-chips button'))return 'pop';
 if(element.matches('.catalog-reset-all,.lc-reset'))return 'reset';
 if(element.matches('.catalog-apply-filters'))return 'apply';
 if(element.matches('.catalog-compare-button,.compare-chip'))return 'compare';
 if(element.matches('.catalog-view-toggle button,.catalog-collection-tabs button,.catalog-floating-options button[aria-pressed],.lc-toggle button'))return element.getAttribute('aria-pressed')==='true'?null:'switch';
 if(element.matches('[role=tab]'))return element.getAttribute('aria-selected')==='true'?null:'tab';
 if(element.matches('.catalog-type-grid button'))return element.getAttribute('aria-pressed')==='true'?null:'tap';
 if(element.matches('.hz-menu-button.hz-close'))return 'menuClose';
 if(element.matches('.hz-close,dialog .close,'+CLOSE_DIALOGS))return 'close';
 if(element.matches('.gallery-controls button'))return 'slide';
 if(element.matches('.floorplan-thumbs button,.floorplan-dialog-actions button'))return 'tick';
 if(element.matches('.gallery-tile,.deal-photo'))return 'shutter';
 if(element.matches('.floorplan-open'))return 'unroll';
 if(element.matches('.hz-menu-button,.hz-compact-logo'))return 'menuOpen';
 if(element.matches('.facilities-see-all'))return 'open';
 if(element.matches('.hz-tools>summary'))return element.parentElement.open?'menuClose':'menuOpen';
 // Click is captured before the toggle, so an open card is about to close.
 if(element.matches('[data-sound="page"]'))return element.parentElement.open?'pageClose':'pageOpen';
 if(element.matches('summary'))return element.parentElement.open?'close':'open';
 if(element.matches('.catalog-list-link,.catalog-list-photo,.hz-nav a,.footer-col a,a[href^="/projects"],a[href^="/loan"],'+TRANSLATED_PROJECT_LINKS))return 'navigate';
 if(element.matches('.property-tile-link,.card .details'))return 'tap';
 return null;
}

// Native change fires after a committed edit, rather than on every keystroke/drag.
export function changeSound(element){
 if(element.matches('select')&&element.closest('.project-catalog,.lc'))return 'select';
 if(element.matches('input[type="range"],input[type="number"],input[type="text"],input:not([type])')){
  if(element.closest('.lc'))return 'key';
  if(element.closest('.catalog-filter-form'))return 'tick';
 }
 return null;
}
