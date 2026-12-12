import { SkyCarp } from "./sky-carp"
import { RiverCurrent } from "./river-current"

function Riverbank() {
  return (
    <svg className="riverbank" viewBox="0 0 1440 235" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <path id="rush" d="M0 0Q4 -48 -9 -69Q0 -58 2 -24Q9 -55 35 -67Q6 -39 3 0M0 -7Q-9 -33 -24 -39Q-7 -34 0 -7" />
        <path id="sandbar" d="M0 0Q56 -5 163 -4L227 0Q99 -1 53 3Z" />
        <path id="ripple" d="M0 0Q12 -3 62 -1Q19 2 0 0" />
      </defs>
      <path fill="var(--distant)" d="M0 45Q125 20 225 63T464 81Q540 61 595 79C798 28 828 85 889 63Q936 41 992 43Q1060 51 1141 17C1195 -4 1262 45 1318 24Q1408 -9 1440 0V140H0Z" />
      <path fill="var(--middle)" d="M0 54Q49 39 117 58T225 75Q363 118 525 84Q600 72 709 85T879 79C963 65 985 71 1076 52Q1199 25 1256 48T1440 30V127H0Z"/>
      <path fill="var(--bank)" d="M0 49C69 79 144 70 215 94C310 111 417 76 577 98C644 108 723 72 860 89C953 99 1023 91 1109 74C1241 51 1270 90 1440 52V120H0Z"/>
      <path fill="var(--water)" d="M0 99Q351 101 677 99T1440 94V235H0Z"/>
      <path fill="var(--glint)" d="M230 108Q683 96 1278 103Q913 105 884 110C780 130 1372 107 1440 118V124Q1325 116 925 133C659 143 594 116 708 112Q776 106 230 108M167 144Q205 128 573 137C850 143 516 161 445 169Q702 141 338 145Z"/>
      <path fill="var(--ink-water)" d="M0 91Q196 134 485 119C495 127 241 124 229 137Q395 148 437 162Q126 150 0 186ZM1440 98C1331 137 1158 132 1018 149C1195 140 1313 151 1440 129Z"/>
      <path fill="var(--ink-water)" d="M0 128C220 152 219 186 542 173C719 166 939 129 1150 168C1282 186 1336 162 1440 135V237H0Z"/>
      <g fill="var(--glint)">
        <use href="#sandbar" transform="translate(429 120) scale(.81)" />
        {Array.from({ length: 44 }, (_, i) =>
          <use key={i} href="#ripple" transform={`translate(${(i * 313) % 1440} ${104 + (i * 23) % 68}) scale(${.2 + (i % 7) * .13} .75)`} />)}
      </g>
      <g transform="translate(890 137)" fill="var(--boat)" stroke="var(--boat)" strokeLinecap="round">
        <g className="ferry">
          <path d="M-87 -16Q-60 -3 76 -12L94 -18L80 -6Q70 3 -60 0Z"/>
          <path d="M-56 -10v-16h100v16" fill="#ffcf81" strokeWidth="3"/>
          <path d="M-62 -27l16 -5h82l16 5Z"/>
          {Array.from({length:8}, (_, i) => <path key={i} d={`M${-48 + i * 12} -23v10`} strokeWidth="6"/>)}
          <path d="M-31 -32v-12h30v12M13 -30v-32M-73 -10l-10 -23M-78 -23h22M52 -12v-9h18v10" fill="none" strokeWidth="3" />
          <path d="M14 -63Q26 -68 41 -60Q23 -61 14 -53Z" fill="#ff5635" stroke="none"/>
          <path d="M-94 6H89M-54 11H54" strokeWidth="2"/>
        </g>
      </g>
      <g fill="var(--ink-water)">
        {Array.from({ length: 28 }, (_, i) => <use key={i} href="#rush"
          transform={`translate(${i % 2 ? 1440 - i * 6 : i * 6} ${133 + (i * 13) % 30}) scale(${i % 2 ? -1 : 1} ${1.34 - i * .04})`} />)}
      </g>
    </svg>
  )
}

export function Monsoon() {
  return (
    <div className="monsoon">
      <Riverbank />
      <RiverCurrent>
        <svg className="shoal" viewBox="0 0 800 690" aria-hidden="true">
          <defs>
            <path id="drop" d="M0 0Q11 17 0 20Q-10 19 0 0" />
            <path id="bell" d="M0 -16Q1 -1 12 0Q1 2 0 16Q-1 2 -12 0Q-1 -1 0 -16Z" />
            <path id="fry" d="M0 0Q14 -14 35 -2L46 -8Q43 0 47 7L34 2Q14 12 0 0M6 -1a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0" fillRule="evenodd"/>
          </defs>
          <g className="tethers" fill="none" strokeLinecap="round">
            <path stroke="var(--line-ink)" strokeWidth="2" d="M190 226C134 387 467 258 588 433C696 589 437 557 527 641Q532 645 554 647"/>
            <path stroke="#ff693f" strokeWidth="5" d="M219 238C182 344 636 243 710 439C779 620 451 568 540 646Q550 654 579 654"/>
            <path stroke="var(--line-ink)" strokeWidth="1.6" d="M233 225C182 335 637 231 724 433C811 636 446 569 564 647Q569 651 597 652"/>
            <path className="short-line" stroke="var(--thread)" strokeWidth="3" d="M127 452C69 545 308 485 304 579C302 639 197 635 236 660Q243 663 253 662"/>
          </g>
          <g className="leaping-fry" fill="var(--accent)">
            {Array.from({length: 6}, (_, i) => (
              <use key={i} href="#fry" style={{animationDelay: `${i * 95}ms`}} />
            ))}
          </g>
          <g className="school">
            <g className="windfall" fill="var(--thread)">
              {[[107,105,1],[65,159,.6],[130,85,.6],[335,498,.8],[346,608,.6],[607,138,1],[657,186,.7],[715,269,1],[31,388,.75],[713,540,.7],[366,420,.45],[582,593,.65]].map(([x,y,s],i) =>
                <use key={i} href={i%3 ? "#drop" : "#bell"} transform={`translate(${x} ${y}) rotate(${i%3 ? -47 : 12}) scale(${s})`}/>)}
            </g>
            <g className="minnows" fill="var(--thread)">
              <use href="#fry" transform="translate(393 83) rotate(13) scale(.76)"/>
              <use href="#fry" transform="translate(443 53) rotate(16)"/>
              <use href="#fry" transform="translate(503 109) rotate(28) scale(.57)"/>
              <use href="#fry" transform="translate(52 563) rotate(31)" />
              <use href="#fry" transform="translate(106 610) rotate(27) scale(.72)" />
            </g>
            <g className="fish-flight">
              <g transform="translate(110 171) rotate(21) scale(1.15) translate(0 -140)">
                <SkyCarp id="upstream" />
              </g>
            </g>
            <g className="fish-flight little">
              <g transform="translate(65 443) rotate(18) scale(.46) translate(0 -140)">
                <SkyCarp id="downstream" variant="indigo" />
              </g>
            </g>
          </g>
          <path fill="var(--glint)" d="M567 647C479 647 420 659 570 662C480 657 501 652 567 647M595 647C679 648 696 661 577 662C657 656 656 652 595 647M233 656Q145 662 227 667Q178 662 233 656M253 656Q325 664 241 667Q295 663 253 656" />
          <g className="splash" fill="none" stroke="var(--glint)" strokeWidth="3">
            <ellipse cx="582" cy="654" rx="54" ry="5" />
            <ellipse cx="235" cy="661" rx="36" ry="4" />
          </g>
        </svg>
      </RiverCurrent>
    </div>
  )
}
