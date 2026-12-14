// Townships for /map's areas, as [name, longitude, latitude]. Each area is the land closest to its township, cut to the
// township's district (scripts/build-map-data.mjs), so the areas are approximate: Penang publishes no township boundaries.
// Points are OpenStreetMap place nodes (place=city/town/suburb/quarter/village; © OpenStreetMap contributors, ODbL),
// fetched on 2026-12-14. Names use the spellings common in Penang listings. Entries marked "placed" were set by hand at
// the township's centre, where OSM has no place node.
export const TOWNSHIPS=[
 // Penang Island: Timur Laut
 ['George Town',100.3287,5.4142],['Pulau Tikus',100.3118,5.4318],['Jelutong',100.3146,5.3873],['Batu Uban',100.3083,5.3517],
 ['Batu Ferringhi',100.2486,5.4709],['Gelugor',100.3100,5.3684],['Sungai Dua',100.2994,5.3523],['Tanjung Tokong',100.3056,5.4510],
 ['Air Itam',100.2778,5.4019],['Farlim',100.2851,5.3920],['Paya Terubong',100.2749,5.3787],['Batu Lancang',100.3061,5.3903],
 ['Relau',100.2751,5.3388],['Tanjung Bungah',100.2845,5.4648],['Datok Keramat',100.3162,5.4129],['Sungai Pinang',100.3238,5.4027],
 ['Bukit Gambir',100.2930,5.3585],// placed
 ['Bukit Jambul',100.2880,5.3370],// placed
 ['Kebun Bunga',100.2925,5.4335],// placed
 ['Mount Erskine',100.3050,5.4395],// placed
 // Penang Island: Barat Daya
 ['Bayan Lepas',100.2596,5.2948],['Balik Pulau',100.2349,5.3507],['Sungai Pinang (Balik Pulau)',100.2125,5.3959],['Gertak Sanggul',100.1947,5.2832],
 ['Bayan Baru',100.2852,5.3249],['Permatang Damar Laut',100.2699,5.2770],['Teluk Bahang',100.2147,5.4578],['Teluk Kumbar',100.2324,5.2906],
 ['Sungai Ara',100.2682,5.3207],['Pantai Acheh',100.1972,5.4161],['Jalan Baru',100.2032,5.3521],['Pulau Betong',100.2033,5.3068],
 ['Sungai Nibong',100.3005,5.3365],['Pondok Upih',100.2270,5.3328],['Kuala Sungai Pinang',100.2022,5.3928],['Pekan Genting',100.2171,5.3337],
 ['Batu Maung',100.2813,5.2860],['Titi Teras',100.2230,5.3599],['Sungai Tiram',100.2726,5.3030],['Sungai Rusa',100.2131,5.3852],
 // Seberang Perai Utara
 ['Butterworth',100.3697,5.4082],['Penaga',100.3811,5.5270],['Kepala Batas',100.4255,5.5168],['Pinang Tunggal',100.5040,5.5520],
 ['Tasek Gelugor',100.4901,5.4844],['Kampung Selamat',100.5214,5.5055],['Lahar Yooi',100.4572,5.4692],['Kuala Muda',100.3397,5.5745],
 ['Bagan Ajam',100.3817,5.4427],['Bumbung Lima',100.4358,5.5549],['Padang Menora',100.4739,5.4539],['Pokok Sena',100.4574,5.4843],
 ['Kubang Menerong',100.5062,5.5195],['Sungai Dua (Seberang Perai)',100.4294,5.4447],['Bagan Jermal',100.3778,5.4298],['Bagan Dalam',100.3710,5.3910],
 ['Mak Mandin',100.3910,5.4306],['Permatang Sungai Dua',100.4291,5.4673],['Permatang Buloh',100.4254,5.4836],['Permatang Sintok',100.4023,5.5157],
 ['Bertam',100.4425,5.5169],['Telok Ayer Tawar',100.3833,5.4818],['Ara Kuda',100.5131,5.4380],['Sungai Puyu',100.3959,5.4484],
 ['Permatang Tok Jaya',100.4009,5.4593],['Pokok Tampang',100.4837,5.4756],
 // Seberang Perai Tengah
 ['Machang Bubuk',100.5077,5.3402],['Bukit Mertajam',100.4610,5.3643],['Kubang Semang',100.4647,5.3996],['Permatang Tinggi',100.4786,5.2997],
 ['Bukit Tengah',100.4210,5.3660],['Permatang Pauh',100.4125,5.4125],['Bandar Perda',100.4361,5.3705],['Mengkuang',100.4993,5.3995],
 ['Sungai Lembu',100.5230,5.3901],['Berapit',100.4725,5.3815],['Penanti',100.4649,5.4058],['Alma',100.4815,5.3334],
 ["Cherok To'kun",100.4886,5.3462],['Seberang Jaya',100.4025,5.3950],['Perai',100.3822,5.3871],['Juru',100.4363,5.3431],
 ['Tanah Liat',100.4634,5.3840],['Bukit Minyak',100.4523,5.3046],['Permatang Pasir',100.4373,5.4178],
 // Seberang Perai Selatan
 ['Nibong Tebal',100.4785,5.1701],['Bukit Tambun',100.4621,5.2726],['Sungai Bakap',100.4962,5.2235],['Sungai Acheh',100.4210,5.1468],
 ['Simpang Ampat',100.4766,5.2817],['Sungai Jawi',100.4919,5.1988],['Tasek',100.5202,5.2841],['Changkat',100.4691,5.2020],
 ['Bandar Cassia',100.4396,5.2441],['Valdor',100.4927,5.2399],['Batu Kawan',100.4305,5.2626],['Sungai Duri',100.5301,5.2090],
 ['Eco Horizon',100.4454,5.2380],
];
