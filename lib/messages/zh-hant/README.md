# Traditional Chinese style guide

Readers are Chinese speakers who read traditional characters: buyers and investors in Taiwan and Hong Kong, and
Malaysians who prefer traditional characters. The site is about Malaysian property, so it keeps the terms Malaysian
developers, banks and lawyers use (發展商, 永久地契, 平方尺, 交屋, 買賣合約) and the place names used in Malaysian Chinese
media, written in traditional characters. Write the way a good Chinese-language property site would, not the way a
translation tool would.

## How this dictionary is made
The values started as a character conversion of the Simplified Chinese dictionary (`lib/messages/zh/`), followed by a
fixed list of word changes where Traditional Chinese web writing uses a different word: 資訊 (信息), 資料 (數據), 影片
(視頻), 連結 (鏈接), 設定 (設置), 載入 (加載), 重新整理 (刷新), 搜尋 (搜索), 選單 (菜單), 介面 (界面), 網路 (網絡),
晶片 (芯片), 裝置 (設備), 傳送 (發送), 聯絡 (聯繫), 開啟 (打開), 伺服器 (服務器), 快取 (緩存). Keep 項目 for a property
project (not 專案), 類型 (not 型別) and 文件 for documents (not 檔案). When the Simplified text changes, change the
Traditional text the same way.

## Voice
- Friendly and direct, addressed with **你** (not 您), consistent across the site.
- Short sentences. Cut words the Chinese doesn't need: drop most 的, 您的/你的 chains, 一個, 進行, 被 passives and
  "對於……來說".
- Don't mirror English sentence order. "Compare walking routes, parking and building access when you shortlist a home"
  → 篩選房子時，可比較步行路線、停車位和出入是否方便。 (condition first, then action).
- Headlines can be punchier than the English; keep the idea, not the wording. Wordplay that doesn't survive gets a
  plain, natural line instead.
- Full-width punctuation in Chinese text: ，。：；？！、（） and 「」 only if quotes are needed. Keep numbers, RM, %, and
  units as half-width ASCII: RM450,000、4%、30 年.
- Put a space between Chinese and Latin words or numbers only where it aids reading of names (e.g. Hauszy 顧問); never
  around RM amounts inside a sentence (首付RM45,000 or 首付 RM45,000 are both fine — pick the second form for clarity).
- If a word is translated, don't add the English beside it (no 償債比率（DSR）): use the Chinese term only. Keep only names
  with no Chinese form, brands and the RM currency unit in Latin letters.

## Glossary (use these exact terms)
| English | 中文 |
|---|---|
| property / properties | 房產 |
| project (development) | 項目 |
| new launch | 新盤 |
| developer | 發展商 |
| listing(s) | 房產項目 (in UI lists) |
| condominium / condo | 公寓 |
| serviced apartment / residence | 服務式公寓 |
| terrace house | 排屋 |
| semi-detached | 半獨立式洋房 |
| bungalow / detached | 獨立式洋房 |
| landed home | 有地住宅 |
| shop lot / shop office | 店屋 |
| commercial / industrial | 商業 / 工業 |
| freehold | 永久地契 |
| leasehold | 租賃地契 (99 years → 99 年租賃地契) |
| tenure | 地契 |
| title (residential / commercial) | 地契類別（住宅 / 商業） |
| under construction | 建築中 |
| completed | 已竣工 |
| VP / vacant possession | 交屋 |
| estimated VP Q4 2027 | 預計 2027 年第四季交屋 |
| layout / unit type | 戶型 |
| floor plan | 戶型圖 |
| built-up size | 建築面積 |
| sq ft / sqft | 平方尺 |
| psf / per sq ft | 每平方尺 |
| bedroom / bathroom | 房 / 浴室；counts: 3 房 2 浴 |
| car park | 停車位 |
| facilities | 設施 |
| lift | 電梯 |
| tower / block | 棟 |
| floor / storey | 層 |
| units per floor | 每層單位 |
| total units | 總單位數 |
| maintenance fee | 管理費 |
| sinking fund | 維修基金 |
| listed / advertised price | 標價 |
| from RM… / up to RM… | RM… 起 / 最高 RM… |
| price range | 價格範圍 |
| down payment | 首付 |
| loan / housing loan | 貸款 / 房屋貸款 |
| margin of financing | 貸款成數 |
| loan tenure | 貸款年限 |
| interest rate | 利率 |
| monthly instalment | 每月供款 |
| DSR | 償債比率 |
| net income | 淨收入 |
| stamp duty | 印花稅 |
| legal fees | 律師費 |
| SPA (sale and purchase agreement) | 買賣合約 |
| MOT (memorandum of transfer) | 產業轉讓書 |
| loan agreement | 貸款合約 |
| booking fee | 訂金 |
| rental yield / net yield | 租金回報率 / 淨回報率 |
| cash flow | 現金流 |
| ROI | 投資回報率 |
| viewing / book a viewing | 看房 / 預約看房 |
| enquiry / enquire | 詢問 / 諮詢 |
| shortlist | 篩選 / 心儀名單 |
| real estate negotiator (REN) | 房地產經紀 |
| agency | 中介公司 |
| buyer guide | 購房指南 |
| first-time buyer | 首購族 |
| Penang Island / Seberang Perai (mainland) | 檳島 / 威省 |
| George Town, Butterworth, Bukit Mertajam, Batu Kawan, Bayan Lepas, Gelugor, Jelutong, Air Itam, Tanjung Bungah, Batu Ferringhi, Pulau Tikus, KOMTAR, Penang Hill | 喬治市、北海、大山腳、峇都加灣、峇六拜、牛汝莪、日落洞、亞依淡、丹絨武雅、峇都丁宜、浮羅池滑、光大、升旗山 |

Other place names: if you are not certain of the established Malaysian Chinese name, keep the Malay name.

## What not to translate
- Anything that comes from the database (project names, headlines, summaries, unit names, facilities, FAQs written in
  admin, guide articles, the About text). Only text written in the code is translated.
- Brand names (Hauszy, WhatsApp, Google, YouTube), URLs, email addresses, RM amounts and numbers.
- The "hauszy" wordmark. (The giant hero word "Penang" IS translated: 檳城.)

## Mechanics
- Keys are the exact English text. If you change the English, update its key, or the string falls back to English.
- Placeholders: `t('Page {page} of {total}',{page,total})` → `'第 {page} 頁，共 {total} 頁'`. Keep every `{name}` in
  the Chinese, in whatever order reads naturally.
- Plurals: English often needs `1 bedroom` / `2 bedrooms`; Chinese doesn't. Map both keys to the same Chinese.
