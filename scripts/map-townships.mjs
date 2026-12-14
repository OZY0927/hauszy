// Townships for /map's areas, as [name, longitude, latitude], grouped by district: the major towns of each of Penang's
// five districts, and only these. Every other place's land goes to the nearest of them in the same district
// (scripts/map-areas.mjs). Points are OpenStreetMap place nodes (© OpenStreetMap contributors, ODbL), fetched on
// 2026-12-14; Teluk Tempoyak's comes from Nominatim's search of OSM.
export const TOWNSHIPS_BY_DISTRICT={
 'timur-laut':[
  ['George Town',100.3287,5.4142],['Batu Ferringhi',100.2486,5.4709],['Tanjung Bungah',100.2845,5.4648],
  ['Tanjung Tokong',100.3056,5.4510],['Pulau Tikus',100.3118,5.4318],['Batu Lanchang',100.3061,5.3903],
  ['Air Itam',100.2778,5.4019],['Paya Terubong',100.2749,5.3787],['Jelutong',100.3146,5.3873],['Gelugor',100.3100,5.3684],
 ],
 'barat-daya':[
  ['Balik Pulau',100.2349,5.3507],['Bayan Lepas',100.2596,5.2948],['Teluk Bahang',100.2147,5.4578],
  ['Batu Maung',100.2813,5.2860],['Bayan Baru',100.2852,5.3249],['Gertak Sanggul',100.1947,5.2832],
  ['Pantai Acheh',100.1972,5.4161],['Permatang Damar Laut',100.2699,5.2770],['Sungai Ara',100.2682,5.3207],
  ['Teluk Kumbar',100.2324,5.2906],
  ['Teluk Tempoyak',100.2875,5.2776],// OSM (Nominatim)
 ],
 'seberang-perai-utara':[
  ['Kepala Batas',100.4255,5.5168],['Butterworth',100.3697,5.4082],['Penaga',100.3811,5.5270],
  ['Pinang Tunggal',100.5040,5.5520],['Bertam',100.4425,5.5169],['Tasek Gelugor',100.4901,5.4844],
  ['Teluk Air Tawar',100.3833,5.4818],['Mak Mandin',100.3910,5.4306],
 ],
 'seberang-perai-tengah':[
  ['Bukit Mertajam',100.4610,5.3643],['Perai',100.3822,5.3871],['Bandar Perda',100.4361,5.3705],
  ['Seberang Jaya',100.4025,5.3950],['Permatang Pauh',100.4125,5.4125],['Penanti',100.4649,5.4058],
  ['Bukit Tengah',100.4210,5.3660],['Bukit Minyak',100.4523,5.3046],['Juru',100.4363,5.3431],['Alma',100.4815,5.3334],
  ['Machang Bubok',100.5077,5.3402],['Permatang Tinggi',100.4786,5.2997],
 ],
 'seberang-perai-selatan':[
  ['Nibong Tebal',100.4785,5.1701],['Sungai Jawi',100.4919,5.1988],['Batu Kawan',100.4305,5.2626],
  ['Bukit Tambun',100.4621,5.2726],['Simpang Ampat',100.4766,5.2817],['Sungai Bakap',100.4962,5.2235],
  ["Val d'Or",100.4927,5.2399],
 ],
};
export const TOWNSHIPS=Object.values(TOWNSHIPS_BY_DISTRICT).flat();
