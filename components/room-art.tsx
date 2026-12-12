import "@/app/(site)/room-art.css"

const handheld = [0x0c221e, 0x286352, 0x6fa765, 0xadd769, 0xf0f8ae]
const print = [0x1b1527, 0x513047, 0xbd4c39, 0xec9650, 0xffe1a4]

// The night scene has most of its detail in the lowest quarter of the
// luminance range. Give those shadows more ink levels than in daylight.
function paletteFilter(id: string, colors: number[], bands: number[]) {
  const levels = colors.flatMap((color, i) => Array(bands[i]).fill(color))
  const channel = (shift: number) =>
    levels.map(color => (((color >> shift) & 255) / 255).toFixed(3)).join(" ")

  return (
    <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
      <feColorMatrix values="
        .275 .54 .185 0 0
        .275 .54 .185 0 0
        .275 .54 .185 0 0
        0    0   0    1 0"
      />
      <feComponentTransfer>
        <feFuncR type="discrete" tableValues={channel(16)} />
        <feFuncG type="discrete" tableValues={channel(8)} />
        <feFuncB type="discrete" tableValues={channel(0)} />
      </feComponentTransfer>
    </filter>
  )
}

const filters = (
  <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
    <defs>
      {paletteFilter("pocket-night", handheld, [2, 2, 2, 3, 7])}
      {paletteFilter("pocket-day", handheld, [4, 4, 4, 3, 1])}
      {paletteFilter("print-night", print, [2, 2, 2, 3, 7])}
      {paletteFilter("print-day", print, [4, 4, 4, 3, 1])}
    </defs>
  </svg>
)

export function ArtFilters() {
  return filters
}
