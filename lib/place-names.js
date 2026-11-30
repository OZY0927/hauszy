// Established Malaysian Chinese names for Penang places, used on /zh/ pages so Chinese searches (大山脚, 峇都加湾 …) match.
// Locations stay as entered in admin; the Chinese name is shown alongside, e.g. "大山脚 Bukit Mertajam".
// Only names in common use by Malaysian Chinese media are listed: an unknown place simply keeps its admin spelling.
const PLACES=[
 ['George Town','乔治市','island'],['Georgetown','乔治市','island'],['Gurney Drive','新关仔角','island'],['Gurney','新关仔角','island'],
 ['KOMTAR','光大','island'],['Jelutong','日落洞','island'],['Gelugor','牛汝莪','island'],['Glugor','牛汝莪','island'],
 ['Air Itam','亚依淡','island'],['Ayer Itam','亚依淡','island'],['Penang Hill','升旗山','island'],
 ['Tanjung Bungah','丹绒武雅','island'],['Tanjong Bungah','丹绒武雅','island'],['Tanjung Tokong','丹绒道光','island'],['Tanjong Tokong','丹绒道光','island'],
 ['Batu Ferringhi','峇都丁宜','island'],['Pulau Tikus','浮罗池滑','island'],['Bayan Lepas','峇六拜','island'],['Bayan Baru','峇央峇鲁','island'],
 ['Bukit Jambul','武吉占步','island'],['Batu Uban','峇都乌班','island'],['Batu Maung','峇都茅','island'],['Sungai Ara','双溪亚拉','island'],
 ['Relau','大路后','island'],['Teluk Kumbar','直落公巴','island'],['Balik Pulau','浮罗山背','island'],['Raja Uda','拉惹乌达','mainland'],
 ['Butterworth','北海','mainland'],['Bukit Mertajam','大山脚','mainland'],['Batu Kawan','峇都加湾','mainland'],['Prai','北赖','mainland'],['Perai','北赖','mainland'],
 ['Seberang Jaya','诗布朗再也','mainland'],['Simpang Ampat','新邦安拔','mainland'],['Nibong Tebal','高渊','mainland'],['Kepala Batas','甲抛峇底','mainland'],
 ['Tasek Gelugor','打昔牛汝莪','mainland'],['Bukit Minyak','武吉米纳','mainland'],['Permatang Pauh','峇东埔','mainland'],
 ['Seberang Perai','威省','mainland'],['Penang Island','槟岛','island'],['Penang','槟城',null],
].sort((a,b)=>b[0].length-a[0].length);
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const MATCHERS=PLACES.map(([en,zh,region])=>({re:new RegExp(`(^|[^A-Za-z])${escape(en)}(?![A-Za-z])`,'i'),zh,region}));

// The best-known place inside an admin location string ("Jalan Sungai Ara, Bayan Lepas" → 峇六拜), or null.
export function findPlace(location){
 const text=String(location??'').trim();
 if(!text)return null;
 // MATCHERS run longest name first, so the most specific place wins ("Penang Hill" before "Penang").
 const m=MATCHERS.find(m=>m.re.test(text));
 return m?{zh:m.zh,region:m.region}:null;
}

// "大山脚 Bukit Mertajam" for Chinese readers; the admin text unchanged for English or unknown places.
export function placeLabel(location,locale='en'){
 const text=String(location??'').trim();
 if(locale==='en'||!text)return text;
 const place=findPlace(text);
 return place&&!text.includes(place.zh)?`${place.zh} ${text}`:text;
}

export const regionLabel=region=>region==='island'?'槟岛':region==='mainland'?'威省':null;
