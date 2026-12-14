// Proposed Penang transit lines for /map, station by station, in running order.
// Station names and order follow the Penang Transport Master Plan (PTMP) as compiled in the unofficial
// "Penang Future Transit Network" diagram (transitscapes, r/penang, June 2026), checked against Wikipedia's
// Tanjong Tokong line article and Penang Property Talk's PTMP line pages. Routes and stations are not final.
// `near` gives the station's locality, used when looking it up in OpenStreetMap (scripts/geocode-stations.mjs).
export const PROPOSED_LINES=[
 {id:'ayer-itam',code:'A',name:'Ayer Itam Line',mode:'Monorail',region:'island',stops:[
  ['Komtar'],['Times Square','Jalan Dato Keramat'],['Stadium Bandaraya','Jalan Dato Keramat'],['Han Chiang School','Lim Lean Teng'],['Masjid Negeri','Jalan Air Itam'],['Padang Tembak – Rifle Range','Rifle Range'],['Hye Keat','Hye Keat Estate'],['Ayer Itam','Air Itam'],['Bandar Paya Terubong','Paya Terubong'],['Pekan Paya Terubong','Paya Terubong'],['Tingkat Paya Terubong','Paya Terubong'],['Terubong Jaya','Paya Terubong'],['Majestic Heights','Paya Terubong']]},
 {id:'tanjung-tokong',code:'T',name:'Tanjung Tokong Line',mode:'Monorail',region:'island',stops:[
  ['Komtar'],['Pykett','Jalan Pykett'],['Sultan Ahmad Shah','Jalan Sultan Ahmad Shah'],['Kelawai','Jalan Kelawai'],['Gurney Paragon'],['Gurney Drive'],['Island Plaza','Tanjung Tokong'],['Seri Tanjung Pinang','Tanjung Tokong'],['Tanjung Tokong']]},
 {id:'george-town-tram',code:'G',name:'George Town Tram',mode:'Tram',region:'island',stops:[
  ['Komtar'],['Jalan Kampung Kolam','George Town'],['Chulia & Beach','Lebuh Chulia'],['Chulia & Victoria','Lebuh Victoria'],['Pengkalan Raja Tun Uda Ferry Terminal','Pengkalan Raja Tun Uda'],['Swettenham Pier Cruise Terminal','Swettenham Pier']]},
 {id:'george-town-butterworth',code:'B',name:'George Town–Butterworth Line',mode:'LRT',region:'mainland',stops:[
  ['Penang Waterfront','The Light Penang'],['Perai South','Perai'],['Perai North','Perai'],['Butterworth Penang Sentral','Penang Sentral'],['Chain Ferry','Jalan Chain Ferry'],['Sungai Nyiur','Sungai Nyior']]},
 {id:'raja-uda-bukit-mertajam',code:'R1',name:'Raja Uda–Bukit Mertajam Line',mode:'Monorail',region:'mainland',stops:[
  ['Taman Kenanga','Butterworth'],['Taman Bunga Raya','Butterworth'],['Taman Mawar','Butterworth'],['Raja Uda'],['Sungai Nyiur','Sungai Nyior'],['SJ Industrial Park','Seberang Jaya'],['Seberang Jaya'],['Taman Chai Leng','Perai'],['Taman Supreme','Perai'],['Pauh Jaya','Seberang Jaya'],['Bukit Tengah'],['Bandar Perda'],['Bukit Mertajam'],['Taman Sai Gin Baru','Bukit Mertajam'],['Aston','Bukit Mertajam'],['Jalan Malu','Bukit Mertajam'],['St. Anne','Bukit Mertajam'],['Alma'],['Taman Desa Cahaya','Alma'],['Taman Sri Kijang','Alma'],['Permatang Tinggi']]},
 {id:'raja-uda-kepala-batas',code:'R2',name:'Raja Uda–Kepala Batas Line',mode:'Monorail',region:'mainland',stops:[
  ['Taman Merbau','Butterworth'],['Taman Emas','Butterworth'],['Taman Meranti Indah','Butterworth'],['Pengkalan TUDM','RMAF Butterworth'],['Taman Teluk Air Tawar','Teluk Air Tawar'],['Taman Teluk Permai','Teluk Air Tawar'],['Kampung Benggali','Teluk Air Tawar'],['Taman Air Tawar Indah','Teluk Air Tawar'],['Kepala Batas Barat','Kepala Batas'],['Kepala Batas Timur','Kepala Batas']]},
 {id:'skycab',code:'SC',name:'Penang Skycab',mode:'Cable car',region:'island',stops:[
  ['Sungai Pinang','Jalan Sungai Pinang'],['Butterworth Penang Sentral','Penang Sentral']]},
 {id:'brt-batu-kawan',code:'BRT1',name:'Permatang Tinggi–Batu Kawan BRT',mode:'BRT',region:'mainland',stops:[
  ['Seberang Jaya'],['UiTM Permatang Pauh','Permatang Pauh'],['Politeknik Seberang Perai','Permatang Pauh'],['Taman Pauh','Permatang Pauh'],['Perda Utama','Bandar Perda'],['Taman Limau Manis','Bukit Minyak'],['Bukit Minyak'],['Asas Murni','Bukit Minyak'],['Permatang Tinggi'],['Simpang Ampat'],['Bukit Tambun'],['Batu Kawan Stadium','Batu Kawan'],['Design Village','Batu Kawan'],['Batu Kawan Industrial Park','Batu Kawan'],['Byram Industrial Park','Byram'],['Nibong Tebal'],['Transkrian','Nibong Tebal'],['USM Kejuruteraan','Nibong Tebal']]},
 {id:'brt-kulim',code:'BRT2',name:'Alma–Kulim BRT',mode:'BRT',region:'mainland',stops:[
  ['Alma'],['Taman Machang Bubuk','Machang Bubok'],['Taman Seroja','Machang Bubok'],['Kulim'],['Kulim Industrial Park','Kulim Hi-Tech Park']]},
];

// Mutiara Line stations (under construction), placed on the OpenStreetMap track. `near` helps find each one.
export const MUTIARA_STOPS=[
 ['Silicon Island'],['Permatang Damar Laut'],['Penang International Airport'],['Sungai Tiram','Bayan Lepas'],['FIZ South','Bayan Lepas Free Industrial Zone'],['FIZ North','Bayan Lepas Free Industrial Zone'],['Jalan Tengah','Bayan Baru'],['SPICE','SPICE Arena'],['Bukit Jambul'],['Sungai Nibong'],['Sungai Dua','Gelugor'],['Batu Uban'],['Jalan Universiti','Universiti Sains Malaysia'],['Gelugor'],['Penang Waterfront','The Light Penang'],['East Jelutong','Jelutong'],['Sungai Pinang','Jalan Sungai Pinang'],['Bandar Sri Pinang'],['Macallum','Gat Lebuh Macallum'],['Komtar'],
];
