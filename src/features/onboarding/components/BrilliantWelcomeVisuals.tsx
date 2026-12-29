import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { KojiMascot } from '../KojiMascot'
import { SubGoalIconSvg } from './BrilliantSubjectFan'

export type WelcomeTrack = 'math' | 'cs'

/**
 * S04 Motivation (Brilliant Android 1:1): 4 glossy 3D-rendered 64x64 inline SVGs
 */
export function MotivationIconSvg({
  id,
  dark = true,
}: {
  id: 'school' | 'career' | 'sharp' | 'child'
  dark?: boolean
}) {
  if (id === 'school') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="size-16 shrink-0 drop-shadow-[0_6px_10px_rgba(15,23,42,0.18)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nbCover3d" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8AE3D8" />
            <stop offset="55%" stopColor="#5EC7BB" />
            <stop offset="100%" stopColor="#3EA69B" />
          </linearGradient>
          <linearGradient id="nbSpine3d" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1F242D" />
            <stop offset="55%" stopColor="#454D5B" />
            <stop offset="100%" stopColor="#262B35" />
          </linearGradient>
        </defs>
        <g transform="rotate(-15 32 33)">
          <rect x="15" y="9" width="33" height="44" rx="4" fill="#2D8B81" />
          <path d="M17 11.5 L46.5 9.5 L48 13 L18 14 Z" fill="#F8FAFC" />
          <path d="M17 11.5 L22 10.8 L22 14 L17 14 Z" fill="#CBD5E1" />
          <rect x="15" y="12" width="33" height="43" rx="3.8" fill="url(#nbCover3d)" />
          <line x1="22" y1="12.8" x2="46" y2="12.8" stroke="#B9F3EC" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M15 15.5a3.5 3.5 0 0 1 3.5-3.5h4v43h-4a3.5 3.5 0 0 1-3.5-3.5V15.5z" fill="url(#nbSpine3d)" />
          <rect x="22" y="12" width="1.2" height="43" fill="#2A7A71" opacity="0.65" />
          <rect x="29" y="18.5" width="12.5" height="6.8" rx="1.8" fill="#465A65" />
          <rect x="29" y="18.5" width="12.5" height="1.2" rx="0.6" fill="#2D3B43" opacity="0.65" />
        </g>
      </svg>
    )
  }

  if (id === 'career') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="size-16 shrink-0 drop-shadow-[0_6px_10px_rgba(15,23,42,0.16)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="grBoard" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F4F5F7" />
            <stop offset="100%" stopColor="#E2E5EA" />
          </linearGradient>
          <linearGradient id="grArrowTop" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#16A34A" />
            <stop offset="55%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#5EE287" />
          </linearGradient>
        </defs>
        <rect
          x="10"
          y="13"
          width="42"
          height="42"
          rx="7"
          fill={dark ? 'none' : 'url(#grBoard)'}
          stroke={dark ? '#52525B' : '#D4D8DF'}
          strokeWidth={dark ? '2' : '1.4'}
        />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={13 + c * 12.5}
              y={16 + r * 12.5}
              width="10.8"
              height="10.8"
              rx="2"
              fill={dark ? 'none' : '#FFFFFF'}
              fillOpacity={dark ? 0 : 0.72}
              stroke={dark ? '#52525B' : '#DCE0E7'}
              strokeWidth={dark ? '1.3' : '0.9'}
            />
          )),
        )}
        <path
          d="M14 51.5 L26.5 31.5 L34.5 38.5 L49.5 18.5"
          fill="none"
          stroke="#116930"
          strokeWidth="6.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon points="56,11.5 42,14.5 53.5,25.5" fill="#116930" />
        <path
          d="M14 49 L26.5 29 L34.5 36 L49.5 16"
          fill="none"
          stroke="url(#grArrowTop)"
          strokeWidth="5.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon points="56,9 42,12 53.5,23" fill="url(#grArrowTop)" />
        <path
          d="M14.5 47.8 L26.5 28.4 L34.5 35.2 L48.5 16.5"
          fill="none"
          stroke="#BBF7D0"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.75"
        />
      </svg>
    )
  }

  if (id === 'sharp') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="size-16 shrink-0 drop-shadow-[0_6px_10px_rgba(147,51,234,0.22)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tgRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFD6F3" />
            <stop offset="100%" stopColor="#F09AD8" />
          </linearGradient>
          <linearGradient id="tgPurple" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#8B46E8" />
          </linearGradient>
        </defs>
        <ellipse cx="35.8" cy="34.2" rx="20.5" ry="20.5" fill="#D282BE" />
        <circle cx="33.8" cy="32.5" r="20.2" fill="url(#tgRim)" />
        <circle cx="33.8" cy="32.5" r="14.4" fill="url(#tgPurple)" />
        <circle cx="33.8" cy="32.5" r="9.1" fill="#FFD4F2" />
        <circle cx="33.8" cy="32.5" r="4.4" fill="#8B46E8" />
        <path
          d="M20 20 A18 18 0 0 1 46 19"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.65"
        />
        <line x1="14" y1="35" x2="33.5" y2="33.5" stroke="#6B21A8" strokeWidth="2.4" strokeLinecap="round" opacity="0.24" />
        <path d="M8 23.5 L18 25.5 L15.5 29.5 L6.5 27 Z" fill="#A855F7" />
        <path d="M7 30.5 L16 29.5 L18.5 33 L9 34 Z" fill="#7E22CE" />
        <path d="M9 26 L18 27.8 L17.5 30.2 L8.5 28.8 Z" fill="#E9D5FF" />
        <line x1="15" y1="28.5" x2="31" y2="31.8" stroke="#52525B" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="15.5" y1="27.8" x2="30.5" y2="31" stroke="#E4E4E7" strokeWidth="1.1" strokeLinecap="round" />
        <polygon points="30.5,30.5 34.4,32.6 30,33" fill="#27272A" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className="size-16 shrink-0 drop-shadow-[0_6px_10px_rgba(15,23,42,0.18)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rkFlameOuter" x1="0.8" y1="0.2" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="55%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
        <linearGradient id="rkHull3d" x1="0.15" y1="0.1" x2="0.85" y2="0.9">
          <stop offset="0%" stopColor="#FAFAFA" />
          <stop offset="48%" stopColor="#D4D4D8" />
          <stop offset="100%" stopColor="#9CA3AF" />
        </linearGradient>
        <linearGradient id="rkFin3d" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9CA3AF" />
          <stop offset="100%" stopColor="#52525B" />
        </linearGradient>
      </defs>
      <g transform="rotate(45 32 32)">
        <path d="M32 45 C27 45, 25.5 52, 32 60 C38.5 52, 37 45, 32 45 Z" fill="url(#rkFlameOuter)" />
        <path d="M32 46.5 C29.2 46.5, 28.5 51, 32 55.5 C35.5 51, 34.8 46.5, 32 46.5 Z" fill="#FEF08A" />
        <path d="M23 33 C16 35, 14 42, 15 47 C19 45, 22 43, 25 42 Z" fill="url(#rkFin3d)" />
        <path d="M41 33 C48 35, 50 42, 49 47 C45 45, 42 43, 39 42 Z" fill="#52525B" />
        <rect x="26.5" y="42.5" width="11" height="3.2" rx="1.5" fill="#52525B" />
        <path d="M32 7 C23 14, 21 28, 24.5 43 H39.5 C43 28, 41 14, 32 7 Z" fill="url(#rkHull3d)" />
        <path
          d="M31 10 C25.5 16, 24.2 27, 26.5 40"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.8"
        />
        <ellipse cx="32" cy="20.5" rx="5.2" ry="3.2" fill="#3F3F46" />
        <ellipse cx="30.2" cy="19.5" rx="1.8" ry="0.9" fill="#E4E4E7" opacity="0.8" />
        <rect x="30.6" y="33" width="2.8" height="10.5" rx="1.4" fill="#71717A" />
      </g>
    </svg>
  )
}

export type AnyLevelId =
  | 'arithmetic'
  | 'basic_algebra'
  | 'algebra'
  | 'calculus'
  | 'cs_beginner'
  | 'cs_basics'
  | 'cs_algorithms'
  | 'cs_advanced'

/**
 * S12 Level Diagrams — Full Dark & Light support (`br_app_s12.png`)
 */
export function LevelDiagramSvg({ id, dark = true }: { id: AnyLevelId; dark?: boolean }) {
  const ink = dark ? 'text-[#E4E4E7]' : 'text-[#3F3F46]'
  const bluePillBg = dark ? '#1E3A8A' : '#DAE2FF'
  const blueAccent = dark ? '#60A5FA' : '#456DFF'
  const purplePillBg = dark ? '#3B1D73' : '#EBE0FF'
  const purpleAccent = dark ? '#C084FC' : '#7C3AED'

  if (id === 'arithmetic') {
    return (
      <svg viewBox="0 0 110 62" className={`h-[62px] w-[110px] shrink-0 ${ink}`} aria-hidden="true">
        <text x="17" y="37" fill="currentColor" fontFamily="Georgia, serif" fontSize="19" fontWeight="500">
          5 ×
        </text>
        <text x="53" y="23" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontSize="15" fontWeight="500">
          1
        </text>
        <line x1="46" y1="29.5" x2="60" y2="29.5" stroke="currentColor" strokeWidth="1.4" />
        <text x="53" y="47" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontSize="15" fontWeight="500">
          2
        </text>
        <text x="67" y="36.5" fill="currentColor" fontFamily="Georgia, serif" fontSize="18" fontWeight="500">
          =
        </text>
        <text x="84" y="38" fill={blueAccent} fontFamily="Georgia, serif" fontSize="21" fontWeight="700">
          ?
        </text>
      </svg>
    )
  }

  if (id === 'basic_algebra') {
    return (
      <svg viewBox="0 0 110 62" className={`h-[62px] w-[110px] shrink-0 ${ink}`} aria-hidden="true">
        <text x="55" y="20" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontSize="16.5" fontWeight="500">
          <tspan fontStyle="italic">x</tspan> − 8 = 10
        </text>
        <rect x="27" y="28" width="27" height="25" rx="6" fill={bluePillBg} />
        <text x="40.5" y="44.5" textAnchor="middle" fill={blueAccent} fontSize="13" fontWeight="700">
          +8
        </text>
        <rect x="64" y="28" width="27" height="25" rx="6" fill={bluePillBg} />
        <text x="77.5" y="44.5" textAnchor="middle" fill={blueAccent} fontSize="13" fontWeight="700">
          +8
        </text>
      </svg>
    )
  }

  if (id === 'algebra') {
    return (
      <svg viewBox="0 0 110 62" className={`h-[62px] w-[110px] shrink-0 ${ink}`} aria-hidden="true">
        <line x1="14" y1="29" x2="96" y2="29" stroke="currentColor" strokeWidth="1.1" opacity="0.65" />
        <line x1="25" y1="9" x2="25" y2="54" stroke="currentColor" strokeWidth="1.1" opacity="0.65" />
        <circle cx="59" cy="48" r="6.8" fill={blueAccent} opacity="0.35" />
        <path d="M31 12 Q59 84 87 12" fill="none" stroke={blueAccent} strokeWidth="2.1" strokeLinecap="round" />
        <polygon points="30,9 27,16 34,14.5" fill={blueAccent} />
        <polygon points="88,9 84,14.5 91,16" fill={blueAccent} />
        <circle cx="59" cy="48" r="2.6" fill={blueAccent} stroke="currentColor" strokeWidth="1" />
        <circle cx="38.5" cy="29" r="2.6" fill={blueAccent} stroke="currentColor" strokeWidth="1" />
        <circle cx="79.5" cy="29" r="2.6" fill={blueAccent} stroke="currentColor" strokeWidth="1" />
      </svg>
    )
  }

  if (id === 'calculus') {
    return (
      <svg viewBox="0 0 110 62" className={`h-[62px] w-[110px] shrink-0 ${ink}`} aria-hidden="true">
        <path d="M34 49 L34 18.5 C48 11, 63 16, 77 35.5 L77 49 Z" fill={blueAccent} opacity="0.35" />
        <line x1="16" y1="49" x2="95" y2="49" stroke="currentColor" strokeWidth="1.15" opacity="0.65" />
        <line x1="21" y1="8" x2="21" y2="54" stroke="currentColor" strokeWidth="1.15" opacity="0.65" />
        <line x1="34" y1="18.5" x2="34" y2="49" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 2" opacity="0.65" />
        <line x1="77" y1="35.5" x2="77" y2="49" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 2" opacity="0.65" />
        <path d="M21 31 C35 11, 56 10, 88 53" fill="none" stroke={blueAccent} strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="34" cy="18.5" r="2.6" fill={blueAccent} stroke="currentColor" strokeWidth="1" />
        <circle cx="77" cy="35.5" r="2.6" fill={blueAccent} stroke="currentColor" strokeWidth="1" />
        <circle cx="34" cy="49" r="2.6" fill={blueAccent} stroke="currentColor" strokeWidth="1" />
        <circle cx="77" cy="49" r="2.6" fill={blueAccent} stroke="currentColor" strokeWidth="1" />
      </svg>
    )
  }

  if (id === 'cs_beginner') {
    return (
      <svg viewBox="0 0 110 62" className="h-[62px] w-[110px] shrink-0" aria-hidden="true">
        <rect x="16" y="10" width="78" height="19" rx="5.5" fill="#874DE5" />
        <text x="55" y="23" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontSize="10" fontWeight="700">
          move →
        </text>
        <rect x="24" y="33" width="62" height="19" rx="5.5" fill={purplePillBg} stroke="#A78BFA" strokeWidth="1.2" />
        <text x="55" y="46" textAnchor="middle" fill={purpleAccent} fontFamily="monospace" fontSize="10" fontWeight="700">
          repeat 3
        </text>
      </svg>
    )
  }

  if (id === 'cs_basics') {
    return (
      <svg viewBox="0 0 110 62" className={`h-[62px] w-[110px] shrink-0 ${ink}`} aria-hidden="true">
        <text x="16" y="24" fill={purpleAccent} fontFamily="monospace" fontSize="12.5" fontWeight="700">
          if <tspan fill="currentColor">x &gt; 0:</tspan>
        </text>
        <rect x="26" y="31" width="64" height="21" rx="5.5" fill={purplePillBg} />
        <text x="58" y="45" textAnchor="middle" fill={purpleAccent} fontFamily="monospace" fontSize="11.5" fontWeight="700">
          x += 1
        </text>
      </svg>
    )
  }

  if (id === 'cs_algorithms') {
    return (
      <svg viewBox="0 0 110 62" className={`h-[62px] w-[110px] shrink-0 ${ink}`} aria-hidden="true">
        <line x1="55" y1="14" x2="33" y2="33" stroke="#A78BFA" strokeWidth="1.8" />
        <line x1="55" y1="14" x2="77" y2="33" stroke={purpleAccent} strokeWidth="2.1" />
        <line x1="77" y1="33" x2="64" y2="50" stroke={purpleAccent} strokeWidth="2.1" />
        <line x1="77" y1="33" x2="90" y2="50" stroke="#A78BFA" strokeWidth="1.8" />
        <circle cx="77" cy="33" r="8" fill={purpleAccent} opacity="0.28" />
        <circle cx="55" cy="14" r="4.5" fill={purpleAccent} stroke="currentColor" strokeWidth="1" />
        <circle cx="33" cy="33" r="4" fill={purplePillBg} stroke="currentColor" strokeWidth="1" />
        <circle cx="77" cy="33" r="4.5" fill={purpleAccent} stroke="currentColor" strokeWidth="1" />
        <circle cx="64" cy="50" r="4" fill={purpleAccent} stroke="currentColor" strokeWidth="1" />
        <circle cx="90" cy="50" r="4" fill={purplePillBg} stroke="currentColor" strokeWidth="1" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 110 62" className={`h-[62px] w-[110px] shrink-0 ${ink}`} aria-hidden="true">
      {[16, 31, 46].map((y1) =>
        [22, 40].map((y2) => (
          <line key={`${y1}-${y2}`} x1="28" y1={y1} x2="56" y2={y2} stroke="#A78BFA" strokeWidth="1.3" opacity="0.7" />
        )),
      )}
      <line x1="56" y1="22" x2="84" y2="31" stroke={purpleAccent} strokeWidth="2" />
      <line x1="56" y1="40" x2="84" y2="31" stroke={purpleAccent} strokeWidth="2" />
      <circle cx="84" cy="31" r="8.5" fill={purpleAccent} opacity="0.3" />
      {[16, 31, 46].map((y) => (
        <circle key={y} cx="28" cy={y} r="3.5" fill={purplePillBg} stroke="currentColor" strokeWidth="1" />
      ))}
      {[22, 40].map((y) => (
        <circle key={y} cx="56" cy={y} r="4" fill="#A78BFA" stroke="currentColor" strokeWidth="1" />
      ))}
      <circle cx="84" cy="31" r="4.5" fill={purpleAccent} stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}

export type StudioInterstitialArt =
  | 'math_area_model'
  | 'math_homework_scan'
  | 'math_test_plan'
  | 'math_skill_map'
  | 'math_guided_sketch'
  | 'math_weak_spots'
  | 'cs_skill_map'
  | 'cs_weak_spots'
  | 'cs_python_pace'
  | 'cs_delivery_map'
  | 'cs_ai_debug'
  | 'cs_photo_filter'

/**
 * Brilliant Android 1:1 Studio Interstitial Stage (`vid3_sheet10..11`, `vid5_sheet07..08`):
 * Renders the official dual-theme (`#141414` / `#FFFFFF`) phone-bezel + Koji artwork directly on canvas!
 */
export function BrilliantStudioInterstitial({
  artwork,
  alt,
  dark = true,
}: {
  artwork: StudioInterstitialArt
  alt: string
  ru?: boolean
  dark?: boolean
  talking?: boolean
}) {
  const src =
    artwork === 'cs_weak_spots'
      ? dark
        ? '/onboarding/visuals/cs_weak_spots_dark.png'
        : '/onboarding/visuals/cs_weak_spots_light.png'
      : dark
        ? `/onboarding/visuals/${artwork}.webp`
        : `/onboarding/visuals/${artwork}_light.webp`

  return (
    <div className="relative mt-2 flex h-[372px] w-full max-w-[356px] items-center justify-center">
      <img
        src={src}
        alt={alt}
        data-artwork={artwork}
        loading="eager"
        decoding="async"
        draggable={false}
        className="pointer-events-none block max-h-full max-w-full select-none object-contain"
      />
    </div>
  )
}

/**
 * Brilliant Android 1:1 Educators / Learning Science Trust Stage:
 * Renders the official track-specific (`math` / `cs`) and theme-specific (`dark` / `light`)
 * 3-portrait educators + university logos visual seamlessly on `#141414` / `#FFFFFF`.
 */
export function EducatorsTrustStage({
  track = 'math',
  ru,
  dark = true,
}: {
  track?: WelcomeTrack
  ru: boolean
  dark?: boolean
}) {
  const src = dark
    ? `/onboarding/visuals/educators_${track}.webp`
    : `/onboarding/visuals/educators_${track}_light.webp`

  return (
    <div className="mt-4 flex h-[368px] w-full max-w-[356px] flex-col items-center justify-center">
      <img
        src={src}
        alt={
          ru
            ? 'Преподаватели из Stanford, MIT, Harvard, Cornell University и Caltech'
            : 'Stanford, MIT, Harvard, Cornell University va Caltech ekspertlari'
        }
        loading="eager"
        decoding="async"
        draggable={false}
        className="pointer-events-none block max-h-full max-w-full select-none object-contain"
      />
      <span className="sr-only">Stanford, MIT, Harvard, Cornell University, Caltech</span>
    </div>
  )
}

/**
 * S09 Ask Koji Chat Composer Showcase (Brilliant Android 1:1):
 * Renders the official dual-theme Ask Koji showcase asset (`ask_koji_dark.webp` / `ask_koji_light.webp`)
 * seamlessly on `#141414` / `#FFFFFF`.
 */
export function AskKojiChatStage({
  track,
  ru,
  dark = true,
}: {
  track: WelcomeTrack
  ru: boolean
  dark?: boolean
  talking?: boolean
}) {
  const src =
    track === 'cs'
      ? dark
        ? '/onboarding/visuals/ask_koji_cs_dark.png'
        : '/onboarding/visuals/ask_koji_cs_light.png'
      : dark
        ? '/onboarding/visuals/ask_koji_dark.webp'
        : '/onboarding/visuals/ask_koji_light.webp'

  return (
    <div className="mt-2 flex h-[340px] w-full max-w-[356px] items-center justify-center">
      <img
        src={src}
        alt={ru ? 'Спроси Коджи о любой задаче' : 'Kojidan istalgan savolni so‘rang'}
        data-artwork={track === 'cs' ? 'ask_koji_cs' : 'ask_koji_math'}
        loading="eager"
        decoding="async"
        draggable={false}
        className="pointer-events-none block max-h-full max-w-full select-none object-contain"
      />
    </div>
  )
}

/**
 * Math Diagnostics (Brilliant Android 1:1 — frameless directly on `#121212`, ZERO outer card box!)
 */
export function DiagnosticCoordinateCard({
  variant,
  dark = true,
}: {
  variant: 'vertical' | 'diagonal'
  ru: boolean
  dark?: boolean
}) {
  const axisStroke = dark ? '#F4F4F5' : '#27272A'
  const gridStroke = dark ? '#262629' : '#E5E7EB'
  const labelFill = dark ? '#F4F4F5' : '#141414'

  return (
    <div className="flex w-full max-w-[348px] flex-col items-center justify-center py-2">
      <svg
        viewBox="0 0 240 200"
        style={{
          maskImage: 'radial-gradient(ellipse 88% 88% at 50% 50%, black 66%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 88% 88% at 50% 50%, black 66%, transparent 100%)',
        }}
        className="mx-auto h-[228px] w-full max-w-[274px]"
        aria-hidden="true"
      >
        {[24, 48, 72, 96, 120, 144, 168, 192, 216].map((x) => (
          <line key={`v${x}`} x1={x} y1="12" x2={x} y2="188" stroke={gridStroke} strokeWidth="1" />
        ))}
        {[20, 44, 68, 92, 116, 140, 164, 188].map((y) => (
          <line key={`h${y}`} x1="12" y1={y} x2="228" y2={y} stroke={gridStroke} strokeWidth="1" />
        ))}

        {variant === 'vertical' ? (
          <>
            <line x1="18" y1="100" x2="222" y2="100" stroke={axisStroke} strokeWidth="1.6" />
            <polygon points="227,100 219,95.5 219,104.5" fill={axisStroke} />
            <line x1="120" y1="184" x2="120" y2="16" stroke={axisStroke} strokeWidth="1.6" />
            <polygon points="120,11 115.5,19 124.5,19" fill={axisStroke} />

            <circle cx="54" cy="80" r="4.5" fill="#A1A1AA" />
            <circle cx="54" cy="152" r="4.5" fill="#A1A1AA" />
            <text x="54" y="69" textAnchor="middle" fill={labelFill} fontSize="11.5" fontWeight="600" fontFamily="monospace">
              (−17, 3)
            </text>
            <text x="54" y="141" textAnchor="middle" fill={labelFill} fontSize="11.5" fontWeight="600" fontFamily="monospace">
              (−17, −14)
            </text>
          </>
        ) : (
          <>
            <line x1="28" y1="148" x2="218" y2="148" stroke={axisStroke} strokeWidth="1.6" />
            <polygon points="223,148 215,143.5 215,152.5" fill={axisStroke} />
            <line x1="72" y1="184" x2="72" y2="18" stroke={axisStroke} strokeWidth="1.6" />
            <polygon points="72,13 67.5,21 76.5,21" fill={axisStroke} />

            <circle cx="96" cy="54" r="4.6" fill="#F97316" />
            <circle cx="164" cy="124" r="4.6" fill="#F97316" />
            <text x="98" y="42" textAnchor="middle" fill={labelFill} fontSize="11.5" fontWeight="600" fontFamily="monospace">
              (1, 5)
            </text>
            <text x="164" y="112" textAnchor="middle" fill={labelFill} fontSize="11.5" fontWeight="600" fontFamily="monospace">
              (4, 1)
            </text>
          </>
        )}
      </svg>

      {variant === 'diagonal' && (
        <div
          className={`mt-3 w-full max-w-[272px] overflow-hidden rounded-xl border ${
            dark ? 'border-white/[0.15] bg-[#161618] text-[#F4F4F5]' : 'border-[#D4D4D8] bg-[#F8FAFC] text-[#141414]'
          }`}
        >
          <div className="flex items-center justify-center gap-1 px-3 py-2.5 font-serif text-sm">
            <span>√((</span>
            <span className={`inline-block size-5 rounded border border-dashed ${dark ? 'border-white/30 bg-[#262629]' : 'border-[#94A3B8] bg-white'}`} />
            <span>−</span>
            <span className={`inline-block size-5 rounded border border-dashed ${dark ? 'border-white/30 bg-[#262629]' : 'border-[#94A3B8] bg-white'}`} />
            <span>)² + (</span>
            <span className={`inline-block size-5 rounded border border-dashed ${dark ? 'border-white/30 bg-[#262629]' : 'border-[#94A3B8] bg-white'}`} />
            <span>−</span>
            <span className={`inline-block size-5 rounded border border-dashed ${dark ? 'border-white/30 bg-[#262629]' : 'border-[#94A3B8] bg-white'}`} />
            <span>)²)</span>
          </div>
          <div
            className={`flex items-center justify-center gap-1.5 border-t py-1.5 text-xs font-semibold ${
              dark ? 'border-white/[0.1] text-[#A1A1AA]' : 'border-[#E5E7EB] text-[#64748B]'
            }`}
          >
            <span>=</span>
            <span className={`grid size-5 place-items-center rounded text-[11px] font-bold ${dark ? 'bg-[#262629] text-white' : 'bg-[#E5E7EB] text-[#141414]'}`}>
              ?
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export function DiagnosticEquationCard({ ru, dark = true }: { ru: boolean; dark?: boolean }) {
  const options = ru
    ? ['Одно решение', 'Бесконечно много решений', 'Нет решений']
    : ['Bitta yechim', 'Cheksiz ko‘p yechim', 'Yechimi yo‘q']

  return (
    <div className="flex w-full max-w-[332px] flex-col justify-center py-4">
      <div className={`mb-7 flex items-center justify-center gap-1.5 font-sans text-[22px] font-semibold ${dark ? 'text-white' : 'text-[#141414]'}`}>
        <span>6</span>
        <span className="rounded bg-[#1E3A8A] px-2 py-0.5 text-[17px] font-bold text-[#93C5FD]">
          x
        </span>
        <span>+ 4 = 2 ( 3</span>
        <span className="rounded bg-[#1E3A8A] px-2 py-0.5 text-[17px] font-bold text-[#93C5FD]">
          x
        </span>
        <span>− 4 )</span>
      </div>
      <div className="flex flex-col gap-2.5">
        {options.map((label) => (
          <div
            key={label}
            className={`rounded-xl border px-4 py-3.5 text-left text-[14.5px] font-medium ${
              dark
                ? 'border-white/[0.14] bg-[#18181A] text-[#E4E4E7]'
                : 'border-[#D4D4D8] bg-white text-[#27272A]'
            }`}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * 1:1 Brilliant Android 4-Level × 3-Step Binary Adaptive Math Diagnostic Tree:
 * Every level (`arithmetic`, `basic_algebra`, `algebra`, `calculus`) branches on
 * (`No | Maybe` -> `a` vs `Yes` -> `b`), guaranteeing ZERO repeated questions on ANY
 * combination of `No`, `Maybe`, or `Yes`!
 */
export type DiagnosticNodeId =
  | 'arith_1'
  | 'arith_2a'
  | 'arith_2b'
  | 'arith_3a'
  | 'arith_3b'
  | 'arith_3c'
  | 'arith_3d'
  | 'basic_1'
  | 'basic_2a'
  | 'basic_2b'
  | 'basic_3a'
  | 'basic_3b'
  | 'basic_3c'
  | 'basic_3d'
  | 'alg_1'
  | 'alg_2a'
  | 'alg_2b'
  | 'alg_3a'
  | 'alg_3b'
  | 'alg_3c'
  | 'alg_3d'
  | 'adv_1'
  | 'adv_2a'
  | 'adv_2b'
  | 'adv_3a'
  | 'adv_3b'
  | 'adv_3c'
  | 'adv_3d'

interface DiagnosticNodeMeta {
  assetBase: string
  ext: 'png' | 'webp'
  uz: string
  ru: string
  en: string
}

const DIAGNOSTIC_NODES: Record<DiagnosticNodeId, DiagnosticNodeMeta> = {
  // 1) Arithmetic binary tree
  arith_1: {
    assetBase: 'rung1',
    ext: 'webp',
    uz: 'Bu nuqtaning koordinatalarini yoza olasizmi?',
    ru: 'Сможешь записать координаты этой точки?',
    en: 'Can you write the coordinates of this point?',
  },
  arith_2a: {
    assetBase: 'rung0',
    ext: 'webp',
    uz: 'Yig‘indini topa olasizmi?',
    ru: 'Сможешь найти сумму?',
    en: 'Can you find the sum?',
  },
  arith_2b: {
    assetBase: 'coord-grid-origin',
    ext: 'png',
    uz: 'y = 4 to‘g‘ri chizig‘ida nuqta belgilay olasizmi?',
    ru: 'Сможешь отметить точку на прямой y = 4?',
    en: 'Can you plot a point on the line y = 4?',
  },
  arith_3a: {
    assetBase: 'counting-tiles-3-minus-neg5',
    ext: 'png',
    uz: '3 − (−5) ayirmani topa olasizmi?',
    ru: 'Сможешь найти разность 3 − (−5)?',
    en: 'Can you find the difference 3 − (−5)?',
  },
  arith_3b: {
    assetBase: 'coord-grid-origin',
    ext: 'png',
    uz: 'y = 4 to‘g‘ri chizig‘ida nuqta belgilay olasizmi?',
    ru: 'Сможешь отметить точку на прямой y = 4?',
    en: 'Can you plot a point on the line y = 4?',
  },
  arith_3c: {
    assetBase: 'basic-2a',
    ext: 'png',
    uz: 'n ning qiymatini topa olasizmi?',
    ru: 'Сможешь найти значение n?',
    en: 'Can you solve for n?',
  },
  arith_3d: {
    assetBase: 'rung3',
    ext: 'webp',
    uz: 'Bu uchburchakning yuzini topa olasizmi?',
    ru: 'Сможешь найти площадь этого треугольника?',
    en: 'Can you find the area of this triangle?',
  },

  // 2) Basic Algebra binary tree
  basic_1: {
    assetBase: 'rung3',
    ext: 'webp',
    uz: 'Bu uchburchakning yuzini topa olasizmi?',
    ru: 'Сможешь найти площадь этого треугольника?',
    en: 'Can you find the area of this triangle?',
  },
  basic_2a: {
    assetBase: 'basic-2a',
    ext: 'png',
    uz: 'n ning qiymatini topa olasizmi?',
    ru: 'Сможешь найти значение n?',
    en: 'Can you solve for n?',
  },
  basic_2b: {
    assetBase: 'rung4',
    ext: 'webp',
    uz: 'Idishda sharchalar bo‘lmaganda qancha suv borligini topa olasizmi?',
    ru: 'Сможешь определить объём воды без шариков?',
    en: 'Can you find how much water was in the beaker with 0 marbles?',
  },
  basic_3a: {
    assetBase: 'coord-grid-origin',
    ext: 'png',
    uz: 'y = 4 to‘g‘ri chizig‘ida nuqta belgilay olasizmi?',
    ru: 'Сможешь отметить точку на прямой y = 4?',
    en: 'Can you plot a point on the line y = 4?',
  },
  basic_3b: {
    assetBase: 'algebra-3a',
    ext: 'png',
    uz: 'Shu nuqtalardan o‘tuvchi to‘g‘ri chiziq tenglamasini yoza olasizmi?',
    ru: 'Сможешь записать уравнение прямой через эти точки?',
    en: 'Can you write the equation of the line through these points?',
  },
  basic_3c: {
    assetBase: 'algebra-3a',
    ext: 'png',
    uz: 'Shu nuqtalardan o‘tuvchi to‘g‘ri chiziq tenglamasini yoza olasizmi?',
    ru: 'Сможешь записать уравнение прямой через эти точки?',
    en: 'Can you write the equation of the line through these points?',
  },
  basic_3d: {
    assetBase: 'algebra-1',
    ext: 'png',
    uz: 'Bu kvadrat ifodani ko‘paytuvchilarga ajrata olasizmi?',
    ru: 'Сможешь разложить это квадратное выражение на множители?',
    en: 'Can you factor this quadratic expression?',
  },

  // 3) Algebra binary tree (official algebra-1..3d)
  alg_1: {
    assetBase: 'algebra-1',
    ext: 'png',
    uz: 'Bu kvadrat ifodani ko‘paytuvchilarga ajrata olasizmi?',
    ru: 'Сможешь разложить это квадратное выражение на множители?',
    en: 'Can you factor this quadratic expression?',
  },
  alg_2a: {
    assetBase: 'algebra-2a',
    ext: 'png',
    uz: 'Bu funksiyaning aniqlanish sohasini topa olasizmi?',
    ru: 'Сможешь найти область определения этой функции?',
    en: 'Can you find the domain of this function?',
  },
  alg_2b: {
    assetBase: 'algebra-2b',
    ext: 'png',
    uz: 'Parabolani ushbu tenglamaga moslab siljita olasizmi?',
    ru: 'Сможешь сдвинуть параболу по этому уравнению?',
    en: 'Can you transform this parabola to match the equation?',
  },
  alg_3a: {
    assetBase: 'algebra-3a',
    ext: 'png',
    uz: 'Shu nuqtalardan o‘tuvchi to‘g‘ri chiziq tenglamasini yoza olasizmi?',
    ru: 'Сможешь записать уравнение прямой через эти точки?',
    en: 'Can you write the equation of the line through these points?',
  },
  alg_3b: {
    assetBase: 'algebra-3b',
    ext: 'png',
    uz: 'Bu funksiyaga teskari funksiyani topa olasizmi?',
    ru: 'Сможешь найти обратную функцию?',
    en: 'Can you find the inverse of this function?',
  },
  alg_3c: {
    assetBase: 'algebra-3c',
    ext: 'png',
    uz: 'f(g(x)) murakkab funksiyani topa olasizmi?',
    ru: 'Сможешь найти сложную функцию f(g(x))?',
    en: 'Can you find the composite function f(g(x))?',
  },
  alg_3d: {
    assetBase: 'algebra-3d',
    ext: 'png',
    uz: 'Bu tenglamani kompleks sonlarda yecha olasizmi?',
    ru: 'Сможешь решить это уравнение в комплексных числах?',
    en: 'Can you solve this equation using complex numbers?',
  },

  // 4) Calculus -> Advanced Algebra binary tree (official adv-algebra-1..3d)
  adv_1: {
    assetBase: 'adv-algebra-1',
    ext: 'png',
    uz: 'Birlik aylanada θ burchakka mos nuqtani belgilay olasizmi?',
    ru: 'Сможешь отметить точку угла θ на единичной окружности?',
    en: 'Can you place the point at angle θ on the unit circle?',
  },
  adv_2a: {
    assetBase: 'adv-algebra-2a',
    ext: 'png',
    uz: 'Bu funksiyaning asimptotalarini topa olasizmi?',
    ru: 'Сможешь найти асимптоты этой функции?',
    en: 'Can you find the asymptotes of this function?',
  },
  adv_2b: {
    assetBase: 'adv-algebra-2b',
    ext: 'png',
    uz: 'cos(θ) = −1/2 bo‘ladigan ikkala burchakni topa olasizmi?',
    ru: 'Сможешь найти оба угла, где cos(θ) = −1/2?',
    en: 'Can you find both angles where cos(θ) = −1/2?',
  },
  adv_3a: {
    assetBase: 'adv-algebra-3a',
    ext: 'png',
    uz: 'Grafikka qarab ko‘phadning ko‘paytuvchili tenglamasini yoza olasizmi?',
    ru: 'Сможешь записать уравнение многочлена по его корням?',
    en: 'Can you complete the factored equation of this polynomial?',
  },
  adv_3b: {
    assetBase: 'adv-algebra-3b',
    ext: 'png',
    uz: 'Ushbu tenglamaga mos aylanani koordinata tekisligida yasay olasizmi?',
    ru: 'Сможешь построить окружность по этому уравнению?',
    en: 'Can you graph this circle from its equation?',
  },
  adv_3c: {
    assetBase: 'adv-algebra-3c',
    ext: 'png',
    uz: 'Grafiklarni (6, 2) nuqtada kesishadigan qilib siljita olasizmi?',
    ru: 'Сможешь сдвинуть графики так, чтобы они пересеклись в (6, 2)?',
    en: 'Can you shift these curves to intersect at (6, 2)?',
  },
  adv_3d: {
    assetBase: 'adv-algebra-3d',
    ext: 'png',
    uz: 'Bu egri chiziqni belgilangan nuqtalardan o‘tadigan qilib o‘zgartira olasizmi?',
    ru: 'Сможешь преобразовать эту кривую так, чтобы она прошла через отмеченные точки?',
    en: 'Could you transform this curve to go through the target points?',
  },
}

export function getMathDiagnosticNode(
  level: string | null | undefined,
  stepNum: 1 | 2 | 3,
  diagnostics: Record<string, 'no' | 'maybe' | 'yes'> = {},
): DiagnosticNodeId {
  const prefix: 'arith' | 'basic' | 'alg' | 'adv' =
    level === 'arithmetic'
      ? 'arith'
      : level === 'basic_algebra'
        ? 'basic'
        : level === 'calculus'
          ? 'adv'
          : 'alg'

  if (stepNum === 1) return `${prefix}_1`
  const d1Yes = diagnostics.diagnostic_1 === 'yes'
  if (stepNum === 2) return d1Yes ? `${prefix}_2b` : `${prefix}_2a`

  const d2Yes = diagnostics.diagnostic_2 === 'yes'
  if (!d1Yes) {
    return d2Yes ? `${prefix}_3b` : `${prefix}_3a`
  }
  return d2Yes ? `${prefix}_3d` : `${prefix}_3c`
}

export function getMathDiagnosticPrompt(
  nodeId: DiagnosticNodeId,
  lang: 'uz' | 'ru' | 'en',
): string {
  const meta = DIAGNOSTIC_NODES[nodeId]
  return lang === 'en' ? meta.en : lang === 'ru' ? meta.ru : meta.uz
}

export function getDiagnosticNodeImageUrl(nodeId: DiagnosticNodeId, dark: boolean): string {
  const meta = DIAGNOSTIC_NODES[nodeId]
  const suffix = dark ? 'dark' : 'light'
  return `/onboarding/diagnostics/${meta.assetBase}_${suffix}.${meta.ext}`
}

/** Legacy 1D helpers retained for backward compatibility with unit tests. */
export function getDiagnosticDelta(confidence: 'no' | 'maybe' | 'yes'): -1 | 0 | 1 {
  if (confidence === 'yes') return 1
  if (confidence === 'no') return -1
  return 0
}

export function getMathDiagnosticRung(
  level: string | null | undefined,
  stepNum: 1 | 2 | 3,
  diagnostics: Record<string, 'no' | 'maybe' | 'yes'> = {},
): number {
  const start =
    level === 'arithmetic'
      ? 1
      : level === 'calculus'
        ? 4
        : 3

  let rung = start
  if (stepNum >= 2) {
    rung = Math.max(0, Math.min(6, rung + getDiagnosticDelta(diagnostics.diagnostic_1 ?? 'maybe')))
  }
  if (stepNum >= 3) {
    rung = Math.max(0, Math.min(6, rung + getDiagnosticDelta(diagnostics.diagnostic_2 ?? 'maybe')))
  }
  return rung
}

export function getMathDiagnosticQuestion(rung: number, ru: boolean): string {
  switch (rung) {
    case 0:
      return ru ? 'Сможешь найти сумму?' : 'Yig‘indini topa olasizmi?'
    case 1:
      return ru ? 'Сможешь записать координаты этой точки?' : 'Bu nuqtaning koordinatalarini yoza olasizmi?'
    case 2:
      return ru ? 'Сможешь отметить точку на прямой y = 4?' : 'y = 4 to‘g‘ri chizig‘ida nuqta belgilay olasizmi?'
    case 3:
      return ru ? 'Сможешь найти площадь этого треугольника?' : 'Bu uchburchakning yuzini topa olasizmi?'
    case 4:
      return ru ? 'Сможешь определить объём воды без шариков?' : 'Idishda sharchalar bo‘lmaganda qancha suv borligini topa olasizmi?'
    case 5:
      return ru ? 'Сможешь найти область определения этой функции?' : 'Bu funksiyaning aniqlanish sohasini topa olasizmi?'
    default:
      return ru ? 'Сможешь найти интервалы, где функция положительна?' : 'Funksiya musbat qiymat oladigan oraliqlarni topa olasizmi?'
  }
}

export function MathLadderDiagnosticCard({
  nodeId,
  rung = 3,
  ru,
  lang,
  dark = true,
  dimmed = false,
}: {
  nodeId?: DiagnosticNodeId
  rung?: number
  ru: boolean
  lang?: 'uz' | 'ru' | 'en'
  dark?: boolean
  dimmed?: boolean
  onChoice?: (confidence: 'no' | 'maybe' | 'yes') => void
}) {
  if (nodeId) {
    const effectiveLang = lang ?? (ru ? 'ru' : 'uz')
    return (
      <div
        data-diagnostic-node={nodeId}
        className={`flex h-[268px] w-full max-w-[336px] items-center justify-center transition-opacity duration-300 sm:h-[288px] ${
          dimmed ? 'opacity-55' : 'opacity-100'
        }`}
      >
        <img
          src={getDiagnosticNodeImageUrl(nodeId, dark)}
          alt={getMathDiagnosticPrompt(nodeId, effectiveLang)}
          loading="eager"
          decoding="async"
          draggable={false}
          className="pointer-events-none block max-h-full max-w-full select-none object-contain"
        />
      </div>
    )
  }

  // Fallback legacy rung rendering
  if (rung !== 5) {
    const clampedRung = Math.max(0, Math.min(6, rung))
    const suffix = dark ? 'dark' : 'light'
    return (
      <div
        className={`flex h-[268px] w-full max-w-[336px] items-center justify-center transition-opacity duration-300 ${
          dimmed ? 'opacity-55' : 'opacity-100'
        }`}
      >
        <img
          src={`/onboarding/diagnostics/rung${clampedRung}_${suffix}.webp`}
          alt={getMathDiagnosticQuestion(clampedRung, ru)}
          loading="eager"
          decoding="async"
          draggable={false}
          className="pointer-events-none block max-h-full max-w-full select-none object-contain"
        />
      </div>
    )
  }

  const axisStroke = dark ? '#F4F4F5' : '#27272A'
  const gridStroke = dark ? '#242427' : '#E5E7EB'
  const tickFill = dark ? '#D4D4D8' : '#52525B'

  const ticks = [-4, -3, -2, -1, 1, 2, 3, 4]
  const pts: string[] = []
  for (let x = -3; x <= 4.6; x += 0.15) {
    const y = Math.sqrt(Math.max(0, x + 3))
    const sx = 140 + x * 28
    const sy = 140 - y * 28
    pts.push(`${pts.length === 0 ? 'M' : 'L'}${sx.toFixed(1)} ${sy.toFixed(1)}`)
  }
  const curvePath = pts.join(' ')

  return (
    <div className="flex w-full max-w-[348px] flex-col items-center">
      {/* Formula header: blue slash + f([x]) = √([x] + 3) */}
      <div className={`mb-5 flex items-center justify-center gap-2 font-mono text-[16px] ${dark ? 'text-white' : 'text-[#141414]'}`}>
        <span className="inline-block h-0.5 w-3.5 -rotate-45 rounded-full bg-[#4F75FF]" aria-hidden="true" />
        <span className="inline-flex items-center gap-0.5">
          <span className={`rounded border px-1.5 py-0.5 text-[14px] ${dark ? 'border-white/15 bg-[#1A1A1E]' : 'border-black/15 bg-[#F4F4F5]'}`}>
            f
          </span>
          <span>(</span>
          <span className="rounded border border-[#4F75FF]/60 bg-[#1E2A5E] px-1.5 py-0.5 text-[13px] font-bold text-[#93B4FF]">
            x
          </span>
          <span>)</span>
        </span>
        <span className="mx-0.5">=</span>
        <span className="inline-flex items-center">
          <span className="text-[19px] leading-none">√</span>
          <span className={`inline-flex items-center gap-1 border-t px-1.5 pt-1 ${dark ? 'border-white/75' : 'border-black/75'}`}>
            <span className="rounded border border-[#4F75FF]/60 bg-[#1E2A5E] px-1 py-0.5 text-[12px] font-bold leading-none text-[#93B4FF]">
              x
            </span>
            <span className="text-[14px]">+ 3</span>
          </span>
        </span>
      </div>

      {/* Edge-faded frameless coordinate grid (-4..4) */}
      <svg
        viewBox="0 0 280 280"
        style={{
          maskImage: 'radial-gradient(ellipse 88% 88% at 50% 50%, black 62%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 88% 88% at 50% 50%, black 62%, transparent 100%)',
        }}
        className="h-[268px] w-[268px] sm:h-[280px] sm:w-[280px]"
        aria-hidden="true"
      >
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => {
          const p = 140 + n * 28
          return (
            <g key={n}>
              <line x1={p} y1="12" x2={p} y2="268" stroke={gridStroke} strokeWidth="1" />
              <line x1="12" y1={p} x2="268" y2={p} stroke={gridStroke} strokeWidth="1" />
            </g>
          )
        })}
        {/* Main white axes */}
        <line x1="12" y1="140" x2="268" y2="140" stroke={axisStroke} strokeWidth="1.5" />
        <line x1="140" y1="12" x2="140" y2="268" stroke={axisStroke} strokeWidth="1.5" />

        {/* Tick marks and numeric labels */}
        {ticks.map((n) => {
          const x = 140 + n * 28
          const y = 140 - n * 28
          return (
            <g key={`t${n}`}>
              <line x1={x} y1="136" x2={x} y2="144" stroke={axisStroke} strokeWidth="1.3" />
              <text x={x} y="158" textAnchor="middle" fill={tickFill} fontSize="11.5" fontWeight="500">
                {n < 0 ? `−${Math.abs(n)}` : n}
              </text>
              <line x1="136" y1={y} x2="144" y2={y} stroke={axisStroke} strokeWidth="1.3" />
              <text x="130" y={y + 4} textAnchor="end" fill={tickFill} fontSize="11.5" fontWeight="500">
                {n < 0 ? `−${Math.abs(n)}` : n}
              </text>
            </g>
          )
        })}

        {/* Smooth Royal Blue √(x+3) curve */}
        <path d={curvePath} fill="none" stroke="#4F75FF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

interface CloudTopic {
  uz: string
  ru: string
  color: 'orange' | 'pink' | 'blue' | 'purple' | 'teal' | 'gold'
  x: number
  y: number
  /** Clean non-overlapping 3-column subset on narrow mobile screens (< 640px) */
  mobile?: boolean
}

const PILL_GRADIENTS: Record<CloudTopic['color'], string> = {
  orange: 'linear-gradient(90deg, #FB923C 0%, #FED7AA 100%)',
  pink: 'linear-gradient(90deg, #F472B6 0%, #FBCFE8 100%)',
  blue: 'linear-gradient(90deg, #60A5FA 0%, #DBEAFE 100%)',
  purple: 'linear-gradient(90deg, #A78BFA 0%, #EDE9FE 100%)',
  teal: 'linear-gradient(90deg, #2DD4BF 0%, #CCFBF1 100%)',
  gold: 'linear-gradient(90deg, #FBBF24 0%, #FEF3C7 100%)',
}

const MATH_CLOUD_TOPICS: readonly CloudTopic[] = [
  { uz: 'Manfiy sonlar', ru: 'Отрицательные числа', color: 'orange', x: -36, y: -44, mobile: true },
  { uz: 'Darajalar', ru: 'Степени', color: 'orange', x: -16, y: -40 },
  { uz: 'Ildizlar', ru: 'Корни', color: 'orange', x: 0, y: -44, mobile: true },
  { uz: 'Foizlar', ru: 'Проценты', color: 'orange', x: 18, y: -40 },
  { uz: 'Qonuniyatlar', ru: 'Паттерны', color: 'purple', x: 36, y: -44, mobile: true },
  { uz: 'To‘plamlar', ru: 'Множества', color: 'teal', x: 46, y: -41 },

  { uz: 'Kasrlar', ru: 'Дроби', color: 'orange', x: -43, y: -25 },
  { uz: 'Sonli ifodalar', ru: 'Числовые выражения', color: 'orange', x: -34, y: -24, mobile: true },
  { uz: 'O‘zgaruvchilar', ru: 'Переменные', color: 'blue', x: 0, y: -24, mobile: true },
  { uz: 'Proporsiyalar', ru: 'Пропорции', color: 'purple', x: 15, y: -24 },
  { uz: 'Funksiyalar', ru: 'Функции', color: 'purple', x: 34, y: -24, mobile: true },
  { uz: 'Ketma-ketliklar', ru: 'Ряды', color: 'gold', x: 45, y: -22 },

  { uz: 'Sonlar o‘qi', ru: 'Числовая прямая', color: 'orange', x: -44, y: -6 },
  { uz: 'Tengsizliklar', ru: 'Неравенства', color: 'blue', x: -34, y: -4, mobile: true },
  { uz: 'Chiziqli funksiyalar', ru: 'Линейные функции', color: 'purple', x: 32, y: -4, mobile: true },
  { uz: 'Ehtimollar', ru: 'Вероятность', color: 'teal', x: 44, y: -5 },

  { uz: 'Koordinata tekisligi', ru: 'Координаты', color: 'pink', x: -42, y: 14 },
  { uz: 'Tenglamalar sistemasi', ru: 'Системы уравнений', color: 'blue', x: -34, y: 16, mobile: true },
  { uz: 'Kvadrat funksiyalar', ru: 'Квадратичные функции', color: 'blue', x: 32, y: 16, mobile: true },
  { uz: 'Limitlar', ru: 'Пределы', color: 'gold', x: 44, y: 15 },

  { uz: 'Geometriya', ru: 'Геометрия', color: 'pink', x: -36, y: 34, mobile: true },
  { uz: 'Kompleks sonlar', ru: 'Комплексные числа', color: 'pink', x: -18, y: 32 },
  { uz: 'Ko‘phadlar', ru: 'Многочлены', color: 'purple', x: 0, y: 34, mobile: true },
  { uz: 'Logarifmlar', ru: 'Логарифмы', color: 'purple', x: 23, y: 32 },
  { uz: 'Integrallar', ru: 'Интегралы', color: 'gold', x: 36, y: 34, mobile: true },

  { uz: 'Vektor va matritsa', ru: 'Векторы и матрицы', color: 'pink', x: -32, y: 48, mobile: true },
  { uz: 'Trigonometriya', ru: 'Тригонометрия', color: 'purple', x: 0, y: 48, mobile: true },
  { uz: 'Hosilalar', ru: 'Производные', color: 'gold', x: 32, y: 48, mobile: true },
]

const CS_CLOUD_TOPICS: readonly CloudTopic[] = [
  { uz: 'Python asoslari', ru: 'Основы Python', color: 'purple', x: -36, y: -44, mobile: true },
  { uz: 'O‘zgaruvchilar', ru: 'Переменные', color: 'blue', x: -15, y: -40 },
  { uz: 'Mantiq', ru: 'Логика', color: 'orange', x: 0, y: -44, mobile: true },
  { uz: 'Sikllar', ru: 'Циклы', color: 'purple', x: 18, y: -40 },
  { uz: 'Funksiyalar', ru: 'Функции', color: 'teal', x: 36, y: -44, mobile: true },
  { uz: 'Satrlar', ru: 'Строки', color: 'gold', x: 46, y: -41 },

  { uz: 'Shart operatorlari', ru: 'Условия if/else', color: 'orange', x: -42, y: -25 },
  { uz: 'Massivlar', ru: 'Массивы и списки', color: 'blue', x: -34, y: -24, mobile: true },
  { uz: 'Lug‘atlar', ru: 'Словари', color: 'purple', x: 0, y: -24, mobile: true },
  { uz: 'Xesh-jadvallar', ru: 'Хеш-таблицы', color: 'purple', x: 15, y: -24 },
  { uz: 'Rekursiya', ru: 'Рекурсия', color: 'teal', x: 34, y: -24, mobile: true },
  { uz: 'O(n log n)', ru: 'Сложность O(n)', color: 'gold', x: 45, y: -22 },

  { uz: 'Stek va navbat', ru: 'Стек и очередь', color: 'pink', x: -43, y: -6 },
  { uz: 'Ikkilik qidiruv', ru: 'Бинарный поиск', color: 'blue', x: -34, y: -4, mobile: true },
  { uz: 'Saralash', ru: 'Сортировка', color: 'purple', x: 32, y: -4, mobile: true },
  { uz: 'Ehtimollar va AI', ru: 'Вероятность в ИИ', color: 'teal', x: 44, y: -5 },

  { uz: 'Bog‘langan ro‘yxat', ru: 'Связные списки', color: 'pink', x: -41, y: 14 },
  { uz: 'Ikkilik daraxtlar', ru: 'Деревья поиска', color: 'blue', x: -34, y: 16, mobile: true },
  { uz: 'Graflar', ru: 'Алгоритмы на графах', color: 'purple', x: 32, y: 16, mobile: true },
  { uz: 'Neyron tarmoqlar', ru: 'Нейросети', color: 'gold', x: 44, y: 15 },

  { uz: 'OOP va klasslar', ru: 'ООП и классы', color: 'pink', x: -36, y: 34, mobile: true },
  { uz: 'Ochko‘z algoritm', ru: 'Жадные алгоритмы', color: 'blue', x: -17, y: 32 },
  { uz: 'Dinamik dasturlash', ru: 'Динамическое прог.', color: 'purple', x: 0, y: 34, mobile: true },
  { uz: 'Ma’lumotlar bazasi', ru: 'Базы данных', color: 'teal', x: 26, y: 32 },
  { uz: 'LLM va promptlar', ru: 'LLM и ИИ', color: 'gold', x: 36, y: 34, mobile: true },

  { uz: 'Kriptografiya', ru: 'Криптография', color: 'pink', x: -32, y: 48, mobile: true },
  { uz: 'Tizim arxitekturasi', ru: 'Архитектура систем', color: 'purple', x: 0, y: 48 },
  { uz: 'Mashinali o‘qitish', ru: 'Машинное обучение', color: 'gold', x: 32, y: 48, mobile: true },
]

/**
 * Compute personalized starting topic index in `MATH_CLOUD_TOPICS` / `CS_CLOUD_TOPICS`
 * from BOTH S12 `level` AND S15–S17 `diagnostics` (`no=0`, `maybe=1`, `yes=2`, total `0..6`).
 * Every returned index is guaranteed `mobile: true` for zero-overlap landing on mobile & desktop!
 */
export function computeStartingTopicIndex(
  track: WelcomeTrack,
  level: string | null | undefined,
  diagnostics: Record<string, 'no' | 'maybe' | 'yes'> = {},
  calculusStart?: 'advanced_algebra' | 'calculus' | null,
): number {
  const score = Object.values(diagnostics).reduce(
    (acc, v) => acc + (v === 'yes' ? 2 : v === 'maybe' ? 1 : 0),
    0,
  )
  const tier = score <= 1 ? 0 : score <= 4 ? 1 : 2

  if (track === 'cs') {
    if (level === 'cs_beginner') return [0, 2, 4][tier] ?? 0
    if (level === 'cs_algorithms') return [13, 14, 18][tier] ?? 14
    if (level === 'cs_advanced') return [18, 22, 27][tier] ?? 22
    return [4, 7, 10][tier] ?? 7
  }

  if (level === 'arithmetic') return [0, 7, 8][tier] ?? 7
  if (level === 'basic_algebra') return [7, 8, 13][tier] ?? 8
  if (level === 'calculus') {
    if (calculusStart === 'advanced_algebra') return [20, 22, 26][tier] ?? 22
    return [22, 24, 27][tier] ?? 24
  }
  // algebra (default)
  return [13, 14, 18][tier] ?? 14
}

/** Brilliant web NUX summary: "Based on your answers, we'll start with <topic>." */
export function getStartingTopicLabel(
  track: WelcomeTrack,
  level: string | null | undefined,
  diagnostics: Record<string, 'no' | 'maybe' | 'yes'>,
  ru: boolean,
  calculusStart?: 'advanced_algebra' | 'calculus' | null,
): string {
  const topics = track === 'cs' ? CS_CLOUD_TOPICS : MATH_CLOUD_TOPICS
  const topic = topics[computeStartingTopicIndex(track, level, diagnostics, calculusStart)] ?? topics[0]
  return ru ? topic.ru : topic.uz
}

export type FinaleBloomStage = 'solo' | 'topics' | 'stars' | 'constellation'

const STAR_SOLID_COLORS: Record<CloudTopic['color'], string> = {
  orange: '#FB923C',
  pink: '#F472B6',
  blue: '#60A5FA',
  purple: '#A78BFA',
  teal: '#2DD4BF',
  gold: '#FBBF24',
}

const AMBIENT_STAR_DOTS: ReadonlyArray<{ x: number; y: number; color: CloudTopic['color'] }> = [
  { x: -46, y: -35, color: 'pink' },
  { x: -25, y: -47, color: 'teal' },
  { x: -8, y: -34, color: 'blue' },
  { x: 9, y: -48, color: 'gold' },
  { x: 27, y: -33, color: 'pink' },
  { x: 47, y: -30, color: 'purple' },
  { x: -22, y: -15, color: 'purple' },
  { x: -10, y: -16, color: 'gold' },
  { x: 10, y: -12, color: 'teal' },
  { x: 24, y: -13, color: 'orange' },
  { x: -20, y: 4, color: 'teal' },
  { x: -6, y: -2, color: 'purple' },
  { x: 4, y: 7, color: 'blue' },
  { x: 18, y: 5, color: 'pink' },
  { x: -22, y: 24, color: 'gold' },
  { x: -8, y: 20, color: 'orange' },
  { x: 11, y: 21, color: 'purple' },
  { x: 24, y: 24, color: 'teal' },
  { x: -45, y: 28, color: 'blue' },
  { x: 45, y: 28, color: 'pink' },
  { x: -16, y: 44, color: 'teal' },
  { x: 15, y: 43, color: 'blue' },
  { x: -44, y: 44, color: 'orange' },
  { x: 44, y: 44, color: 'purple' },
]

/**
 * S18 4-Stage Knowledge-Graph Finale (Brilliant Android 1:1 — `vid5_sheet11..12.png`):
 * 1. `solo`: Solo centered Koji ("Siz uchun hamma narsa tayyor.")
 * 2. `topics`: Full labeled curriculum nodes bloom radially around Koji
 * 3. `stars`: Text labels collapse into a deep-space starfield (~52 glowing colored dots); central-right target star lights up with a glowing ring + 4-point sparkle (`✧`) while Koji glides comfortably center-left beside it
 * 4. `constellation`: Full-screen glowing blue/indigo SVG constellation network (~26 graph edges) spans across the entire starfield from the ringed target star!
 */
export function KnowledgeGraphBloomStage({
  track,
  ru,
  dark = true,
  stage,
  showMap = true,
  landed = false,
  level,
  diagnostics,
  talking = false,
}: {
  track: WelcomeTrack
  ru: boolean
  dark?: boolean
  stage?: FinaleBloomStage
  showMap?: boolean
  landed?: boolean
  level?: string | null
  diagnostics?: Record<string, 'no' | 'maybe' | 'yes'>
  talking?: boolean
}) {
  const effectiveStage: FinaleBloomStage =
    stage ?? (!showMap ? 'solo' : landed ? 'constellation' : 'topics')
  const mapVisible = effectiveStage !== 'solo'
  const starMode = effectiveStage === 'stars' || effectiveStage === 'constellation'
  const edgesVisible = effectiveStage === 'constellation'
  const kojiGlided = effectiveStage === 'stars' || effectiveStage === 'constellation' || landed

  const topics = track === 'cs' ? CS_CLOUD_TOPICS : MATH_CLOUD_TOPICS
  const targetIdx = computeStartingTopicIndex(track, level, diagnostics)
  const rawTarget = topics[targetIdx] ?? topics[14]!

  // Keep Koji and the ringed target star safely inside the central stage (vid5_sheet12 t=132..142s) — ZERO edge clipping!
  const hubX = Math.max(-6, Math.min(14, Math.round(rawTarget.x * 0.25) + 4))
  const hubY = Math.max(-6, Math.min(12, Math.round(rawTarget.y * 0.22) + 5))
  const kojiX = hubX - 15
  const kojiY = hubY - 7

  const allStarCoords = [
    ...topics.map((t, idx) =>
      idx === targetIdx ? { x: hubX, y: hubY } : { x: t.x, y: t.y },
    ),
    ...AMBIENT_STAR_DOTS.map((d) => ({ x: d.x, y: d.y })),
  ]

  // Build full-stage connected graph spanning the whole starfield around the ringed target hub (viewBox 0..200 x 0..200)
  const constellationEdges = (() => {
    const edges: Array<{ key: string; x1: number; y1: number; x2: number; y2: number; primary: boolean }> = []
    const seen = new Set<string>()
    const toSvgX = (nx: number) => 100 + nx * 1.96
    const toSvgY = (ny: number) => 100 + ny * 1.82
    const addEdge = (a: number, b: number, primary: boolean) => {
      const k = a < b ? `${a}-${b}` : `${b}-${a}`
      if (seen.has(k) || a === b) return
      seen.add(k)
      const na = allStarCoords[a]!
      const nb = allStarCoords[b]!
      edges.push({
        key: k,
        x1: toSvgX(na.x),
        y1: toSvgY(na.y),
        x2: toSvgX(nb.x),
        y2: toSvgY(nb.y),
        primary,
      })
    }

    const nearestTo = (srcIdx: number, maxDist = 34) =>
      allStarCoords
        .map((pt, idx) => ({
          idx,
          d: Math.hypot(pt.x - allStarCoords[srcIdx]!.x, pt.y - allStarCoords[srcIdx]!.y),
        }))
        .filter((item) => item.idx !== srcIdx && item.d <= maxDist)
        .sort((a, b) => a.d - b.d)

    // 6 spokes out from the ringed target star, then 2-hop branching across all 4 quadrants!
    const tier1 = nearestTo(targetIdx, 36).slice(0, 6)
    const frontier: number[] = []
    for (const n1 of tier1) {
      addEdge(targetIdx, n1.idx, true)
      frontier.push(n1.idx)
    }
    for (const fIdx of frontier) {
      const tier2 = nearestTo(fIdx, 30).slice(0, 3)
      for (const n2 of tier2) {
        addEdge(fIdx, n2.idx, false)
        const tier3 = nearestTo(n2.idx, 26).slice(0, 2)
        for (const n3 of tier3) {
          if (edges.length < 30) addEdge(n2.idx, n3.idx, false)
        }
      }
    }
    return edges
  })()

  return (
    <div
      role="img"
      aria-label={ru ? 'Карта тем обучения' : 'O‘quv mavzulari xaritasi'}
      data-finale-stage={effectiveStage}
      className="relative -mx-5 mt-3 flex h-[372px] w-[calc(100%+40px)] max-w-[780px] items-center justify-center overflow-hidden sm:mx-0 sm:h-[416px] sm:w-full"
    >
      <style>{`
        @keyframes brTopicBloom {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.35);
          }
          40% {
            opacity: 1;
          }
          100% {
            opacity: 1;
            transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1);
          }
        }
        @keyframes brEdgeDraw {
          0% { opacity: 0; stroke-dashoffset: 90; }
          100% { opacity: 1; stroke-dashoffset: 0; }
        }
        .br-topic-node {
          left: 50%;
          top: 50%;
          --tx: calc(var(--nx) * 3.12px);
          --ty: calc(var(--ny) * 3.32px);
          animation: brTopicBloom 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .br-constellation-line {
          stroke-dasharray: 90;
          animation: brEdgeDraw 560ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .br-koji-lander {
          transform: translate3d(0, 0, 0) scale(1);
          transition: transform 720ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .br-koji-lander-active {
          transform: translate3d(calc(var(--lx) * 3.12px), calc(var(--ly) * 3.32px), 0) scale(0.84);
        }
        @media (min-width: 640px) {
          .br-topic-node {
            --tx: calc(var(--nx) * 6.6px);
            --ty: calc(var(--ny) * 3.9px);
          }
          .br-koji-lander-active {
            transform: translate3d(calc(var(--lx) * 6.6px), calc(var(--ly) * 3.9px), 0) scale(0.88);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .br-topic-node, .br-constellation-line {
            animation: none !important;
            opacity: 1;
          }
          .br-topic-node {
            transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty)));
          }
        }
      `}</style>

      {/* Stage 4: Full-Stage Glowing Constellation Network Edges */}
      {edgesVisible && (
        <svg
          viewBox="0 0 200 200"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mx-auto h-full w-[360px] sm:w-[673px]"
        >
          {constellationEdges.map((edge, i) => (
            <line
              key={edge.key}
              x1={edge.x1}
              y1={edge.y1}
              x2={edge.x2}
              y2={edge.y2}
              stroke={track === 'cs' ? (edge.primary ? '#818CF8' : '#4F46E5') : (edge.primary ? '#60A5FA' : '#3B82F6')}
              strokeOpacity={edge.primary ? 0.85 : 0.52}
              strokeWidth={edge.primary ? 1.15 : 0.78}
              style={{ animationDelay: `${i * 18}ms` }}
              className="br-constellation-line"
            />
          ))}
        </svg>
      )}

      {/* Ambient Extra Stars in Stage 3 & 4 for Rich Brilliant Starfield (`vid5_sheet12`) */}
      {starMode &&
        AMBIENT_STAR_DOTS.map((star, i) => (
          <div
            key={`amb-${i}`}
            aria-hidden="true"
            style={
              {
                '--nx': star.x,
                '--ny': star.y,
                animationDelay: `${i * 12}ms`,
              } as CSSProperties
            }
            className="br-topic-node pointer-events-none absolute z-10"
          >
            <span
              style={{ backgroundColor: STAR_SOLID_COLORS[star.color] }}
              className="block size-1.5 rounded-full opacity-75 sm:size-2"
            />
          </div>
        ))}

      {/* Stage 2 -> 3 -> 4: Labeled Curriculum Cloud morphing into Deep-Space Starfield */}
      {mapVisible &&
        topics.map((item, idx) => {
          const dist = Math.hypot(item.x, item.y)
          const delayMs = Math.round(dist * 3.2)
          const isTarget = idx === targetIdx
          const dotOnlyOnMobile = !isTarget && !item.mobile
          const dotColor = STAR_SOLID_COLORS[item.color]
          const nx = starMode && isTarget ? hubX : item.x
          const ny = starMode && isTarget ? hubY : item.y

          return (
            <div
              key={item.uz}
              data-starting-node={isTarget ? 'true' : undefined}
              style={
                {
                  '--nx': nx,
                  '--ny': ny,
                  animationDelay: `${delayMs}ms`,
                } as CSSProperties
              }
              className={`br-topic-node pointer-events-none absolute flex flex-col items-center transition-all duration-500 ${
                isTarget ? 'z-20' : 'z-10'
              }`}
            >
              {starMode ? (
                <div className="relative flex items-center justify-center">
                  {isTarget ? (
                    <span className="relative grid size-7 place-items-center rounded-full border border-[#C4B5FD]/85 bg-[#6366F1]/20 shadow-[0_0_20px_rgba(129,140,248,0.75)]">
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: '#A78BFA' }}
                        className="size-2.5 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.95)]"
                      />
                      <svg
                        viewBox="0 0 16 16"
                        aria-hidden="true"
                        className="absolute -top-1.5 -right-1.5 size-3.5 text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
                      >
                        <path
                          d="M8 0.8 L9.7 6.3 L15.2 8 L9.7 9.7 L8 15.2 L6.3 9.7 L0.8 8 L6.3 6.3 Z"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: dotColor }}
                      className="size-2 rounded-full opacity-90 shadow-[0_0_8px_rgba(255,255,255,0.3)] sm:size-2.5"
                    />
                  )}
                  <span className="sr-only">{ru ? item.ru : item.uz}</span>
                </div>
              ) : dotOnlyOnMobile ? (
                <div className="flex flex-col items-start text-left">
                  <span
                    aria-hidden="true"
                    style={{ backgroundImage: PILL_GRADIENTS[item.color] }}
                    className="size-2 rounded-full opacity-80 sm:mb-1 sm:h-1 sm:w-9"
                  />
                  <span
                    className={`hidden max-w-[110px] text-[11px] font-bold leading-[13px] sm:block ${
                      dark ? 'text-[#E4E4E7]' : 'text-[#141414]'
                    }`}
                  >
                    {ru ? item.ru : item.uz}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-start text-left">
                  <span
                    aria-hidden="true"
                    style={{ backgroundImage: PILL_GRADIENTS[item.color] }}
                    className="mb-1 h-1 w-9 rounded-full transition-all duration-500 sm:w-10"
                  />
                  <span
                    className={`max-w-[96px] text-[10px] font-bold leading-[12.5px] sm:max-w-[116px] sm:text-[11px] sm:leading-[13.5px] ${
                      dark ? 'text-[#E4E4E7]' : 'text-[#27272A]'
                    }`}
                  >
                    {ru ? item.ru : item.uz}
                  </span>
                </div>
              )}
            </div>
          )
        })}

      {/* Live Rive Koji gliding comfortably center-left beside the ringed target star (`vid5_sheet12`) */}
      <div
        style={
          {
            '--lx': kojiX,
            '--ly': kojiY,
          } as CSSProperties
        }
        className={`br-koji-lander relative z-30 h-[112px] w-[92px] sm:h-[124px] sm:w-[98px] ${
          kojiGlided ? 'br-koji-lander-active' : ''
        }`}
      >
        <KojiMascot mode="celebrate" dark={dark} talking={talking} className="size-full" />
      </div>
    </div>
  )
}

/**
 * S19 Push Notification Pre-Prompt Card (Brilliant Android 1:1 — `br_app_s19.png` & `cs_fit_1.png`):
 * - Live Koji peeking directly over dark/light OS notification card
 * - Standalone tilted 3D lavender-blue (Math) or purple (CS) bell
 */
export function NotificationPrePromptCard({
  ru,
  dark = true,
  track = 'math',
  talking = false,
}: {
  ru: boolean
  dark?: boolean
  track?: WelcomeTrack
  talking?: boolean
}) {
  const isCs = track === 'cs'
  const cardBg = dark
    ? 'bg-[#1B1B1D] border border-white/[0.06]'
    : 'bg-white border border-black/[0.08] shadow-[0_10px_28px_rgba(15,23,42,0.08)]'

  return (
    <div className="relative flex w-full max-w-[336px] flex-col items-center pt-14">
      {/* Live Rive Koji peeking cleanly right above the top-center edge of the notification card */}
      <div className="pointer-events-none absolute -top-3 left-1/2 z-10 -ml-[54px] h-[108px] w-[108px]">
        <KojiMascot mode="peek" dark={dark} talking={talking} className="size-full" />
      </div>

      {/* OS-style Push Notification Card */}
      <div className={`relative z-20 flex w-full items-center gap-3.5 rounded-2xl px-4 py-4 text-left ${cardBg}`}>
        {/* Standalone Tilted 3D Periwinkle-Blue (Math) / Purple (CS) Bell */}
        <svg
          viewBox="0 0 48 48"
          className={`size-11 shrink-0 ${
            isCs
              ? 'drop-shadow-[0_6px_12px_rgba(167,139,250,0.34)]'
              : 'drop-shadow-[0_6px_12px_rgba(124,147,248,0.34)]'
          }`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={isCs ? 'brBellGradCs' : 'brBellGrad'} x1="0.1" y1="0" x2="0.9" y2="1">
              <stop offset="0%" stopColor={isCs ? '#D8B4FE' : '#96AEFF'} />
              <stop offset="55%" stopColor={isCs ? '#A78BFA' : '#7C93F8'} />
              <stop offset="100%" stopColor={isCs ? '#8B5CF6' : '#647DEE'} />
            </linearGradient>
          </defs>
          <g transform="rotate(14 24 24)">
            <circle cx="24" cy="9" r="3" fill={isCs ? '#7C3AED' : '#6366F1'} />
            <path
              d="M24 10 C16 10, 12 16, 12 24 V31 L8.5 35.5 C7.8 36.4, 8.4 37.8, 9.6 37.8 H38.4 C39.6 37.8, 40.2 36.4, 39.5 35.5 L36 31 V24 C36 16, 32 10, 24 10 Z"
              fill={`url(#${isCs ? 'brBellGradCs' : 'brBellGrad'})`}
            />
            <ellipse cx="24" cy="39" rx="4.5" ry="3.2" fill={isCs ? '#EDE9FE' : '#E0E7FF'} />
          </g>
        </svg>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={`text-[13.5px] font-bold leading-snug ${dark ? 'text-white' : 'text-[#141414]'}`}>
              {ru ? 'Ты почти на новом уровне!' : 'Darajangiz oshishiga oz qoldi!'}
            </p>
            <span className={`shrink-0 pt-0.5 text-[11px] font-medium ${dark ? 'text-[#71717A]' : 'text-[#9CA3AF]'}`}>
              {ru ? 'сейчас' : 'hozir'}
            </span>
          </div>
          <p className={`mt-1 text-[12.5px] font-normal leading-snug ${dark ? 'text-[#A1A1AA]' : 'text-[#52525B]'}`}>
            {isCs
              ? (ru ? '1 шаг до Уровня 4: Проектирование программ' : '4-daraja: Dastur loyihalashga 1 qadam')
              : (ru ? 'Остался 1 шаг до 4-го уровня' : '4-darajagacha atigi 1 qadam qoldi')}
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * Parent/Teacher Role Icons (Brilliant Android 1:1 — `b_parent_2.png`):
 * Gold 3D Star (`parent`), Mint Notebook (`homeschool`), Coral-Gold Apple (`teacher`), Purple Target (`self`).
 */
export function ParentRoleIconSvg({
  id,
  dark = true,
}: {
  id: 'parent' | 'homeschool' | 'teacher' | 'self'
  dark?: boolean
}) {
  if (id === 'homeschool') {
    return <MotivationIconSvg id="school" dark={dark} />
  }
  if (id === 'self') {
    return <MotivationIconSvg id="sharp" dark={dark} />
  }
  if (id === 'parent') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(234,179,8,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="prStarGold" x1="0.2" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>
        </defs>
        <path
          d="M32 7.5 L38.6 21.3 L53.8 23.3 L42.7 33.9 L45.5 49 L32 41.7 L18.5 49 L21.3 33.9 L10.2 23.3 L25.4 21.3 Z"
          fill="#A16207"
          transform="translate(0, 2.2)"
          strokeLinejoin="round"
        />
        <path
          d="M32 7.5 L38.6 21.3 L53.8 23.3 L42.7 33.9 L45.5 49 L32 41.7 L18.5 49 L21.3 33.9 L10.2 23.3 L25.4 21.3 Z"
          fill="url(#prStarGold)"
          stroke="#FDE047"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M27 23 L32 13 L35 21"
          fill="none"
          stroke="#FEF9C3"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    )
  }

  // `teacher`: Glossy coral-to-gold 3D Apple (`b_parent_2.png`)
  return (
    <svg
      viewBox="0 0 64 64"
      className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(249,115,22,0.26)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="prAppleGrad" x1="0.1" y1="0.1" x2="0.9" y2="0.95">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="55%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
      </defs>
      {/* Stem */}
      <path d="M32 20 C32 14, 34 11, 36.5 9.5" fill="none" stroke="#92400E" strokeWidth="3.2" strokeLinecap="round" />
      {/* Leaf */}
      <path d="M33.5 14 C39 11, 44 12.5, 44.5 16.5 C40 18.5, 35.5 17.5, 33.5 14 Z" fill="#4ADE80" />
      {/* Apple body */}
      <path
        d="M32 22 C24 17, 13 22, 13.5 34.5 C14 46.5, 22 54.5, 28 54.5 C30 54.5, 31 53.3, 32 53.3 C33 53.3, 34 54.5, 36 54.5 C42 54.5, 50 46.5, 50.5 34.5 C51 22, 40 17, 32 22 Z"
        fill="url(#prAppleGrad)"
      />
      <path
        d="M20 27 C17.5 31, 17.5 36.5, 19.5 41"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  )
}

/**
 * Parent Trust Reviews Carousel (Brilliant Android 1:1 — `b_parent_3.png`):
 * - Mobile-visible left & right peeking review cards + swipe/tap navigation
 * - Koji tucked cleanly behind the top-right edge of the center review card
 * - 5 rounded golden stars + real photographic parent portraits + official SVG laurel awards
 */
export function ParentTrustCarousel({
  ru,
  dark = true,
  talking = false,
}: {
  ru: boolean
  dark?: boolean
  talking?: boolean
}) {
  const [idx, setIdx] = useState(0)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const slideRefs = useRef<Array<HTMLDivElement | null>>([])

  const reviews = ru
    ? [
        {
          quote: 'Она застрянет на задаче, а потом кричит: «Мам, я сама решила!» Это бесценно.',
          name: 'Малика,',
          line2: 'мама',
          line3: '10-летней дочки',
          avatar: '/onboarding/avatars/parent-1.webp',
        },
        {
          quote: 'Раньше он боялся сложных задач. Теперь просто спрашивает Коджи и идёт дальше.',
          name: 'Дилноза,',
          line2: 'мама',
          line3: '10-летнего сына',
          avatar: '/onboarding/avatars/parent-3.webp',
        },
        {
          quote: 'Я не могу объяснить функции, а Коджи может. Теперь и мой ребёнок понимает.',
          name: 'Шерзод,',
          line2: 'папа',
          line3: '15-летнего сына',
          avatar: '/onboarding/avatars/parent-2.webp',
        },
      ]
    : [
        {
          quote: 'Masalada to‘xtab qoladi-da, keyin: «Oyi, o‘zim topdim!» deb xursand bo‘ladi. Zo‘r emasmi?',
          name: 'Malika,',
          line2: '10 yoshli',
          line3: 'farzand onasi',
          avatar: '/onboarding/avatars/parent-1.webp',
        },
        {
          quote: 'Avval qiyin misollardan qo‘rqardi. Endi shunchaki Kojidan so‘rab, davom etib ketaveradi.',
          name: 'Dilnoza,',
          line2: '10 yoshli',
          line3: 'o‘quvchi onasi',
          avatar: '/onboarding/avatars/parent-3.webp',
        },
        {
          quote: 'Funksiyalarni men tushuntira olmasdim, lekin Koji tushuntirdi. Endi bolam ham tushunadi.',
          name: 'Sherzod,',
          line2: '15 yoshli',
          line3: 'o‘quvchi otasi',
          avatar: '/onboarding/avatars/parent-2.webp',
        },
      ]

  const scrollToSlide = useCallback((targetIndex: number, behavior: ScrollBehavior = 'smooth') => {
    const track = trackRef.current
    const slide = slideRefs.current[targetIndex]
    if (!track || !slide) {
      setIdx(targetIndex)
      return
    }
    const left = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2
    if (typeof track.scrollTo === 'function') {
      track.scrollTo({ left: Math.max(0, left), behavior })
    } else {
      track.scrollLeft = Math.max(0, left)
    }
    setIdx(targetIndex)
  }, [])

  // Start on first review card (index 0 -> ● ○ ○, right card peeking, `ev_03` t=48s 1:1!)
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      scrollToSlide(0, 'auto')
    })
    return () => cancelAnimationFrame(raf)
  }, [scrollToSlide])

  const handleTrackScroll = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const centerX = track.scrollLeft + track.clientWidth / 2
    let closest = 0
    let minDist = Number.POSITIVE_INFINITY
    slideRefs.current.forEach((slide, i) => {
      if (!slide) return
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2
      const dist = Math.abs(slideCenter - centerX)
      if (dist < minDist) {
        minDist = dist
        closest = i
      }
    })
    setIdx((prev) => (prev === closest ? prev : closest))
  }, [])

  const activeCardBg = dark
    ? 'border-white/[0.12] bg-[#1A1A1C] text-white'
    : 'border-black/[0.08] bg-white text-[#141414] shadow-[0_8px_28px_rgba(15,23,42,0.08)]'
  const inactiveCardBg = dark
    ? 'border-white/[0.07] bg-[#161618] text-white/75'
    : 'border-black/[0.06] bg-[#F4F4F5] text-[#52525B]'
  const muted = dark ? 'text-[#71717A]' : 'text-[#52525B]'

  return (
    <div className="flex w-full flex-col items-center">
      {/* Stationary Koji above the carousel viewport — cards glide underneath without remounting WebGL Rive! */}
      <div className="relative -mx-5 mt-2 flex w-[calc(100%+40px)] max-w-[440px] flex-col items-center">
        <div className="pointer-events-none absolute top-0 right-[14%] z-10 h-[78px] w-[78px]">
          <KojiMascot mode="peek" dark={dark} talking={talking} className="size-full" />
        </div>

        {/* Native horizontal scroll-snap block carousel — entire review cards glide smoothly under touch */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          role="region"
          aria-label={ru ? 'Отзывы родителей' : 'Ota-onalar sharhlari'}
          style={{ WebkitOverflowScrolling: 'touch' }}
          className="relative z-20 flex w-full snap-x snap-mandatory gap-3 overflow-x-auto px-[11%] pt-12 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {reviews.map((review, i) => {
            const active = i === idx
            return (
              <div
                key={review.name}
                ref={(el) => {
                  slideRefs.current[i] = el
                }}
                onClick={() => {
                  if (!active) scrollToSlide(i, 'smooth')
                }}
                className={`relative w-[78%] max-w-[292px] shrink-0 snap-center transition-[transform,opacity] duration-200 ease-out ${
                  active ? 'scale-100 opacity-100' : 'cursor-pointer scale-[0.95] opacity-55'
                }`}
              >
                <div
                  className={`relative z-20 flex min-h-[268px] flex-col justify-between rounded-2xl border px-5 py-6 text-left transition-colors duration-200 ${
                    active ? activeCardBg : inactiveCardBg
                  }`}
                >
                  <div>
                    {/* 5 Crisp Rounded Golden Stars */}
                    <div className="flex items-center gap-1.5 text-[#FACC15]" aria-label="5 stars">
                      {[0, 1, 2, 3, 4].map((s) => (
                        <svg key={s} viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                          <path
                            d="M12 2.4l2.75 5.6 6.15.9-4.45 4.35 1.05 6.15L12 16.5l-5.5 2.9 1.05-6.15L3.1 8.9l6.15-.9L12 2.4z"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ))}
                    </div>

                    <p className="mt-4 text-[15.5px] font-medium leading-[23px]">
                      {review.quote}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-3.5">
                    <img
                      src={review.avatar}
                      alt={review.name}
                      loading="eager"
                      draggable={false}
                      className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-white/15"
                    />
                    <div className={`text-[13.5px] leading-[18px] ${muted}`}>
                      <p>{review.name}</p>
                      <p>{review.line2}</p>
                      <p>{review.line3}</p>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 3 Pagination Dots */}
      <div className="mt-5 flex items-center justify-center gap-2.5">
        {reviews.map((r, i) => (
          <button
            key={r.name}
            type="button"
            aria-label={`Review ${i + 1}`}
            onClick={() => scrollToSlide(i, 'smooth')}
            className={`size-2 cursor-pointer rounded-full transition-all ${
              i === idx
                ? dark
                  ? 'scale-110 bg-white/85'
                  : 'scale-110 bg-[#141414]'
                : dark
                  ? 'bg-white/25'
                  : 'bg-black/20'
            }`}
          />
        ))}
      </div>

      {/* Official App Store & Google Play Laurel Award Badges */}
      <div className="mt-7 flex items-center justify-center gap-4">
        <img
          src="/onboarding/icons/apple-editor-choice.svg"
          alt={ru ? 'Выбор редакции App Store' : 'App Store muharrir tanlovi'}
          loading="eager"
          draggable={false}
          className="h-10 w-auto opacity-85"
        />
        <img
          src="/onboarding/icons/android-best-app.svg"
          alt={ru ? 'Лучшие для учёбы Google Play' : 'Google Play eng yaxshi ilova'}
          loading="eager"
          draggable={false}
          className="h-10 w-auto opacity-85"
        />
      </div>

      <p className={`mt-4 text-[14px] font-semibold ${muted}`}>
        {ru ? 'Более 100 000 5-звёздочных отзывов!' : '100 000+ 5 yulduzli sharhlar!'}
      </p>
    </div>
  )
}

/**
 * CS Level Minimal Monospace Python Snippets (Brilliant Android 1:1 — `cs_level.png`).
 */
export function CsLevelSnippet({
  id,
  dark = true,
}: {
  id: 'cs_beginner' | 'cs_basics' | 'cs_algorithms' | 'cs_advanced'
  dark?: boolean
}) {
  const base = dark ? 'text-[#E4E4E7]' : 'text-[#27272A]'
  const accent = dark ? 'text-[#C084FC]' : 'text-[#7C3AED]'

  if (id === 'cs_beginner') {
    return (
      <div className={`flex h-[62px] items-center justify-center font-mono text-[13px] font-medium ${base}`}>
        <span>print(</span>
        <span className={accent}>&quot;hello&quot;</span>
        <span>)</span>
      </div>
    )
  }

  if (id === 'cs_basics') {
    return (
      <div className={`flex h-[62px] flex-col items-start justify-center font-mono text-[12.5px] leading-snug ${base}`}>
        <p>
          if <span className={accent}>b</span> &gt; a:
        </p>
        <p className="pl-3">
          print <span className={accent}>b</span>
        </p>
      </div>
    )
  }

  if (id === 'cs_algorithms') {
    return (
      <div className={`flex h-[62px] items-center justify-center font-mono text-[11.5px] font-medium ${base}`}>
        <span>for </span>
        <span className={`mx-1 ${accent}`}>i</span>
        <span>in range(</span>
        <span className={accent}>5</span>
        <span>):</span>
      </div>
    )
  }

  return (
    <div className={`flex h-[62px] items-center justify-center font-mono text-[12px] font-medium ${base}`}>
      <span>def circle(</span>
      <span className={accent}>size</span>
      <span>):</span>
    </div>
  )
}

/**
 * Daily Learning Goal 3D Metallic Stopwatches (Brilliant Android 1:1 — `cs_n2.png`):
 * 10 min (1/6 purple sector), 20 min (1/3), 30 min (1/2), 60 min (full purple dial).
 */
export function DailyGoalStopwatchSvg({ minutes }: { minutes: 10 | 20 | 30 | 60 }) {
  const sectorPath =
    minutes === 10
      ? 'M32 34 L32 18 A16 16 0 0 1 45.85 26 Z'
      : minutes === 20
        ? 'M32 34 L32 18 A16 16 0 0 1 45.85 42 Z'
        : minutes === 30
          ? 'M32 34 L32 18 A16 16 0 0 1 32 50 Z'
          : null

  return (
    <svg
      viewBox="0 0 64 64"
      className="size-16 shrink-0 drop-shadow-[0_6px_12px_rgba(168,85,247,0.22)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`swRim-${minutes}`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#E4E4E7" />
          <stop offset="50%" stopColor="#A1A1AA" />
          <stop offset="100%" stopColor="#52525B" />
        </linearGradient>
        <linearGradient id={`swPurple-${minutes}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E9D5FF" />
          <stop offset="55%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#9333EA" />
        </linearGradient>
      </defs>
      {/* Top stopwatch crown button */}
      <rect x="27" y="7" width="10" height="4.5" rx="2" fill="#A1A1AA" />
      <rect x="30" y="11" width="4" height="3.5" fill="#71717A" />
      {/* Outer 3D metallic ring */}
      <circle cx="32" cy="34" r="21" fill={`url(#swRim-${minutes})`} />
      {/* White face */}
      <circle cx="32" cy="34" r="16" fill="#F8FAFC" />
      {/* Purple proportional sector */}
      {sectorPath ? (
        <path d={sectorPath} fill={`url(#swPurple-${minutes})`} />
      ) : (
        <circle cx="32" cy="34" r="16" fill={`url(#swPurple-${minutes})`} />
      )}
      {/* Center pin & gloss */}
      <circle cx="32" cy="34" r="2.2" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="1.2" />
      <path
        d="M21 24 A14 14 0 0 1 39 20"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  )
}

/**
 * Daily Routine 3D Sky Icons (Brilliant Android 1:1 — `cs_after_daily_2.png`):
 * Morning mountains+sun, Afternoon sun, Night purple crescent moon+stars, Other moon+sun.
 */
export function DailyRoutineIconSvg({
  id,
}: {
  id: 'morning' | 'afternoon' | 'night' | 'other'
}) {
  if (id === 'morning') {
    return (
      <svg viewBox="0 0 64 64" className="size-16 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="drSun1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#FB7185" />
          </linearGradient>
        </defs>
        {/* Rising sun rays */}
        {[
          [38, 12, 38, 16],
          [26, 16, 29, 19],
          [49, 16, 46, 19],
          [53, 27, 49, 27],
        ].map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FB923C" strokeWidth="2.8" strokeLinecap="round" />
        ))}
        <circle cx="38" cy="29" r="9.5" fill="url(#drSun1)" />
        {/* Mountains */}
        <polygon points="10,48 27,23 43,48" fill="#A1A1AA" />
        <polygon points="28,48 42,30 54,48" fill="#71717A" />
      </svg>
    )
  }

  if (id === 'afternoon') {
    return (
      <svg viewBox="0 0 64 64" className="size-16 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="drSun2" x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="55%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#F43F5E" />
          </linearGradient>
        </defs>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="32"
            y1="10"
            x2="32"
            y2="15"
            stroke="#FB923C"
            strokeWidth="3.2"
            strokeLinecap="round"
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="12.5" fill="url(#drSun2)" />
      </svg>
    )
  }

  if (id === 'night') {
    return (
      <svg viewBox="0 0 64 64" className="size-16 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="drMoon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="55%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <path
          d="M39 45 C29 45, 22 38, 22 28 C22 23, 24.5 18.5, 28.5 16 C20 17, 14 24.5, 14 33.5 C14 43.5, 22 51.5, 32 51.5 C39.5 51.5, 46 47, 48.5 40.5 C45.8 43.3, 42.5 45, 39 45 Z"
          fill="url(#drMoon)"
        />
        <path d="M41 16 L43 22 L49 24 L43 26 L41 32 L39 26 L33 24 L39 22 Z" fill="#D4D4D8" />
        <path d="M16 44 L17.3 47.5 L21 48.8 L17.3 50 L16 53.5 L14.7 50 L11 48.8 L14.7 47.5 Z" fill="#A1A1AA" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 64 64" className="size-16 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="drSunMix" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>
        <linearGradient id="drMoonMix" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      {[0, 45, 90, 135, 180, 225].map((deg) => (
        <line
          key={deg}
          x1="36"
          y1="14"
          x2="36"
          y2="18.5"
          stroke="#FB923C"
          strokeWidth="2.8"
          strokeLinecap="round"
          transform={`rotate(${deg} 36 35)`}
        />
      ))}
      <circle cx="36" cy="35" r="11" fill="url(#drSunMix)" />
      <path
        d="M28 38 C22.5 38, 18.5 34, 18.5 28.5 C18.5 25.5, 20 22.8, 22.2 21.3 C17.2 22, 13.5 26.4, 13.5 31.8 C13.5 37.8, 18.3 42.6, 24.3 42.6 C28.6 42.6, 32.3 40, 33.8 36.2 C32.2 37.4, 30.2 38, 28 38 Z"
        fill="url(#drMoonMix)"
      />
    </svg>
  )
}

/**
 * Parent Tools Screen (Brilliant Android 1:1 — `A3_homeschool_2.png`):
 * 4 crisp feature rows: Koji (`Shaxsiy ustoz`), Rocket (`Tizimli dars rejasi`),
 * Purple 4-point Sparkle (`Moslashuvchan o‘qish`), Green Graph (`Ota-ona hisoboti`).
 */
export function ParentToolsList({ ru, dark = true }: { ru: boolean; dark?: boolean }) {
  const titleCls = dark ? 'text-white' : 'text-[#141414]'
  const bodyCls = dark ? 'text-[#A1A1AA]' : 'text-[#52525B]'

  const items = ru
    ? [
        {
          id: 'tutor',
          title: 'Персональный тьютор',
          body: 'Коджи задаёт правильные вопросы, пока ребёнок не поймёт суть, а не заучит.',
        },
        {
          id: 'plans',
          title: 'Пошаговые планы уроков',
          body: 'Сотни уроков, которые растут вместе с ребёнком и укрепляют базу.',
        },
        {
          id: 'adaptive',
          title: 'Адаптивное обучение',
          body: 'Точная стартовая точка и наглядный рост прогресса каждую неделю.',
        },
        {
          id: 'reports',
          title: 'Отчёты для родителей',
          body: 'Понятный обзор того, что изучает ребёнок и что будет дальше.',
        },
      ]
    : [
        {
          id: 'tutor',
          title: 'Shaxsiy ustoz',
          body: 'Koji yodlatmaydi — farzandingiz mohiyatni tushunguncha to‘g‘ri savollar beradi.',
        },
        {
          id: 'plans',
          title: 'Tizimli dars rejalari',
          body: 'Farzandingiz bilan birga o‘sadigan va poydevorni mustahkamlaydigan darslar.',
        },
        {
          id: 'adaptive',
          title: 'Moslashuvchan o‘qish',
          body: 'Aniq boshlang‘ich darajani toping va natijalar o‘sishini kuzating.',
        },
        {
          id: 'reports',
          title: 'Ota-ona hisobotlari',
          body: 'Farzandingiz nimalarni o‘rganyapti va keyingi mavzu nima — doim ko‘rinib turadi.',
        },
      ]

  return (
    <div className="mt-7 flex w-full max-w-[344px] flex-col gap-6 text-left">
      {items.map((item, idx) => (
        <div
          key={item.id}
          style={{ animationDelay: `${idx * 70}ms` }}
          className="br-card-pop flex items-start gap-4"
        >
          <div className="grid size-12 shrink-0 place-items-center pt-0.5">
            <img
              src={
                item.id === 'tutor'
                  ? '/onboarding/icons/icon-koji.svg'
                  : item.id === 'plans'
                    ? '/onboarding/icons/icon-structured-lessons.svg'
                    : item.id === 'adaptive'
                      ? '/onboarding/icons/icon-adaptive-learning.svg'
                      : '/onboarding/icons/icon-parent-reports.svg'
              }
              alt=""
              aria-hidden="true"
              loading="eager"
              draggable={false}
              className="size-11 shrink-0 object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-[16px] font-bold leading-snug ${titleCls}`}>{item.title}</p>
            <p className={`mt-1 text-[13.5px] font-normal leading-relaxed ${bodyCls}`}>{item.body}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * Calculus Start Choice Diagrams (Brilliant Android 1:1 — `B8_calc_d1.png`):
 * `advanced_algebra` (sine wave + unit circle) vs `calculus` (area under curve).
 */
export function CalculusStartDiagramSvg({
  id,
  dark = true,
}: {
  id: 'advanced_algebra' | 'calculus'
  dark?: boolean
}) {
  if (id === 'calculus') {
    return <LevelDiagramSvg id="calculus" dark={dark} />
  }
  const axis = dark ? '#E4E4E7' : '#3F3F46'
  return (
    <svg viewBox="0 0 116 64" className="h-[64px] w-[116px] shrink-0" aria-hidden="true">
      {/* Sine wave on left */}
      <line x1="8" y1="32" x2="62" y2="32" stroke={axis} strokeWidth="1.2" />
      <line x1="14" y1="12" x2="14" y2="52" stroke={axis} strokeWidth="1.2" />
      <path d="M14 32 Q24 8 34 32 T54 32" fill="none" stroke="#6E8CFF" strokeWidth="2.1" />
      <circle cx="34" cy="32" r="2.8" fill="#6E8CFF" stroke={axis} strokeWidth="1" />
      <circle cx="44" cy="44" r="3" fill="#6E8CFF" stroke={axis} strokeWidth="1" />
      {/* Unit circle on right */}
      <circle cx="88" cy="32" r="18" fill="none" stroke="#6E8CFF" strokeWidth="1.9" />
      <line x1="66" y1="32" x2="110" y2="32" stroke={axis} strokeWidth="1.1" strokeDasharray="2 2" />
      <line x1="88" y1="10" x2="88" y2="54" stroke={axis} strokeWidth="1.1" strokeDasharray="2 2" />
      <circle cx="101" cy="20" r="2.8" fill="#6E8CFF" />
    </svg>
  )
}

/**
 * CS School Sub-Goal Icons (Brilliant Android 1:1 — `ev_09_cs_subgoals_and_map.png`):
 * 1) `keep_up` (mint magnifying glass + check)
 * 2) `get_ahead` (3 ascending mint bars + silver connected dots)
 * 3) `learn_new` (3D glowing yellow lightbulb)
 * 4) `exam` (`Prepare for a test` — green rounded check block + colorful pencil)
 */
export function CsSubGoalIconSvg({
  kind,
}: {
  kind: 'keep_up' | 'get_ahead' | 'learn_new' | 'exam' | 'improve_grades'
}) {
  if (kind === 'keep_up') {
    return <SubGoalIconSvg kind="clipboard" />
  }
  if (kind === 'get_ahead') {
    return <SubGoalIconSvg kind="rocket" />
  }
  if (kind === 'exam') {
    return <SubGoalIconSvg kind="books" />
  }
  if (kind === 'improve_grades') {
    return <SubGoalIconSvg kind="medal" />
  }
  return (
    <svg
      viewBox="0 0 64 64"
      className="size-16 shrink-0 drop-shadow-[0_6px_14px_rgba(250,204,21,0.34)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="csBulbGrad" cx="44%" cy="34%" r="62%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#FACC15" />
        </radialGradient>
      </defs>
      <path
        d="M32 10 C22 10, 16 17, 16 26 C16 33, 21 37, 24 42 H40 C43 37, 48 33, 48 26 C48 17, 42 10, 32 10 Z"
        fill="url(#csBulbGrad)"
      />
      <rect x="25" y="43" width="14" height="4" rx="1.5" fill="#D4D4D8" />
      <rect x="26.5" y="48" width="11" height="4" rx="2" fill="#9CA3AF" />
    </svg>
  )
}
