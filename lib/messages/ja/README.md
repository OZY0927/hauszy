# Japanese style guide

Readers are Japanese speakers looking at Penang property: buyers and investors in Japan, Japanese families relocating
to Penang (MM2H, international schools, retirement), and Japanese agents. Write the way a good Japanese overseas
property or relocation site would, not the way a translation tool would. Translate the meaning, then rewrite it
until it reads as if it were written in Japanese first.

## Voice
- Polite **です・ます調** throughout, including the privacy and terms pages. Avoid overly stiff keigo (させていただきます
  chains): 丁寧だが簡潔に.
- Labels, buttons, table headings and eyebrow text are short noun phrases: ローン計算機, お問い合わせ, 間取り図を見る.
- Don't address the reader as あなた. Leave the subject out, as Japanese naturally does.
- Short sentences. Avoid translationese: drop needless それ／その, ～することができます (use ～できます), and ～に関して chains.
- Don't mirror English word order. Japanese is SOV: put the condition first, then the action.
- Headlines may be punchier than the English. Keep the idea, not the wording.
- Full-width Japanese punctuation: 、。「」（）？！ and ・ between foreign words (バトゥ・フェリンギ). Keep numbers, RM, %,
  and units half-width: RM450,000、4%、30年.
- No spaces between Japanese and Latin words or numbers (ペナンのBukit Mertajamにある). Keep only the spaces that are part
  of a Latin name itself.
- English stays only for names, brands (Hauszy, WhatsApp, Google) and abbreviations people really use (DSR, SPA, MOT,
  REN, VP, ROI, GPS). Put the Japanese term first with the abbreviation in brackets the first time it is useful:
  返済比率（DSR）.

## Glossary (use these exact terms)
| English | 日本語 |
|---|---|
| property / properties | 不動産 |
| project (development) | プロジェクト |
| new launch | 新築分譲 |
| developer | デベロッパー |
| listing(s) | 物件 |
| condominium / condo | コンドミニアム |
| serviced apartment / residence | サービスアパートメント |
| terrace house | テラスハウス |
| semi-detached | セミデタッチドハウス |
| bungalow / detached | 一戸建て（バンガロー） |
| landed home | 土地付き住宅 |
| shop lot / shop office | ショップハウス |
| commercial / industrial | 商業用 / 工業用 |
| freehold | フリーホールド（永久所有権） |
| leasehold | リースホールド（期限付き所有権）; 99 years → 99年リースホールド |
| tenure | 所有権の種類 |
| title (residential / commercial) | 土地用途（住宅用 / 商業用） |
| under construction | 建設中 |
| completed | 完成済み |
| VP / vacant possession | 引き渡し（VP） |
| estimated VP Q4 2027 | 2027年第4四半期引き渡し予定 |
| layout / unit type | 間取りタイプ |
| floor plan | 間取り図 |
| built-up size | 専有面積 |
| sq ft / sqft | 平方フィート |
| psf / per sq ft | 1平方フィートあたり |
| bedroom / bathroom | 寝室 / バスルーム; counts: 寝室3・バスルーム2 |
| car park | 駐車場 |
| facilities | 共用施設 |
| lift | エレベーター |
| tower / block | 棟 |
| floor / storey | 階 |
| units per floor | 各階の戸数 |
| total units | 総戸数 |
| maintenance fee | 管理費 |
| sinking fund | 修繕積立金 |
| listed / advertised price | 掲載価格 |
| from RM… / up to RM… | RM…〜 / 最大RM… |
| price range | 価格帯 |
| down payment | 頭金 |
| loan / housing loan | ローン / 住宅ローン |
| margin of financing | 融資比率 |
| loan tenure | 返済期間 |
| interest rate | 金利 |
| monthly instalment | 毎月の返済額 |
| DSR | 返済比率（DSR） |
| net income | 手取り収入 |
| stamp duty | 印紙税 |
| legal fees | 弁護士費用 |
| SPA (sale and purchase agreement) | 売買契約書（SPA） |
| MOT (memorandum of transfer) | 所有権移転証書（MOT） |
| loan agreement | ローン契約書 |
| booking fee | 予約金 |
| rental yield / gross yield / net yield | 賃貸利回り / 表面利回り / 実質利回り |
| cash flow | キャッシュフロー |
| ROI | 投資利益率（ROI） |
| viewing / book a viewing | 内覧 / 内覧予約 |
| enquiry / enquire | お問い合わせ / 問い合わせる |
| shortlist | お気に入りリスト |
| real estate negotiator (REN) | 不動産エージェント（REN） |
| agency | 不動産会社 |
| buyer guide | 購入ガイド |
| first-time buyer | 初めて住宅を購入する方 |
| local buyer / foreign buyer | 現地の購入者 / 外国人購入者 |
| Penang | ペナン |
| Penang Island | ペナン島 |
| Seberang Perai (the mainland) | ペナン本土側（Seberang Perai） |
| George Town, Butterworth, Penang Hill, Batu Ferringhi, Gurney Drive | ジョージタウン、バターワース、ペナン・ヒル、バトゥ・フェリンギ、ガーニー・ドライブ |
| Malaysia, Kuala Lumpur | マレーシア、クアラルンプール |

Other place names (Bukit Mertajam, Batu Kawan, Bayan Lepas, Jelutong …): keep the Malay spelling in Latin letters.
They have no established Japanese form, and the Latin spelling is what Japanese readers will see on maps and signs.

## What not to translate
- Anything that comes from the database (project names, headlines, summaries, unit names, facilities, FAQs written in
  admin, guide articles, the About text). Only text written in the code is translated.
- Brand names (Hauszy, WhatsApp, Google, YouTube), URLs, email addresses, RM amounts and numbers.
- The "hauszy" wordmark. (The giant hero word "Penang" IS translated: ペナン.)

## Mechanics
- Keys are the exact English text. If you change the English, update its key, or the string falls back to English.
- Placeholders: `t('Page {page} of {total}',{page,total})` → `'{page} / {total}ページ'`. Keep every `{name}` in the
  Japanese, in whatever order reads naturally.
- Plurals: English often needs `1 bedroom` / `2 bedrooms`; Japanese doesn't. Map both keys to the same Japanese.
- Some keys are halves of one phrase that the code shows on two lines (a heading's first and second line, or text
  either side of a number or link). Read how the code joins them, then translate both halves so the joined result
  reads naturally in Japanese. A half may be an empty string only when Japanese word order folds it into the other
  half; tests/i18n.test.js lists every key that is allowed to be blank.
- The page has no word spaces in Japanese (`space:''` in lib/i18n.js), so pieces the code joins are joined directly.
