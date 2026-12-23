# Thai style guide

Readers are Thai speakers looking at Penang property: buyers and investors in Thailand (many already familiar with
Malaysian property through MM2H or schooling), Thais living in the north of Malaysia, and Thai agents. Write the way a
good Thai property or relocation site would, not the way a translation tool would. Translate the meaning, then rewrite
it until it reads as if it were written in Thai first.

## Voice
- Polite, warm and plain. Use the neutral polite register of Thai property portals; avoid ครับ/ค่ะ in UI copy. The only
  exception is the pre-filled WhatsApp message, which is the reader speaking, so it uses ค่ะ/ครับ.
- Legal pages (privacy, terms) use a formal register: ข้อมูลของคุณ, เรา, "โปรด…".
- Labels, buttons, table headings and eyebrow text are short noun or verb phrases: คำนวณสินเชื่อ, สอบถาม, ดูแปลนห้อง.
- Use คุณ only where Thai needs a subject; usually leave it out.
- Thai has no full stop. End sentences without punctuation and separate sentences or clauses with one space. Keep "?"
  on questions (the FAQ cards and headlines), as Thai websites do. LOCALES.th has `stop:''` for this.
- Keep numbers, RM, % and units with a space: RM450,000, 4%, 30 ปี, 900 ตร.ฟุต. Use Arabic numerals, not Thai numerals.
- Dates are Gregorian (2026, not 2569): `dateLocale` is `th-TH-u-ca-gregory`, so they match years in project data.
- Times use the 24-hour clock where we write them (9:00 ถึง 18:30 น.). The viewing picker only knows am/pm, so
  "{time} am / pm" become ช่วงเช้า / ช่วงบ่าย {time} น.
- If a word is translated, don't add the English beside it (no อัตราส่วนภาระหนี้ต่อรายได้ (DSR)). Keep only names with no
  Thai form, brands and the RM currency unit in Latin letters.
- Headings may be punchier than the English. Keep the idea, not the wording. Two-line headings are two keys: write each
  half so the pair reads naturally top to bottom.

## Glossary (use these exact terms)
| English | ไทย |
|---|---|
| property / properties | อสังหาริมทรัพย์ (short: อสังหาฯ) |
| project (development) | โครงการ |
| new launch | โครงการเปิดตัวใหม่ / เปิดตัวใหม่ |
| developer | ผู้พัฒนาโครงการ (short: ผู้พัฒนา) |
| listing(s) | โครงการ / รายการ |
| condominium / condo | คอนโดมิเนียม / คอนโด |
| serviced apartment / residence | เซอร์วิสอพาร์ตเมนต์ / เซอร์วิสเรสซิเดนซ์ |
| terrace house | ทาวน์เฮาส์ |
| semi-detached | บ้านแฝด |
| bungalow / detached | บ้านเดี่ยว |
| landed home | บ้านแนวราบ |
| commercial / industrial | เชิงพาณิชย์ / อุตสาหกรรม |
| freehold | ฟรีโฮลด์ (กรรมสิทธิ์ถาวร) |
| leasehold | ลีสโฮลด์ (สิทธิ์ตามสัญญาเช่า) |
| tenure | ประเภทกรรมสิทธิ์ |
| title (residential / commercial) | ประเภทโฉนด (ที่อยู่อาศัย / เชิงพาณิชย์) |
| strata title | กรรมสิทธิ์ห้องชุด (สตราตา) |
| under construction / completed | กำลังก่อสร้าง / สร้างเสร็จแล้ว |
| VP / vacant possession | ส่งมอบ / การส่งมอบ |
| estimated VP Q4 2027 | คาดว่าส่งมอบไตรมาส 4/2027 |
| layout / unit type | แบบห้อง |
| floor plan | แปลนห้อง |
| built-up size | พื้นที่ใช้สอย |
| sq ft / sqft | ตร.ฟุต |
| psf / per sq ft | ต่อตร.ฟุต |
| bedroom / bathroom | ห้องนอน / ห้องน้ำ |
| car park | ที่จอดรถ |
| facilities | สิ่งอำนวยความสะดวก |
| showroom / show unit | ห้องตัวอย่าง |
| maintenance fee | ค่าส่วนกลาง |
| sinking fund | เงินกองทุนสำรอง |
| listed / advertised price | ราคาที่ประกาศ |
| from RM… / up to RM… | เริ่มต้น RM… / สูงสุด RM… |
| down payment | เงินดาวน์ |
| loan / housing loan | เงินกู้ / สินเชื่อบ้าน |
| margin of financing | สัดส่วนเงินกู้ |
| loan tenure | ระยะเวลากู้ |
| interest rate | อัตราดอกเบี้ย |
| monthly instalment | ค่างวดรายเดือน |
| DSR | อัตราส่วนภาระหนี้ต่อรายได้ (short: อัตราภาระหนี้) |
| net income | รายได้สุทธิ |
| stamp duty | อากรแสตมป์ |
| legal fees | ค่าทนายความ |
| SPA (sale and purchase agreement) | สัญญาจะซื้อจะขาย |
| MOT (memorandum of transfer) | หนังสือโอนกรรมสิทธิ์ |
| loan agreement | สัญญากู้ |
| disbursements | ค่าใช้จ่ายเบ็ดเตล็ด |
| booking fee | เงินจอง |
| rental yield (gross / net) | ผลตอบแทนค่าเช่า (ขั้นต้น / สุทธิ) |
| cash flow | กระแสเงินสด |
| ROI | ผลตอบแทนการลงทุน |
| viewing / book a viewing | การเข้าชม / นัดเข้าชม |
| enquiry / enquire | คำถาม, การสอบถาม / สอบถาม |
| shortlist | รายการที่เลือกไว้ / คัดเลือก |
| real estate negotiator (REN), agent | นายหน้าอสังหาริมทรัพย์ / นายหน้า |
| property contact | ผู้ดูแลด้านอสังหาฯ |
| buyer guide | คู่มือผู้ซื้อ |
| first-time buyer | ผู้ซื้อบ้านหลังแรก |
| local buyer / foreign buyer | ผู้ซื้อท้องถิ่น / ผู้ซื้อต่างชาติ |
| Penang | ปีนัง |
| Penang Island | เกาะปีนัง |
| Seberang Perai (the mainland) | เซอเบอรังเปอไร (ฝั่งแผ่นดินใหญ่) |
| George Town | จอร์จทาวน์ |
| Malaysia, Peninsular Malaysia | มาเลเซีย, คาบสมุทรมาเลเซีย |

## Place names
Thai follows the Korean and Japanese rule: only Penang (ปีนัง), Penang Island (เกาะปีนัง), George Town (จอร์จทาวน์) and
Seberang Perai (เซอเบอรังเปอไร, the Royal Institute transliteration of the Malay) are written in Thai, in
`lib/place-names.js` and here. Every other place (Butterworth, Penang Hill, Batu Ferringhi, Bukit Mertajam, Batu Kawan,
Bayan Lepas …) keeps its Malay spelling in Latin letters, so a sentence never mixes the two styles, and readers see the
same spelling as on maps and signs.

## What not to translate
- Anything that comes from the database (project names, headlines, summaries, unit names, facilities, FAQs written in
  admin, guide articles, the About text). Only text written in the code is translated.
- Brand names (Hauszy, WhatsApp, Telegram, Google, PropertyGuru), law references (P.U. (A) 448/2025), URLs, email
  addresses, RM amounts and numbers.
- The "hauszy" wordmark. (The giant hero word "Penang" IS translated: ปีนัง.)

## Mechanics
- Keys are the exact English text. If you change the English, update its key, or the string falls back to English.
- Placeholders: keep every `{name}` and move it wherever Thai word order needs it. Thai joins words without spaces, so
  put a space next to a placeholder only where it holds Latin text or a number (`ดู {name}`, `{count} โครงการ`), and none
  where it holds Thai (`ดู{item}`).
- Plurals: English often needs `1 bedroom` / `2 bedrooms`; Thai doesn't. Map both keys to the same Thai.
- Some keys are halves of one phrase that the code shows on two lines, or fragments the code joins. `answers.js`
  fragments that start with a comma may be a whole extra phrase in Thai. A half may be an empty string only when Thai
  folds it into the other half; tests/i18n.test.js lists every key that is allowed to be blank (for Thai: "a viewing."
  and the decorative "." after a heading).
- Typography: `app/globals.css` gives Thai pages a Thai font list after Manrope, no Latin letter-spacing and taller line
  heights for the stacked vowel and tone marks. Line breaks come from the browser's Thai dictionary; don't insert
  zero-width spaces.
