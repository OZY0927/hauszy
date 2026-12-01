# Korean style guide

Readers are Korean speakers looking at Penang property: buyers and investors in Korea, Koreans living in Malaysia
(including MM2H and school-age families), and Korean agents. Write the way a good Korean property or relocation site
would, not the way a translation tool would. Translate the meaning, then rewrite it until it reads as if it were
written in Korean first.

## Voice
- Friendly and polite **해요체** for UI copy and explanations (e.g. 확인해 보세요, 알려 드려요). Legal pages
  (privacy, terms) use **합니다체**.
- Labels, buttons, table headings and eyebrow text are short noun phrases: 대출 계산기, 문의하기, 평면도 보기.
- Don't address the reader with 당신. Leave the subject out, as Korean naturally does.
- Short sentences. Avoid translationese: drop 그것, 우리의 chains, ~에 대하여, ~되어지다 double passives and needless 들.
- Don't mirror English word order. Korean is SOV: put the condition first, then the action.
- Headlines may be punchier than the English. Keep the idea, not the wording.
- Spacing (띄어쓰기) follows standard Korean rules. Korean uses half-width punctuation: . , ? ! ( ) and “ ” for
  quotes. Keep numbers, RM, %, and units half-width: RM450,000, 4%, 30년.
- English stays only for names, brands (Hauszy, WhatsApp, Google) and abbreviations people really use (DSR, SPA,
  MOT, REN, VP, ROI, GPS). Put the Korean term first with the abbreviation in brackets the first time it is useful:
  총부채상환비율(DSR).

## Glossary (use these exact terms)
| English | 한국어 |
|---|---|
| property / properties | 부동산 |
| project (development) | 프로젝트 |
| new launch | 신규 분양 |
| developer | 개발사 |
| listing(s) | 매물 (in UI lists: 부동산 프로젝트) |
| condominium / condo | 콘도 |
| serviced apartment / residence | 서비스드 아파트 |
| terrace house | 테라스 하우스 |
| semi-detached | 세미디태치드 주택 |
| bungalow / detached | 단독주택(방갈로) |
| landed home | 토지 포함 주택 |
| shop lot / shop office | 숍하우스 |
| commercial / industrial | 상업용 / 산업용 |
| freehold | 프리홀드(영구 소유) |
| leasehold | 리스홀드(기한부 소유); 99 years → 99년 리스홀드 |
| tenure | 소유 형태 |
| title (residential / commercial) | 토지 용도(주거용 / 상업용) |
| under construction | 공사 중 |
| completed | 준공 완료 |
| VP / vacant possession | 입주(VP) |
| estimated VP Q4 2027 | 2027년 4분기 입주 예정 |
| layout / unit type | 평면 타입 |
| floor plan | 평면도 |
| built-up size | 실면적 |
| sq ft / sqft | 평방피트 |
| psf / per sq ft | 평방피트당 |
| bedroom / bathroom | 침실 / 욕실; counts: 침실 3개, 욕실 2개 |
| car park | 주차 공간 |
| facilities | 부대시설 |
| lift | 엘리베이터 |
| tower / block | 동 |
| floor / storey | 층 |
| units per floor | 층당 세대 수 |
| total units | 총 세대 수 |
| maintenance fee | 관리비 |
| sinking fund | 장기수선충당금 |
| listed / advertised price | 표시 가격 |
| from RM… / up to RM… | RM…부터 / 최대 RM… |
| price range | 가격대 |
| down payment | 계약금 |
| loan / housing loan | 대출 / 주택담보대출 |
| margin of financing | 대출 비율 |
| loan tenure | 대출 기간 |
| interest rate | 금리 |
| monthly instalment | 월 상환액 |
| DSR | 총부채상환비율(DSR) |
| net income | 순소득 |
| stamp duty | 인지세 |
| legal fees | 법률 비용 |
| SPA (sale and purchase agreement) | 매매계약서(SPA) |
| MOT (memorandum of transfer) | 소유권 이전 증서(MOT) |
| loan agreement | 대출 계약서 |
| booking fee | 예약금 |
| rental yield / net yield | 임대 수익률 / 순수익률 |
| cash flow | 현금 흐름 |
| ROI | 투자수익률(ROI) |
| viewing / book a viewing | 방문 / 방문 예약 |
| enquiry / enquire | 문의 / 문의하기 |
| shortlist | 관심 목록 |
| real estate negotiator (REN) | 부동산 중개인(REN) |
| agency | 중개 회사 |
| buyer guide | 구매 가이드 |
| first-time buyer | 생애 첫 주택 구매자 |
| local buyer / foreign buyer | 현지인 구매자 / 외국인 구매자 |
| Penang | 페낭 |
| Penang Island | 페낭섬 |
| Seberang Perai (the mainland) | 세베랑 페라이(페낭 본토) |
| George Town, Butterworth, Penang Hill, Batu Ferringhi, Gurney Drive | 조지타운, 버터워스, 페낭 힐, 바투 페링기, 거니 드라이브 |
| Malaysia, Kuala Lumpur | 말레이시아, 쿠알라룸푸르 |

Other place names (Bukit Mertajam, Batu Kawan, Bayan Lepas, Jelutong …): keep the Malay spelling in Latin letters.
They have no established Korean form, and the Latin spelling is what Korean readers will see on maps and signs.

## What not to translate
- Anything that comes from the database (project names, headlines, summaries, unit names, facilities, FAQs written in
  admin, guide articles, the About text). Only text written in the code is translated.
- Brand names (Hauszy, WhatsApp, Google, YouTube), URLs, email addresses, RM amounts and numbers.
- The "hauszy" wordmark. (The giant hero word "Penang" IS translated: 페낭.)

## Mechanics
- Keys are the exact English text. If you change the English, update its key, or the string falls back to English.
- Placeholders: `t('Page {page} of {total}',{page,total})` → `'{total}페이지 중 {page}페이지'`. Keep every `{name}` in
  the Korean, in whatever order reads naturally.
- Plurals: English often needs `1 bedroom` / `2 bedrooms`; Korean doesn't. Map both keys to the same Korean.
- Some keys are halves of one phrase that the code shows on two lines (a heading's first and second line, or text
  either side of a number or link). Read how the code joins them, then translate both halves so the joined result
  reads naturally in Korean. A half may be an empty string only when Korean word order folds it into the other half;
  tests/i18n.test.js lists every key that is allowed to be blank.
