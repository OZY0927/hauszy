import {translate} from './i18n.js';

// Established local names for Penang places, used on translated pages so they read in that language (大山脚, 조지타운 …).
// The place's name inside the admin location is replaced by its local name, never shown twice: "Bukit Mertajam" →
// "大山脚", "Jalan Sungai Ara, Bayan Lepas" → "Jalan Sungai Ara, 峇六拜".
// Each row: [admin spelling, region, {locale: name}]. List a name only if it is in real use in that language's media
// (Malaysian Chinese press for zh, written in traditional characters for zh-hant, Korean travel and news sites for ko, Japanese travel and relocation sites for ja); otherwise the admin spelling is kept as is.
// Korean, Japanese, Thai and Tamil translate only George Town, Penang, Penang Island and the mainland; every neighbourhood keeps
// its Malay spelling, so a sentence never mixes the two styles. Malay already uses the admin spellings, so it lists only
// the places whose Malay name differs from the English one (Pulau Pinang, Bukit Bendera). A new language needs no
// change here.
const PLACES=[
 ['George Town','island',{zh:'乔治市','zh-hant':'喬治市',ko:'조지타운',ja:'ジョージタウン',th:'จอร์จทาวน์',ta:'ஜார்ஜ் டவுன்'}],['Georgetown','island',{zh:'乔治市','zh-hant':'喬治市',ko:'조지타운',ja:'ジョージタウン',th:'จอร์จทาวน์',ta:'ஜார்ஜ் டவுன்',ms:'George Town'}],
 ['Gurney Drive','island',{zh:'新关仔角','zh-hant':'新關仔角'}],['Gurney','island',{zh:'新关仔角','zh-hant':'新關仔角'}],
 ['KOMTAR','island',{zh:'光大','zh-hant':'光大'}],['Jelutong','island',{zh:'日落洞','zh-hant':'日落洞'}],['Gelugor','island',{zh:'牛汝莪','zh-hant':'牛汝莪'}],['Glugor','island',{zh:'牛汝莪','zh-hant':'牛汝莪'}],
 ['Air Itam','island',{zh:'亚依淡','zh-hant':'亞依淡'}],['Ayer Itam','island',{zh:'亚依淡','zh-hant':'亞依淡'}],['Penang Hill','island',{zh:'升旗山','zh-hant':'升旗山',ms:'Bukit Bendera'}],
 ['Tanjung Bungah','island',{zh:'丹绒武雅','zh-hant':'丹絨武雅'}],['Tanjong Bungah','island',{zh:'丹绒武雅','zh-hant':'丹絨武雅'}],['Tanjung Tokong','island',{zh:'丹绒道光','zh-hant':'丹絨道光'}],['Tanjong Tokong','island',{zh:'丹绒道光','zh-hant':'丹絨道光'}],
 ['Batu Ferringhi','island',{zh:'峇都丁宜','zh-hant':'峇都丁宜'}],['Pulau Tikus','island',{zh:'浮罗池滑','zh-hant':'浮羅池滑'}],['Bayan Lepas','island',{zh:'峇六拜','zh-hant':'峇六拜'}],['Bayan Baru','island',{zh:'峇央峇鲁','zh-hant':'峇央峇魯'}],
 ['Bukit Jambul','island',{zh:'武吉占步','zh-hant':'武吉占步'}],['Batu Uban','island',{zh:'峇都乌班','zh-hant':'峇都烏班'}],['Batu Maung','island',{zh:'峇都茅','zh-hant':'峇都茅'}],['Sungai Ara','island',{zh:'双溪亚拉','zh-hant':'雙溪亞拉'}],
 ['Relau','island',{zh:'大路后','zh-hant':'大路後'}],['Teluk Kumbar','island',{zh:'直落公巴','zh-hant':'直落公巴'}],['Balik Pulau','island',{zh:'浮罗山背','zh-hant':'浮羅山背'}],['Raja Uda','mainland',{zh:'拉惹乌达','zh-hant':'拉惹烏達'}],
 ['Butterworth','mainland',{zh:'北海','zh-hant':'北海'}],['Bukit Mertajam','mainland',{zh:'大山脚','zh-hant':'大山腳'}],['Batu Kawan','mainland',{zh:'峇都加湾','zh-hant':'峇都加灣'}],['Prai','mainland',{zh:'北赖','zh-hant':'北賴'}],['Perai','mainland',{zh:'北赖','zh-hant':'北賴'}],
 ['Seberang Jaya','mainland',{zh:'诗布朗再也','zh-hant':'詩布朗再也'}],['Simpang Ampat','mainland',{zh:'新邦安拔','zh-hant':'新邦安拔'}],['Nibong Tebal','mainland',{zh:'高渊','zh-hant':'高淵'}],['Kepala Batas','mainland',{zh:'甲抛峇底','zh-hant':'甲拋峇底'}],
 ['Tasek Gelugor','mainland',{zh:'打昔牛汝莪','zh-hant':'打昔牛汝莪'}],['Bukit Minyak','mainland',{zh:'武吉米纳','zh-hant':'武吉米納'}],['Permatang Pauh','mainland',{zh:'峇东埔','zh-hant':'峇東埔'}],
 ['Seberang Perai','mainland',{zh:'威省','zh-hant':'威省',ko:'세베랑 페라이',th:'เซอเบอรังเปอไร',ta:'செபராங் பிறை'}],['Penang Island','island',{zh:'槟岛','zh-hant':'檳島',ko:'페낭섬',ja:'ペナン島',th:'เกาะปีนัง',ta:'பினாங்குத் தீவு',ms:'Pulau Pinang'}],['Penang',null,{zh:'槟城','zh-hant':'檳城',ko:'페낭',ja:'ペナン',th:'ปีนัง',ta:'பினாங்கு',ms:'Pulau Pinang'}],
].sort((a,b)=>b[0].length-a[0].length);
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const MATCHERS=PLACES.map(([en,region,names])=>({re:new RegExp(`(^|[^A-Za-z])${escape(en)}(?![A-Za-z])`,'i'),region,names}));
const matcher=text=>MATCHERS.find(m=>m.re.test(text));

// The best-known place inside an admin location string ("Jalan Sungai Ara, Bayan Lepas" → Bayan Lepas), or null.
// `names` maps locale to that language's name, when it has one.
export function findPlace(location){
 const text=String(location??'').trim();
 if(!text)return null;
 // MATCHERS run longest name first, so the most specific place wins ("Penang Hill" before "Penang").
 const m=MATCHERS.find(m=>m.re.test(text));
 return m?{region:m.region,names:m.names}:null;
}

// The admin location with its best-known place in the reader's language ("大山脚"); unchanged for English, for places
// without a local name, or when the admin already wrote the local name.
export function placeLabel(location,locale='en'){
 const text=String(location??'').trim();
 const m=text?matcher(text):null,name=m?.names[locale];
 return name&&!text.includes(name)?text.replace(m.re,(all,before)=>before+name):text;
}

// "Penang Island" / "Seberang Perai" in the reader's language (dictionary keys in lib/messages/<locale>/answers.js).
export const regionLabel=(region,locale='en')=>region==='island'?translate(locale,'Penang Island'):region==='mainland'?translate(locale,'Seberang Perai'):null;
