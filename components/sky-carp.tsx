type SkyCarpProps = { id: string; variant?: "vermillion" | "indigo" }

const ink = "#182653"
const silk = "#fff4d6"

// Fin rays and outlines share the drawing's coordinate system. Rotate each
// inner group around its own joint without displacing its attachment point.
function joint(x: number, y: number, name: string, drawing: React.ReactNode) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`carp-${name}`}>
        <g transform={`translate(${-x} ${-y})`}>{drawing}</g>
      </g>
    </g>
  )
}

export function SkyCarp({ id, variant = "vermillion" }: SkyCarpProps) {
  const [body, shadow, fin, light, gold] = variant === "vermillion"
    ? ["#ef4231", "#ab2239", "#fa6032", "#ffad60", "#ffcf73"]
    : ["#304f9c", "#203372", "#3979ba", "#7ec5db", "#b6e2df"]
  const flanks = "M105 83C152 52 223 65 284 103S352 142 383 134Q367 150 382 166C350 164 336 181 282 201S150 226 94 198Z"

  return (
    <g className="sky-carp" strokeLinecap="round" strokeLinejoin="round" fill={ink}>
      <defs>
        <pattern id={`${id}-scales`} width="32" height="32" patternUnits="userSpaceOnUse" patternTransform="rotate(7 200 140) skewX(-6)" overflow="hidden">
          <path fill="none" stroke={gold} strokeWidth="1.9" d="M0 0C21 0 21 32 0 32M16 -16C37 -16 37 16 16 16C37 16 37 48 16 48"/>
          <path fill={shadow} d="M1 6C16 6 15 26 1 26Q15 16 1 6M17 0H28Q28 9 17 10Q24 5 24 0M17 32H28Q28 23 17 22Q24 27 24 32"/>
          <circle fill={gold} cx="4" cy="16" r="2"/>
          <circle fill={gold} cx="20" cy="0" r="2"/>
          <circle fill={gold} cx="20" cy="32" r="2"/>
        </pattern>
        <clipPath id={`${id}-flanks`}><path d={flanks}/></clipPath>
      </defs>

      {joint(151, 87, "dorsal", <>
        <path stroke={ink} strokeWidth="4" fill={fin} d="M114 87C167 60 178 9 286 14C253 20 245 31 229 42C276 22 302 49 331 36C304 71 251 45 233 65C282 59 307 104 351 97C307 121 284 95 257 114Z"/>
        <path fill={gold} d="M147 78C181 42 224 17 262 18C212 28 191 61 177 75L167 78C180 61 200 46 215 38C182 51 161 78 147 78M208 62C252 27 286 55 320 43C294 60 251 38 220 66Z"/>
        <path fill={shadow} d="M191 78C212 53 229 49 250 46C222 56 212 65 209 78ZM233 71Q278 70 300 99L257 95Z"/>
        <path fill="none" stroke={ink} strokeWidth="2.6" d="M177 74Q211 40 231 41M206 81Q224 59 241 60M269 81Q298 104 329 101"/>
        <path d="M141 63C165 44 178 19 225 12C184 24 172 52 141 63"/>
      </>)}

      {/* The far fins show through the bend in the belly. */}
      <path stroke={ink} strokeWidth="4" fill={body} d="M216 189C245 223 281 247 337 232C324 245 302 253 281 252C292 258 312 258 319 257C264 278 205 230 198 205Z"/>
      <path fill={gold} d="M242 224Q272 245 316 240Q278 256 242 224M236 228Q259 249 280 254Q253 252 236 228"/>

      {joint(371, 149, "tail", <>
        <path stroke={ink} strokeWidth="4.5" fill={fin} d="M346 137C391 141 404 98 434 66C485 11 552 51 588 16C571 58 501 50 472 99C505 76 531 92 553 67C537 106 481 108 470 128C455 152 432 148 411 148C446 161 470 133 512 141C469 148 455 200 407 171C456 213 479 161 529 176C560 186 569 220 590 217C554 227 534 196 511 213C467 243 441 216 422 203C447 234 483 242 515 253C480 267 432 248 410 220C392 198 385 172 348 172Z"/>
        <path fill={shadow} d="M366 148C410 138 417 92 446 76C423 99 427 128 400 142C428 135 449 94 477 87C447 111 460 136 400 146C426 164 473 140 487 148C455 159 435 184 403 165Q396 162 366 158Z"/>
        <path fill={gold} d="M375 139C420 121 422 34 520 43C453 50 445 95 417 121Q403 135 375 139M417 140C457 127 462 75 500 62C467 89 472 131 417 140M462 132Q476 111 527 96Q493 108 462 132M394 172C468 230 487 155 549 193C481 178 469 252 394 172M401 194Q432 233 487 251Q434 244 401 194"/>
        <path fill={silk} d="M398 132C445 81 430 43 519 39C550 38 565 32 578 26C546 52 503 30 461 58C435 76 425 117 398 132M407 147Q456 139 475 104Q459 143 407 147M410 181Q451 207 483 190Q446 216 410 181"/>
        <path d="M413 132C443 111 455 59 493 56C461 68 449 116 413 132M420 159Q454 167 477 151Q457 172 420 159M421 196C474 235 511 174 553 205C512 185 478 248 421 196"/>
        <path fill="none" stroke={ink} strokeWidth="2.4" d="M404 185Q420 195 432 213M464 110Q480 84 502 81M495 155Q524 145 541 161M451 228Q500 257 549 245"/>
        <path d="M489 114C516 110 538 103 558 87C544 106 512 116 489 114M519 225C550 207 554 240 592 231C554 246 548 216 519 225"/>
      </>)}

      <path fill={body} stroke={ink} strokeWidth="5" d="M14 139C24 129 30 121 40 113C114 53 198 49 278 96C323 122 347 143 389 129Q380 149 388 169C347 169 331 184 282 204C187 243 58 219 20 165L30 154Q12 150 14 139Z"/>
      <g clipPath={`url(#${id}-flanks)`}>
        <path fill={light} d="M94 39L270 64L376 145C292 138 210 48 94 113Z"/>
        <path fill={shadow} d="M107 168C173 231 287 131 387 152L393 181L206 245L81 214Z"/>
        <path fill={gold} d="M104 184C203 233 275 154 386 156Q345 160 302 181L240 221L131 227Z"/>
        <path fill={`url(#${id}-scales)`} d="M150 82C238 64 291 137 350 148C289 152 205 228 157 175Q113 133 150 82Z"/>
        <path fill={gold} d="M144 176C193 225 271 160 354 148C277 163 193 233 144 176"/>
        <path fill={silk} d="M126 198C240 241 287 161 384 160Q340 170 322 208L181 234Z"/>
        <path d="M118 193C225 248 315 137 394 160C287 147 240 252 118 193"/>
        <path fill={silk} d="M145 73Q187 64 228 79Q178 70 145 73"/>
      </g>
      <path fill={body} d="M339 139Q369 150 399 127Q377 158 421 188Q393 169 370 167Z"/>
      <path fill={shadow} d="M344 152Q388 127 415 118Q379 149 426 172Q387 159 344 152"/>
      <path d="M313 119Q370 149 399 119Q373 157 313 119M316 188Q376 142 421 188Q376 154 316 188"/>
      <path fill={silk} d="M346 149Q382 147 401 130Q376 156 346 149"/>
      <path fill={light} d="M19 141C43 105 109 74 159 71C129 74 108 116 117 152C87 137 48 135 19 141"/>
      <path fill={silk} d="M24 166C70 214 117 211 164 215C123 204 111 167 74 164C53 163 39 168 24 166"/>
      <path fill={shadow} d="M99 96C113 79 137 71 146 73Q108 92 115 129Q115 111 126 101C103 159 180 185 143 203Q111 187 109 166C104 147 119 124 99 96"/>
      <path d="M139 78C103 102 114 146 139 160C166 175 169 189 152 207C166 183 143 176 128 162C102 138 103 105 139 78"/>
      <path fill={gold} d="M145 86C116 120 144 149 162 161C136 150 109 117 145 86"/>
      <path fill={silk} d="M136 92Q114 122 143 150Q110 128 136 92M23 134Q54 95 118 81Q60 102 23 134"/>
      <path d="M110 161Q130 188 145 189Q126 191 110 161M110 169Q117 186 136 195Q114 191 110 169"/>
      <path fill={silk} d="M70 143Q85 161 105 141Q97 164 84 166Q77 164 70 143"/>
      <path d="M52 130Q64 92 113 99Q102 100 95 104C78 103 67 112 52 130"/>
      <path fill={silk} stroke={ink} strokeWidth="3.2" d="M51 130Q77 93 108 120Q87 154 51 130Z"/>
      <circle cx="79" cy="125" r="18.5" fill="#ffcb66" stroke={ink} strokeWidth="3.2"/>
      <circle cx="76" cy="125" r="13"/>
      <circle fill={silk} cx="71" cy="120" r="4.2"/>
      <circle fill={silk} cx="81" cy="131" r="1.8"/>
      <path d="M33 134Q38 124 47 127Q38 129 33 134M16 146Q38 159 53 144C47 155 35 159 25 155Q17 152 16 146"/>
      <path d="M27 166Q53 166 67 153Q56 170 27 166M56 181Q80 184 94 171Q83 189 56 181"/>
      <path fill="none" stroke={silk} strokeWidth="3" d="M26 140Q31 136 36 136M46 157L51 154M94 112L100 114"/>

      {joint(25, 163, "whiskers", <>
        <path d="M29 154C-8 180 50 251 9 255C46 260 25 195 22 185Q18 166 29 154M43 155C46 195 110 199 93 245C120 205 54 192 43 155"/>
        <path stroke={ink} strokeWidth="2.2" fill="none" d="M42 156Q34 188 58 207T77 249"/>
      </>)}

      {joint(132, 171, "wing", <>
        <path fill={fin} stroke={ink} strokeWidth="4.3" d="M124 166C145 159 182 180 213 212C239 239 275 222 302 214C280 247 248 256 208 246C221 256 246 271 270 269C242 285 205 275 179 247Q183 267 202 283C151 263 142 218 124 166Z"/>
        <path fill={shadow} d="M126 166Q148 172 172 213Q195 246 219 259Q185 244 158 207Q166 231 174 246Q147 216 126 166"/>
        <path fill={gold} d="M137 168C182 177 208 257 282 227C215 266 177 193 137 168M134 173Q151 215 190 265Q159 236 134 173M169 199Q206 235 227 243Q198 239 169 199"/>
        <path fill={silk} d="M181 196C216 217 218 243 287 221C235 248 209 223 181 196M154 191Q194 251 242 265Q190 256 154 191"/>
        <path d="M128 166Q164 179 196 219Q158 180 128 166M187 239Q205 260 232 267Q200 264 187 239"/>
      </>)}
    </g>
  )
}
