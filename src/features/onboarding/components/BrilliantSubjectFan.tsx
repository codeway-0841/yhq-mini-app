import type { CSSProperties } from 'react'
import { haptics } from '../../../platform/haptics'
import { playSound } from '../../../shared/lib/sounds'

export type FanSubjectId = 'math' | 'cs'

interface BrilliantSubjectFanProps {
  selected: string | null
  ru: boolean
  dark?: boolean
  lang?: 'uz' | 'ru' | 'en'
  onSelect: (id: FanSubjectId) => void
}

/**
 * S01 Hero (Brilliant 1:1):
 * Official looping 60fps slanted floating lesson cards animation video (`hero-cards.mp4`)
 * with instant WebP poster frame so zero blank flash occurs on load.
 */
/**
 * S01 Hero (Brilliant Android 1:1 — `ev_01_hero.png`):
 * Full-bleed (`100vw`) 60fps floating slanted lesson cards drifting seamlessly directly
 * over transparent `#141414` (dark) / `#FFFFFF` (light) with ZERO boxed frame!
 */
function HeroLessonCard({ kind }: { kind: 'area' | 'marbles' | 'gems' | 'sine' | 'code' }) {
  if (kind === 'area') {
    return (
      <div className="flex size-full flex-col justify-between bg-white p-3 text-left text-[#18181B]">
        <p className="text-[7.5px] font-medium text-[#71717A]">Complete the expression.</p>
        <svg viewBox="0 0 110 82" className="mx-auto h-[84px] w-[104px]" aria-hidden="true">
          <text x="44" y="10" textAnchor="middle" fill="#52525B" fontSize="8" fontWeight="700">z</text>
          <text x="82" y="10" textAnchor="middle" fill="#52525B" fontSize="8" fontWeight="700">2</text>
          <text x="14" y="38" textAnchor="middle" fill="#52525B" fontSize="8" fontWeight="700">z</text>
          <text x="14" y="68" textAnchor="middle" fill="#52525B" fontSize="8" fontWeight="700">1</text>
          <rect x="22" y="16" width="44" height="42" rx="3" fill="#FACC15" />
          <rect x="69" y="16" width="16" height="42" rx="3" fill="#E4E4E7" />
          <rect x="87" y="16" width="16" height="42" rx="3" fill="#E4E4E7" />
          <rect x="22" y="61" width="44" height="14" rx="3" fill="#FDE047" />
          <rect x="69" y="61" width="16" height="14" rx="3" fill="#F4F4F5" />
          <rect x="87" y="61" width="16" height="14" rx="3" fill="#F4F4F5" />
          <text x="44" y="40" textAnchor="middle" fill="#18181B" fontSize="8.5" fontWeight="800">z²</text>
          <text x="77" y="40" textAnchor="middle" fill="#52525B" fontSize="7.5" fontWeight="700">z</text>
          <text x="95" y="40" textAnchor="middle" fill="#52525B" fontSize="7.5" fontWeight="700">z</text>
          <text x="44" y="70" textAnchor="middle" fill="#18181B" fontSize="7.5" fontWeight="700">z</text>
        </svg>
        <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-1.5 text-center font-serif text-[8.5px] font-semibold">
          <div>(z + 2)(z + 1)</div>
          <div className="mt-0.5 flex items-center justify-center gap-1">
            <span>= z² +</span>
            <span className="inline-block h-3 w-4 rounded border border-dashed border-[#A1A1AA] bg-white" />
            <span>+ 2</span>
          </div>
        </div>
      </div>
    )
  }

  if (kind === 'marbles') {
    return (
      <div className="flex size-full flex-col justify-between bg-white p-3 text-left text-[#18181B]">
        <p className="text-[7.2px] font-medium leading-tight text-[#71717A]">
          How many marbles make a total volume of 40?
        </p>
        <img
          src="/onboarding/diagnostics/rung4_light.webp"
          alt=""
          loading="eager"
          draggable={false}
          className="mx-auto h-[132px] w-full object-contain"
        />
      </div>
    )
  }

  if (kind === 'gems') {
    return (
      <div className="flex size-full flex-col justify-between bg-white p-3 text-left text-[#18181B]">
        <p className="text-[7.5px] font-medium text-[#71717A]">Collect the gems.</p>
        <div className="rounded-lg bg-[#0B1026] p-2">
          <div className="mx-auto grid size-[68px] grid-cols-4 gap-1 rounded border border-[#3B82F6]/50 p-1">
            {Array.from({ length: 16 }).map((_, idx) => (
              <div key={idx} className="grid place-items-center rounded-[2px] bg-[#172554]/60">
                {(idx === 2 || idx === 7 || idx === 9 || idx === 14) && (
                  <span className="size-2 rounded-full bg-[#A855F7] shadow-[0_0_4px_#C084FC]" />
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-1 font-mono text-[6.8px] font-bold">
          <div className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[#16A34A]">
            while <span className="text-[#18181B]">gems_remain():</span>
          </div>
          <div className="ml-2 rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[#2563EB]">move_forward()</div>
          <div className="ml-2 rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[#2563EB]">collect_gem()</div>
        </div>
      </div>
    )
  }

  if (kind === 'sine') {
    return (
      <div className="flex size-full flex-col justify-between bg-white p-3 text-left text-[#18181B]">
        <p className="text-[7.2px] font-medium leading-tight text-[#71717A]">
          When is sin(x) = 0 for the 2nd time?
        </p>
        <img
          src="/onboarding/diagnostics/adv-algebra-3d_light.png"
          alt=""
          loading="eager"
          draggable={false}
          className="mx-auto h-[132px] w-full object-contain"
        />
      </div>
    )
  }

  return (
    <div className="flex size-full flex-col justify-between bg-white p-3 text-left text-[#18181B]">
      <p className="text-[7.5px] font-medium text-[#71717A]">Trace the recursive call.</p>
      <div className="flex-1 my-1.5 rounded-lg bg-[#18181B] p-2 font-mono text-[7px] leading-relaxed text-[#E4E4E7]">
        <div className="text-[#C084FC]">def <span className="text-[#60A5FA]">coins</span>(n):</div>
        <div className="pl-2">if n == 0:</div>
        <div className="pl-4 text-[#4ADE80]">return 1</div>
        <div className="pl-2">total = coins(n - 1)</div>
        <div className="pl-2 text-[#FBBF24]">print(f&quot;Total: &#123;total&#125;&quot;)</div>
      </div>
      <div className="rounded-md bg-[#F4F4F5] px-2 py-1 font-mono text-[7px] font-bold text-[#52525B]">
        ▶ Output: Total: 5
      </div>
    </div>
  )
}

const HERO_CARDS_ORDER = ['code', 'area', 'marbles', 'gems', 'sine'] as const

export function HeroCarouselStage({ ru, dark = true }: { ru: boolean; dark?: boolean }) {
  const edgeBg = dark ? '#141414' : '#FFFFFF'
  return (
    <div
      role="img"
      aria-label={
        ru
          ? 'Интерактивные уроки математики и программирования'
          : 'Matematika va dasturlash interaktiv darslari'
      }
      className="ob-hero-marquee relative -mx-5 flex w-[calc(100%+40px)] select-none items-center overflow-hidden py-11 sm:mx-0 sm:w-full sm:max-w-[640px]"
    >
      <style>{`
        @keyframes brHeroRibbon {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .br-hero-tilt-stage {
          width: 100%;
          transform: rotate(5deg);
          transform-origin: center center;
        }
        .br-hero-ribbon-track {
          display: flex;
          width: max-content;
          gap: 12px;
          animation: brHeroRibbon 26s linear infinite;
          will-change: transform;
        }
        @media (max-height: 700px) {
          .ob-hero-marquee { padding-top: 26px; padding-bottom: 26px; }
          .ob-hero-card-item { width: 112px !important; height: 148px !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          .br-hero-ribbon-track {
            animation: none !important;
            transform: translate3d(-12%, 0, 0);
          }
        }
      `}</style>

      <div className="br-hero-tilt-stage">
        <div className="br-hero-ribbon-track">
          {[...HERO_CARDS_ORDER, ...HERO_CARDS_ORDER].map((kind, i) => (
            <div
              key={`${kind}-${i}`}
              className="ob-hero-card-item h-[176px] w-[132px] shrink-0 overflow-hidden rounded-2xl bg-white shadow-[0_12px_26px_rgba(0,0,0,0.34)] ring-1 ring-black/[0.06] sm:h-[194px] sm:w-[146px]"
            >
              <HeroLessonCard kind={kind} />
            </div>
          ))}
        </div>
      </div>

      {/* Yumshoq chap/o'ng qirra fade — yuqori/pastki burchaklarni hech qachon kesmaydi */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-7"
        style={{ background: `linear-gradient(90deg, ${edgeBg} 0%, transparent 100%)` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-7"
        style={{ background: `linear-gradient(270deg, ${edgeBg} 0%, transparent 100%)` }}
      />
    </div>
  )
}

/**
 * S05 Sub-goal 3D Icons — Exact match to Brilliant Android `br_app_s05.png`:
 * - `clipboard` (Keep up in class): Mint magnifying glass with checkmark
 * - `rocket` (Get ahead): 3 ascending mint bars + silver connected dots
 * - `books` (Help with homework): Green rounded check block + colorful pencil
 * - `medal` (Prepare for a test): Cream exam paper with red hand-circled `A+`
 */
export function SubGoalIconSvg({
  kind,
}: {
  kind: 'clipboard' | 'rocket' | 'books' | 'medal' | 'briefcase' | 'puzzle' | 'spark' | 'compass'
}) {
  if (kind === 'clipboard') {
    return (
      <svg viewBox="0 0 64 64" className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]" aria-hidden="true">
        <defs>
          <linearGradient id="sgLens" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#CCFBF1" />
            <stop offset="100%" stopColor="#5EEAD4" />
          </linearGradient>
        </defs>
        <line x1="25" y1="39" x2="13" y2="51" stroke="#2DD4BF" strokeWidth="6" strokeLinecap="round" />
        <line x1="25" y1="39" x2="15" y2="49" stroke="#115E59" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
        <circle cx="37" cy="27" r="16" fill="#94A3B8" />
        <circle cx="37" cy="27" r="13" fill="url(#sgLens)" />
        <path d="M31 27.5 L35.2 31.8 L43.5 22.5" fill="none" stroke="#18181B" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  if (kind === 'rocket') {
    return (
      <svg viewBox="0 0 64 64" className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]" aria-hidden="true">
        <defs>
          <linearGradient id="sgBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BBF7D0" />
            <stop offset="100%" stopColor="#4ADE80" />
          </linearGradient>
        </defs>
        <rect x="12" y="39" width="12" height="14" rx="2" fill="url(#sgBar)" />
        <rect x="26" y="32" width="12" height="21" rx="2" fill="url(#sgBar)" />
        <rect x="40" y="24" width="12" height="29" rx="2" fill="url(#sgBar)" />
        <line x1="18" y1="28" x2="46" y2="16" stroke="#A1A1AA" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="18" cy="28" r="4" fill="#D4D4D8" />
        <circle cx="32" cy="22" r="4" fill="#D4D4D8" />
        <circle cx="46" cy="16" r="4" fill="#E4E4E7" />
      </svg>
    )
  }

  if (kind === 'books') {
    return (
      <svg viewBox="0 0 64 64" className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]" aria-hidden="true">
        <defs>
          <linearGradient id="sgGreenBox" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86EFAC" />
            <stop offset="100%" stopColor="#22C55E" />
          </linearGradient>
        </defs>
        <g transform="rotate(-12 30 38)">
          <rect x="16" y="24" width="26" height="26" rx="6" fill="url(#sgGreenBox)" />
          <path d="M23 37 L27.5 41.5 L36.5 31.5" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <g transform="rotate(24 34 22)">
          <rect x="20" y="15" width="28" height="8" rx="2" fill="#FBBF24" />
          <rect x="38" y="15" width="10" height="8" rx="2" fill="#F472B6" />
          <polygon points="20,15 20,23 13,19" fill="#FDE68A" />
          <polygon points="15,17.8 15,20.2 13,19" fill="#27272A" />
        </g>
      </svg>
    )
  }

  if (kind === 'medal') {
    return (
      <svg viewBox="0 0 64 64" className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]" aria-hidden="true">
        <path d="M16 11 H40 L48 19 V53 H16 Z" fill="#EFECE6" />
        <polygon points="40,11 48,19 40,19" fill="#D6D3CD" />
        <ellipse cx="32" cy="28" rx="11" ry="9" fill="none" stroke="#F87171" strokeWidth="2.2" transform="rotate(-10 32 28)" />
        <text x="32" y="32" textAnchor="middle" fill="#EF4444" fontSize="12" fontWeight="800" fontFamily="sans-serif">
          A+
        </text>
        <rect x="21" y="40" width="14" height="2.6" rx="1.3" fill="#CBD5E1" />
        <rect x="21" y="45" width="20" height="2.6" rx="1.3" fill="#CBD5E1" />
      </svg>
    )
  }

  if (kind === 'briefcase') {
    return (
      <svg viewBox="0 0 64 64" className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)]" aria-hidden="true">
        <rect x="23" y="12" width="18" height="10" rx="3" fill="none" stroke="#94A3B8" strokeWidth="4" />
        <rect x="10" y="20" width="44" height="32" rx="7" fill="#3B82F6" />
        <rect x="10" y="20" width="44" height="14" rx="6" fill="#60A5FA" />
        <rect x="27" y="30" width="10" height="7" rx="2" fill="#FDE047" />
      </svg>
    )
  }

  if (kind === 'puzzle') {
    return (
      <svg viewBox="0 0 64 64" className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)]" aria-hidden="true">
        <rect x="12" y="14" width="20" height="20" rx="5" fill="#A855F7" />
        <rect x="32" y="14" width="20" height="20" rx="5" fill="#3B82F6" />
        <rect x="12" y="34" width="20" height="20" rx="5" fill="#14B8A6" />
        <rect x="32" y="34" width="20" height="20" rx="5" fill="#F59E0B" />
        <circle cx="32" cy="24" r="4.5" fill="#A855F7" />
        <circle cx="22" cy="34" r="4.5" fill="#14B8A6" />
      </svg>
    )
  }

  if (kind === 'spark') {
    return (
      <svg viewBox="0 0 64 64" className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)]" aria-hidden="true">
        <circle cx="32" cy="32" r="20" fill="#10B981" />
        <path d="M35 16 L22 34 H32 L29 48 L42 30 H32 Z" fill="#FEF08A" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 64 64" className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)]" aria-hidden="true">
      <circle cx="32" cy="32" r="21" fill="#334155" />
      <circle cx="32" cy="32" r="16" fill="#F8FAFC" />
      <polygon points="32,19 37,32 32,30 27,32" fill="#EF4444" />
      <polygon points="32,45 37,32 32,34 27,32" fill="#3B82F6" />
      <circle cx="32" cy="32" r="2.8" fill="#1E293B" />
    </svg>
  )
}

/**
 * Brilliant.org 1:1 Math 64x64 3D Isometric Extruded Pinwheel/Prism SVG
 */
function MathStarburstSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(33,60,157,0.3)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mTopBright" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9AB2FF" />
          <stop offset="100%" stopColor="#4F75FF" />
        </linearGradient>
        <linearGradient id="mRightWing" x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0%" stopColor="#4D73FF" />
          <stop offset="100%" stopColor="#2647B8" />
        </linearGradient>
        <linearGradient id="mIcePlane" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DCE5FF" />
          <stop offset="100%" stopColor="#8AA4FF" />
        </linearGradient>
        <linearGradient id="mDeepNavy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B3182" />
          <stop offset="100%" stopColor="#091233" />
        </linearGradient>
      </defs>

      <polygon points="32,32 28,9 38,14 38,24" fill="#2948BD" />
      <polygon points="32,32 38,14 48,21 39,28" fill="url(#mTopBright)" />
      <polygon points="32,32 39,22 52,25 46,33" fill="url(#mRightWing)" />
      <polygon points="32,32 46,33 55,39 39,39" fill="url(#mIcePlane)" />
      <polygon points="32,32 39,39 44,51 33,47" fill="#B6C8FF" />
      <polygon points="32,32 33,47 28,55 26,42" fill="#3B62F0" />
      <polygon points="32,32 26,42 17,50 18,39" fill="#243FA6" />
      <polygon points="32,32 18,39 11,35 21,31" fill="url(#mDeepNavy)" />
      <polygon points="32,32 21,31 14,22 25,21" fill="#0B153B" />
      <polygon points="32,32 25,21 28,9 32,21" fill="#6D8DFF" />
      <circle cx="32" cy="32" r="1.2" fill="#EEF2FF" opacity="0.85" />
    </svg>
  )
}

/**
 * Brilliant.org 1:1 CS & Coding 64x64 3D Glossy Tubular Purple Knot + Metallic Stylus SVG
 */
function CsKnotStylusSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(90,46,163,0.3)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="csTubeH" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B88CFF" />
          <stop offset="55%" stopColor="#874DE5" />
          <stop offset="100%" stopColor="#5628A3" />
        </linearGradient>
        <linearGradient id="csTubeV" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D8BFFF" />
          <stop offset="50%" stopColor="#9B66F2" />
          <stop offset="100%" stopColor="#4A218C" />
        </linearGradient>
        <linearGradient id="csPenBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1F2937" />
          <stop offset="45%" stopColor="#6B7280" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
      </defs>

      <rect x="11" y="24" width="42" height="19" rx="9.5" fill="none" stroke="#3B1B6E" strokeWidth="7.6" />
      <rect x="11" y="22.5" width="42" height="19" rx="9.5" fill="none" stroke="url(#csTubeH)" strokeWidth="6.4" />
      <path d="M19 22.5 H45" stroke="#EADFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />

      <rect x="22.5" y="12" width="19" height="42" rx="9.5" fill="none" stroke="#381A69" strokeWidth="7.6" />
      <rect x="22.5" y="11" width="19" height="42" rx="9.5" fill="none" stroke="url(#csTubeV)" strokeWidth="6.2" />
      <path d="M22.5 19 V43" stroke="#F3ECFF" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />

      <path d="M15.5 22.5 H28.5" stroke="url(#csTubeH)" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M17 21.2 H27.5" stroke="#EADFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <rect x="28.2" y="28.2" width="7.6" height="7.6" rx="2" fill="#FFFFFF" opacity="0.92" />

      <g transform="rotate(-22 22 22)">
        <rect x="18.8" y="7" width="4.6" height="22" rx="2.2" fill="rgba(17,24,39,0.24)" />
        <rect x="18" y="6" width="4.4" height="22" rx="2.1" fill="url(#csPenBody)" />
        <rect x="18.9" y="7.2" width="1.1" height="19.5" rx="0.55" fill="#D1D5DB" opacity="0.8" />
        <polygon points="18,27.8 22.4,27.8 20.2,33.4" fill="#111827" />
        <circle cx="20.2" cy="7.6" r="1.45" fill="#FACC15" />
      </g>
    </svg>
  )
}

type FanCardStyle = CSSProperties & {
  '--fan-x': string
  '--fan-y': string
  '--fan-rot': string
  '--mob-x': string
  '--mob-y': string
  '--mob-rot': string
}

function MathFannedCards() {
  return (
    <div className="pointer-events-none" aria-hidden="true">
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 h-[104px] w-[104px] overflow-hidden rounded-xl border border-black/[0.08] bg-white p-1.5 shadow-[0_12px_26px_rgba(0,0,0,0.28)] md:h-[168px] md:w-[168px] md:rounded-2xl md:p-2"
        style={
          {
            '--mob-x': '-42px',
            '--mob-y': '-92px',
            '--mob-rot': '-15deg',
            '--fan-x': '-118px',
            '--fan-y': '-6px',
            '--fan-rot': '-24deg',
            animationDelay: '45ms',
          } as FanCardStyle
        }
      >
        <img src="/onboarding/fan/math-1.svg" alt="" loading="eager" draggable={false} className="size-full object-contain" />
      </div>
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 h-[104px] w-[104px] overflow-hidden rounded-xl border border-black/[0.08] bg-[#EEF4FF] p-1.5 shadow-[0_12px_26px_rgba(0,0,0,0.28)] md:h-[168px] md:w-[168px] md:rounded-2xl md:p-2"
        style={
          {
            '--mob-x': '28px',
            '--mob-y': '-102px',
            '--mob-rot': '10deg',
            '--fan-x': '-24px',
            '--fan-y': '-92px',
            '--fan-rot': '-11deg',
            animationDelay: '0ms',
          } as FanCardStyle
        }
      >
        <img src="/onboarding/fan/math-2.svg" alt="" loading="eager" draggable={false} className="size-full object-contain" />
      </div>
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 hidden h-[154px] w-[154px] overflow-hidden rounded-2xl border border-black/[0.08] bg-white p-2 shadow-[0_12px_26px_rgba(0,0,0,0.28)] md:block"
        style={
          {
            '--mob-x': '-10px',
            '--mob-y': '-90px',
            '--mob-rot': '-4deg',
            '--fan-x': '-102px',
            '--fan-y': '78px',
            '--fan-rot': '-18deg',
            animationDelay: '80ms',
          } as FanCardStyle
        }
      >
        <img src="/onboarding/fan/math-3.svg" alt="" loading="eager" draggable={false} className="size-full object-contain" />
      </div>
    </div>
  )
}

function CsFannedCards() {
  return (
    <div className="pointer-events-none" aria-hidden="true">
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 h-[104px] w-[104px] overflow-hidden rounded-xl border border-black/[0.08] bg-white p-1.5 shadow-[0_12px_26px_rgba(0,0,0,0.28)] md:h-[168px] md:w-[168px] md:rounded-2xl md:p-2"
        style={
          {
            '--mob-x': '-28px',
            '--mob-y': '-102px',
            '--mob-rot': '-10deg',
            '--fan-x': '24px',
            '--fan-y': '-92px',
            '--fan-rot': '11deg',
            animationDelay: '0ms',
          } as FanCardStyle
        }
      >
        <img src="/onboarding/fan/cs-1.svg" alt="" loading="eager" draggable={false} className="size-full object-contain" />
      </div>
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 h-[104px] w-[104px] overflow-hidden rounded-xl border border-black/[0.08] bg-[#F5F0FF] p-1.5 shadow-[0_12px_26px_rgba(0,0,0,0.28)] md:h-[168px] md:w-[168px] md:rounded-2xl md:p-2"
        style={
          {
            '--mob-x': '42px',
            '--mob-y': '-92px',
            '--mob-rot': '15deg',
            '--fan-x': '116px',
            '--fan-y': '-6px',
            '--fan-rot': '24deg',
            animationDelay: '45ms',
          } as FanCardStyle
        }
      >
        <img src="/onboarding/fan/cs-2.svg" alt="" loading="eager" draggable={false} className="size-full object-contain" />
      </div>
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 hidden h-[154px] w-[154px] overflow-hidden rounded-2xl border border-black/[0.08] bg-white p-2 shadow-[0_12px_26px_rgba(0,0,0,0.28)] md:block"
        style={
          {
            '--mob-x': '10px',
            '--mob-y': '-90px',
            '--mob-rot': '4deg',
            '--fan-x': '102px',
            '--fan-y': '78px',
            '--fan-rot': '18deg',
            animationDelay: '80ms',
          } as FanCardStyle
        }
      >
        <img src="/onboarding/fan/cs-3.svg" alt="" loading="eager" draggable={false} className="size-full object-contain" />
      </div>
    </div>
  )
}

/**
 * S03 Subject Selector — Brilliant Android 1:1 (`br_app_s03b.png`):
 * ZERO harsh border rings! Pure borderless `#1B1B1D` cards with luminous corner gradient wash on selection.
 */
export function BrilliantSubjectFan({
  selected,
  ru,
  dark = true,
  lang,
  onSelect,
}: BrilliantSubjectFanProps) {
  const mathSelected = selected === 'math'
  const csSelected = selected === 'cs'

  const baseCardCls = dark
    ? 'bg-[#1B1B1D] border border-white/[0.06]'
    : 'bg-[#F7F7F8] border border-black/[0.05]'

  const mathWash = dark
    ? 'radial-gradient(125% 115% at 96% 100%, rgba(126,158,255,0.88) 0%, rgba(56,93,210,0.48) 44%, rgba(27,27,29,0) 80%)'
    : 'linear-gradient(155deg, #EFF6FB 0%, #D4E2FF 52%, #7294FF 100%)'

  const csWash = dark
    ? 'radial-gradient(125% 115% at 96% 100%, rgba(176,125,255,0.88) 0%, rgba(105,53,196,0.48) 44%, rgba(27,27,29,0) 80%)'
    : 'linear-gradient(155deg, #F6F1FF 0%, #DFD0FF 52%, #A57BFF 100%)'

  return (
    <div
      role="radiogroup"
      aria-label={lang === 'en' ? 'Subject' : ru ? 'Направление' : 'Yo‘nalish'}
      className="relative mt-14 grid w-full max-w-[364px] grid-cols-2 gap-3.5 md:mt-12 md:flex md:max-w-[540px] md:items-center md:justify-center md:gap-5 md:py-10"
    >
      <style>{`
        @keyframes brFanBurstMobile {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) translate3d(0, 12px, 0) scale(0.55) rotate(0deg);
          }
          100% {
            opacity: 1;
            transform: translate(-50%, -50%) translate3d(var(--mob-x), var(--mob-y), 0) scale(1) rotate(var(--mob-rot));
          }
        }
        @keyframes brFanBurstDesktop {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) translate3d(0, 14px, 0) scale(0.6) rotate(0deg);
          }
          100% {
            opacity: 1;
            transform: translate(-50%, -50%) translate3d(var(--fan-x), var(--fan-y), 0) scale(1) rotate(var(--fan-rot));
          }
        }
        .br-fan-card {
          animation: brFanBurstMobile 380ms cubic-bezier(0.34, 1.4, 0.64, 1) both;
        }
        @media (min-width: 768px) {
          .br-fan-card {
            animation: brFanBurstDesktop 420ms cubic-bezier(0.34, 1.35, 0.64, 1) both;
          }
        }
        .br-subj-wash {
          transform-origin: 96% 100%;
          transition: opacity 460ms cubic-bezier(0.22, 1, 0.36, 1), transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .br-subj-icon {
          transition: transform 380ms cubic-bezier(0.34, 1.45, 0.64, 1), filter 320ms ease-out;
        }
        .br-subj-btn {
          transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease-out;
        }
        @media (prefers-reduced-motion: reduce) {
          .br-fan-card, .br-subj-wash, .br-subj-icon, .br-subj-btn {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* MATH CARD */}
      <button
        type="button"
        role="radio"
        aria-checked={mathSelected}
        onClick={() => {
          haptics.selection()
          playSound('assessment-click-option-1')
          onSelect('math')
        }}
        className={`br-subj-btn relative cursor-pointer select-none active:scale-[0.98] focus-visible:outline-none md:w-[196px] ${
          mathSelected ? 'z-20' : 'z-10'
        }`}
      >
        {mathSelected && (
          <div className="hidden md:block">
            <MathFannedCards />
          </div>
        )}

        <div
          className={`relative z-10 flex h-[242px] w-full flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl px-4 py-6 md:h-[252px] ${baseCardCls}`}
        >
          <span
            aria-hidden="true"
            style={{ backgroundImage: mathWash }}
            className={`br-subj-wash pointer-events-none absolute inset-0 rounded-2xl ${
              mathSelected ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
            }`}
          />
          <div className="relative z-10 flex flex-col items-center gap-5">
            <div
              className={`br-subj-icon ${
                mathSelected
                  ? 'drop-shadow-[0_10px_20px_rgba(96,165,250,0.42)]'
                  : 'scale-100'
              }`}
            >
              <MathStarburstSvg />
            </div>
            <span
              className={`px-1 text-center text-[16px] font-bold leading-snug transition-colors duration-300 ${
                dark
                  ? mathSelected
                    ? 'text-white'
                    : 'text-[#D4D4D8]'
                  : mathSelected
                    ? 'text-[#141414]'
                    : 'text-[#52525b]'
              }`}
            >
              {lang === 'en' ? 'Math' : ru ? 'Математика' : 'Matematika'}
            </span>
          </div>
        </div>
      </button>

      {/* COMPUTER SCIENCE & CODING CARD */}
      <button
        type="button"
        role="radio"
        aria-checked={csSelected}
        onClick={() => {
          haptics.selection()
          playSound('assessment-click-option-1')
          onSelect('cs')
        }}
        className={`br-subj-btn relative cursor-pointer select-none active:scale-[0.98] focus-visible:outline-none md:w-[196px] ${
          csSelected ? 'z-20' : 'z-10'
        }`}
      >
        {csSelected && (
          <div className="hidden md:block">
            <CsFannedCards />
          </div>
        )}

        <div
          className={`relative z-10 flex h-[242px] w-full flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl px-4 py-6 md:h-[252px] ${baseCardCls}`}
        >
          <span
            aria-hidden="true"
            style={{ backgroundImage: csWash }}
            className={`br-subj-wash pointer-events-none absolute inset-0 rounded-2xl ${
              csSelected ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
            }`}
          />
          <div className="relative z-10 flex flex-col items-center gap-5">
            <div
              className={`br-subj-icon ${
                csSelected
                  ? 'drop-shadow-[0_10px_20px_rgba(167,139,250,0.45)]'
                  : 'scale-100'
              }`}
            >
              <CsKnotStylusSvg />
            </div>
            <span
              className={`px-1 text-center text-[16px] font-bold leading-snug transition-colors duration-300 ${
                dark
                  ? csSelected
                    ? 'text-white'
                    : 'text-[#D4D4D8]'
                  : csSelected
                    ? 'text-[#141414]'
                    : 'text-[#52525b]'
              }`}
            >
              {lang === 'en' ? 'Computer Science & Coding' : ru ? 'Информатика и код' : 'Informatika va dasturlash'}
            </span>
          </div>
        </div>
      </button>
    </div>
  )
}
