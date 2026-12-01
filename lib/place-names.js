import {translate} from './i18n.js';

// Established local names for Penang places, shown on translated pages so searches in that language (大山脚, 조지타운 …)
// match. Locations stay as entered in admin; the translated name is shown alongside, e.g. "大山脚 Bukit Mertajam".
// Each row: [admin spelling, region, {locale: name}]. List a name only if it is in real use in that language's media
// (Malaysian Chinese press for zh, Korean travel and news sites for ko, Japanese travel and relocation sites for ja); otherwise the admin spelling is kept as is.
// Korean and Japanese translate only George Town, Penang, Penang Island and the mainland; every neighbourhood keeps its
// Malay spelling, so a sentence never mixes the two styles. A new language needs no change here.
const PLACES=[
 ['George Town','island',{zh:'乔治市',ko:'조지타운',ja:'ジョージタウン'}],['Georgetown','island',{zh:'乔治市',ko:'조지타운',ja:'ジョージタウン'}],
 ['Gurney Drive','island',{zh:'新关仔角'}],['Gurney','island',{zh:'新关仔角'}],
 ['KOMTAR','island',{zh:'光大'}],['Jelutong','island',{zh:'日落洞'}],['Gelugor','island',{zh:'牛汝莪'}],['Glugor','island',{zh:'牛汝莪'}],
 ['Air Itam','island',{zh:'亚依淡'}],['Ayer Itam','island',{zh:'亚依淡'}],['Penang Hill','island',{zh:'升旗山'}],
 ['Tanjung Bungah','island',{zh:'丹绒武雅'}],['Tanjong Bungah','island',{zh:'丹绒武雅'}],['Tanjung Tokong','island',{zh:'丹绒道光'}],['Tanjong Tokong','island',{zh:'丹绒道光'}],
 ['Batu Ferringhi','island',{zh:'峇都丁宜'}],['Pulau Tikus','island',{zh:'浮罗池滑'}],['Bayan Lepas','island',{zh:'峇六拜'}],['Bayan Baru','island',{zh:'峇央峇鲁'}],
 ['Bukit Jambul','island',{zh:'武吉占步'}],['Batu Uban','island',{zh:'峇都乌班'}],['Batu Maung','island',{zh:'峇都茅'}],['Sungai Ara','island',{zh:'双溪亚拉'}],
 ['Relau','island',{zh:'大路后'}],['Teluk Kumbar','island',{zh:'直落公巴'}],['Balik Pulau','island',{zh:'浮罗山背'}],['Raja Uda','mainland',{zh:'拉惹乌达'}],
 ['Butterworth','mainland',{zh:'北海'}],['Bukit Mertajam','mainland',{zh:'大山脚'}],['Batu Kawan','mainland',{zh:'峇都加湾'}],['Prai','mainland',{zh:'北赖'}],['Perai','mainland',{zh:'北赖'}],
 ['Seberang Jaya','mainland',{zh:'诗布朗再也'}],['Simpang Ampat','mainland',{zh:'新邦安拔'}],['Nibong Tebal','mainland',{zh:'高渊'}],['Kepala Batas','mainland',{zh:'甲抛峇底'}],
 ['Tasek Gelugor','mainland',{zh:'打昔牛汝莪'}],['Bukit Minyak','mainland',{zh:'武吉米纳'}],['Permatang Pauh','mainland',{zh:'峇东埔'}],
 ['Seberang Perai','mainland',{zh:'威省',ko:'세베랑 페라이'}],['Penang Island','island',{zh:'槟岛',ko:'페낭섬',ja:'ペナン島'}],['Penang',null,{zh:'槟城',ko:'페낭',ja:'ペナン'}],
].sort((a,b)=>b[0].length-a[0].length);
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const MATCHERS=PLACES.map(([en,region,names])=>({re:new RegExp(`(^|[^A-Za-z])${escape(en)}(?![A-Za-z])`,'i'),region,names}));

// The best-known place inside an admin location string ("Jalan Sungai Ara, Bayan Lepas" → Bayan Lepas), or null.
// `names` maps locale to that language's name, when it has one.
export function findPlace(location){
 const text=String(location??'').trim();
 if(!text)return null;
 // MATCHERS run longest name first, so the most specific place wins ("Penang Hill" before "Penang").
 const m=MATCHERS.find(m=>m.re.test(text));
 return m?{region:m.region,names:m.names}:null;
}

// "大山脚 Bukit Mertajam" for a reader of that language; the admin text unchanged for English or unknown places.
export function placeLabel(location,locale='en'){
 const text=String(location??'').trim();
 const name=text&&findPlace(text)?.names[locale];
 return name&&!text.includes(name)?`${name} ${text}`:text;
}

// "Penang Island" / "Seberang Perai" in the reader's language (dictionary keys in lib/messages/<locale>/answers.js).
export const regionLabel=(region,locale='en')=>region==='island'?translate(locale,'Penang Island'):region==='mainland'?translate(locale,'Seberang Perai'):null;
