# Malay style guide

Readers are Malaysians who prefer to read in Bahasa Malaysia: local buyers and investors across Malaysia, first-home
buyers checking the stamp-duty relief, and Malay-speaking agents. Write the way a good Malaysian property portal or
bank would write in Malay, not the way a translation tool would, and not in Indonesian. Translate the meaning, then
rewrite it until it reads as if it were written in Malay first.

## Voice
- Friendly and direct, addressing the reader as **anda** (lower case). Legal pages (privacy, terms) use the same words
  in a more formal register: "Sila …", "tertakluk kepada …".
- Labels, buttons, table headings and eyebrow text are short phrases: Kalkulator pinjaman, Tempah lawatan, Lihat pelan
  lantai. Eyebrow text stays in capitals, as in English.
- Use Malaysian spelling and vocabulary (Dewan Bahasa dan Pustaka): baharu, kemas kini, tempah, laman web, e-mel,
  kalkulator, pinjaman perumahan. Avoid Indonesian forms (baru as an adjective is fine in compounds, but not *rumah baru
  dijual*, *pinjaman KPR*, *apartemen*).
- Sentence case for headings and labels; keep Malaysian institutions, laws and documents capitalised
  (Akta Pemajuan Perumahan, Perjanjian Jual Beli, Belanjawan 2027).
- Headlines may be punchier than the English. Keep the idea, not the wording. Two-line headings are two keys: write each
  half so the pair reads naturally top to bottom.
- Numbers, RM, % and units are written as in English Malaysian usage: RM450,000, 4%, 30 tahun, 900 kps.
- If a word is translated, don't add the English beside it. Industry abbreviations Malaysians use in Malay too (SPA,
  MOT, DSR, SST, KWSP, PTPTN, SOHO) stay as they are; spell out the Malay term the first time on a page where it helps
  (Perjanjian Jual Beli (SPA)).

## Glossary (use these exact terms)
| English | Bahasa Melayu |
|---|---|
| property / properties | hartanah |
| project (development) | projek |
| new launch | pelancaran baharu |
| developer | pemaju |
| listing(s) | senarai (hartanah) |
| condominium / condo | kondominium / kondo |
| apartment | pangsapuri |
| serviced apartment / residence | pangsapuri servis / residensi servis |
| terrace house | rumah teres |
| semi-detached | rumah berkembar |
| bungalow / detached | banglo |
| landed home | rumah atas tanah |
| shop lot / shophouse | rumah kedai |
| commercial / industrial | komersial / perindustrian |
| freehold | pegangan bebas |
| leasehold | pegangan pajakan (short: pajakan) |
| tenure | pegangan |
| title (residential / commercial) | hakmilik (kediaman / komersial) |
| strata / individual title | hakmilik strata / hakmilik individu |
| under construction / completed | dalam pembinaan / siap |
| VP / vacant possession | milikan kosong (VP) |
| estimated VP Q4 2027 | anggaran milikan kosong S4 2027 (S = suku tahun) |
| layout / unit type | susun atur |
| floor plan | pelan lantai |
| built-up size | keluasan binaan |
| sq ft / sqft | kaki persegi / kps |
| psf / per sq ft | sekaki persegi |
| bedroom / bathroom | bilik tidur / bilik air |
| car park | tempat letak kereta |
| facilities | kemudahan |
| showroom / show unit | galeri jualan / unit pameran |
| maintenance fee | yuran penyelenggaraan |
| sinking fund | kumpulan wang penjelas |
| listed / advertised price | harga tersenarai / harga yang diiklankan |
| from RM… / up to RM… | dari RM… / hingga RM… |
| down payment | wang pendahuluan |
| loan / housing loan | pinjaman / pinjaman perumahan |
| margin of financing | margin pinjaman |
| loan tenure | tempoh pinjaman |
| interest rate | kadar faedah |
| monthly instalment | ansuran bulanan |
| DSR | nisbah khidmat hutang (DSR) |
| net income | pendapatan bersih |
| EPF | KWSP |
| stamp duty | duti setem |
| legal fees | yuran guaman |
| disbursements | kos pembayaran keluar |
| SPA (sale and purchase agreement) | Perjanjian Jual Beli (SPA) |
| MOT (memorandum of transfer) | MOT (memorandum pindah milik) |
| booking fee | bayaran tempahan |
| rental yield (gross / net) | hasil sewa (kasar / bersih) |
| cash flow | aliran tunai |
| ROI | pulangan pelaburan |
| viewing / book a viewing | lawatan / tempah lawatan |
| enquiry / enquire | pertanyaan / tanya |
| shortlist | senarai pendek |
| real estate negotiator (REN) / property contact | perunding hartanah |
| agent | ejen |
| buyer guide | panduan pembeli |
| first-time buyer | pembeli rumah pertama |
| local buyer / foreign buyer | pembeli tempatan / pembeli asing |
| Penang | Pulau Pinang |
| Penang Island | pulau / Pulau Pinang (the island, as against Seberang Perai) |
| the mainland | tanah besar / Seberang Perai |
| Penang Hill | Bukit Bendera |
| Penang Bridge | Jambatan Pulau Pinang |

## Place names
Malay is the language the admin spellings are already in, so neighbourhoods (Bayan Lepas, Bukit Mertajam, Batu Kawan,
Tanjung Bungah, George Town, Seberang Perai …) stay exactly as written. Only places whose Malay name differs from the
English one are translated, here and in `lib/place-names.js`: Penang → Pulau Pinang, Penang Island → Pulau Pinang
(or "pulau" in a sentence that contrasts it with Seberang Perai), Penang Hill → Bukit Bendera. Kek Lok Si, KOMTAR and
other proper names stay as they are.

## What not to translate
- Anything that comes from the database (project names, headlines, summaries, unit names, facilities, FAQs written in
  admin, guide articles, the About text). Only text written in the code is translated.
- Brand names (Hauszy, WhatsApp, Telegram, Google, PropertyGuru), law references (P.U. (A) 448/2025), URLs, email
  addresses, RM amounts and numbers.
- The "hauszy" wordmark. (The giant hero word "Penang" IS translated: PULAU PINANG, set smaller in
  `app/home-redesign.css` so it stays on one row.)

## Mechanics
- Keys are the exact English text. If you change the English, update its key, or the string falls back to English.
- Placeholders: keep every `{name}`, in whatever order reads naturally.
- Option labels (property type, tenure, title, construction status) are lowercased by the code when they appear inside
  a generated sentence, so templates in `answers.js` can say "projek {type}" or "berstatus {tenure}". A value that may
  start with a capital (a price such as "Dari RM322,200") follows a colon instead.
- Plurals: Malay doesn't inflect, so `1 bedroom` / `2 bedrooms` map to the same text.
- Because Malay is written in Latin letters, some keys are rightly identical to the English (George Town, Status,
  Studio, km). tests/i18n.test.js lists them in `SAME_IN_LANGUAGE`; add a key there only when the Malay really is the
  same word.
- `LOCALES.ms.script` recognises Malay text by common words (yang, dan, untuk, dengan, ialah …) rather than by its
  alphabet, so English admin text on a Malay page is still marked as English.
