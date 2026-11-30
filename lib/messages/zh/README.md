# Simplified Chinese (Malaysia) style guide

Readers are Malaysian Chinese home buyers in Penang. Write the way a good local property site or a 星洲日报 /
光华日报 property column would, not the way a translation tool would. Translate the meaning, then rewrite it until it
sounds like it was written in Chinese first.

## Voice
- Friendly and direct, addressed with **你** (not 您), consistent across the site.
- Short sentences. Cut words the Chinese doesn't need: drop most 的, 您的/你的 chains, 一个, 进行, 被 passives and
  "对于……来说".
- Don't mirror English sentence order. "Compare walking routes, parking and building access when you shortlist a home"
  → 筛选房子时，可比较步行路线、停车位和出入是否方便。 (condition first, then action).
- Headlines can be punchier than the English; keep the idea, not the wording. Wordplay that doesn't survive gets a
  plain, natural line instead.
- Full-width punctuation in Chinese text: ，。：；？！、（） and 「」 only if quotes are needed. Keep numbers, RM, %, and
  units as half-width ASCII: RM450,000、4%、30 年.
- Put a space between Chinese and Latin words or numbers only where it aids reading of names (e.g. Hauszy 顾问); never
  around RM amounts inside a sentence (首付RM45,000 or 首付 RM45,000 are both fine — pick the second form for clarity).
- Never leave English and Chinese mixed in one phrase unless the English is a name, an abbreviation people actually
  use (DSR, SPA, MOT, REN, VP, ROI, GPS), or a brand.

## Glossary (use these exact terms)
| English | 中文 |
|---|---|
| property / properties | 房产 |
| project (development) | 项目 |
| new launch | 新盘 |
| developer | 发展商 |
| listing(s) | 房产项目 (in UI lists) |
| condominium / condo | 公寓 |
| serviced apartment / residence | 服务式公寓 |
| terrace house | 排屋 |
| semi-detached | 半独立式洋房 |
| bungalow / detached | 独立式洋房 |
| landed home | 有地住宅 |
| shop lot / shop office | 店屋 |
| commercial / industrial | 商业 / 工业 |
| freehold | 永久地契 |
| leasehold | 租赁地契 (99 years → 99 年租赁地契) |
| tenure | 地契 |
| title (residential / commercial) | 地契类别（住宅 / 商业） |
| under construction | 建筑中 |
| completed | 已竣工 |
| VP / vacant possession | 交屋 (keep "VP" in brackets once if useful) |
| estimated VP Q4 2027 | 预计 2027 年第四季交屋 |
| layout / unit type | 户型 |
| floor plan | 户型图 |
| built-up size | 建筑面积 |
| sq ft / sqft | 平方尺 |
| psf / per sq ft | 每平方尺 |
| bedroom / bathroom | 房 / 浴室；counts: 3 房 2 浴 |
| car park | 停车位 |
| facilities | 设施 |
| lift | 电梯 |
| tower / block | 栋 |
| floor / storey | 层 |
| units per floor | 每层单位 |
| total units | 总单位数 |
| maintenance fee | 管理费 |
| sinking fund | 维修基金 |
| listed / advertised price | 标价 |
| from RM… / up to RM… | RM… 起 / 最高 RM… |
| price range | 价格范围 |
| down payment | 首付 |
| loan / housing loan | 贷款 / 房屋贷款 |
| margin of financing | 贷款成数 |
| loan tenure | 贷款年限 |
| interest rate | 利率 |
| monthly instalment | 每月供款 |
| DSR | 偿债比率（DSR） |
| net income | 净收入 |
| stamp duty | 印花税 |
| legal fees | 律师费 |
| SPA (sale and purchase agreement) | 买卖合约（SPA） |
| MOT (memorandum of transfer) | 产业转让书（MOT） |
| loan agreement | 贷款合约 |
| booking fee | 订金 |
| rental yield / net yield | 租金回报率 / 净回报率 |
| cash flow | 现金流 |
| ROI | 投资回报率（ROI） |
| viewing / book a viewing | 看房 / 预约看房 |
| enquiry / enquire | 询问 / 咨询 |
| shortlist | 筛选 / 心仪名单 |
| real estate negotiator (REN) | 房地产经纪（REN） |
| agency | 中介公司 |
| buyer guide | 购房指南 |
| first-time buyer | 首购族 |
| Penang Island / Seberang Perai (mainland) | 槟岛 / 威省 |
| George Town, Butterworth, Bukit Mertajam, Batu Kawan, Bayan Lepas, Gelugor, Jelutong, Air Itam, Tanjung Bungah, Batu Ferringhi, Pulau Tikus, KOMTAR, Penang Hill | 乔治市、北海、大山脚、峇都加湾、峇六拜、牛汝莪、日落洞、亚依淡、丹绒武雅、峇都丁宜、浮罗池滑、光大、升旗山 |

Other place names: if you are not certain of the established Malaysian Chinese name, keep the Malay name.

## What not to translate
- Anything that comes from the database (project names, headlines, summaries, unit names, facilities, FAQs written in
  admin, guide articles, the About text). Only text written in the code is translated.
- Brand names (Hauszy, WhatsApp, Google, YouTube), URLs, email addresses, RM amounts and numbers.
- The "hauszy" wordmark. (The giant hero word "Penang" IS translated: 槟城.)

## Mechanics
- Keys are the exact English text. If you change the English, update its key, or the string falls back to English.
- Placeholders: `t('Page {page} of {total}',{page,total})` → `'第 {page} 页，共 {total} 页'`. Keep every `{name}` in
  the Chinese, in whatever order reads naturally.
- Plurals: English often needs `1 bedroom` / `2 bedrooms`; Chinese doesn't. Map both keys to the same Chinese.
