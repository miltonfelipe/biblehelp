# Bible Timeline Studio

An IDE-style, bilingual (English / Português) timeline of biblical lifespans from Adam to the return from exile.
It compares three textual traditions — the Hebrew (Masoretic) text, the Greek Septuagint and the
Samaritan Pentateuch — and shows who was alive in any year, before and after the Flood.

## Using it

| Area | What it does |
|---|---|
| **Explorer** (left) | Books → folders → people, with checkboxes. Tick a book to add everyone in it, or pick people one by one. Quick selections: Everyone, Before the Flood, Flood to Joseph, Exodus to Solomon, Judges, Divided kingdom, Prophets, Foreign kings, Exile and return, People only. Filter box searches names in both languages. |
| **Settings** (left, sliders icon) | Text (Hebrew / Septuagint / Samaritan), the Ex 12:40 reading of the 430 years, time axis, language. |
| **Timeline** tab | One bar per selected person or period, the Flood line, event markers, a year cursor (slider, ±1 year, previous/next event, play). Zoom with the toolbar or Ctrl + mouse wheel; *Fit* zooms to the selection. Click the axis to move the cursor, a row to inspect it. |
| **Compare texts** tab | Key dates per text, and the selected people drawn three times (one bar per text), aligned on Creation or on the Flood, or as a table with differences highlighted. |
| **Data table** tab | Sortable table of the selection; *Copy as CSV*. |
| **Method** tab | How every date is calculated, with sources. |
| **Inspector** (right) | Dates, father and age at the birth, notes, the person in each text, Bible references (Bible Gateway: KJV / ARC, plus the Greek LXX when the Septuagint is in use), contemporaries. |
| **Bottom panel** | *Alive* in the cursor year, *Events* for the selection, *Notes & problems* (estimated dates, unrecorded deaths, places where the texts disagree). |
| **Status bar** | Click to cycle the text or the Ex 12:40 reading, open the explorer or the problems list, switch language. |
| **Command palette** | `Ctrl K` (or `Ctrl Shift P`): jump to any person, book, event or command. |

Panels can be resized by dragging their edges and hidden from the title bar. Your selection and layout are kept in the browser's local storage.

## Development

```bash
npm install
npm run dev        # local dev server
npm test           # chronology engine tests (Vitest)
npm run build      # type-check + single-file build in dist/index.html
```

`dist/index.html` is fully self-contained (scripts and styles inlined) and can be opened directly or hosted anywhere.

### Layout of the code

```
src/
  types.ts              shared types
  data/                 people, events, notes, books, method text (all bilingual)
  engine/chronology.ts  computes every date for a text and an Ex 12:40 reading
  engine/events.ts      resolves events for a text and a selection
  engine/problems.ts    notes & problems for the selection
  state.ts              app state, persistence, derived chronologies
  i18n.ts               interface strings (EN / PT)
  ui/                   shell (title bar, tabs, status bar, palette, splitters),
                        explorer + settings, timeline, compare/table/method views,
                        inspector + bottom panel
tests/chronology.test.ts
```

### Adding a person

Genesis people go in `GENESIS` (`src/data/people.ts`) with the father (`f`), the father's age at
the birth (`fa`) and the lifespan (`life`); give `{ mt, lxx, sp }` where the texts differ.
Later people go in `LATER` as offsets from an anchor (`EG` Jacob enters Egypt, `E` the Exodus,
`T` the temple begun, `R` Solomon's accession, `K` the kingdom divides). Kings are in
`src/data/kings.ts`, with their reign in Thiele's years BC and the age at accession where it is given.
The kings of Assyria, Babylon, Egypt, Aram, Moab, Edom, Ammon, Philistia and Tyre are in `src/data/empires.ts`. The Persian kings and the leaders of the return are in `src/data/persia.ts`. Prophets are in `src/data/prophets.ts`, with the first and last dated year of each ministry. Set `book` (and `group` for a folder inside the
book) so the explorer lists them, add an optional note in `src/data/notes.ts` and events in
`src/data/events.ts`, then run `npm test`.

## Sources

- Hebrew (Masoretic) text, as translated by the KJV and the ARC.
- Septuagint: the Greek text on Midvash (`midvash.com/lxx`). Where Greek editions differ (Gen 5:25, 11:13, 11:17, 11:24) the Midvash readings are used and the alternatives are noted.
- Samaritan Pentateuch: the comparison table in Wikipedia's "Genealogies of Genesis".
- Kings of Judah and Israel: reign lengths and ages from Kings and Chronicles, dated with Edwin R. Thiele's reconstruction (*The Mysterious Numbers of the Hebrew Kings*), counted from Solomon's death.
- Kings of Assyria and Babylon: Assyrian eponym lists and the Babylonian Chronicles (the same records that fix Thiele's dates). Pharaohs: only those named in the Bible, with standard Egyptological dates (less certain before about 690 BC). Kings of Aram: worked out from Kings and Assyrian records; approximate. Moab and Edom: Mesha from Kings (and the Mesha Stele); Balak and Eglon by the Exodus anchor; approximate. Ammon and Philistia: no reign lengths are given, so only the years each king is shown acting; approximate. Tyre: the Tyrian king list quoted by Josephus (*Against Apion* 1.117-126).
- Persian kings: standard dates from Babylonian and Persian records (Cyrus takes Babylon in 539 BC); Ezra, Nehemiah, Esther, Haggai and Zechariah are dated by their regnal years.
- Judges: the stated years of each oppression, rest and judge, with some periods overlapping so they fit 1 Kgs 6:1 (see `src/data/judges.ts`); all approximate.
- Prophets: the dated part of each ministry, from the superscriptions and dated oracles; undated books are placed by their contents and marked "~".
- Joshua, Eli and Samuel are placed by stated assumptions; they are marked "~" and explained in their notes.
