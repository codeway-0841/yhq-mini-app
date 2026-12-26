import { useEffect, useState, type CSSProperties } from 'react'
import { KojiMascot } from '../KojiMascot'

export type WelcomeTrack = 'math' | 'cs'

/**
 * Screen 3 (Brilliant.org 1:1): 4 glossy 3D-rendered 64x64 inline SVGs
 */
export function MotivationIconSvg({ id }: { id: 'school' | 'career' | 'sharp' | 'child' }) {
  if (id === 'school') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="size-16 shrink-0 drop-shadow-[0_6px_10px_rgba(15,23,42,0.12)]"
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
        className="size-16 shrink-0 drop-shadow-[0_6px_10px_rgba(15,23,42,0.09)]"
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
        <rect x="10" y="13" width="42" height="42" rx="7" fill="url(#grBoard)" stroke="#D4D8DF" strokeWidth="1.4" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={13 + c * 12.5}
              y={16 + r * 12.5}
              width="10.8"
              height="10.8"
              rx="2"
              fill="#FFFFFF"
              fillOpacity="0.72"
              stroke="#DCE0E7"
              strokeWidth="0.9"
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
        className="size-16 shrink-0 drop-shadow-[0_6px_10px_rgba(147,51,234,0.14)]"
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
      className="size-16 shrink-0 drop-shadow-[0_6px_10px_rgba(15,23,42,0.12)]"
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
 * Screen 10 (Brilliant.org 1:1):
 * - 4 exact 110x62 inline Math SVGs (`arithmetic`, `basic_algebra`, `algebra`, `calculus`)
 * - 4 exact 110x62 inline CS & Coding SVGs (`cs_beginner`, `cs_basics`, `cs_algorithms`, `cs_advanced`)
 */
export function LevelDiagramSvg({ id }: { id: AnyLevelId }) {
  if (id === 'arithmetic') {
    return (
      <svg viewBox="0 0 110 62" className="h-[62px] w-[110px] shrink-0 text-[#3f3f46]" aria-hidden="true">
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
        <text x="84" y="38" fill="#456DFF" fontFamily="Georgia, serif" fontSize="21" fontWeight="700">
          ?
        </text>
      </svg>
    )
  }

  if (id === 'basic_algebra') {
    return (
      <svg viewBox="0 0 110 62" className="h-[62px] w-[110px] shrink-0 text-[#3f3f46]" aria-hidden="true">
        <text x="55" y="20" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontSize="16.5" fontWeight="500">
          <tspan fontStyle="italic">x</tspan> − 8 = 10
        </text>
        <rect x="27" y="28" width="27" height="25" rx="6" fill="#DAE2FF" />
        <text x="40.5" y="44.5" textAnchor="middle" fill="#456DFF" fontSize="13" fontWeight="700">
          +8
        </text>
        <rect x="64" y="28" width="27" height="25" rx="6" fill="#DAE2FF" />
        <text x="77.5" y="44.5" textAnchor="middle" fill="#456DFF" fontSize="13" fontWeight="700">
          +8
        </text>
      </svg>
    )
  }

  if (id === 'algebra') {
    return (
      <svg viewBox="0 0 110 62" className="h-[62px] w-[110px] shrink-0 text-[#3f3f46]" aria-hidden="true">
        <line x1="14" y1="29" x2="96" y2="29" stroke="currentColor" strokeWidth="1.1" />
        <line x1="25" y1="9" x2="25" y2="54" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="59" cy="48" r="6.8" fill="#ABBDFF" opacity="0.65" />
        <path d="M31 12 Q59 84 87 12" fill="none" stroke="#456DFF" strokeWidth="2.1" strokeLinecap="round" />
        <polygon points="30,9 27,16 34,14.5" fill="#456DFF" />
        <polygon points="88,9 84,14.5 91,16" fill="#456DFF" />
        <circle cx="59" cy="48" r="2.6" fill="#456DFF" stroke="currentColor" strokeWidth="1" />
        <circle cx="38.5" cy="29" r="2.6" fill="#456DFF" stroke="currentColor" strokeWidth="1" />
        <circle cx="79.5" cy="29" r="2.6" fill="#456DFF" stroke="currentColor" strokeWidth="1" />
      </svg>
    )
  }

  if (id === 'calculus') {
    return (
      <svg viewBox="0 0 110 62" className="h-[62px] w-[110px] shrink-0 text-[#3f3f46]" aria-hidden="true">
        <path d="M34 49 L34 18.5 C48 11, 63 16, 77 35.5 L77 49 Z" fill="#9BB2FF" opacity="0.72" />
        <line x1="16" y1="49" x2="95" y2="49" stroke="currentColor" strokeWidth="1.15" />
        <line x1="21" y1="8" x2="21" y2="54" stroke="currentColor" strokeWidth="1.15" />
        <line x1="34" y1="18.5" x2="34" y2="49" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 2" />
        <line x1="77" y1="35.5" x2="77" y2="49" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 2" />
        <path d="M21 31 C35 11, 56 10, 88 53" fill="none" stroke="#456DFF" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="34" cy="18.5" r="2.6" fill="#456DFF" stroke="currentColor" strokeWidth="1" />
        <circle cx="77" cy="35.5" r="2.6" fill="#456DFF" stroke="currentColor" strokeWidth="1" />
        <circle cx="34" cy="49" r="2.6" fill="#456DFF" stroke="currentColor" strokeWidth="1" />
        <circle cx="77" cy="49" r="2.6" fill="#456DFF" stroke="currentColor" strokeWidth="1" />
      </svg>
    )
  }

  // CS 1: Block-coding puzzle pieces
  if (id === 'cs_beginner') {
    return (
      <svg viewBox="0 0 110 62" className="h-[62px] w-[110px] shrink-0" aria-hidden="true">
        <rect x="16" y="10" width="78" height="19" rx="5.5" fill="#874DE5" />
        <text x="55" y="23" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontSize="10" fontWeight="700">
          move →
        </text>
        <rect x="24" y="33" width="62" height="19" rx="5.5" fill="#EBE0FF" stroke="#B689FF" strokeWidth="1.2" />
        <text x="55" y="46" textAnchor="middle" fill="#5A2EA3" fontFamily="monospace" fontSize="10" fontWeight="700">
          repeat 3
        </text>
      </svg>
    )
  }

  // CS 2: Python if/loop snippet
  if (id === 'cs_basics') {
    return (
      <svg viewBox="0 0 110 62" className="h-[62px] w-[110px] shrink-0" aria-hidden="true">
        <text x="16" y="24" fill="#7C3AED" fontFamily="monospace" fontSize="12.5" fontWeight="700">
          if <tspan fill="#3F3F46">x &gt; 0:</tspan>
        </text>
        <rect x="26" y="31" width="64" height="21" rx="5.5" fill="#EBE0FF" />
        <text x="58" y="45" textAnchor="middle" fill="#6D28D9" fontFamily="monospace" fontSize="11.5" fontWeight="700">
          x += 1
        </text>
      </svg>
    )
  }

  // CS 3: Binary tree / graph structure
  if (id === 'cs_algorithms') {
    return (
      <svg viewBox="0 0 110 62" className="h-[62px] w-[110px] shrink-0 text-[#3f3f46]" aria-hidden="true">
        <line x1="55" y1="14" x2="33" y2="33" stroke="#A78BFA" strokeWidth="1.8" />
        <line x1="55" y1="14" x2="77" y2="33" stroke="#874DE5" strokeWidth="2.1" />
        <line x1="77" y1="33" x2="64" y2="50" stroke="#874DE5" strokeWidth="2.1" />
        <line x1="77" y1="33" x2="90" y2="50" stroke="#A78BFA" strokeWidth="1.8" />
        <circle cx="77" cy="33" r="8" fill="#DDD6FE" opacity="0.8" />
        <circle cx="55" cy="14" r="4.5" fill="#874DE5" stroke="currentColor" strokeWidth="1" />
        <circle cx="33" cy="33" r="4" fill="#EDE9FE" stroke="currentColor" strokeWidth="1" />
        <circle cx="77" cy="33" r="4.5" fill="#874DE5" stroke="currentColor" strokeWidth="1" />
        <circle cx="64" cy="50" r="4" fill="#874DE5" stroke="currentColor" strokeWidth="1" />
        <circle cx="90" cy="50" r="4" fill="#EDE9FE" stroke="currentColor" strokeWidth="1" />
      </svg>
    )
  }

  // CS 4: Complexity / Neural Network layers
  return (
    <svg viewBox="0 0 110 62" className="h-[62px] w-[110px] shrink-0 text-[#3f3f46]" aria-hidden="true">
      {[16, 31, 46].map((y1) =>
        [22, 40].map((y2) => (
          <line key={`${y1}-${y2}`} x1="28" y1={y1} x2="56" y2={y2} stroke="#C4B5FD" strokeWidth="1.3" />
        )),
      )}
      <line x1="56" y1="22" x2="84" y2="31" stroke="#874DE5" strokeWidth="2" />
      <line x1="56" y1="40" x2="84" y2="31" stroke="#874DE5" strokeWidth="2" />
      <circle cx="84" cy="31" r="8.5" fill="#DDD6FE" opacity="0.75" />
      {[16, 31, 46].map((y) => (
        <circle key={y} cx="28" cy={y} r="3.5" fill="#EDE9FE" stroke="currentColor" strokeWidth="1" />
      ))}
      {[22, 40].map((y) => (
        <circle key={y} cx="56" cy={y} r="4" fill="#A78BFA" stroke="currentColor" strokeWidth="1" />
      ))}
      <circle cx="84" cy="31" r="4.5" fill="#7C3AED" stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}

/**
 * Screen 4 (Brilliant.org 1:1 — `step_153_shot_1.png` / `step_234_shot_2_desktop_s5_pace.png`):
 * Animated Personalized Skill Map with live floating Rive Koji — dynamically adapts to Math vs CS!
 */
export function AnimatedSkillMapStage({
  track,
  ru,
  talking = false,
}: {
  track: WelcomeTrack
  ru: boolean
  talking?: boolean
}) {
  const isCs = track === 'cs'
  const nodes = isCs
    ? {
        topLeft: ru ? 'Условия и циклы' : 'Shart va sikllar',
        topRight: ru ? 'Структуры данных' : 'Ma’lumotlar tuzilmasi',
        midLeft: ru ? 'Алгоритмы' : 'Algoritmlar',
        activeLabel: ru ? 'ДАЛЕЕ В ПЛАНЕ' : 'KEYINGI QADAM',
        activeTitle: ru ? 'Функции Python' : 'Python funksiyalari',
      }
    : {
        topLeft: ru ? 'Квадратные ур.' : 'Kvadrat tenglamalar',
        topRight: ru ? 'Функции' : 'Funksiyalar',
        midLeft: ru ? 'Графики функций' : 'Kvadrat funksiyalar',
        activeLabel: ru ? 'ДАЛЕЕ В ПЛАНЕ' : 'KEYINGI QADAM',
        activeTitle: ru ? 'Линейные функции' : 'Chiziqli funksiyalar',
      }

  return (
    <div className="relative flex h-[320px] w-full max-w-[380px] items-center justify-center sm:h-[350px]">
      <style>{`
        @keyframes brMapFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -5px, 0); }
        }
        @keyframes brMintPulse {
          0%, 100% { box-shadow: 0 14px 34px rgba(0, 229, 163, 0.22), 0 0 0 1.5px rgba(0, 229, 163, 0.45); }
          50% { box-shadow: 0 18px 42px rgba(0, 229, 163, 0.36), 0 0 0 2.5px rgba(0, 229, 163, 0.85); }
        }
      `}</style>

      {/* Upper-left background skill card */}
      <div
        style={{ animation: 'brCardPop 360ms 40ms cubic-bezier(0.22,1,0.36,1) both' }}
        className="absolute top-6 left-10 w-[132px] -rotate-3 rounded-2xl border border-black/[0.06] bg-white p-3 text-left shadow-[0_8px_22px_rgba(15,23,42,0.06)] sm:left-14"
      >
        <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-[#d4d4d8] text-[9px] font-black text-white">
          ✦
        </span>
        <div className="mb-2 h-1.5 w-14 rounded-full bg-gradient-to-r from-[#a1a1aa] to-[#e4e4e7]" />
        <p className="text-[11.5px] font-extrabold leading-tight text-[#52525b]">{nodes.topLeft}</p>
      </div>

      {/* Upper-right background skill card */}
      <div
        style={{ animation: 'brCardPop 360ms 110ms cubic-bezier(0.22,1,0.36,1) both' }}
        className="absolute top-12 right-6 w-[134px] rotate-2 rounded-2xl border border-black/[0.06] bg-white p-3 text-left shadow-[0_8px_22px_rgba(15,23,42,0.06)] sm:right-10"
      >
        <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-[#d4d4d8] text-[9px] font-black text-white">
          ✦
        </span>
        <div
          className={`mb-2 h-1.5 w-16 rounded-full bg-gradient-to-r ${
            isCs ? 'from-[#874DE5] to-[#DDD6FE]' : 'from-[#60A5FA] to-[#DBEAFE]'
          }`}
        />
        <p className="text-[11.5px] font-extrabold leading-tight text-[#52525b]">{nodes.topRight}</p>
      </div>

      {/* Lower-left skill card */}
      <div
        style={{ animation: 'brCardPop 380ms 180ms cubic-bezier(0.22,1,0.36,1) both' }}
        className="absolute bottom-16 left-5 w-[136px] -rotate-2 rounded-2xl border border-black/[0.06] bg-white p-3.5 text-left shadow-[0_10px_24px_rgba(15,23,42,0.07)] sm:left-8"
      >
        <div className="mb-2 h-1.5 w-14 rounded-full bg-gradient-to-r from-[#a1a1aa] to-[#e4e4e7]" />
        <p className="text-[13px] font-extrabold leading-tight text-[#52525b]">{nodes.midLeft}</p>
      </div>

      {/* Live Floating Rive Koji in the heart of the skill map */}
      <div
        style={{ animation: 'brMapFloat 3.2s ease-in-out infinite' }}
        className="relative z-20 -mt-3 -ml-6 h-[116px] w-[94px] drop-shadow-[0_10px_22px_rgba(16,185,129,0.28)]"
      >
        <KojiMascot mode="tutor" talking={talking} className="size-full" />
      </div>

      {/* Primary Spotlight "NEXT UP" Card */}
      <div
        style={{
          animation:
            'brCardPop 420ms 230ms cubic-bezier(0.22,1,0.36,1) both, brMintPulse 2.8s 650ms ease-in-out infinite',
        }}
        className="absolute right-5 bottom-8 z-30 w-[184px] -rotate-1 rounded-2xl bg-white p-4 text-left sm:right-9"
      >
        <span className="absolute -top-3 -right-3 grid size-9 place-items-center rounded-full bg-[#3f3f46] text-sm font-black text-white shadow-md">
          ✓
        </span>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#f1f5f9]">
          <div className="h-full w-3/5 rounded-full bg-gradient-to-r from-[#0d9488] via-[#14b8a6] to-[#99f6e4]" />
        </div>
        <p className="mt-2.5 text-[9.5px] font-extrabold tracking-[0.08em] text-[#94a3b8] uppercase">
          {nodes.activeLabel}
        </p>
        <p className="mt-0.5 text-[16px] font-extrabold leading-tight text-[#141414]">{nodes.activeTitle}</p>
      </div>
    </div>
  )
}

/**
 * Screen 5 (Brilliant.org 1:1 — `step_303_shot_3_desktop_s5_pace.png`):
 * Interactive Lesson Preview at Learner's Pace + Live Floating Rive Koji + Mint Speech Pill
 * Dynamically switches between Math `(x + 5)(y + 3)` Area Model and CS Python Loop Stepper!
 */
export function AnimatedPaceLessonStage({
  track,
  ru,
  talking = false,
}: {
  track: WelcomeTrack
  ru: boolean
  talking?: boolean
}) {
  const [revealed, setRevealed] = useState(false)
  const isCs = track === 'cs'

  useEffect(() => {
    setRevealed(false)
  }, [track])

  return (
    <div className="relative w-full max-w-[344px] pt-1 pb-6">
      <div className="rounded-3xl border border-[#e5e7eb] bg-white p-5 pb-8 shadow-[0_10px_32px_rgba(15,23,42,0.06)]">
        {isCs ? (
          <div>
            <div className="rounded-2xl bg-[#F8F7FC] p-3.5 text-left font-mono text-[12.5px] font-bold leading-relaxed text-[#334155]">
              <p>
                <span className="text-[#7C3AED]">nums</span> = [3, <span className="rounded bg-[#EDE9FE] px-1 text-[#6D28D9]">8</span>, 2]
              </p>
              <p>
                <span className="text-[#2563EB]">for</span> x <span className="text-[#2563EB]">in</span> nums:
              </p>
              <p className="pl-4">
                <span className="text-[#2563EB]">if</span> x &gt; 5:
              </p>
              <p className="pl-8 text-[#0F766E]">natija = x</p>
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-2 px-1">
              <span className="font-mono text-xs font-extrabold text-[#64748b]">
                {ru ? 'Вывод print(natija):' : 'Ekrandagi natija:'}
              </span>
              <button
                type="button"
                onClick={() => setRevealed((v) => !v)}
                className="grid h-12 w-24 cursor-pointer place-items-center rounded-xl border-2 border-[#34D399] bg-[#F3F4F6] font-mono text-lg font-extrabold text-[#141414] shadow-[0_0_22px_rgba(16,185,129,0.35)] transition-transform active:scale-95"
              >
                {revealed ? '8' : '?'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="mb-3.5 text-center font-serif text-[18px] font-medium text-[#141414]">
              (<span className="rounded bg-[#FEE2E2] px-1 italic">x</span> + 5)(
              <span className="rounded bg-[#FEF3C7] px-1 italic">y</span> + 3)
            </p>

            <div className="grid grid-cols-[20px_1fr_1fr] items-center gap-2 font-serif">
              <span />
              <span className="border-b border-[#e5e7eb] pb-1 text-center text-xs font-bold italic text-[#52525b]">
                x
              </span>
              <span className="border-b border-[#e5e7eb] pb-1 text-center text-xs font-bold text-[#52525b]">
                5
              </span>

              <span className="pr-1 text-right text-xs font-bold italic text-[#52525b]">y</span>
              <div className="grid h-14 place-items-center rounded-xl bg-gradient-to-br from-[#FDBA74] to-[#FB923C] font-sans text-sm font-extrabold text-[#431407]">
                yx
              </div>
              <div className="grid h-14 place-items-center rounded-xl bg-gradient-to-br from-[#FDE047] to-[#FACC15] font-sans text-sm font-extrabold text-[#422006]">
                5y
              </div>

              <span className="pr-1 text-right text-xs font-bold text-[#52525b]">3</span>
              <div className="grid h-14 place-items-center rounded-xl bg-gradient-to-br from-[#FDA4AF] to-[#FB7185] font-sans text-sm font-extrabold text-[#4C0519]">
                3x
              </div>
              <button
                type="button"
                onClick={() => setRevealed((v) => !v)}
                className="relative grid h-14 cursor-pointer place-items-center rounded-xl border-2 border-[#34D399] bg-[#D4D4D8]/70 font-sans text-base font-extrabold text-[#141414] shadow-[0_0_24px_rgba(16,185,129,0.4)] transition-transform active:scale-95"
              >
                {revealed ? '15' : '?'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Overlapping Floating Rive Koji + Mint Speech Bubble (`step_303_shot_3` 1:1) */}
      <div className="-mt-6 flex items-center justify-end gap-1.5 pr-1">
        <span className="rounded-2xl border border-[#A7F3D0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#141414] shadow-[0_6px_20px_rgba(16,185,129,0.22)]">
          {revealed
            ? isCs
              ? (ru ? 'Верно! 8 больше 5' : 'To‘g‘ri! 8 soni 5 dan katta')
              : (ru ? 'Верно! 3 × 5 = 15' : 'To‘g‘ri! 3 × 5 = 15')
            : isCs
              ? (ru ? 'Найдём этот вывод' : 'Keling, natijani topamiz')
              : (ru ? 'Найдём этот член' : 'Keling, shu hadni topamiz')}
        </span>
        <div className="h-[88px] w-[72px] shrink-0 drop-shadow-[0_8px_18px_rgba(16,185,129,0.3)]">
          <KojiMascot mode="tutor" talking={talking} className="size-full" />
        </div>
      </div>
    </div>
  )
}

/**
 * Screen 6 (Brilliant.org 1:1 — `step_234_shot_3_desktop_s6_sketch.png`):
 * Live On-Screen Sketching + Self-Drawing Mint Arrow + Animated Gliding Pointer Cursor + Floating Rive Koji
 * Dynamically switches between Math `(x+4)(x+2)=?` and CS `def juft_yigindi(a):`!
 */
export function AnimatedGuidedSketchStage({
  track,
  talking = false,
}: {
  track: WelcomeTrack
  ru: boolean
  talking?: boolean
}) {
  const isCs = track === 'cs'
  const tiles = isCs ? ['8', '5', '10', '2', '7', '0'] : ['2x', '4x', '8x', '2', '4', '8']
  const [picked, setPicked] = useState<string | null>(null)

  useEffect(() => {
    setPicked(null)
  }, [track])

  return (
    <div className="relative w-full max-w-[352px] pt-3">
      <style>{`
        @keyframes brSketchDraw {
          0% { stroke-dashoffset: 140; opacity: 0.3; }
          45%, 100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes brCursorDemo {
          0%, 15% { transform: translate3d(0, 44px, 0) scale(1); }
          45% { transform: translate3d(-58px, 44px, 0) scale(0.92); }
          80%, 100% { transform: translate3d(-26px, -6px, 0) scale(1); }
        }
      `}</style>

      {/* Live Floating Rive Koji overlapping top-left corner (`step_234_shot_3` 1:1) */}
      <div className="pointer-events-none absolute -top-2 -left-2 z-20 h-[96px] w-[78px] drop-shadow-[0_8px_18px_rgba(16,185,129,0.28)]">
        <KojiMascot mode="tutor" talking={talking} className="size-full" />
      </div>

      <div className="rounded-3xl border border-[#e5e7eb] bg-white p-5 pt-6 shadow-[0_10px_32px_rgba(15,23,42,0.06)]">
        <p className="text-center font-mono text-[14.5px] font-bold text-[#141414]">
          {isCs ? 'juft_yigindi([2, 5, 8]) = ?' : '(x + 4)(x + 2) = ?'}
        </p>

        {/* Glowing Mint Sketch Box */}
        <div className="relative mt-3.5 rounded-2xl border border-[#A7F3D0] bg-white px-3 py-3.5 shadow-[0_0_24px_rgba(16,185,129,0.16)]">
          {isCs ? (
            <div className="flex flex-col items-center">
              <div className="font-mono text-[15px] font-bold text-[#141414]">
                [<span className="rounded-md bg-[#D1FAE5] px-1.5 py-0.5 text-[#065F46] ring-2 ring-[#34D399]">2</span>, 5,{' '}
                <span className="rounded-md bg-[#D1FAE5] px-1.5 py-0.5 text-[#065F46] ring-2 ring-[#34D399]">8</span>]
              </div>
              <svg viewBox="0 0 130 22" className="h-5 w-28" aria-hidden="true">
                <path
                  d="M22 3 L22 13 L106 13 L106 3"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.2"
                  strokeDasharray="140"
                  style={{ animation: 'brSketchDraw 2.6s ease-out infinite' }}
                />
                <polygon points="64,20 59,13 69,13" fill="#34D399" />
              </svg>
              <div className="mt-1 flex items-center justify-center gap-1.5 font-mono text-[14px] font-bold text-[#141414]">
                <span>= 2 +</span>
                <span className="grid h-8 min-w-[38px] place-items-center rounded-lg border-2 border-dashed border-[#34D399] bg-[#ECFDF5] px-2 text-xs font-extrabold text-[#065F46]">
                  {picked ?? '8'}
                </span>
                <span>= 10</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="font-serif text-[17px] font-medium text-[#141414]">
                (<span className="rounded-md bg-[#D1FAE5] px-1.5 py-0.5 italic ring-2 ring-[#34D399]">x</span> + 4)(
                <span className="italic">x</span> +{' '}
                <span className="rounded-md bg-[#D1FAE5] px-1.5 py-0.5 ring-2 ring-[#34D399]">2</span>)
              </div>
              <svg viewBox="0 0 130 22" className="h-5 w-28" aria-hidden="true">
                <path
                  d="M20 2 L20 12 L108 12 L108 2"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.2"
                  strokeDasharray="140"
                  style={{ animation: 'brSketchDraw 2.6s ease-out infinite' }}
                />
                <polygon points="52,19 47,12 57,12" fill="#34D399" />
              </svg>
              <div className="mt-1 flex items-center justify-center gap-1.5 font-serif text-[15px] font-medium text-[#141414]">
                <span>
                  = <span className="rounded bg-[#E0E7FF] px-1 italic">x</span>² +
                </span>
                <span className="grid h-8 min-w-[36px] place-items-center rounded-lg border-2 border-dashed border-[#34D399] bg-[#ECFDF5] px-1.5 font-sans text-xs font-extrabold text-[#065F46]">
                  {picked ?? '2x'}
                </span>
                <span>+</span>
                <span className="h-8 w-8 rounded-lg border border-dashed border-[#cbd5e1] bg-[#f8fafc]" />
                <span>+</span>
                <span className="h-8 w-8 rounded-lg border border-dashed border-[#cbd5e1] bg-[#f8fafc]" />
              </div>
            </div>
          )}

          {/* Animated Black Pointer Cursor (`step_234_shot_3` 1:1) */}
          <svg
            viewBox="0 0 28 28"
            style={{ animation: 'brCursorDemo 3.2s ease-in-out infinite' }}
            className="pointer-events-none absolute right-10 -bottom-3 size-7 drop-shadow-[0_4px_8px_rgba(0,0,0,0.22)]"
            aria-hidden="true"
          >
            <polygon
              points="4,3 4,23 10,17.5 15,24 18.5,22 13.5,15.5 22,15.5"
              fill="#141414"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* 6-Tile Answer Tray */}
        <div className="mt-4 grid grid-cols-6 gap-1.5 rounded-2xl bg-[#F8FAFC] p-2">
          {tiles.map((t) => {
            const active = picked === t
            return (
              <button
                key={t}
                type="button"
                onClick={() => setPicked(t)}
                className={`h-8 cursor-pointer rounded-lg border text-xs font-extrabold transition-all active:translate-y-0.5 ${
                  active
                    ? 'border-[#456DFF] bg-[#DAE2FF] text-[#142563]'
                    : 'border-[#d4d4d8] bg-white text-[#141414] shadow-[0_1.5px_0_#d4d4d8]'
                }`}
              >
                {t}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/**
 * Screen 7 (Brilliant.org 1:1 — `step_234_shot_4_desktop_s7_science.png`):
 * 3 overlapping photorealistic educator portrait cards + authentic Stanford / MIT / Harvard / Cornell / Caltech emblems!
 */
export function LearningScienceInterstitial({
  ru,
  track = 'math',
}: {
  ru: boolean
  track?: WelcomeTrack
}) {
  const isCs = track === 'cs'
  return (
    <div className="flex w-full max-w-[400px] flex-col items-center">
      <div className="relative flex h-[222px] w-full items-center justify-center">
        {/* Left photorealistic educator portrait card */}
        <div className="relative -mr-4 h-[174px] w-[118px] shrink-0 overflow-hidden rounded-2xl border border-black/[0.06] bg-[#E5E0D5] shadow-[0_8px_20px_rgba(15,23,42,0.09)]">
          <img
            src="/onboarding/educator-left.jpg"
            alt=""
            loading="eager"
            className="size-full object-cover object-top"
          />
        </div>

        {/* Center elevated spotlight portrait card */}
        <div className="relative z-10 flex h-[212px] w-[156px] shrink-0 flex-col justify-end overflow-hidden rounded-2xl border border-black/[0.08] bg-[#27272A] shadow-[0_18px_38px_rgba(15,23,42,0.22)]">
          <img
            src="/onboarding/educator-center.jpg"
            alt="Dr. Isidora Milin"
            loading="eager"
            className="absolute inset-0 size-full object-cover object-top"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(180deg, rgba(9,9,11,0) 42%, rgba(9,9,11,0.74) 74%, rgba(9,9,11,0.94) 100%)',
            }}
          />
          <div className="relative z-10 px-3 pb-3 text-center text-white">
            <p className="text-[11px] font-extrabold tracking-tight">Isidora Milin</p>
            <p className="mt-0.5 text-[8.8px] leading-[11.5px] font-medium text-white/85">
              {isCs
                ? ru
                  ? 'Stanford PhD · Алгоритмы, ИИ и компьютерные науки'
                  : 'Stanford PhD · Algoritmlar, sun’iy intellekt va CS ustozi'
                : ru
                  ? 'Harvard math, Stanford PhD, двукратный призёр IMO'
                  : 'Harvard math, Stanford PhD, 2× Xalqaro Matematika Olimpiadasi sovrindori'}
            </p>
          </div>
        </div>

        {/* Right photorealistic educator portrait card */}
        <div className="relative -ml-4 h-[174px] w-[118px] shrink-0 overflow-hidden rounded-2xl border border-black/[0.06] bg-[#ECEEF1] shadow-[0_8px_20px_rgba(15,23,42,0.09)]">
          <img
            src="/onboarding/educator-right.jpg"
            alt=""
            loading="eager"
            className="size-full object-cover object-top"
          />
        </div>
      </div>

      {/* Monochrome Prestigious University Emblems */}
      <p className="mt-5 text-[9.5px] font-extrabold tracking-[0.14em] text-[#B4B4BC] uppercase">
        {ru ? 'ЭКСПЕРТЫ МИРОВОГО УРОВНЯ ИЗ' : 'JAHON DARAJASIDAGI USTOZLAR'}
      </p>

      <div className="mt-3 flex flex-col items-center gap-2.5 text-[#A1A1AA]">
        <div className="flex items-center justify-center gap-6">
          <span className="font-serif text-[18px] font-bold tracking-tight text-[#A1A1AA]">Stanford</span>

          <svg viewBox="0 0 54 28" className="h-[19px] w-auto fill-current" aria-label="MIT">
            <rect x="0" y="2" width="5.5" height="24" />
            <rect x="9" y="2" width="5.5" height="16" />
            <rect x="18" y="2" width="5.5" height="24" />
            <rect x="27" y="2" width="5.5" height="5" />
            <rect x="27" y="10" width="5.5" height="16" />
            <rect x="36" y="2" width="16" height="5" />
            <rect x="36" y="10" width="5.5" height="16" />
          </svg>

          <div className="flex items-center gap-1.5">
            <svg viewBox="0 0 20 22" className="size-4 fill-none stroke-current" strokeWidth="1.6" aria-hidden="true">
              <path d="M3 2.5 H17 V11 C17 16, 10 19.5, 10 19.5 C10 19.5, 3 16, 3 11 Z" />
              <line x1="6" y1="7" x2="9" y2="7" />
              <line x1="11" y1="7" x2="14" y2="7" />
              <line x1="8.5" y1="12" x2="11.5" y2="12" />
            </svg>
            <div className="flex flex-col text-left font-serif leading-none">
              <span className="text-[11px] font-bold tracking-[0.08em]">HARVARD</span>
              <span className="mt-0.5 text-[6.5px] font-semibold tracking-[0.14em]">UNIVERSITY</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6">
          <div className="flex items-center gap-1.5">
            <svg viewBox="0 0 20 20" className="size-4 fill-none stroke-current" strokeWidth="1.4" aria-hidden="true">
              <circle cx="10" cy="10" r="8" />
              <circle cx="10" cy="10" r="5" />
            </svg>
            <span className="font-serif text-[12px] font-semibold tracking-tight">Cornell University</span>
          </div>

          <span className="font-sans text-[16px] font-bold tracking-tight text-[#A1A1AA]">Caltech</span>
        </div>
      </div>
    </div>
  )
}

/**
 * Math Diagnostics (Screens 13–15 when `subject !== 'cs'`)
 */
export function DiagnosticCoordinateCard({
  variant,
}: {
  variant: 'vertical' | 'diagonal'
  ru: boolean
}) {
  return (
    <div className="flex h-[320px] w-full max-w-[353px] flex-col items-center justify-center rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-[0_4px_20px_rgba(17,24,39,0.06)] sm:h-[353px]">
      <svg viewBox="0 0 230 175" className="mx-auto h-[185px] w-full max-w-[240px]" aria-hidden="true">
        {[25, 55, 85, 115, 145].map((y) => (
          <line key={`h-${y}`} x1="20" y1={y} x2="210" y2={y} stroke="#f1f5f9" strokeWidth="1.1" />
        ))}
        {[45, 80, 115, 150, 185].map((x) => (
          <line key={`v-${x}`} x1={x} y1="12" x2={x} y2="162" stroke="#f1f5f9" strokeWidth="1.1" />
        ))}
        <line x1="20" y1="92" x2="210" y2="92" stroke="#64748b" strokeWidth="1.5" />
        <line x1="115" y1="12" x2="115" y2="162" stroke="#64748b" strokeWidth="1.5" />
        <text x="204" y="85" fill="#64748b" fontSize="10.5" fontWeight="700">
          x
        </text>
        <text x="122" y="21" fill="#64748b" fontSize="10.5" fontWeight="700">
          y
        </text>

        {variant === 'vertical' ? (
          <>
            <line x1="68" y1="46" x2="68" y2="136" stroke="#f97316" strokeWidth="2.6" strokeDasharray="4 4" />
            <circle cx="68" cy="46" r="5" fill="#f97316" />
            <circle cx="68" cy="136" r="5" fill="#f97316" />
            <text x="58" y="49" textAnchor="end" fill="#141414" fontSize="11" fontWeight="800" fontFamily="monospace">
              (-17, 3)
            </text>
            <text x="58" y="140" textAnchor="end" fill="#141414" fontSize="11" fontWeight="800" fontFamily="monospace">
              (-17, -14)
            </text>
          </>
        ) : (
          <>
            <line x1="134" y1="34" x2="182" y2="74" stroke="#456DFF" strokeWidth="2.6" />
            <line x1="134" y1="34" x2="134" y2="74" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
            <line x1="134" y1="74" x2="182" y2="74" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="134" cy="34" r="5" fill="#f97316" />
            <circle cx="182" cy="74" r="5" fill="#f97316" />
            <text x="142" y="30" fill="#141414" fontSize="11" fontWeight="800" fontFamily="monospace">
              (1, 5)
            </text>
            <text x="166" y="108" fill="#141414" fontSize="11" fontWeight="800" fontFamily="monospace">
              (4, 1)
            </text>
          </>
        )}
      </svg>

      {variant === 'diagonal' && (
        <div className="mt-3 flex items-center justify-center gap-1 rounded-xl border border-[#e5e7eb] bg-[#f8fafc] px-3.5 py-2.5 font-mono text-xs font-extrabold text-[#334155]">
          <span>√((</span>
          <span className="inline-block size-5 rounded border border-dashed border-[#94a3b8] bg-white" />
          <span>−</span>
          <span className="inline-block size-5 rounded border border-dashed border-[#94a3b8] bg-white" />
          <span>)² + (</span>
          <span className="inline-block size-5 rounded border border-dashed border-[#94a3b8] bg-white" />
          <span>−</span>
          <span className="inline-block size-5 rounded border border-dashed border-[#94a3b8] bg-white" />
          <span>)²) = ?</span>
        </div>
      )}
    </div>
  )
}

export function DiagnosticEquationCard({ ru }: { ru: boolean }) {
  const options = ru
    ? ['Одно решение', 'Бесконечно много решений', 'Нет решений']
    : ['Bitta yechim', 'Cheksiz ko‘p yechim', 'Yechimi yo‘q']
  return (
    <div className="flex h-[320px] w-full max-w-[353px] flex-col justify-center rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-[0_4px_20px_rgba(17,24,39,0.06)] sm:h-[353px]">
      <div className="mb-5 flex items-center justify-center gap-1 font-serif text-[21px] font-bold text-[#141414]">
        <span>6</span>
        <span className="rounded-lg bg-[#DAE2FF] px-2 py-0.5 font-sans text-[18px] font-extrabold text-[#456DFF]">
          x
        </span>
        <span>+ 4 = 2(3</span>
        <span className="rounded-lg bg-[#DAE2FF] px-2 py-0.5 font-sans text-[18px] font-extrabold text-[#456DFF]">
          x
        </span>
        <span>− 4)</span>
      </div>
      <div className="flex flex-col gap-2.5">
        {options.map((label) => (
          <div
            key={label}
            className="rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-left text-[13.5px] font-semibold text-[#374151]"
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * CS & Coding Diagnostics (Screens 13–15 when `subject === 'cs'`)
 */
export function CsDiagnosticRobotCard({ ru }: { ru: boolean }) {
  const cells = [
    'wall', 'empty', 'goal',
    'empty', 'empty', 'wall',
    'robot', 'empty', 'empty',
  ] as const

  return (
    <div className="flex h-[320px] w-full max-w-[353px] flex-col items-center justify-center gap-4 rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-[0_4px_20px_rgba(17,24,39,0.06)] sm:h-[353px]">
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#F5F3FF] p-2.5">
        {cells.map((cell, idx) => (
          <div
            key={idx}
            className={`grid size-12 place-items-center rounded-xl text-base font-black ${
              cell === 'wall'
                ? 'bg-[#CBD5E1]'
                : cell === 'goal'
                  ? 'bg-[#DCFCE7] text-[#16A34A]'
                  : cell === 'robot'
                    ? 'bg-[#EDE9FE] text-[#7C3AED]'
                    : 'bg-white'
            }`}
          >
            {cell === 'goal' ? '★' : cell === 'robot' ? '▲' : null}
          </div>
        ))}
      </div>

      <div className="flex w-full max-w-[230px] flex-col gap-1.5 font-mono text-xs font-extrabold">
        <div className="rounded-lg bg-[#874DE5] px-3 py-1.5 text-white">
          1. {ru ? 'шаг вперёд' : 'oldiga 1 qadam'}
        </div>
        <div className="rounded-lg bg-[#7C3AED] px-3 py-1.5 text-white">
          2. {ru ? 'поворот направо' : 'o‘ngga burilish'}
        </div>
        <div className="rounded-lg bg-[#874DE5] px-3 py-1.5 text-white">
          3. {ru ? 'шаг вперёд' : 'oldiga 1 qadam'}
        </div>
      </div>
    </div>
  )
}

export function CsDiagnosticCodeCard({ ru }: { ru: boolean }) {
  return (
    <div className="flex h-[320px] w-full max-w-[353px] flex-col justify-center gap-4 rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-[0_4px_20px_rgba(17,24,39,0.06)] sm:h-[353px]">
      <div className="rounded-2xl bg-[#F8F7FC] p-4 text-left font-mono text-[13.5px] font-bold leading-relaxed text-[#334155]">
        <p>
          <span className="text-[#7C3AED]">jami</span> = 0
        </p>
        <p>
          <span className="text-[#2563EB]">for</span> n <span className="text-[#2563EB]">in</span> [2, 5, 3, 6]:
        </p>
        <p className="pl-4">
          <span className="text-[#2563EB]">if</span> n &gt; 3:
        </p>
        <p className="pl-8 text-[#0F766E]">jami = jami + n</p>
        <p className="mt-1">
          print(<span className="text-[#7C3AED]">jami</span>)
        </p>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-[#e5e7eb] bg-[#f8fafc] px-4 py-2.5 font-mono text-xs font-extrabold text-[#334155]">
        <span>{ru ? 'Результат программы:' : 'Dastur natijasi:'}</span>
        <span className="rounded-lg border border-dashed border-[#874DE5] bg-[#F5F3FF] px-3 py-1 text-sm text-[#6D28D9]">
          ?
        </span>
      </div>
    </div>
  )
}

export function CsDiagnosticSearchCard({ ru }: { ru: boolean }) {
  const nums = [2, 5, 9, 14, 21, 30, 42]
  const options = ru
    ? ['Не более 3 проверок (бинарный поиск)', 'Всегда нужно проверить все 7 чисел', 'Невозможно определить']
    : ['Ko‘pi bilan 3 ta tekshiruv (ikkilik qidiruv)', 'Har doim 7 ta sonni tekshirish shart', 'Aniqlab bo‘lmaydi']

  return (
    <div className="flex h-[320px] w-full max-w-[353px] flex-col justify-center rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-[0_4px_20px_rgba(17,24,39,0.06)] sm:h-[353px]">
      <div className="mb-4 flex items-center justify-center gap-1">
        {nums.map((n) => (
          <span
            key={n}
            className={`grid h-9 w-9 place-items-center rounded-lg font-mono text-xs font-extrabold ${
              n === 14
                ? 'bg-[#EBE0FF] text-[#6D28D9] ring-2 ring-[#874DE5]'
                : 'border border-[#e5e7eb] bg-[#f8fafc] text-[#334155]'
            }`}
          >
            {n}
          </span>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {options.map((label) => (
          <div
            key={label}
            className="rounded-xl border border-[#e5e7eb] bg-white px-3.5 py-2.5 text-left text-[12.5px] font-semibold text-[#374151]"
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  )
}

interface CloudTopic {
  uz: string
  ru: string
  color: 'orange' | 'pink' | 'blue' | 'purple' | 'teal' | 'gold'
  x: number
  y: number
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
  { uz: 'Manfiy sonlar', ru: 'Отрицательные числа', color: 'orange', x: -34, y: -42 },
  { uz: 'Darajalar', ru: 'Степени', color: 'orange', x: -16, y: -40 },
  { uz: 'Ildizlar', ru: 'Корни', color: 'orange', x: 1, y: -43 },
  { uz: 'Foizlar', ru: 'Проценты', color: 'orange', x: 18, y: -40 },
  { uz: 'Qonuniyatlar', ru: 'Паттерны', color: 'purple', x: 33, y: -42 },
  { uz: 'To‘plamlar', ru: 'Множества', color: 'teal', x: 45, y: -41 },

  { uz: 'Kasrlar', ru: 'Дроби', color: 'orange', x: -43, y: -25 },
  { uz: 'Sonli ifodalar', ru: 'Числовые выражения', color: 'orange', x: -24, y: -24 },
  { uz: 'O‘zgaruvchilar', ru: 'Переменные', color: 'blue', x: -6, y: -24 },
  { uz: 'Proporsiyalar', ru: 'Пропорции', color: 'purple', x: 13, y: -24 },
  { uz: 'Funksiyalar', ru: 'Функции', color: 'purple', x: 30, y: -23 },
  { uz: 'Ketma-ketliklar', ru: 'Ряды', color: 'gold', x: 44, y: -22 },

  { uz: 'Sonlar o‘qi', ru: 'Числовая прямая', color: 'orange', x: -44, y: -6 },
  { uz: 'Tengsizliklar', ru: 'Неравенства', color: 'blue', x: -21, y: -4 },
  { uz: 'Chiziqli funksiyalar', ru: 'Линейные функции', color: 'purple', x: 21, y: -4 },
  { uz: 'Ehtimollar', ru: 'Вероятность', color: 'teal', x: 42, y: -5 },

  { uz: 'Koordinata tekisligi', ru: 'Координаты', color: 'pink', x: -42, y: 14 },
  { uz: 'Tenglamalar sistemasi', ru: 'Системы уравнений', color: 'blue', x: -20, y: 16 },
  { uz: 'Kvadrat funksiyalar', ru: 'Квадратичные функции', color: 'blue', x: 19, y: 16 },
  { uz: 'Limitlar', ru: 'Пределы', color: 'gold', x: 40, y: 15 },

  { uz: 'Geometriya', ru: 'Геометрия', color: 'pink', x: -38, y: 31 },
  { uz: 'Kompleks sonlar', ru: 'Комплексные числа', color: 'pink', x: -18, y: 32 },
  { uz: 'Ko‘phadlar', ru: 'Многочлены', color: 'purple', x: 3, y: 33 },
  { uz: 'Logarifmlar', ru: 'Логарифмы', color: 'purple', x: 23, y: 32 },
  { uz: 'Integrallar', ru: 'Интегралы', color: 'gold', x: 41, y: 32 },

  { uz: 'Vektor va matritsa', ru: 'Векторы и матрицы', color: 'pink', x: -27, y: 46 },
  { uz: 'Trigonometriya', ru: 'Тригонометрия', color: 'purple', x: -1, y: 47 },
  { uz: 'Hosilalar', ru: 'Производные', color: 'gold', x: 27, y: 46 },
]

const CS_CLOUD_TOPICS: readonly CloudTopic[] = [
  { uz: 'Python asoslari', ru: 'Основы Python', color: 'purple', x: -34, y: -42 },
  { uz: 'O‘zgaruvchilar', ru: 'Переменные', color: 'blue', x: -15, y: -40 },
  { uz: 'Mantiq', ru: 'Логика', color: 'orange', x: 2, y: -43 },
  { uz: 'Sikllar', ru: 'Циклы', color: 'purple', x: 18, y: -40 },
  { uz: 'Funksiyalar', ru: 'Функции', color: 'teal', x: 33, y: -42 },
  { uz: 'Satrlar', ru: 'Строки', color: 'gold', x: 45, y: -41 },

  { uz: 'Shart operatorlari', ru: 'Условия if/else', color: 'orange', x: -42, y: -25 },
  { uz: 'Massivlar', ru: 'Массивы и списки', color: 'blue', x: -22, y: -24 },
  { uz: 'Lug‘atlar', ru: 'Словари', color: 'purple', x: -5, y: -24 },
  { uz: 'Xesh-jadvallar', ru: 'Хеш-таблицы', color: 'purple', x: 13, y: -24 },
  { uz: 'Rekursiya', ru: 'Рекурсия', color: 'teal', x: 31, y: -23 },
  { uz: 'O(n log n)', ru: 'Сложность O(n)', color: 'gold', x: 44, y: -22 },

  { uz: 'Stek va navbat', ru: 'Стек и очередь', color: 'pink', x: -43, y: -6 },
  { uz: 'Ikkilik qidiruv', ru: 'Бинарный поиск', color: 'blue', x: -21, y: -4 },
  { uz: 'Saralash', ru: 'Сортировка', color: 'purple', x: 21, y: -4 },
  { uz: 'Ehtimollar va AI', ru: 'Вероятность в ИИ', color: 'teal', x: 42, y: -5 },

  { uz: 'Bog‘langan ro‘yxat', ru: 'Связные списки', color: 'pink', x: -41, y: 14 },
  { uz: 'Ikkilik daraxtlar', ru: 'Деревья поиска', color: 'blue', x: -19, y: 16 },
  { uz: 'Graflar', ru: 'Алгоритмы на графах', color: 'purple', x: 19, y: 16 },
  { uz: 'Neyron tarmoqlar', ru: 'Нейросети', color: 'gold', x: 40, y: 15 },

  { uz: 'OOP va klasslar', ru: 'ООП и классы', color: 'pink', x: -38, y: 31 },
  { uz: 'Ochko‘z algoritm', ru: 'Жадные алгоритмы', color: 'blue', x: -17, y: 32 },
  { uz: 'Dinamik dasturlash', ru: 'Динамическое прог.', color: 'purple', x: 5, y: 33 },
  { uz: 'Ma’lumotlar bazasi', ru: 'Базы данных', color: 'teal', x: 26, y: 32 },
  { uz: 'LLM va promptlar', ru: 'LLM и ИИ', color: 'gold', x: 42, y: 32 },

  { uz: 'Kriptografiya', ru: 'Криптография', color: 'pink', x: -27, y: 46 },
  { uz: 'Tizim arxitekturasi', ru: 'Архитектура систем', color: 'purple', x: 0, y: 47 },
  { uz: 'Mashinali o‘qitish', ru: 'Машинное обучение', color: 'gold', x: 28, y: 46 },
]

/**
 * Screen 16 (Brilliant.org 1:1 Finale — `final_step_117.png`, ZERO edge clipping, UZ/RU, Math & CS):
 * Live Rive celebrating Koji in the center + 28 radially blooming Brilliant gradient-bar topic nodes!
 */
export function KnowledgeGraphBloomStage({
  track,
  ru,
  talking = false,
}: {
  track: WelcomeTrack
  ru: boolean
  talking?: boolean
}) {
  const topics = track === 'cs' ? CS_CLOUD_TOPICS : MATH_CLOUD_TOPICS

  return (
    <div
      role="img"
      aria-label={ru ? 'Карта тем обучения' : 'O‘quv mavzulari xaritasi'}
      className="relative mt-2 flex h-[360px] w-full max-w-[780px] items-center justify-center sm:h-[430px]"
    >
      <style>{`
        @keyframes brTopicBloom {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.25);
          }
          45% {
            opacity: 1;
          }
          100% {
            opacity: 1;
            transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1);
          }
        }
        .br-topic-node {
          left: 50%;
          top: 50%;
          --tx: calc(var(--nx) * 3.2px);
          --ty: calc(var(--ny) * 3.2px);
          animation: brTopicBloom 820ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (min-width: 640px) {
          .br-topic-node {
            --tx: calc(var(--nx) * 7.1px);
            --ty: calc(var(--ny) * 4.1px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .br-topic-node {
            animation: none !important;
            opacity: 1;
            transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty)));
          }
        }
      `}</style>

      {/* Radial Topic-Cloud Pills (100% unclipped on both 390px mobile & 1280px desktop!) */}
      {topics.map((item, idx) => {
        const dist = Math.hypot(item.x, item.y)
        const delayMs = Math.round(80 + dist * 9)
        const hideOnNarrowMobile = idx % 2 === 1 && Math.abs(item.x) > 34
        return (
          <div
            key={item.uz}
            style={
              {
                '--nx': item.x,
                '--ny': item.y,
                animationDelay: `${delayMs}ms`,
              } as CSSProperties
            }
            className={`br-topic-node pointer-events-none absolute z-10 flex flex-col items-start text-left ${
              hideOnNarrowMobile ? 'hidden sm:flex' : 'flex'
            }`}
          >
            <span
              aria-hidden="true"
              style={{ backgroundImage: PILL_GRADIENTS[item.color] }}
              className="mb-1 h-[3.5px] w-7 rounded-full sm:h-1 sm:w-9"
            />
            <span className="max-w-[82px] text-[9px] font-extrabold leading-[11px] text-[#141414] sm:max-w-[108px] sm:text-[11px] sm:leading-[13px]">
              {ru ? item.ru : item.uz}
            </span>
          </div>
        )
      })}

      {/* Live Rive Celebrating Koji in Center */}
      <div className="relative z-20 h-[108px] w-[86px] sm:h-[126px] sm:w-[100px]">
        <KojiMascot mode="celebrate" talking={talking} className="size-full" />
      </div>
    </div>
  )
}
