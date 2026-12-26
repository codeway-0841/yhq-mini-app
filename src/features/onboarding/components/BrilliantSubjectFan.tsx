import type { CSSProperties } from 'react'
import { haptics } from '../../../platform/haptics'
import { playSound } from '../../../shared/lib/sounds'

export type FanSubjectId = 'math' | 'cs'

interface BrilliantSubjectFanProps {
  selected: string | null
  ru: boolean
  onSelect: (id: FanSubjectId) => void
}

/**
 * Brilliant.org 1:1 Math 64x64 3D Isometric Extruded Pinwheel/Prism SVG
 */
function MathStarburstSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="size-14 shrink-0 drop-shadow-[0_6px_10px_rgba(33,60,157,0.18)]"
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
      className="size-14 shrink-0 drop-shadow-[0_6px_10px_rgba(90,46,163,0.18)]"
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
  '--fan-mx': string
  '--fan-my': string
  '--fan-rot': string
}

/**
 * 3 Fanned Preview Cards behind Math (clearly visible on BOTH mobile 390px and desktop 1280px!)
 */
function MathFannedCards() {
  return (
    <div className="pointer-events-none" aria-hidden="true">
      {/* math-1: left (-31deg) */}
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 h-[184px] w-[184px] overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-3.5 shadow-[0_12px_30px_rgba(15,23,42,0.1)]"
        style={
          {
            '--fan-x': '-138px',
            '--fan-y': '4px',
            '--fan-mx': '-76px',
            '--fan-my': '-8px',
            '--fan-rot': '-29deg',
            animationDelay: '55ms',
          } as FanCardStyle
        }
      >
        <div className="flex items-center justify-between px-2 font-mono text-[10px] font-bold text-[#334155]">
          <span>x</span>
          <span>f(x) = x²</span>
          <span>f(x)</span>
        </div>
        <svg viewBox="0 0 150 130" className="mt-1 size-full">
          <defs>
            <radialGradient id="m1Glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#7491FF" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#7491FF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="75" cy="70" r="46" fill="url(#m1Glow)" />
          {['-4', '-3', '3', '4'].map((n, i) => {
            const y = 20 + i * 22
            return (
              <g key={n}>
                <text x="14" y={y + 4} fontSize="10" fontWeight="700" fill="#64748b" fontFamily="monospace">
                  {n}
                </text>
                <circle cx="28" cy={y} r="2.5" fill="#94a3b8" />
                <path d={`M31 ${y} C68 ${y}, 82 36, 118 32`} fill="none" stroke="#cbd5e1" strokeWidth="1.4" />
              </g>
            )
          })}
          <rect x="6" y="98" width="18" height="18" rx="5" fill="#DAE2FF" />
          <text x="15" y="111" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#375CE3" fontFamily="monospace">
            5
          </text>
          <circle cx="28" cy="107" r="3" fill="#456DFF" />
          <path d="M31 107 C74 107, 82 54, 118 52" fill="none" stroke="#456DFF" strokeWidth="2.4" />
          <text x="128" y="24" fontSize="10" fontWeight="700" fill="#334155" fontFamily="monospace">
            0
          </text>
          <text x="128" y="42" fontSize="10" fontWeight="700" fill="#334155" fontFamily="monospace">
            9
          </text>
        </svg>
      </div>

      {/* math-2: top (-15deg) */}
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 h-[184px] w-[184px] overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-3 shadow-[0_12px_30px_rgba(15,23,42,0.1)]"
        style={
          {
            '--fan-x': '-38px',
            '--fan-y': '-98px',
            '--fan-mx': '-14px',
            '--fan-my': '-102px',
            '--fan-rot': '-15deg',
            animationDelay: '0ms',
          } as FanCardStyle
        }
      >
        <svg viewBox="0 0 150 150" className="size-full">
          {[28, 52, 76, 100, 124].map((p) => (
            <g key={p}>
              <line x1={p} y1="14" x2={p} y2="130" stroke="#f1f5f9" strokeWidth="1.1" />
              <line x1="22" y1={p} x2="138" y2={p} stroke="#f1f5f9" strokeWidth="1.1" />
            </g>
          ))}
          <line x1="28" y1="12" x2="28" y2="134" stroke="#334155" strokeWidth="1.4" />
          <line x1="22" y1="124" x2="140" y2="124" stroke="#334155" strokeWidth="1.4" />
          {[1, 2, 3, 4].map((n) => (
            <g key={n}>
              <text x="17" y={127 - n * 24} fontSize="8.5" fontWeight="700" fill="#64748b">
                {n}
              </text>
              <text x={26 + n * 24} y="137" fontSize="8.5" fontWeight="700" fill="#64748b">
                {n}
              </text>
            </g>
          ))}
          <line x1="34" y1="18" x2="108" y2="128" stroke="#456DFF" strokeWidth="2.2" />
          <line x1="26" y1="118" x2="134" y2="42" stroke="#7491FF" strokeWidth="2" />
          <circle cx="71" cy="73" r="6" fill="#ffffff" stroke="#456DFF" strokeWidth="2.5" />
          <circle cx="71" cy="73" r="2.5" fill="#456DFF" />
          <circle cx="54" cy="98" r="5" fill="#ffffff" stroke="#456DFF" strokeWidth="2.2" />
          <circle cx="54" cy="98" r="2.2" fill="#456DFF" />
        </svg>
      </div>

      {/* math-3: right (+21deg) */}
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 h-[184px] w-[184px] overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-3.5 shadow-[0_12px_30px_rgba(15,23,42,0.1)]"
        style={
          {
            '--fan-x': '78px',
            '--fan-y': '-30px',
            '--fan-mx': '68px',
            '--fan-my': '-38px',
            '--fan-rot': '21deg',
            animationDelay: '30ms',
          } as FanCardStyle
        }
      >
        <div className="mb-1.5 flex justify-around font-serif text-[11px] font-bold italic text-[#334155]">
          <span>y</span>
          <span>3</span>
        </div>
        <div className="space-y-1.5 rounded-xl border border-[#e2e8f0] p-2">
          <div className="grid grid-cols-4 gap-1">
            {['x', 'x', 'x', 'x'].map((t, i) => (
              <span
                key={i}
                className="grid h-11 place-items-center rounded-md bg-[#ABBDFF] font-serif text-xs font-bold italic text-[#142563]"
              >
                {t}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className="h-4 rounded-sm bg-[#d4d4d8]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * 3 Mirrored Fanned Preview Cards behind CS (clearly visible on BOTH mobile 390px and desktop 1280px!)
 */
function CsFannedCards() {
  return (
    <div className="pointer-events-none" aria-hidden="true">
      {/* cs-1: left (-21deg) */}
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 h-[184px] w-[184px] overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-3.5 text-left shadow-[0_12px_30px_rgba(15,23,42,0.1)]"
        style={
          {
            '--fan-x': '-92px',
            '--fan-y': '-30px',
            '--fan-mx': '-68px',
            '--fan-my': '-38px',
            '--fan-rot': '-21deg',
            animationDelay: '30ms',
          } as FanCardStyle
        }
      >
        <div className="space-y-1.5 font-mono text-[8.5px] font-bold leading-tight text-[#334155]">
          <p>
            <span className="text-[#94a3b8]">1 </span>
            <span className="text-[#7c3aed]">password</span> = &quot;code&quot;
          </p>
          <p>
            <span className="text-[#94a3b8]">2 </span>
            <span className="text-[#7c3aed]">guess</span> = &quot;node&quot;
          </p>
          <p>
            <span className="text-[#94a3b8]">3 </span>
            <span className="text-[#2563eb]">for</span> i <span className="text-[#2563eb]">in</span> range(4):
          </p>
          <p className="pl-3">
            <span className="text-[#2563eb]">if</span> guess[i] == password[i]:
          </p>
          <p className="pl-6 text-[#16a34a]">match += 1</p>
          <p className="pl-3">
            <span className="text-[#2563eb]">else</span>:
          </p>
          <p className="pl-6 text-[#874DE5]">skip()</p>
          <p>
            <span className="text-[#94a3b8]">8 </span>print(match)
          </p>
        </div>
      </div>

      {/* cs-2: top (+15deg) */}
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 h-[184px] w-[184px] overflow-hidden rounded-2xl border border-black/[0.06] bg-[#F5F0FF] p-3 shadow-[0_12px_30px_rgba(15,23,42,0.1)]"
        style={
          {
            '--fan-x': '28px',
            '--fan-y': '-98px',
            '--fan-mx': '14px',
            '--fan-my': '-102px',
            '--fan-rot': '15deg',
            animationDelay: '0ms',
          } as FanCardStyle
        }
      >
        <div className="mx-auto grid h-[92px] w-[92px] grid-cols-2 gap-1 rounded-xl bg-white p-1.5 shadow-xs">
          <div className="rounded-md bg-[#bbf7d0]" />
          <div className="grid place-items-center rounded-md bg-[#e2e8f0]">
            <span className="size-3 rounded-full bg-[#22c55e]" />
          </div>
          <div className="grid place-items-center rounded-md bg-[#e2e8f0]">
            <span className="size-3.5 rounded-sm bg-[#874DE5]" />
          </div>
          <div className="rounded-md bg-[#bbf7d0]" />
        </div>
        <div className="mt-3 rounded-lg bg-[#874DE5] px-2.5 py-1.5 text-center font-mono text-[9.5px] font-extrabold text-white shadow-xs">
          drive forward
        </div>
      </div>

      {/* cs-3: right (+29deg) */}
      <div
        className="br-fan-card absolute top-1/2 left-1/2 z-0 h-[184px] w-[184px] overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-3.5 shadow-[0_12px_30px_rgba(15,23,42,0.1)]"
        style={
          {
            '--fan-x': '130px',
            '--fan-y': '4px',
            '--fan-mx': '76px',
            '--fan-my': '-8px',
            '--fan-rot': '29deg',
            animationDelay: '55ms',
          } as FanCardStyle
        }
      >
        <div className="flex items-center justify-between text-[9px] font-extrabold text-[#334155]">
          <span>Bookings</span>
          <span className="rounded-full bg-[#EBE0FF] px-1.5 py-0.5 text-[#5A2EA3]">0</span>
        </div>
        <div className="mt-3 space-y-2.5">
          <div className="h-3.5 w-3/5 rounded-md bg-[#B689FF]" />
          <div className="ml-6 h-3.5 w-3/5 rounded-md bg-[#874DE5]" />
          <div className="ml-12 h-3.5 w-2/5 rounded-md bg-[#5A2EA3]" />
          <div className="ml-4 h-3.5 w-1/2 rounded-md bg-[#D8B4FE]" />
        </div>
      </div>
    </div>
  )
}

export function BrilliantSubjectFan({ selected, ru, onSelect }: BrilliantSubjectFanProps) {
  const mathSelected = selected === 'math'
  const csSelected = selected === 'cs'

  return (
    <div
      role="radiogroup"
      aria-label={ru ? 'Направление' : 'Yo‘nalish'}
      className="relative mt-6 flex w-full items-center justify-center gap-3 pt-14 pb-6 md:mt-12 md:gap-4 md:py-10"
    >
      <style>{`
        @keyframes brFanBurstMobile {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) translate3d(0, 10px, 0) scale(0.42) rotate(0deg);
          }
          100% {
            opacity: 1;
            transform: translate(-50%, -50%) translate3d(var(--fan-mx), var(--fan-my), 0) scale(0.68) rotate(var(--fan-rot));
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
          animation: brFanBurstMobile 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .br-subj-idle { transform: scale(0.97); }
        .br-subj-math-active { transform: translateX(18px) scale(0.96); }
        .br-subj-math-shrunk { transform: translateX(8px) scale(0.76); }
        .br-subj-cs-active { transform: translateX(-18px) scale(0.96); }
        .br-subj-cs-shrunk { transform: translateX(-8px) scale(0.76); }

        @media (min-width: 768px) {
          .br-fan-card {
            animation: brFanBurstDesktop 440ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .br-subj-idle { transform: scale(0.95); }
          .br-subj-math-active { transform: translateX(-36px) scale(1); }
          .br-subj-math-shrunk { transform: translateX(-36px) scale(0.7); }
          .br-subj-cs-active { transform: translateX(36px) scale(1); }
          .br-subj-cs-shrunk { transform: translateX(36px) scale(0.7); }
        }
        @media (prefers-reduced-motion: reduce) {
          .br-fan-card {
            animation: none !important;
            opacity: 1;
            transform: translate(-50%, -50%) translate3d(var(--fan-x), var(--fan-y), 0) rotate(var(--fan-rot));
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
        className={`relative max-w-[162px] flex-1 cursor-pointer select-none transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none md:w-[178px] md:max-w-[178px] md:flex-none ${
          mathSelected
            ? 'br-subj-math-active z-20'
            : csSelected
              ? 'br-subj-math-shrunk z-10'
              : 'br-subj-idle z-10'
        }`}
      >
        {mathSelected && <MathFannedCards />}

        <div className="relative z-10 flex h-[216px] w-full flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl bg-[#F7F7F8] px-4 py-6 ring-1 ring-black/[0.035] transition-shadow duration-300 md:h-[228px]">
          <span
            aria-hidden="true"
            style={{
              backgroundImage: 'linear-gradient(155deg, #EFF6FB 0%, #D4E2FF 52%, #7294FF 100%)',
            }}
            className={`pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500 ease-out ${
              mathSelected ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div className="relative z-10 flex flex-col items-center gap-5">
            <MathStarburstSvg />
            <span
              className={`px-2 text-center text-[15px] font-bold leading-snug transition-colors duration-200 ${
                mathSelected ? 'text-[#141414]' : 'text-[#52525b]'
              }`}
            >
              {ru ? 'Математика' : 'Matematika'}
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
        className={`relative max-w-[162px] flex-1 cursor-pointer select-none transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none md:w-[178px] md:max-w-[178px] md:flex-none ${
          csSelected
            ? 'br-subj-cs-active z-20'
            : mathSelected
              ? 'br-subj-cs-shrunk z-10'
              : 'br-subj-idle z-10'
        }`}
      >
        {csSelected && <CsFannedCards />}

        <div className="relative z-10 flex h-[216px] w-full flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl bg-[#F7F7F8] px-4 py-6 ring-1 ring-black/[0.035] transition-shadow duration-300 md:h-[228px]">
          <span
            aria-hidden="true"
            style={{
              backgroundImage: 'linear-gradient(155deg, #F6F1FF 0%, #DFD0FF 52%, #A57BFF 100%)',
            }}
            className={`pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500 ease-out ${
              csSelected ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div className="relative z-10 flex flex-col items-center gap-5">
            <CsKnotStylusSvg />
            <span
              className={`px-2 text-center text-[15px] font-bold leading-snug transition-colors duration-200 ${
                csSelected ? 'text-[#141414]' : 'text-[#52525b]'
              }`}
            >
              {ru ? 'Информатика и код' : 'Informatika va dasturlash'}
            </span>
          </div>
        </div>
      </button>
    </div>
  )
}
