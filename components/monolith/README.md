# Monolith

The shared pieces of the site's design. Styles live in `app/(site)/monolith.css`; the palette lives in `app/globals.css`.

```tsx
import { Axis, Inscription, MetaBlock, SectionHead, Ledger, LedgerRow, Numbered, Colophon, ContributionCalendar } from "@/components/monolith"
```

All of them are server components except `ContributionCalendar`.

## Rules

- Two typefaces. Cinzel (`var(--caps)`) cuts inscriptions: words only, never numerals, because its 1 is a Roman I. Newsreader (`var(--text)`) sets everything else, including every date and number. Use the `.data` class for a small uppercase line of data. Mono is for code.
- The only ornament is the tessera: the axis, the silver full stop, the mosaic, a single tile as a marker. No gradients, rounded corners or shadows.
- The palette is cold: pearl-white marble by day, silver on graphite by night. Every colour is a cool grey near hue 210. No warm hue, anywhere. The metal reads by value, not by colour: an axis tile and the full stop are cut in two flat faces, `--silver` and `--silver-lit`.
- A vertical axis never meets a horizontal rule. Hairlines belong inside ledgers, not under an axis.
- `<main class="site-main">` is already the 33rem column ("the shaft"). Only a page with a `.slab` goes full width, and then wraps its text in `.shaft`. To widen one page: `.site-main:has(.your-page) { --measure: 44rem }`.
- An anchor with no class inside `.site-main` is a text link and gets the underline. Give an anchor a class to opt out.
- Hover and focus change colour or the underline. Nothing moves.

## Tokens

Night is the default; `:root[data-theme="day"]` overrides it.

| Token | Use |
| --- | --- |
| `--stone` | page |
| `--grain` | the marble: hairline cracks and faint clouding, in several layers. Write it before the colour: `background: var(--grain) var(--stone)` |
| `--ink`, `--ink-2`, `--ink-3` | text, secondary text, large or decorative text only (3:1) |
| `--joint` | hairlines |
| `--silver` | tiles (3:1 on stone) |
| `--silver-lit` | the lit face of an axis tile or the full stop (3:1 on stone) |
| `--silver-text` | accent text, a steel grey (4.5:1 on stone) |
| `--t0` to `--t4` | mosaic levels, from the stone to the strongest value: polished silver by night, graphite by day. Use `--t4`, not `--silver`, for a value that has to stand apart from `--t2` |
| `--measure`, `--gutter`, `--tile`, `--track` | column width, side padding, tile size, Cinzel letterspacing |

The older names (`--bg`, `--fg`, `--fg-2`, `--fg-3`, `--line`, `--line-strong`, `--surface`, `--accent`) map onto these in `app/globals.css`.

## Components

### `Axis`

`<Axis tiles={7} seed="writing" />`

A vertical run of silver tiles, centred. `seed` changes how the tiles are cut. Decorative, hidden from assistive technology.

### `Inscription`

`<Inscription>About me.</Inscription>`

| Prop | Default | |
| --- | --- | --- |
| `children` | | A string. A closing full stop becomes a silver tile. |
| `as` | `"h1"` | `"h1"`, `"h2"` or `"p"` |
| `size` | `"title"` | `"slab"` is the homepage line, sized in `monolith.css` to fit the name. Use it once per page at most. |
| `id` | | |

### `MetaBlock`

`<MetaBlock revised="2026-12-12" status="In progress" confidence="Unbenchmarked" rows={[["Length", "12 min"]]} />`

Labels on the left, values on the right. Every prop is optional. Only state what the data supports.

### `SectionHead`

```tsx
<section aria-labelledby="uses-title">
  <SectionHead id="uses-title">On my desk</SectionHead>
</section>
```

An axis, then a small Cinzel heading. The run is three tiles; pass `tiles={7}` only where a page turns to a new part, as the homepage does at Writing, Projects and Background. `tiles={0}` leaves the axis out (use it for the first section under a title). `as="h3"` for a lower level.

### `Ledger`, `LedgerRow`

```tsx
<Ledger>
  <LedgerRow name="rushort" href="/projects/rushort" note="My Rust URL shortener." data="Rust, Tokio" />
</Ledger>
```

Name on the left, note and a data line on the right; stacked on phones. `note` and `data` take nodes, so they can hold links. Without `href` the name is plain text. `id` sets the row's fragment id.

### `Numbered`

`<Numbered kind="theses" items={[{ key: "sqlite", body: "SQLite is a sound production database." }]} />`

A numbered list with the numerals hung in the margin on wide screens. `kind="questions"` is set smaller; an item's `from` renders as a source line beneath it.

For a numbered list of links (the essay index), see `components/writing.tsx`: `ol.ledger.numbered` with `a.entry` rows.

### `Colophon`

`<Colophon cite={{ title: "About me.", year: 2026, path: "/about" }}>One more line.</Colophon>`

The closing note of a page. Always starts "Set in Cinzel and Newsreader."

### `ContributionCalendar`

`<ContributionCalendar days={days} />` with `days` from `activity()` in `lib/activity`.

The year as a mosaic, one tile per day. A client component: arrow keys, Home and End move through the days and the caption reads the day out.

### `Anchor`

`<Anchor href={href}>` renders `next/link` for a path and a plain `<a>` for anything else.

### `seeded`, `hash`, `tessera`, `lit`

The tile cutter, for any new tessera ornament: `tessera(rand, x, y, pitch, joint, jitter)` returns an SVG path for one hand-cut square. `lit(tile)` returns the upper-left half of that tile, to fill with `--silver-lit`.

## Classes without a component

| Class | Use |
| --- | --- |
| `.slab`, `.slab-face`, `.alias` | the full-height opening of the homepage |
| `.shaft` | the text column, inside a full-width page |
| `.tiled` | a list with a tile for each bullet |
| `.onward` | the row of links that ends a section |
| `.addresses` | a row of contact links |
| `.sincerely`, `.postscript` | the close of the contact form's letter |
| `.stop` | the silver tile on its own, seated on the baseline |
| `.data` | small uppercase data line |

## Copy

`lib/abstracts.ts` holds the editorial data: `corpus` (essays with a permanent `number`, `abstract` and ISO `published`), `employers`, `kind()`, `theses` and `openQuestions`.
