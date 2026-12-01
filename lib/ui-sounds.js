import {LOCALES,translate} from './i18n.js';
// Short, quiet synthesized tones; no audio files, tracking, or network requests.
const PATTERNS={
 hover:[[720,0,.045,.28]],
 tick:[[560,0,.065,.7]],
 open:[[440,0,.1,.65],[660,.035,.14,.45]],
 close:[[520,0,.085,.5],[390,.025,.1,.35]],
 save:[[660,0,.12,.7],[880,.055,.17,.5]],
 unsave:[[600,0,.09,.5],[440,.035,.11,.4]],
 select:[[620,0,.07,.5],[740,.025,.09,.3]],
 reset:[[480,0,.09,.45],[360,.035,.12,.3]],
 apply:[[520,0,.1,.5],[650,.04,.12,.4],[780,.08,.15,.3]],
 navigate:[[420,0,.07,.45],[560,.025,.1,.3]],
};
// Paper cues are band-passed noise sweeps: [delay, duration, level, from Hz, to Hz, filter Q].
// A rising swish plus a soft flap reads as a card pulled out and flipped open; a falling
// swish reads as it sliding back into the drawer.
const PAPER={
 pageOpen:[[0,.16,.8,1300,3800,1.1],[.12,.07,.45,2600,1700,1.6]],
 pageClose:[[0,.12,.6,3200,1400,1.2],[.09,.05,.3,1500,1100,1.8]],
};
export const PAPER_SOUNDS=Object.keys(PAPER);
const paperBuffers=new WeakMap();
// One shared grain of noise per audio context: soft hiss with sparse crackles for a dry, papery texture.
function paperNoise(context){
 let buffer=paperBuffers.get(context);
 if(!buffer){
  const rate=context.sampleRate||44100,length=Math.ceil(rate*.4);
  buffer=context.createBuffer(1,length,rate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*.55+(Math.random()<.02?(Math.random()*2-1)*.45:0);
  paperBuffers.set(context,buffer);
 }
 return buffer;
}
function playPaper(context,layers,start){
 const buffer=paperNoise(context);
 for(const [delay,duration,level,from,to,q] of layers){
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain(),at=start+delay;
  source.buffer=buffer;
  filter.type='bandpass';filter.Q.setValueAtTime(q,at);
  filter.frequency.setValueAtTime(from,at);filter.frequency.exponentialRampToValueAtTime(to,at+duration);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.06*level,at+duration*.3);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  source.connect(filter);filter.connect(gain);gain.connect(context.destination);
  source.start(at,Math.random()*.2);source.stop(at+duration+.01);
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
 }
}

export function playUISound(context,name='tick'){
 const start=context.currentTime+.005;
 if(PAPER[name]){playPaper(context,PAPER[name],start);return}
 for(const [frequency,delay,duration,level] of PATTERNS[name]||PATTERNS.tick){
  const oscillator=context.createOscillator(),gain=context.createGain(),at=start+delay;
  oscillator.type='sine';oscillator.frequency.setValueAtTime(frequency,at);
  oscillator.frequency.exponentialRampToValueAtTime(frequency*.96,at+duration);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.025*level,at+.008);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  oscillator.connect(gain);gain.connect(context.destination);
  oscillator.start(at);oscillator.stop(at+duration+.01);
  oscillator.onended=()=>{oscillator.disconnect();gain.disconnect()};
 }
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
 if(element.matches('.save,.property-tile-save,.catalog-list-save,.compare-remove')||element.matches('.enquiry-card button[aria-pressed]'))return element.getAttribute('aria-pressed')==='true'||element.matches('.compare-remove')?'unsave':'save';
 if(element.matches('.catalog-floating-trigger,.catalog-filter-toggle'))return element.getAttribute('aria-expanded')==='true'?'close':'open';
 if(element.matches('.catalog-sidebar-backdrop,'+CLOSE_FILTERS))return 'close';
 if(element.matches('.catalog-reset-all,.catalog-active-chips button,.lc-reset'))return 'reset';
 if(element.matches('.catalog-apply-filters'))return 'apply';
 if(element.matches('.catalog-compare-button'))return 'open';
 if(element.matches('.catalog-view-toggle button,.catalog-collection-tabs button,.catalog-floating-options button[aria-pressed],.lc-toggle button'))return element.getAttribute('aria-pressed')==='true'?null:'select';
 if(element.matches('[role=tab]'))return element.getAttribute('aria-selected')==='true'?null:'tick';
 if(element.matches('.catalog-type-grid button'))return element.getAttribute('aria-pressed')==='true'?null:'tick';
 if(element.matches('.hz-close,dialog .close,'+CLOSE_DIALOGS))return 'close';
 if(element.matches('.gallery-controls button,.floorplan-thumbs button,.floorplan-dialog-actions button'))return 'tick';
 if(element.matches('.hz-menu-button,.hz-compact-logo,.gallery-tile,.deal-photo,.floorplan-open,.facilities-see-all,.compare-chip'))return 'open';
 if(element.matches('.hz-tools>summary'))return element.parentElement.open?'close':'open';
 // Click is captured before the toggle, so an open card is about to close.
 if(element.matches('[data-sound="page"]'))return element.parentElement.open?'pageClose':'pageOpen';
 if(element.matches('summary'))return element.parentElement.open?'close':'open';
 if(element.matches('.catalog-list-link,.catalog-list-photo,.hz-nav a,.footer-col a,a[href^="/projects"],a[href^="/loan"],'+TRANSLATED_PROJECT_LINKS))return 'navigate';
 if(element.matches('.property-tile-link,.card .details'))return 'tick';
 return null;
}

// Native change fires after a committed edit, rather than on every keystroke/drag.
export function changeSound(element){
 if(element.matches('select')&&element.closest('.project-catalog,.lc'))return 'select';
 if(element.matches('input[type="range"],input[type="number"],input[type="text"],input:not([type])')&&element.closest('.catalog-filter-form,.lc'))return 'tick';
 return null;
}
