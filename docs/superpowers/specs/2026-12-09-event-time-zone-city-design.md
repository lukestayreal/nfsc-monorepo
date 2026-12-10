# Event time zone and city — design

## Intent

Some events have a known place and a known local time. Readers should see
them the way the record states them: "6月4日 13:24 纽约时间 · 纽约", not a
UTC date that can be a day off (NFSC was founded on June 4 New York time,
which is already June 5 in Beijing; the site showed one event as 6/17 while
its title says 6/16).

## Decided with the maintainer

- Two independent, optional fields on `post`, each a fixed list:
  - **time zone** — 纽约时间 / 北京时间 / 台湾时间 / 香港时间 (keys
    newYork/beijing/taipei/hongKong → IANA `America/New_York`,
    `Asia/Shanghai`, `Asia/Taipei`, `Asia/Hong_Kong`; DST handled).
    香港时间 has the same offset as 北京时间; it exists so Hong Kong events
    read "香港时间 · 香港".
  - **city** — 纽约, 华盛顿, 北京, 台北, 香港.
  They do not have to match (an event in Washington shown in New York time).
- Labels for both live in the web app's six message files, so editors pick
  from a list and never type translations.
- The precision list gets a "time" option. The hour:minute is shown only
  when precision is "time"; existing times look like editor defaults.
- With a time zone set, the displayed date (and year grouping and in-year
  sort) uses that zone's local date. Without one, UTC as today.
- Shown on the timeline card meta row and the article header.

## Approaches considered

1. **Fixed lists, labels in code** — chosen. Consistent across languages,
   editors only choose; adding a city is a small code change.
2. Any IANA zone plus a hand-typed label per document — flexible, but each
   language document must be filled separately and wording drifts.
3. Free text ("15:41 纽约时间") — trivial, but cannot fix the off-by-a-day
   date and is unstructured.

## Calls made (builder's, not the maintainer's)

- The event instant stays `publishedAt` (what the site already sorts and
  shows); `happenedAt` is unused by the web app and missing on 4 posts. The
  existing `happenedAtPrecision` field carries the new "time" option.
- dayjs `timezone` plugin for conversion (Node and browsers both ship ICU).
- Field names: `timeZone`, `city`. Both store short keys (`newYork`, …);
  the web app maps time-zone keys to IANA names and both to labels.

## Non-goals

Venue field ("海湖庄园"), map, filtering by city, honoring year/month
precision, backfilling existing posts (maintainer fills them in Studio).
