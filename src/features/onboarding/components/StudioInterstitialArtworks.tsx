import type { StudioInterstitialArt } from './BrilliantWelcomeVisuals'

/** Crisp Brilliant-style white-outlined black pointer cursor */
function CrispCursor({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={`pointer-events-none select-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.55)] ${className}`}
      aria-hidden="true"
    >
      <path
        d="M7 5 L29 14.5 L19.2 18.8 L14.8 29 Z"
        fill="#09090B"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Mini skill-dumbbell icon matching Brilliant's skill map badges */
function DumbbellGlyph({ className = 'size-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="M5.2 10.8 L10.8 5.2 M3.4 9 L7 12.6 M9 3.4 L12.6 7 M2.3 10.7 L5.3 13.7 M10.7 2.3 L13.7 5.3"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** 1) Math Guided Sketch — 1:1 Brilliant Android `(x+4)(x+2)=?` with soft emerald aura & cursor */
function MathGuidedSketchArt({ dark }: { dark: boolean }) {
  const topText = dark ? 'text-[#F4F4F5]' : 'text-[#18181B]'
  const innerCard =
    'bg-[#141619] border-white/[0.10] shadow-[0_0_40px_rgba(74,222,128,0.34),0_12px_28px_rgba(0,0,0,0.45)]'
  const tileBg = 'bg-[#181A1E] border-white/[0.22] text-[#F4F4F5]'

  return (
    <div className="flex w-full flex-col items-center select-none">
      {/* Top problem prompt */}
      <p className={`mb-5 font-sans text-[15px] font-medium tracking-wide ${topText}`}>
        (x+4)(x+2) =?
      </p>

      {/* Luminous emerald-aura interactive workspace (1:1 Brilliant Android) */}
      <div className={`relative w-full rounded-2xl border px-3.5 pt-4 pb-5 ${innerCard}`}>
        {/* Row 1: ( [x] + 4 ) ( [x] + 2 ) */}
        <div className="flex items-center justify-center gap-1 font-sans text-[15px] font-medium text-[#E4E4E7]">
          <span className="text-[20px] font-light text-[#A1A1AA]">(</span>
          <span className="inline-grid size-[20px] place-items-center rounded-[4px] bg-[#2563EB] text-[12px] font-bold text-white shadow-[0_2px_6px_rgba(37,99,235,0.45)]">
            x
          </span>
          <span>+</span>
          <span>4</span>
          <span className="text-[20px] font-light text-[#A1A1AA]">)</span>
          <span className="ml-0.5 text-[20px] font-light text-[#A1A1AA]">(</span>
          <span className="inline-grid size-[20px] place-items-center rounded-[4px] bg-[#2563EB] text-[12px] font-bold text-white shadow-[0_2px_6px_rgba(37,99,235,0.45)]">
            x
          </span>
          <span>+</span>
          <span>2</span>
          <span className="text-[20px] font-light text-[#A1A1AA]">)</span>
        </div>

        {/* Glowing FOIL connector arc + downward pointer */}
        <svg viewBox="0 0 240 34" className="mx-auto -mt-0.5 h-[32px] w-[216px] overflow-visible" aria-hidden="true">
          <defs>
            <filter id="sketchGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M 52 5 L 52 13 Q 52 19 59 19 L 173 19 Q 180 19 180 13 L 180 5"
            fill="none"
            stroke="#6EE7B7"
            strokeWidth="2.1"
            strokeLinecap="round"
            filter="url(#sketchGlow)"
          />
          <path
            d="M 88 19 L 88 30 M 83.5 25.5 L 88 30.5 L 92.5 25.5"
            fill="none"
            stroke="#6EE7B7"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#sketchGlow)"
          />
          <circle cx="52" cy="5" r="5.2" fill="#A7F3D0" filter="url(#sketchGlow)" />
          <circle cx="180" cy="5" r="5.2" fill="#A7F3D0" filter="url(#sketchGlow)" />
        </svg>

        {/* Row 2: = x² + [active] + [slot] + [slot] */}
        <div className="mt-1 flex items-center justify-center gap-1.5 font-sans text-[14px] text-[#D4D4D8]">
          <span>=</span>
          <span className="inline-flex items-start">
            <span className="inline-grid size-[18px] place-items-center rounded-[4px] bg-[#2563EB] text-[11px] font-bold text-white">
              x
            </span>
            <span className="-mt-1 ml-0.5 text-[10px] font-bold text-[#93C5FD]">2</span>
          </span>
          <span className="text-[#A1A1AA]">+</span>
          <span className="h-[34px] w-[36px] rounded-[8px] border border-[#6EE7B7]/35 bg-[#33363C] shadow-[0_0_16px_rgba(74,222,128,0.28)]" />
          <span className="text-[#A1A1AA]">+</span>
          <span className="h-[34px] w-[34px] rounded-[8px] border border-dashed border-white/30 bg-[#2A2C31]" />
          <span className="text-[#A1A1AA]">+</span>
          <span className="h-[34px] w-[34px] rounded-[8px] border border-dashed border-white/30 bg-[#2A2C31]" />
        </div>

        {/* Crisp pointer cursor */}
        <CrispCursor className="absolute right-0 -bottom-5 size-12" />
      </div>

      {/* Bottom 6 tactile choice tiles */}
      <div className="mt-6 grid w-full grid-cols-6 gap-1.5 px-0.5">
        {[
          { num: '2', hasX: true },
          { num: '4', hasX: true },
          { num: '8', hasX: true },
          { num: '2', hasX: false },
          { num: '4', hasX: false },
          { num: '8', hasX: false },
        ].map((item, idx) => (
          <div
            key={idx}
            className={`flex h-[34px] items-center justify-center gap-0.5 rounded-[8px] border text-[12px] font-bold shadow-[0_2px_0_rgba(0,0,0,0.5)] ${tileBg}`}
          >
            <span>{item.num}</span>
            {item.hasX && (
              <span className="inline-grid size-[13px] place-items-center rounded-[3px] bg-[#2563EB] text-[9px] font-extrabold text-white">
                x
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

/** 2) Math Area Model — `(x + 5)(y + 3)` 2×2 tactile grid + emerald speech pill */
function MathAreaModelArt({ ru, dark }: { ru: boolean; dark: boolean }) {
  const ink = dark ? 'text-[#E4E4E7]' : 'text-[#18181B]'
  const axisLine = dark ? 'border-white/20' : 'border-black/20'

  return (
    <div className="flex w-full flex-col items-center select-none">
      {/* Top expression */}
      <div className={`mb-4 flex items-center gap-1.5 font-mono text-[16px] font-semibold ${ink}`}>
        <span className="opacity-65">(</span>
        <span className="inline-grid size-6 place-items-center rounded-md bg-[#991B1B] text-[13px] font-bold text-[#FECACA] ring-1 ring-[#F87171]/35">
          x
        </span>
        <span>+ 5</span>
        <span className="opacity-65">)(</span>
        <span className="inline-grid size-6 place-items-center rounded-md bg-[#92400E] text-[13px] font-bold text-[#FDE68A] ring-1 ring-[#FBBF24]/35">
          y
        </span>
        <span>+ 3</span>
        <span className="opacity-65">)</span>
      </div>

      {/* 2x2 Area Grid */}
      <div className="grid w-full max-w-[244px] grid-cols-[28px_1fr_1.15fr] items-center gap-x-2 gap-y-2">
        <div />
        <div className="flex justify-center">
          <span className="inline-grid size-6 place-items-center rounded-md bg-[#991B1B] font-mono text-[12px] font-bold text-[#FECACA]">
            x
          </span>
        </div>
        <div className={`text-center font-mono text-[14px] font-bold ${ink}`}>5</div>

        <div className="flex justify-center">
          <span className="inline-grid size-6 place-items-center rounded-md bg-[#92400E] font-mono text-[12px] font-bold text-[#FDE68A]">
            y
          </span>
        </div>
        <div className={`relative flex h-[92px] items-center justify-center rounded-2xl bg-gradient-to-b from-[#F97316] to-[#EA580C] font-mono text-[18px] font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_12px_rgba(234,88,12,0.3)]`}>
          yx
        </div>
        <div className="flex h-[92px] items-center justify-center rounded-2xl bg-gradient-to-b from-[#FBBF24] to-[#D97706] font-mono text-[18px] font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_12px_rgba(217,119,6,0.28)]">
          5y
        </div>

        <div className={`col-span-3 my-0.5 border-t ${axisLine}`} />

        <div className={`text-center font-mono text-[14px] font-bold ${ink}`}>3</div>
        <div className="flex h-[68px] items-center justify-center rounded-2xl bg-gradient-to-b from-[#FB7185] to-[#E11D48] font-mono text-[17px] font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_12px_rgba(225,29,72,0.26)]">
          3x
        </div>
        <div className="flex h-[68px] items-center justify-center rounded-2xl border-2 border-[#4ADE80] bg-[#14171A] font-mono text-[20px] font-extrabold text-white shadow-[0_0_24px_rgba(74,222,128,0.34)]">
          ?
        </div>
      </div>

      {/* Speech pill */}
      <div className="mt-5 rounded-full border border-[#4ADE80]/35 bg-[#192822] px-4 py-2 text-[12.5px] font-semibold text-[#ECFDF5] shadow-[0_6px_18px_rgba(0,0,0,0.28)]">
        {ru ? 'Давайте найдём этот член' : 'Keling, bu hadni topamiz'}
      </div>
    </div>
  )
}

/** 3) Math Homework Scan — crisp notebook page with emerald scanner reticle + chat dock */
function MathHomeworkScanArt({ ru }: { ru: boolean }) {
  return (
    <div className="relative flex w-full flex-col overflow-hidden rounded-3xl bg-[#ECEAE4] shadow-[0_14px_34px_rgba(0,0,0,0.35)] select-none">
      {/* Notebook paper equations */}
      <div className="relative grid grid-cols-2 gap-2 px-3.5 pt-5 pb-6 text-[#1E293B]">
        {/* Left solved equation */}
        <div className="flex flex-col gap-1 font-mono text-[11px] leading-snug">
          <div className="flex items-center gap-1 font-bold">
            <span>3. 4(x+1)=20</span>
            <span className="inline-grid size-4 place-items-center rounded bg-[#DCFCE7] text-[10px] font-black text-[#16A34A] ring-1 ring-[#22C55E]/50">
              ✓
            </span>
          </div>
          <p className="pl-2.5 text-[11.5px] italic text-[#475569]">4x + 4 = 20</p>
          <p className="pl-3.5 text-[11.5px] italic text-[#475569]">4x = 16</p>
          <p className="pl-4 text-[11.5px] font-bold italic underline decoration-[#334155]">x = 4</p>
        </div>

        {/* Right actively scanned equation */}
        <div className="relative rounded-xl border-2 border-[#34D399] bg-gradient-to-b from-[#ECFDF5] via-[#D1FAE5]/75 to-[#F8FAFC] p-2 font-mono text-[11px] shadow-[0_0_20px_rgba(52,211,153,0.42)]">
          {/* Scanner laser line */}
          <div className="pointer-events-none absolute inset-x-0 top-[44%] h-[2px] bg-[#10B981] shadow-[0_0_10px_#10B981]" />
          <p className="font-bold text-[#0F172A]">4. 3x+5=2x+12</p>
          <p className="pl-1.5 text-[11px] text-[#64748B]">−2x</p>
          <p className="pl-2 font-semibold text-[#0F172A]">x + 5 = 12</p>
          <p className="pl-3 font-bold text-[#059669]">−5</p>
          <div className="mt-0.5 flex items-center gap-1 pl-3 font-bold text-[#0F172A]">
            <span>x =</span>
            <span className="inline-grid size-4 place-items-center rounded border border-[#10B981] bg-white text-[10px] text-[#059669]">
              ?
            </span>
          </div>
        </div>
      </div>

      {/* Bottom dark translucent AI chat sheet */}
      <div className="flex flex-col gap-2 bg-[#16181D] px-3 pt-2.5 pb-3.5">
        <div className="mx-auto h-1 w-8 rounded-full bg-white/20" />
        <div className="self-end rounded-2xl rounded-br-sm bg-[#272A32] px-3 py-1.5 text-[11px] font-medium text-[#F4F4F5]">
          {ru ? 'вычтем 5 с обеих сторон' : 'har ikki tomondan 5 ayiramiz'}
        </div>
        <div className="self-start rounded-2xl rounded-bl-sm border border-[#4ADE80]/35 bg-[#152A22] px-3 py-1.5 text-[11px] font-semibold text-[#D1FAE5] shadow-[0_0_14px_rgba(74,222,128,0.2)]">
          {ru ? 'Верно! Чему теперь равен x?' : 'To‘g‘ri! Endi x nechiga teng?'}
        </div>
      </div>
    </div>
  )
}

/** 4) Math Test Plan — crisp study plan card + 4/5 completion row */
function MathTestPlanArt({ ru }: { ru: boolean }) {
  return (
    <div className="flex w-full flex-col gap-3 select-none">
      {/* Mini app grid icon + top progress track */}
      <div className="flex flex-col gap-2.5 px-1">
        <div className="grid size-8 grid-cols-3 gap-0.5 rounded-lg bg-[#202227] p-1.5 ring-1 ring-white/10">
          {['#60A5FA', '#E4E4E7', '#FBBF24', '#FBBF24', '#E4E4E7', '#60A5FA', '#A1A1AA', '#60A5FA', '#60A5FA'].map(
            (c, i) => (
              <span key={i} className="rounded-[2px]" style={{ backgroundColor: c }} />
            ),
          )}
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#24262C]">
          <div className="h-full w-[58%] rounded-full bg-gradient-to-r from-[#4F46E5] to-[#818CF8]" />
        </div>
      </div>

      {/* Card 1: Start here (emerald active glow) */}
      <div className="rounded-2xl border border-[#4ADE80]/65 bg-[#15171B] p-3.5 shadow-[0_0_24px_rgba(74,222,128,0.18)]">
        <p className="text-left text-[13px] font-extrabold text-white">
          {ru ? 'Начните с этого' : 'Shundan boshlang'}
        </p>
        <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#1E2026] px-3 py-2.5">
          <span className="size-4 shrink-0 rounded-full border-2 border-white/25" />
          <span className="min-w-0 flex-1 truncate text-left text-[12px] font-semibold text-[#F4F4F5]">
            {ru ? 'Разложение на множители' : 'Ko‘paytuvchilarga ajratish'}
          </span>
          <span className="shrink-0 text-[11px] font-semibold text-[#A1A1AA]">
            {ru ? '3 мин' : '3 daq'}
          </span>
        </div>
      </div>

      {/* Card 2: Completing the square 4/5 */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#15171B] p-3.5 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[12.5px] font-bold text-white">
            {ru ? 'Выделение квадрата' : 'Kvadratga to‘ldirish'}
          </p>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="text-[11px] font-bold tabular-nums text-[#A1A1AA]">4 / 5</span>
            <span className="rounded-full border border-[#F59E0B]/45 bg-[#F59E0B]/15 px-2 py-0.5 text-[10px] font-bold text-[#FBBF24]">
              {ru ? 'Почти' : 'Deyarli'}
            </span>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-5 gap-1.5">
          {[true, true, true, true, false].map((done, i) => (
            <div
              key={i}
              className={`grid h-9 place-items-center rounded-xl text-[13px] font-black ${
                done
                  ? 'bg-gradient-to-b from-[#34D399] to-[#16A34A] text-white shadow-[0_3px_0_#15803D]'
                  : 'border border-white/10 bg-[#22242A] text-transparent'
              }`}
            >
              ✓
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** 5 & 7) Skill Map — crisp connected node graph for Math or CS */
function SkillMapArt({ track, ru }: { track: 'math' | 'cs'; ru: boolean }) {
  const labels =
    track === 'cs'
      ? {
          tl: ru ? 'Хеш-таблицы' : 'Xesh-jadvallar',
          tr: ru ? 'Модульность' : 'Modullashtirish',
          center: ru ? 'Функции' : 'Funksiyalar',
          bl: ru ? 'Композиция' : 'Funksiya tarkibi',
          br: ru ? 'Вложенные циклы' : 'Ichki sikllar',
        }
      : {
          tl: ru ? 'Проценты' : 'Foizlar',
          tr: ru ? 'Функции' : 'Funksiyalar',
          center: ru ? 'Линейные функции' : 'Chiziqli funksiyalar',
          bl: ru ? 'Квадратные ур.' : 'Kvadrat tenglamalar',
          br: ru ? 'Квадратные функ.' : 'Kvadrat funksiyalar',
        }

  const barTop = track === 'cs' ? 'from-[#C084FC] to-[#818CF8]' : 'from-[#60A5FA] to-[#3B82F6]'
  const barCenter = track === 'cs' ? 'from-[#A855F7] to-[#2DD4BF]' : 'from-[#3B82F6] to-[#34D399]'

  return (
    <div className="relative h-[300px] w-full select-none">
      {/* Dashed graph connector edges */}
      <svg viewBox="0 0 280 300" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <g stroke="#52525B" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" opacity="0.7">
          <line x1="72" y1="68" x2="112" y2="116" />
          <line x1="200" y1="68" x2="168" y2="116" />
          <line x1="112" y1="184" x2="78" y2="232" />
          <line x1="168" y1="184" x2="202" y2="232" />
        </g>
        <circle cx="112" cy="190" r="3.5" fill="#34D399" />
        <circle cx="168" cy="190" r="3.5" fill="#34D399" />
      </svg>

      {/* Top-left muted node */}
      <div className="absolute top-3 left-2 w-[112px] rounded-2xl bg-[#3F4147] p-3 text-left shadow-md">
        <div className="mb-2 h-1.5 w-10 rounded-full bg-gradient-to-r from-[#FDBA74] to-[#FDE68A]" />
        <p className="text-[11.5px] font-bold leading-tight text-white">{labels.tl}</p>
      </div>

      {/* Top-right node */}
      <div className="absolute top-2 right-2 w-[124px] rounded-2xl border border-white/10 bg-[#181A1F] p-3 text-left shadow-lg">
        <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-[#272A32] text-[#A1A1AA] ring-1 ring-white/10">
          <DumbbellGlyph />
        </span>
        <div className={`mb-2 h-1.5 w-11 rounded-full bg-gradient-to-r ${barTop}`} />
        <p className="text-[11.5px] font-bold leading-tight text-white">{labels.tr}</p>
      </div>

      {/* Center active glowing node */}
      <div className="absolute top-1/2 left-1/2 z-10 w-[176px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border-[1.5px] border-[#4ADE80] bg-[#14171A] p-4 text-left shadow-[0_0_32px_rgba(74,222,128,0.28)]">
        <span className="absolute -top-2.5 -right-2.5 grid size-7 place-items-center rounded-full border border-[#4ADE80] bg-white text-[#111827] shadow-md">
          <DumbbellGlyph className="size-3.5" />
        </span>
        <div className={`mb-2.5 h-1.5 w-14 rounded-full bg-gradient-to-r ${barCenter}`} />
        <p className="text-[15px] font-extrabold leading-snug text-white">{labels.center}</p>
      </div>

      {/* Bottom-left node */}
      <div className="absolute bottom-3 left-2 w-[124px] rounded-2xl border border-white/10 bg-[#181A1F] p-3 text-left shadow-lg">
        <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-[#272A32] text-[#A1A1AA] ring-1 ring-white/10">
          <DumbbellGlyph />
        </span>
        <div className="mb-2 h-1.5 w-11 rounded-full bg-gradient-to-r from-[#60A5FA] to-[#A855F7]" />
        <p className="text-[11.5px] font-bold leading-tight text-white">{labels.bl}</p>
      </div>

      {/* Bottom-right node */}
      <div className="absolute right-2 bottom-3 w-[124px] rounded-2xl border border-white/10 bg-[#181A1F] p-3 text-left shadow-lg">
        <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-[#272A32] text-[#A1A1AA] ring-1 ring-white/10">
          <DumbbellGlyph />
        </span>
        <div className="mb-2 h-1.5 w-11 rounded-full bg-gradient-to-r from-[#60A5FA] to-[#A855F7]" />
        <p className="text-[11.5px] font-bold leading-tight text-white">{labels.br}</p>
      </div>
    </div>
  )
}

/** 6) Math Weak Spots — `y = (x + 1)² − 4` crisp SVG parabola graph */
function MathWeakSpotsArt({ ru, dark }: { ru: boolean; dark: boolean }) {
  const formulaInk = dark ? 'text-[#F4F4F5]' : 'text-[#18181B]'

  return (
    <div className="flex w-full flex-col items-center select-none">
      {/* Top 3 skill dots */}
      <div className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-[#22C55E] shadow-[0_0_8px_#22C55E]" />
        <span className="size-2.5 rounded-full bg-[#22C55E] shadow-[0_0_8px_#22C55E]" />
        <span className="size-2.5 rounded-full bg-[#3F3F46]" />
      </div>

      <p className="mt-2 flex items-center gap-1.5 text-[11.5px] font-bold text-[#818CF8]">
        <DumbbellGlyph className="size-3.5" />
        {ru ? 'Укрепление навыка' : 'Ko‘nikmani mustahkamlash'}
      </p>

      {/* Formula */}
      <div className={`mt-2 mb-3 flex items-center gap-1.5 font-mono text-[16px] font-bold ${formulaInk}`}>
        <span className="inline-grid size-6 place-items-center rounded-md bg-[#7F1D1D] text-[13px] italic text-[#FCA5A5] ring-1 ring-[#F87171]/35">
          y
        </span>
        <span>= (</span>
        <span className="inline-grid size-6 place-items-center rounded-md bg-[#1D4ED8] text-[13px] italic text-[#BFDBFE] ring-1 ring-[#60A5FA]/40">
          x
        </span>
        <span>+ 1)</span>
        <span className="-mt-2 text-[11px]">2</span>
        <span>− 4</span>
      </div>

      {/* Crisp SVG Coordinate Plane & Parabola */}
      <div className="w-full overflow-hidden rounded-2xl border border-white/10 bg-[#14161B] p-2 shadow-lg">
        <svg viewBox="0 0 220 185" className="block w-full" aria-hidden="true">
          {/* Grid lines */}
          <g stroke="#272A34" strokeWidth="1">
            {[22, 44, 66, 88, 110, 132, 154, 176, 198].map((x) => (
              <line key={`vx-${x}`} x1={x} y1="6" x2={x} y2="179" />
            ))}
            {[18, 40, 62, 84, 106, 128, 150, 172].map((y) => (
              <line key={`hy-${y}`} x1="8" y1={y} x2="212" y2={y} />
            ))}
          </g>
          {/* Axes */}
          <line x1="110" y1="6" x2="110" y2="179" stroke="#52525B" strokeWidth="1.5" />
          <line x1="8" y1="106" x2="212" y2="106" stroke="#52525B" strokeWidth="1.5" />
          <text x="116" y="18" fill="#A1A1AA" fontSize="11" fontStyle="italic" fontFamily="serif">y</text>
          <text x="200" y="99" fill="#A1A1AA" fontSize="11" fontStyle="italic" fontFamily="serif">x</text>
          <text x="97" y="65" fill="#71717A" fontSize="9.5">2</text>
          <text x="97" y="21" fill="#71717A" fontSize="9.5">4</text>
          <text x="151" y="119" fill="#71717A" fontSize="9.5">2</text>
          <text x="61" y="119" fill="#71717A" fontSize="9.5">-2</text>
          <text x="94" y="153" fill="#71717A" fontSize="9.5">-2</text>

          {/* Parabola y = (x + 1)^2 - 4 (vertex at x=88, y=166) */}
          <path
            d="M 26 8 Q 88 324 150 8"
            fill="none"
            stroke="#6366F1"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Interactive handles */}
          <circle cx="88" cy="164" r="7.5" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="132" cy="106" r="7.5" fill="#60A5FA" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      </div>
    </div>
  )
}

/** 8) CS Python Pace — interactive Python snippet + choice pills + Q&A */
function CsPythonPaceArt({ ru }: { ru: boolean }) {
  return (
    <div className="relative flex w-full flex-col gap-2.5 select-none">
      {/* Top output badge */}
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1B1D22] px-3 py-1.5 text-[10.5px] font-extrabold tracking-wider text-[#A1A1AA] uppercase">
        <span>?</span>
        <span>{ru ? 'ВЫВОД' : 'NATIJA'}</span>
      </div>

      {/* Glowing code editor card */}
      <div className="rounded-2xl border border-[#4ADE80]/60 bg-[#131519] p-3.5 text-left font-mono text-[11.5px] leading-relaxed shadow-[0_0_24px_rgba(74,222,128,0.18)]">
        <div className="flex gap-2.5">
          <span className="text-[#52525B]">1</span>
          <span className="text-[#E4E4E7]">
            username = <span className="text-[#FBBF24]">&quot;KivviDev&quot;</span>
          </span>
        </div>
        <div className="flex gap-2.5">
          <span className="text-[#52525B]">2</span>
          <span className="text-[#E4E4E7]">
            failed_logins = <span className="text-[#C084FC]">2</span>
          </span>
        </div>
        <div className="flex gap-2.5">
          <span className="text-[#52525B]">3</span>
          <span className="text-[#E4E4E7]">
            failed_logins += <span className="text-[#C084FC]">3</span>
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-2.5">
          <span className="text-[#52525B]">4</span>
          <span className="text-[#34D399]">
            print(<span className="text-[#FBBF24]">&quot;{ru ? 'Блок?' : 'Blok?'}&quot;</span>,
          </span>
        </div>
        <div className="mt-1 pl-5">
          <span className="inline-flex items-center rounded-lg border border-[#34D399] bg-[#162C25] px-2.5 py-1 text-[11px] font-bold text-[#A7F3D0]">
            failed_logins &gt; 5
          </span>
          <span className="ml-1 text-[#E4E4E7]">)</span>
        </div>

        {/* Choice pills */}
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          <div className="rounded-lg border border-white/10 bg-[#1D2026] px-2 py-1.5 text-[10px] text-[#D4D4D8]">
            failed_logins &lt; 5
          </div>
          <div className="rounded-lg border border-white/10 bg-[#1D2026] px-2 py-1.5 text-[10px] text-[#D4D4D8]">
            failed_logins &lt;= 5
          </div>
        </div>
      </div>

      {/* Guided question pill */}
      <div className="relative rounded-2xl border border-[#4ADE80]/40 bg-[#15201D] px-3 py-2 text-center text-[11px] font-semibold text-white">
        {ru ? 'Чему равно ' : 'Bu qatorda '}
        <code className="rounded bg-[#262B36] px-1.5 py-0.5 font-mono text-[10.5px] text-[#93C5FD]">
          failed_logins
        </code>
        {ru ? ' здесь?' : ' nechiga teng?'}
        <CrispCursor className="absolute -right-1 -bottom-5 size-8" />
      </div>

      <div className="self-end rounded-full bg-[#24262C] px-3.5 py-1.5 text-[11px] font-semibold text-[#F4F4F5] ring-1 ring-white/10">
        {ru ? 'Да, понятно!' : 'Ha, tushundim!'}
      </div>
    </div>
  )
}

/** 9) CS Delivery Map — crisp SVG city route A→B + code loop blocks */
function CsDeliveryMapArt({ ru }: { ru: boolean }) {
  return (
    <div className="flex w-full flex-col gap-3 select-none">
      {/* Crisp SVG city map */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#D7DCE3] shadow-md">
        <svg viewBox="0 0 260 120" className="block w-full" aria-hidden="true">
          {/* Park patch */}
          <rect x="172" y="54" width="88" height="66" fill="#C6E4CE" />
          {/* Streets */}
          <g stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round">
            <line x1="0" y1="28" x2="260" y2="18" />
            <line x1="0" y1="68" x2="260" y2="58" />
            <line x1="0" y1="104" x2="260" y2="96" />
            <line x1="68" y1="0" x2="76" y2="120" />
            <line x1="126" y1="0" x2="132" y2="120" />
            <line x1="186" y1="0" x2="192" y2="120" />
          </g>
          {/* Green delivery path A -> B */}
          <path
            d="M 74 102 L 130 100 L 128 63 L 188 60 L 186 22"
            fill="none"
            stroke="#16A34A"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Blue direction arrows */}
          <polygon points="128,74 122,84 134,84" fill="#2563EB" />
          <polygon points="164,61 154,55 154,67" fill="#2563EB" />
          {/* Pin A */}
          <circle cx="74" cy="102" r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
          <g transform="translate(74, 80)">
            <circle r="11" fill="#FFFFFF" />
            <text textAnchor="middle" dy="4" fill="#18181B" fontSize="11" fontWeight="800">A</text>
          </g>
          {/* Pin B */}
          <circle cx="186" cy="22" r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
          <g transform="translate(186, 8)">
            <circle r="10" fill="#FFFFFF" />
            <text textAnchor="middle" dy="3.5" fill="#18181B" fontSize="10.5" fontWeight="800">B</text>
          </g>
        </svg>
      </div>

      {/* Block code card */}
      <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-[#15171C] p-3 text-left font-mono text-[11px]">
        <div className="flex items-center gap-1.5">
          <span className="w-3 text-[#52525B]">1</span>
          <span className="rounded-lg bg-[#272A32] px-2 py-1 font-bold text-white">while</span>
          <span className="rounded-lg bg-[#272A32] px-2 py-1 font-semibold text-[#E4E4E7]">
            {ru ? 'есть_заказ' : 'buyurtma_bor'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 text-[#52525B]">2</span>
          <span className="ml-2 rounded-lg bg-[#272A32] px-2 py-1 font-bold text-white">while</span>
          <span className="rounded-lg bg-[#272A32] px-2 py-1 font-semibold text-[#E4E4E7]">
            {ru ? 'не_на_месте' : 'manzilda_emas'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 text-[#52525B]">3</span>
          <span className="ml-5 rounded-lg bg-[#3B82F6] px-2.5 py-1 font-bold text-white shadow-sm">
            {ru ? 'вперёд()' : 'oldinga_yurish()'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 text-[#52525B]">4</span>
          <span className="ml-5 h-7 flex-1 rounded-lg border border-[#4ADE80] bg-[#162721] shadow-[0_0_16px_rgba(74,222,128,0.22)]" />
        </div>
      </div>

      <div className="self-start rounded-full border border-[#4ADE80]/35 bg-[#162420] px-3.5 py-1.5 text-[11px] font-semibold text-[#ECFDF5]">
        {ru ? 'Куда должна поехать машина?' : 'Mashina qayerga yurishi kerak?'}
      </div>
    </div>
  )
}

/** 10) CS AI Debug — amber terminal output + recursive Python bug card */
function CsAiDebugArt({ ru }: { ru: boolean }) {
  return (
    <div className="flex w-full flex-col gap-3 select-none">
      {/* Output terminal */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#15171B] shadow-md">
        <div className="flex items-center justify-between bg-[#FBBF24] px-3 py-1.5 text-[10.5px] font-extrabold tracking-wider text-[#18181B] uppercase">
          <span>▾ {ru ? 'ВЫВОД' : 'NATIJA'}</span>
          <span>×</span>
        </div>
        <div className="space-y-0.5 px-3 py-2.5 text-left font-mono text-[11px] text-[#F87171]">
          <p>cache_coins(5)</p>
          <p className="pl-3">cache_coins(5)</p>
          <p className="pl-6">cache_coins(5)</p>
        </div>
      </div>

      {/* Code card with emerald highlight */}
      <div className="rounded-2xl border border-[#4ADE80]/65 bg-[#13161A] p-3.5 text-left font-mono text-[11px] leading-relaxed shadow-[0_0_24px_rgba(74,222,128,0.18)]">
        <p className="text-[#E4E4E7]">
          <span className="mr-2 text-[#52525B]">1</span>
          <span className="text-[#60A5FA]">def</span> <span className="text-[#34D399]">cache_coins</span>(n):
        </p>
        <p className="text-[#E4E4E7]">
          <span className="mr-2 text-[#52525B]">2</span>
          {'  '}
          <span className="text-[#60A5FA]">if</span> n == <span className="text-[#FBBF24]">1</span>:
        </p>
        <p className="text-[#E4E4E7]">
          <span className="mr-2 text-[#52525B]">3</span>
          {'    '}
          <span className="text-[#60A5FA]">return</span> <span className="text-[#FBBF24]">1</span>
        </p>
        <div className="my-0.5 flex flex-wrap items-center gap-1 text-[#E4E4E7]">
          <span className="mr-1 text-[#52525B]">4</span>
          <span className="text-[#60A5FA]">return</span>
          <span className="rounded bg-[#272A32] px-1.5 py-0.5 text-[10.5px]">2</span>
          <span className="rounded bg-[#272A32] px-1.5 py-0.5 text-[10.5px]">*</span>
          <span className="rounded-md border border-[#4ADE80] bg-[#162C25] px-2 py-0.5 text-[10.5px] font-bold text-[#A7F3D0]">
            cache_coins(n)
          </span>
        </div>
        <p className="text-[#E4E4E7]">
          <span className="mr-2 text-[#52525B]">5</span>
          jami = cache_coins(<span className="text-[#FBBF24]">5</span>)
        </p>
      </div>

      <div className="self-start rounded-full border border-[#4ADE80]/35 bg-[#162420] px-3.5 py-1.5 text-[11px] font-semibold text-[#ECFDF5]">
        {ru ? 'Давайте исправим эту ошибку.' : 'Keling, bu xatoni tuzatamiz.'}
      </div>
    </div>
  )
}

/** 11) CS Photo Filter — vector solarize split preview + Python code + dragged 128 tile */
function CsPhotoFilterArt() {
  return (
    <div className="relative flex w-full flex-col items-center gap-2.5 select-none">
      {/* Vector Solarize Moon Horizon Preview */}
      <div className="w-full max-w-[232px] overflow-hidden rounded-2xl border-2 border-white/15 bg-[#181A1F] p-1.5 shadow-xl">
        <svg viewBox="0 0 220 154" className="block w-full rounded-xl" aria-hidden="true">
          <defs>
            <linearGradient id="solarSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#090A0F" />
              <stop offset="65%" stopColor="#1F1912" />
              <stop offset="100%" stopColor="#925A1E" />
            </linearGradient>
            <linearGradient id="solarGround" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          {/* Upper warm sky + sunlit horizon */}
          <rect x="0" y="0" width="220" height="82" fill="url(#solarSky)" />
          <path d="M 0 66 Q 110 52 220 62 L 220 82 L 0 82 Z" fill="#B47B38" />
          {/* Lower solarized monochrome lunar ground */}
          <rect x="0" y="82" width="220" height="72" fill="url(#solarGround)" />
          <ellipse cx="44" cy="112" rx="18" ry="6" fill="#475569" opacity="0.6" />
          <ellipse cx="176" cy="128" rx="24" ry="7" fill="#1E293B" opacity="0.55" />
          {/* Crisp threshold scan line */}
          <line x1="0" y1="82" x2="220" y2="82" stroke="#4ADE80" strokeWidth="1.5" strokeDasharray="5 4" opacity="0.75" />
          {/* Stylized astronaut silhouette */}
          <g transform="translate(110, 86)">
            <ellipse cx="6" cy="40" rx="26" ry="7" fill="#0F172A" opacity="0.45" />
            {/* Backpack */}
            <rect x="-18" y="-32" width="36" height="34" rx="7" fill="#E2E8F0" />
            {/* Legs */}
            <rect x="-13" y="4" width="11" height="32" rx="5" fill="#F1F5F9" />
            <rect x="2" y="4" width="11" height="32" rx="5" fill="#CBD5E1" />
            {/* Torso */}
            <rect x="-15" y="-22" width="30" height="30" rx="9" fill="#F8FAFC" />
            {/* Arms */}
            <rect x="-25" y="-18" width="10" height="24" rx="5" fill="#E2E8F0" transform="rotate(12 -20 -10)" />
            <rect x="15" y="-18" width="10" height="24" rx="5" fill="#CBD5E1" transform="rotate(-12 20 -10)" />
            {/* Helmet + golden visor */}
            <circle cx="0" cy="-35" r="14" fill="#F8FAFC" />
            <ellipse cx="2" cy="-35" rx="9.5" ry="7.5" fill="#78350F" />
            <ellipse cx="4" cy="-37" rx="4" ry="2.2" fill="#FDE68A" opacity="0.65" />
          </g>
        </svg>
      </div>

      {/* Chevron arrow */}
      <svg viewBox="0 0 20 12" className="h-2.5 w-4 text-[#71717A]" fill="none" aria-hidden="true">
        <path d="M3 9 L10 3 L17 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Code block + dragged 128 tile */}
      <div className="relative w-full rounded-2xl border border-white/10 bg-[#15171C] p-3.5 text-left font-mono text-[11px] leading-relaxed shadow-lg">
        <p className="text-[#E4E4E7]">
          <span className="mr-2 text-[#52525B]">1</span>
          <span className="text-[#F59E0B]">def</span> solarize(value):
        </p>
        <div className="my-1 flex items-center gap-1.5 text-[#E4E4E7]">
          <span className="mr-1 text-[#52525B]">2</span>
          <span className="text-[#F59E0B]">if</span>
          <span className="rounded-md border border-white/15 bg-[#23262E] px-2 py-0.5 text-[10.5px]">color</span>
          <span>&gt;</span>
          <span className="h-6 w-14 rounded-md border border-dashed border-white/30 bg-[#1C1F26]" />
        </div>
        <div className="flex items-center gap-1.5 text-[#E4E4E7]">
          <span className="mr-1 text-[#52525B]">3</span>
          <span className="ml-3 text-[#F59E0B]">return</span>
          <span className="rounded-md border border-white/15 bg-[#23262E] px-2 py-0.5 text-[10.5px]">255 - color</span>
        </div>

        {/* Floating dragged `128` tile + cursor */}
        <div className="absolute -top-4 -right-2 flex rotate-6 items-center rounded-xl border border-white/20 bg-[#22252C] px-3.5 py-1.5 font-mono text-[15px] font-extrabold text-[#4ADE80] shadow-[0_10px_22px_rgba(0,0,0,0.48)]">
          128
          <CrispCursor className="absolute -right-2 -bottom-5 size-8 -rotate-6" />
        </div>
      </div>
    </div>
  )
}

export function StudioInterstitialArtwork({
  artwork,
  ru,
  dark,
}: {
  artwork: StudioInterstitialArt
  ru: boolean
  dark: boolean
}) {
  switch (artwork) {
    case 'math_guided_sketch':
      return <MathGuidedSketchArt dark={dark} />
    case 'math_area_model':
      return <MathAreaModelArt ru={ru} dark={dark} />
    case 'math_homework_scan':
      return <MathHomeworkScanArt ru={ru} />
    case 'math_test_plan':
      return <MathTestPlanArt ru={ru} />
    case 'math_skill_map':
      return <SkillMapArt track="math" ru={ru} />
    case 'math_weak_spots':
      return <MathWeakSpotsArt ru={ru} dark={dark} />
    case 'cs_skill_map':
      return <SkillMapArt track="cs" ru={ru} />
    case 'cs_python_pace':
      return <CsPythonPaceArt ru={ru} />
    case 'cs_delivery_map':
      return <CsDeliveryMapArt ru={ru} />
    case 'cs_ai_debug':
      return <CsAiDebugArt ru={ru} />
    case 'cs_photo_filter':
      return <CsPhotoFilterArt />
  }
}
