# Spanish (es) translation guide

How the Spanish posts and category titles in Sanity were translated, so new
posts stay consistent.

## Source and fidelity

- Translate from the **English** version (the fullest text), checked against
  the **Chinese** original for names, dates and meaning.
- Faithful translation: keep every claim as the source states it and who it
  is attributed to ("reveló", "denunció"). No softening, no added context.
- Keep each field's role: title short, excerpt and body as in English. Where
  English adds a date to the body only, do the same.

## Style

- Neutral international Spanish (no regionalisms, no voseo).
- Dates: `el 10 de enero de 2015` (lower-case month).
- Money: Spanish *billón* = 10¹², so English "billion" is **millones**:
  `$4.2 billion` → `4200 millones de dólares`, `$13 billion` →
  `13 000 millones de dólares` (RAE: no separator in 4 digits, space in 5+).
- Quotes: curly `“ ”`, as in the English posts.
- COVID-19 is feminine: `la COVID-19`.
- Title case: Spanish sentence case (only the first word and proper nouns
  capitalised).

## Glossary

| English | Chinese | Spanish |
|---|---|---|
| Mr. Miles Guo (Guo Wengui) | 郭文贵先生 | el Sr. Miles Guo (Guo Wengui); later `el Sr. Guo` |
| Miles Guo (in titles) | 郭文贵 | Miles Guo |
| CCP | 中共 | el PCCh |
| New Federal State of China (NFSC) | 新中国联邦 | Nuevo Estado Federal de China (NFSC) |
| Whistleblower Movement | 爆料革命 | Movimiento de Denuncia |
| Himalaya Exchange & Coin | 喜联储 & 喜币 | Himalaya Exchange y Himalaya Coin |
| Covid-19 Virus & Vaccine | 新冠病毒 & 疫苗 | Virus y vacuna de la COVID-19 |
| new coronavirus | 新冠病毒 | el nuevo coronavirus |
| CCP virus / Fauci pandemic | 中共病毒 / 福奇大流行 | el virus del PCCh / la pandemia de Fauci |
| 1989•64 student movement | 89•64学生运动 | el movimiento estudiantil del 4 de junio de 1989 |
| Qingfeng Detention Center | 清丰看守所 | el Centro de Detención de Qingfeng |
| Interpol red / blue notice | 红色 / 蓝色通缉令 | notificación roja / azul de Interpol |
| Voice of America (VOA) | 美国之音 | la Voz de América (VOA) |
| 4/19 Broadcast Cut | 4·19断播门 | el “Corte del 19 de abril” |
| Wall Street Journal | 华尔街日报 | The Wall Street Journal |
| double agent | 双面间谍 | agente doble |
| Hong Kong judicial authorities | 香港司法当局 | las autoridades judiciales de Hong Kong |
| Dalian Court | 大连法院 | el Tribunal de Dalian |
| Wuhan bio lab | 武汉（军方）实验室 | el laboratorio biológico de Wuhan |
| biological weapon | 生化武器 | arma biológica |
| hydroxychloroquine sulfate | 硫酸羟氯喹 | el sulfato de hidroxicloroquina |
| artemisinin | 青蒿素 | la artemisinina |
| digital RMB | 数字化人民币 | el yuan digital |
| Sherry-Netherland Hotel | 雪梨酒店 | el hotel Sherry-Netherland |
| FBI agents | FBI | agentes del FBI |
| Xi Jinping, CCP General Secretary | 习近平 | el secretario general del PCCh, Xi Jinping |
| President Trump | 川普总统 | el presidente Trump |

People keep their usual Latin-script names: Wang Qishan, Wu Zheng, Steve
Bannon, Rudy Giuliani, Peter Navarro. GTV, Mar-a-Lago and Huawei stay as is.

## How the documents are stored

- One `post` document per language, `language: "es"`, same `slug` as the
  English post, and the English post's non-text fields copied over
  (`mainImage`, `categories`, `publishedAt`, `happenedAt`,
  `happenedAtPrecision`, `isFeatured`).
- The post is linked to its siblings by adding an `es` entry to the group's
  `translation.metadata` document (same shape as the other languages).
- Category titles: add an `es` item to the category's `title` array.
