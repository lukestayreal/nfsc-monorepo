# Traditional Chinese (zh-hant) guide

Without a hand-written zh-hant post the site converts the Simplified one with
OpenCC (`cn` → `tw`, characters only). That conversion made visible mistakes
(先生发出 → 先生**髮**出, 吴征 → 吳**徵**) and keeps mainland vocabulary, so the
posts and category titles have hand-proofread zh-hant versions in Sanity.
Hand-written zh-hant documents win over the conversion (`hant.server.ts`).

## Standard

- **Taiwan written Chinese** (書面語, 台灣用語). Not Cantonese: no 粵語白話.
- Source: the Simplified Chinese post. Same meaning, same claims, same
  attribution; only script, vocabulary and punctuation change.
- Quotes `「」` (nested `『』`), publication titles in `《》`.
- Slug: the same as the Simplified post, so existing /zh-hant URLs stay.

## Vocabulary

| Simplified (mainland) | Converted (OpenCC) | Taiwan usage |
|---|---|---|
| 发出 | 髮出 ❌ | 發出 |
| 吴征 | 吳徵 ❌ | 吳征 |
| 计划 | 計劃 | 計畫 |
| 一揽子 | 一攬子 | 一籃子 |
| 数字化人民币 | 數字化人民幣 | 數位人民幣 |
| 硫酸羟氯喹 | 硫酸羥氯喹 | 硫酸羥氯奎寧 |
| 福奇 | 福奇 | 佛奇 |
| 致辞 | 致辭 | 致詞 |
| 华尔街日报 | 華爾街日報 | 《華爾街日報》 |
| 百余FBI | 百餘FBI | 百餘名FBI探員 |
| 美东早上 | 美東早上 | 美東時間早上 |
| “…” | “…” | 「…」 |

Kept as they are (already Taiwan usage or proper names): 川普、海湖莊園、
國際刑警組織、紅色/藍色通緝令、美國之音、華為、雪梨酒店、新冠病毒、
朱利安尼、納瓦羅、喜聯儲、喜幣、爆料革命、新中國聯邦。
