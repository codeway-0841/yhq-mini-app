import { Lightbulb, Zap, ShieldCheck, ShieldAlert } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import type { BilingualText, LessonAct } from './BrilliantInteractiveEngine'
import type { WidgetEvaluationState } from './BrilliantWidgetEngines'
import {
  BrilliantReadoutPill,
  BrilliantSliderRow,
  BrilliantStageCard,
  BrilliantTileButton,
} from './BrilliantWidgetPrimitives'

/* -------------------------------------------------------------------------- */
/*  Spec Types — Physics, Circuits, Quantum, Crypto & Geometry Cut (6)        */
/* -------------------------------------------------------------------------- */

export interface AnalogCircuitStepSpec {
  kind: 'analog_circuit'
  id: string
  act?: LessonAct
  prompt: BilingualText
  switches: readonly { id: string; label: string; initialClosed?: boolean }[]
  correctSwitches: Readonly<Record<string, boolean>>
  hasShortBypass?: boolean
  whyTitle: BilingualText
  why: BilingualText
}

export interface MechanicsLabStepSpec {
  kind: 'mechanics_lab'
  id: string
  act?: LessonAct
  prompt: BilingualText
  opposingForce: number
  massKg: number
  minForce?: number
  maxForce?: number
  initialForce?: number
  targetAcceleration: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface SpacetimeDiagramStepSpec {
  kind: 'spacetime_diagram'
  id: string
  act?: LessonAct
  prompt: BilingualText
  eventX: number
  eventT: number
  options: readonly { id: 'timelike' | 'lightlike' | 'spacelike'; label: BilingualText }[]
  correctId: 'timelike' | 'lightlike' | 'spacelike'
  whyTitle: BilingualText
  why: BilingualText
}

export type QuantumGate = 'I' | 'X' | 'H' | 'Z'

export interface QuantumCircuitStepSpec {
  kind: 'quantum_circuit'
  id: string
  act?: LessonAct
  prompt: BilingualText
  slotCount?: number
  targetProbOne: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface HashChainStepSpec {
  kind: 'hash_chain'
  id: string
  act?: LessonAct
  prompt: BilingualText
  blocks: readonly { id: string; label: string; data: string; targetNonce: number }[]
  editableBlockIndex: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface ShapeRearrangeStepSpec {
  kind: 'shape_rearrange'
  id: string
  act?: LessonAct
  prompt: BilingualText
  base: number
  height: number
  pieceLabel: BilingualText
  options: readonly { id: string; label: string }[]
  correctOptionId: string
  whyTitle: BilingualText
  why: BilingualText
}

/* -------------------------------------------------------------------------- */
/*  1. AnalogCircuitWidget — Battery, Switches, Bulb & Short-Circuit Sim      */
/* -------------------------------------------------------------------------- */

export function AnalogCircuitWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: AnalogCircuitStepSpec
  value: Record<string, boolean>
  onChange: (next: Record<string, boolean>) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const sw1 = spec.switches[0]
  const sw2 = spec.switches[1]
  const sw3 = spec.switches[2]
  const s1 = sw1 ? (value[sw1.id] ?? false) : false
  const s2 = sw2 ? (value[sw2.id] ?? false) : false
  const s3 = sw3 ? (value[sw3.id] ?? false) : false

  const isShort = Boolean(spec.hasShortBypass && s1 && s3)
  const bulbLit = s1 && s2 && !isShort

  const toggle = (id: string) => {
    if (locked) return
    const next = !(value[id] ?? false)
    playSound(next ? 'toggle-on' : 'toggle-off')
    haptics.impact('light')
    onChange({ ...value, [id]: next })
  }

  // Exact Brilliant.org Current Loops palette
  const wireIdle = 'currentColor'
  const wireGold = '#f2c85a'
  const wireShort = '#ef4444'

  const renderWireSwitch = (
    sw: { id: string; label: string } | undefined,
    closed: boolean,
    x: number,
    y: number,
    vertical = false,
    danger = false,
  ) => {
    if (!sw) return null
    const armStroke = danger ? '#ef4444' : closed ? '#f2c85a' : '#f8f8f8'
    return (
      <g
        role="button"
        tabIndex={locked ? -1 : 0}
        aria-label={sw.label}
        aria-pressed={closed}
        onClick={() => toggle(sw.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            toggle(sw.id)
          }
        }}
        className={locked ? 'cursor-default' : 'cursor-pointer'}
      >
        {/* Generous invisible mobile tap target */}
        <rect
          x={vertical ? x - 26 : x - 6}
          y={vertical ? y - 6 : y - 28}
          width={vertical ? 52 : 60}
          height={vertical ? 60 : 56}
          rx={14}
          fill="transparent"
        />

        {/* Subtle interactive halo ring */}
        <rect
          x={vertical ? x - 16 : x - 2}
          y={vertical ? y - 2 : y - 20}
          width={vertical ? 32 : 52}
          height={vertical ? 52 : 34}
          rx={12}
          fill={closed ? (danger ? 'rgba(239,68,68,0.12)' : 'rgba(249,210,92,0.10)') : 'rgba(255,255,255,0.05)'}
          stroke={closed ? (danger ? 'rgba(239,68,68,0.45)' : 'rgba(249,210,92,0.38)') : 'rgba(148,163,184,0.28)'}
          strokeWidth={1.4}
        />

        {/* Hinged lever arm with smooth CSS rotation */}
        {vertical ? (
          <g
            style={{
              transformOrigin: `${x}px ${y + 6}px`,
              transform: closed ? 'rotate(0deg)' : 'rotate(-36deg)',
              transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            <line
              x1={x}
              y1={y + 6}
              x2={x}
              y2={y + 42}
              stroke={armStroke}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <circle cx={x} cy={y + 24} r={3.2} fill={danger ? '#fca5a5' : '#383838'} />
          </g>
        ) : (
          <g
            style={{
              transformOrigin: `${x + 6}px ${y}px`,
              transform: closed ? 'rotate(0deg)' : 'rotate(-34deg)',
              transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            <line
              x1={x + 6}
              y1={y}
              x2={x + 42}
              y2={y}
              stroke={armStroke}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <circle cx={x + 24} cy={y} r={3.2} fill="#383838" />
          </g>
        )}

        {/* Metallic pivot & contact terminals */}
        {vertical ? (
          <>
            <circle cx={x} cy={y + 6} r={5} fill="#b3b3b3" stroke="#383838" strokeWidth={1.8} />
            <circle cx={x} cy={y + 42} r={5} fill={closed ? '#f2c85a' : '#666666'} stroke="#383838" strokeWidth={1.8} />
            <text x={x + 24} y={y + 28} fill="currentColor" className="text-pmuted" fontSize={11} fontWeight={800}>
              {sw.id.toUpperCase()}
            </text>
          </>
        ) : (
          <>
            <circle cx={x + 6} cy={y} r={5} fill="#b3b3b3" stroke="#383838" strokeWidth={1.8} />
            <circle cx={x + 42} cy={y} r={5} fill={closed ? '#f2c85a' : '#666666'} stroke="#383838" strokeWidth={1.8} />
            <text x={x + 24} y={y + 26} textAnchor="middle" fill="currentColor" className="text-pmuted" fontSize={11} fontWeight={800}>
              {sw.id.toUpperCase()}
            </text>
          </>
        )}
      </g>
    )
  }

  return (
    <BrilliantStageCard checked={checked} className="space-y-2.5">
      {/* Minimal status pill */}
      <div className="flex items-center justify-between px-1">
        <BrilliantReadoutPill tone={isShort ? 'rose' : bulbLit ? 'emerald' : 'neutral'}>
          <Zap className="h-3.5 w-3.5" />
          {isShort
            ? lang === 'ru'
              ? 'Короткое замыкание!'
              : 'Qisqa tutashuv!'
            : bulbLit
              ? lang === 'ru'
                ? 'Лампа горит'
                : 'Lampochka yondi'
              : lang === 'ru'
                ? 'Нажмите на ключи на схеме'
                : 'Sxemadagi kalitlarni bosing'}
        </BrilliantReadoutPill>
        <Lightbulb className={cn('h-5 w-5 transition-colors', bulbLit ? 'fill-[#f9d25c] text-[#f2c85a]' : 'text-pmuted')} />
      </div>

      {/* Frameless 1:1 Brilliant Current Loops SVG Scene */}
      <svg viewBox="0 0 340 228" className="w-full block select-none overflow-visible">
        <defs>
          <linearGradient id="bril-bat-cap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ce6809" />
            <stop offset="35%" stopColor="#e77a16" />
            <stop offset="70%" stopColor="#f29438" />
            <stop offset="100%" stopColor="#b85605" />
          </linearGradient>
          <linearGradient id="bril-bat-body" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2c2c30" />
            <stop offset="32%" stopColor="#4c4c52" />
            <stop offset="65%" stopColor="#38383d" />
            <stop offset="100%" stopColor="#242428" />
          </linearGradient>
          <linearGradient id="bril-metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8c8c94" />
            <stop offset="40%" stopColor="#f0f0f2" />
            <stop offset="100%" stopColor="#73737a" />
          </linearGradient>
          <filter id="bril-soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* ── Circuit Wires ─────────────────────────────────────────────────── */}
        {/* Left segment: Battery + -> Top-Left corner -> S1 */}
        <path
          d="M 48 76 L 48 44 Q 48 34 58 34 L 94 34"
          fill="none"
          stroke={isShort ? wireShort : bulbLit ? wireGold : wireIdle}
          className={isShort || bulbLit ? '' : 'text-[rgb(var(--p-muted-rgb)/0.7)]'}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Middle-top segment: S1 -> Bypass Junction -> S2 */}
        <path
          d="M 130 34 L 200 34"
          fill="none"
          stroke={isShort ? wireShort : bulbLit ? wireGold : wireIdle}
          className={isShort || bulbLit ? '' : 'text-[rgb(var(--p-muted-rgb)/0.7)]'}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Right segment: S2 -> Top-Right corner -> Bulb top */}
        <path
          d="M 236 34 L 278 34 Q 288 34 288 44 L 288 80"
          fill="none"
          stroke={bulbLit ? wireGold : wireIdle}
          className={bulbLit ? '' : 'text-[rgb(var(--p-muted-rgb)/0.7)]'}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Bottom return wire: Bulb bottom -> Bottom-Right -> Bottom-Left -> Battery - */}
        <path
          d="M 288 156 L 288 184 Q 288 194 278 194 L 58 194 Q 48 194 48 184 L 48 158"
          fill="none"
          stroke={bulbLit ? wireGold : wireIdle}
          className={bulbLit ? '' : 'text-[rgb(var(--p-muted-rgb)/0.7)]'}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Bottom-left short-circuit return highlight */}
        {isShort && (
          <path
            d="M 166 194 L 58 194 Q 48 194 48 184 L 48 158"
            fill="none"
            stroke={wireShort}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
        )}

        {/* Bypass vertical branch (S3) */}
        {spec.hasShortBypass && (
          <g>
            <line
              x1={166}
              y1={34}
              x2={166}
              y2={94}
              stroke={isShort ? wireShort : wireIdle}
              className={isShort ? '' : 'text-[rgb(var(--p-muted-rgb)/0.65)]'}
              strokeWidth={3}
            />
            <line
              x1={166}
              y1={130}
              x2={166}
              y2={194}
              stroke={isShort ? wireShort : wireIdle}
              className={isShort ? '' : 'text-[rgb(var(--p-muted-rgb)/0.65)]'}
              strokeWidth={3}
            />
            <circle cx={166} cy={34} r={4} fill={isShort ? wireShort : '#b3b3b3'} />
            <circle cx={166} cy={194} r={4} fill={isShort ? wireShort : '#b3b3b3'} />
          </g>
        )}

        {/* ── Animated Glowing Current Beads ────────────────────────────────── */}
        {bulbLit && (
          <path
            d="M 48 76 L 48 44 Q 48 34 58 34 L 278 34 Q 288 34 288 44 L 288 184 Q 288 194 278 194 L 58 194 Q 48 194 48 184 L 48 158"
            fill="none"
            stroke="#fff7cc"
            strokeWidth={4}
            strokeDasharray="1 17"
            strokeLinecap="round"
            className="brilliant-current-wire"
          />
        )}
        {isShort && (
          <path
            d="M 48 76 L 48 44 Q 48 34 58 34 L 166 34 L 166 194 L 58 194 Q 48 194 48 184 L 48 158"
            fill="none"
            stroke="#fecaca"
            strokeWidth={4.5}
            strokeDasharray="2 16"
            strokeLinecap="round"
            className="brilliant-current-wire-fast"
          />
        )}

        {/* ── 1:1 Brilliant Cylindrical Battery (Left) ──────────────────────── */}
        <g filter="url(#bril-soft-shadow)">
          {/* Positive metallic nub */}
          <rect x={39} y={71} width={18} height={8} rx={3} fill="url(#bril-metal)" />
          {/* Copper-orange top cap */}
          <path d="M 27 83 Q 27 77 33 77 L 63 77 Q 69 77 69 83 L 69 102 L 27 102 Z" fill="url(#bril-bat-cap)" />
          {/* Charcoal cylindrical body */}
          <path d="M 27 102 L 69 102 L 69 152 Q 69 158 63 158 L 33 158 Q 27 158 27 152 Z" fill="url(#bril-bat-body)" />
          {/* Glossy vertical specular highlight */}
          <rect x={33} y={81} width={6} height={73} rx={3} fill="rgba(255,255,255,0.26)" />
          {/* Polarity + / - marks */}
          <text x={48} y={95} textAnchor="middle" fill="#ffffff" fontSize={14} fontWeight={900}>+</text>
          <text x={48} y={148} textAnchor="middle" fill="#b3b3b3" fontSize={15} fontWeight={900}>−</text>
        </g>

        {/* ── 1:1 Brilliant Glowing Lightbulb (Right) ───────────────────────── */}
        <g>
          {/* 3 Concentric Soft Golden Glow Halos (exact Brilliant.org Current Loops opacities) */}
          {bulbLit && (
            <g className="brilliant-bulb-halo">
              <circle cx={288} cy={104} r={54} fill="rgba(249, 210, 92, 0.22)" />
              <circle cx={288} cy={104} r={40} fill="rgba(249, 210, 92, 0.38)" />
              <circle cx={288} cy={104} r={29} fill="rgba(249, 210, 92, 0.72)" />
            </g>
          )}

          {/* Glass bulb globe */}
          <g filter="url(#bril-soft-shadow)">
            <circle
              cx={288}
              cy={104}
              r={24}
              fill={bulbLit ? '#fbf1d3' : 'rgba(148, 163, 184, 0.16)'}
              stroke={bulbLit ? '#f2c85a' : '#8c8c94'}
              strokeWidth={2.2}
            />
            {/* Curved glass specular reflection */}
            <path
              d="M 274 96 A 16 16 0 0 1 286 86"
              fill="none"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
            {/* Tungsten filament leads + coil */}
            <path
              d="M 282 126 L 282 108 L 285 101 L 288 107 L 291 101 L 294 108 L 294 126"
              fill="none"
              stroke={bulbLit ? '#e77a16' : '#94a3b8'}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Threaded metallic screw base */}
            <rect x={277} y={127} width={22} height={21} rx={4} fill="url(#bril-metal)" stroke="#4c4c52" strokeWidth={1.2} />
            <line x1={278} y1={133} x2={298} y2={133} stroke="#666666" strokeWidth={1.6} />
            <line x1={278} y1={139} x2={298} y2={139} stroke="#666666" strokeWidth={1.6} />
            <line x1={278} y1={145} x2={298} y2={145} stroke="#666666" strokeWidth={1.6} />
            {/* Bottom contact tip */}
            <path d="M 282 148 L 294 148 L 291 156 L 285 156 Z" fill="#4c4c52" />
          </g>
        </g>

        {/* ── Directly Tappable Mechanical Switches ON the Wires ────────────── */}
        {renderWireSwitch(sw1, s1, 88, 34, false, false)}
        {renderWireSwitch(sw2, s2, 194, 34, false, false)}
        {spec.hasShortBypass && renderWireSwitch(sw3, s3, 166, 88, true, isShort)}
      </svg>

      {/* Subtle Brilliant-style state pills below (also clickable) */}
      <div className="grid grid-cols-3 gap-2">
        {spec.switches.map((sw) => {
          const closed = value[sw.id] ?? false
          return (
            <button
              key={sw.id}
              type="button"
              disabled={locked}
              onClick={() => toggle(sw.id)}
              className={cn(
                'flex cursor-pointer items-center justify-between rounded-xl border-[1.6px] px-3 py-2 text-xs font-extrabold transition-all active:scale-95',
                closed
                  ? 'border-[#f2c85a]/60 bg-[#f2c85a]/14 text-pfg'
                  : 'border-pline bg-[rgb(var(--p-surface-rgb)/0.6)] text-pmuted',
              )}
            >
              <span>{sw.id.toUpperCase()}</span>
              <span
                className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  closed ? 'bg-[#f2c85a] shadow-[0_0_8px_#f2c85a]' : 'bg-[rgb(var(--p-muted-rgb)/0.4)]',
                )}
              />
            </button>
          )
        })}
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  2. MechanicsLabWidget — Forces, Friction & F = m·a Vector Lab             */
/* -------------------------------------------------------------------------- */

export function MechanicsLabWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: MechanicsLabStepSpec
  value: number
  onChange: (forceN: number) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const minF = spec.minForce ?? 0
  const maxF = spec.maxForce ?? 30
  const netF = value - spec.opposingForce
  const acc = netF / spec.massKg
  const boxX = Math.max(76, Math.min(220, 148 + acc * 10))
  const arrowTipX = Math.min(314, boxX + 36 + value * 3.1)
  const fricTipX = Math.max(24, boxX - 36 - spec.opposingForce * 3.1)
  const isTarget = Math.abs(acc - spec.targetAcceleration) < 0.05

  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (locked || e.buttons === 0) return
    const rect = e.currentTarget.getBoundingClientRect()
    const svgX = ((e.clientX - rect.left) / rect.width) * 340
    const rawForce = Math.round((svgX - (boxX + 36)) / 3.1 / 2) * 2
    const clamped = Math.max(minF, Math.min(maxF, rawForce))
    if (clamped !== value) {
      playSound('click')
      haptics.impact('light')
      onChange(clamped)
    }
  }

  return (
    <BrilliantStageCard checked={checked} className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-1">
        <BrilliantReadoutPill>F = {value} N</BrilliantReadoutPill>
        <BrilliantReadoutPill>m = {spec.massKg} kg</BrilliantReadoutPill>
        <BrilliantReadoutPill tone={isTarget ? 'emerald' : 'primary'}>
          a = {acc.toFixed(1)} m/s²
        </BrilliantReadoutPill>
      </div>

      {/* Exact Brilliant.org Visualizing Change car-lane palette (#7491ff/#375ce3/#294bc6 car + #61c4b8/#ffa95a vectors) */}
      <svg
        viewBox="0 0 340 194"
        onPointerDown={(e) => {
          if (locked) return
          e.currentTarget.setPointerCapture(e.pointerId)
          handlePointer(e)
        }}
        onPointerMove={handlePointer}
        className="w-full block touch-none select-none overflow-visible"
      >
        <defs>
          <linearGradient id="bril-road-lane" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(116,145,255,0.12)" />
            <stop offset="100%" stopColor="rgba(116,145,255,0.03)" />
          </linearGradient>
          <linearGradient id="bril-car-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7491ff" />
            <stop offset="55%" stopColor="#375ce3" />
            <stop offset="100%" stopColor="#294bc6" />
          </linearGradient>
          <filter id="bril-mech-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000" floodOpacity="0.32" />
          </filter>
        </defs>

        {/* Brilliant car lane background + dashed road centerline */}
        <rect x={8} y={54} width={324} height={92} rx={16} fill="url(#bril-road-lane)" stroke="rgba(116,145,255,0.28)" strokeWidth={1.5} />
        <line x1={22} y1={134} x2={318} y2={134} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.25)]" strokeWidth={2} strokeDasharray="10 8" strokeLinecap="round" />

        {/* Opposing friction vector (#ffa95a Brilliant Orange) */}
        <line x1={boxX - 38} y1={98} x2={fricTipX + 8} y2={98} stroke="#ffa95a" strokeWidth={4} strokeLinecap="round" />
        <polygon points={`${fricTipX},98 ${fricTipX + 11},91 ${fricTipX + 11},105`} fill="#ffa95a" />
        <text x={Math.max(18, fricTipX + 10)} y={78} fontSize={12} fill="#ffa95a" fontWeight={800}>
          −{spec.opposingForce} N
        </text>

        {/* Applied force vector (#61c4b8 Brilliant Mint-Teal — draggable!) */}
        {value > 0 && (
          <g>
            <line x1={boxX + 38} y1={98} x2={arrowTipX - 8} y2={98} stroke="#61c4b8" strokeWidth={4} strokeLinecap="round" />
            <polygon points={`${arrowTipX},98 ${arrowTipX - 11},91 ${arrowTipX - 11},105`} fill="#61c4b8" />
          </g>
        )}

        {/* Draggable thumb handle right on arrow tip */}
        <g className={locked ? 'cursor-default' : 'cursor-ew-resize'}>
          <circle cx={arrowTipX} cy={98} r={20} fill="rgba(97,196,184,0.22)" />
          <circle cx={arrowTipX} cy={98} r={9} fill="#61c4b8" stroke="#ffffff" strokeWidth={2.5} />
          <text x={arrowTipX} y={74} textAnchor="middle" fontSize={12.5} fill="#61c4b8" fontWeight={900}>
            +{value} N
          </text>
        </g>

        {/* Sleek Brilliant Blue Car (#7491ff / #375ce3 / #294bc6) */}
        <g filter="url(#bril-mech-shadow)">
          {/* Cabin roof */}
          <path
            d={`M ${boxX - 24} 84 L ${boxX - 14} 67 Q ${boxX - 10} 63 ${boxX - 4} 63 L ${boxX + 10} 63 Q ${boxX + 16} 63 ${boxX + 20} 68 L ${boxX + 28} 84 Z`}
            fill="#7491ff"
          />
          {/* Window */}
          <path
            d={`M ${boxX - 18} 82 L ${boxX - 11} 70 L ${boxX + 11} 70 L ${boxX + 19} 82 Z`}
            fill="rgba(255,255,255,0.28)"
          />
          {/* Lower chassis */}
          <rect x={boxX - 38} y={82} width={76} height={34} rx={12} fill="url(#bril-car-body)" />
          {/* Headlight */}
          <rect x={boxX + 32} y={90} width={6} height={9} rx={3} fill="#fbf1d3" />
          {/* Mass badge */}
          <text x={boxX - 2} y={104} textAnchor="middle" fill="#ffffff" fontSize={13.5} fontWeight={900}>
            {spec.massKg} kg
          </text>
          {/* Wheels */}
          <circle cx={boxX - 20} cy={120} r={10} fill="#141414" stroke="#b3b3b3" strokeWidth={2.5} />
          <circle cx={boxX - 20} cy={120} r={3.5} fill="#b3b3b3" />
          <circle cx={boxX + 20} cy={120} r={10} fill="#141414" stroke="#b3b3b3" strokeWidth={2.5} />
          <circle cx={boxX + 20} cy={120} r={3.5} fill="#b3b3b3" />
        </g>

        <text x={170} y={176} textAnchor="middle" fill="currentColor" className="text-pmuted" fontSize={11} fontWeight={600}>
          {lang === 'ru' ? 'Потяните бирюзовую точку силы влево/вправо' : 'Kuch nuqtasini chapga yoki o‘ngga suring'}
        </text>
      </svg>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  3. SpacetimeDiagramWidget — Light Cone & Relativistic Interval            */
/* -------------------------------------------------------------------------- */

export function SpacetimeDiagramWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: SpacetimeDiagramStepSpec
  value: string | null
  onChange: (id: 'timelike' | 'lightlike' | 'spacelike') => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const size = 190
  const half = size / 2
  const scale = 19
  const ex = half + spec.eventX * scale
  const ey = half - spec.eventT * scale

  return (
    <BrilliantStageCard checked={checked}>
      <div className="brilliant-canvas-well flex justify-center py-1">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[214px] block">
          <polygon points={`${half},${half} 10,10 ${size - 10},10`} fill="rgba(245,158,11,0.16)" />
          <polygon points={`${half},${half} 10,${size - 10} ${size - 10},${size - 10}`} fill="rgba(245,158,11,0.10)" />
          <line x1={10} y1={10} x2={size - 10} y2={size - 10} stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 3" />
          <line x1={size - 10} y1={10} x2={10} y2={size - 10} stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 3" />
          <line x1={10} y1={half} x2={size - 10} y2={half} stroke="currentColor" className="text-[rgb(var(--p-muted-rgb)/0.6)]" strokeWidth={1.3} />
          <line x1={half} y1={10} x2={half} y2={size - 10} stroke="currentColor" className="text-[rgb(var(--p-muted-rgb)/0.6)]" strokeWidth={1.3} />
          <text x={half + 5} y={20} fontSize={10} fill="currentColor" className="text-pmuted font-bold">ct</text>
          <text x={size - 18} y={half - 5} fontSize={10} fill="currentColor" className="text-pmuted font-bold">x</text>

          <circle cx={half} cy={half} r={4.5} fill="#64748b" />
          <line x1={half} y1={half} x2={ex} y2={ey} stroke="#3557ff" strokeWidth={2.5} />
          <circle cx={ex} cy={ey} r={6.5} fill="#3557ff" stroke="#fff" strokeWidth={2} />
          <text x={ex + 8} y={ey + 3} fontSize={10.5} fill="#3557ff" fontWeight={800}>E</text>
        </svg>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {spec.options.map((opt) => (
          <BrilliantTileButton
            key={opt.id}
            active={value === opt.id}
            checked={checked}
            disabled={locked}
            onClick={() => {
              playSound('lightweight-choice')
              haptics.impact('light')
              onChange(opt.id)
            }}
            className="w-full py-3"
          >
            {opt.label[lang]}
          </BrilliantTileButton>
        ))}
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  4. QuantumCircuitWidget — Qubit Wire + X / H / Z Gate Simulator           */
/* -------------------------------------------------------------------------- */

export function simulateQubitState(gates: readonly QuantumGate[]): { a0: number; a1: number; probOne: number; ket: string } {
  let a0 = 1
  let a1 = 0
  const invSqrt2 = 1 / Math.SQRT2
  for (const g of gates) {
    if (g === 'X') {
      ;[a0, a1] = [a1, a0]
    } else if (g === 'H') {
      const n0 = (a0 + a1) * invSqrt2
      const n1 = (a0 - a1) * invSqrt2
      a0 = n0
      a1 = n1
    } else if (g === 'Z') {
      a1 = -a1
    }
  }
  const probOne = Math.round(a1 * a1 * 100)
  let ket = '|0⟩'
  if (probOne === 100) ket = a1 < 0 ? '−|1⟩' : '|1⟩'
  else if (probOne === 50) ket = a0 * a1 >= 0 ? '|+⟩' : '|−⟩'
  return { a0, a1, probOne, ket }
}

export function simulateQubitProbOne(gates: readonly QuantumGate[]): number {
  return simulateQubitState(gates).probOne
}

const GATE_CYCLE: readonly QuantumGate[] = ['I', 'X', 'H', 'Z']

export function QuantumCircuitWidget({
  spec: _spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: QuantumCircuitStepSpec
  value: readonly QuantumGate[]
  onChange: (next: QuantumGate[]) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const { a0, a1, probOne, ket } = simulateQubitState(value)
  const probZero = 100 - probOne

  // Bloch X-Z plane angle: |0> = top (-90deg), |1> = bottom (+90deg), |+> = right (0deg), |-> = left (180deg)
  const theta = 2 * Math.atan2(a1, a0) // radians from north pole clockwise
  const bx = 278 + Math.sin(theta) * 30
  const by = 66 - Math.cos(theta) * 30

  const cycleSlot = (idx: number) => {
    if (locked) return
    playSound('click')
    haptics.impact('light')
    const curr = value[idx] ?? 'I'
    const nextGate = GATE_CYCLE[(GATE_CYCLE.indexOf(curr) + 1) % GATE_CYCLE.length]
    const next = [...value]
    next[idx] = nextGate
    onChange(next)
  }

  return (
    <BrilliantStageCard checked={checked} className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <BrilliantReadoutPill tone="primary">
          {lang === 'ru' ? 'Состояние' : 'Holat'}: {ket}
        </BrilliantReadoutPill>
        <BrilliantReadoutPill tone={probOne === 50 ? 'emerald' : 'neutral'}>
          P(|1⟩) = {probOne}%
        </BrilliantReadoutPill>
      </div>

      {/* Frameless Quantum Wire + Live Bloch Compass SVG */}
      <svg viewBox="0 0 332 132" className="w-full block select-none overflow-visible">
        <defs>
          <linearGradient id="q-wire-glow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7491ff" />
            <stop offset="100%" stopColor="#61c4b8" />
          </linearGradient>
        </defs>

        {/* Input |0> badge */}
        <rect x={8} y={48} width={38} height={36} rx={10} fill="rgba(116,145,255,0.14)" stroke="#7491ff" strokeWidth={1.6} />
        <text x={27} y={71} textAnchor="middle" fill="currentColor" className="text-pfg" fontSize={13} fontWeight={900}>
          |0⟩
        </text>

        {/* Glowing quantum wire */}
        <line x1={46} y1={66} x2={232} y2={66} stroke="url(#q-wire-glow)" strokeWidth={3.2} strokeLinecap="round" />

        {/* Interactive Gate Slots directly on the wire */}
        {value.map((gate, i) => {
          const gx = 74 + i * 74
          const fill =
            gate === 'I'
              ? 'rgba(148,163,184,0.10)'
              : gate === 'X'
                ? '#ff8871'
                : gate === 'H'
                  ? '#3557ff'
                  : '#8b5cf6'
          const stroke =
            gate === 'I'
              ? 'rgba(148,163,184,0.45)'
              : gate === 'X'
                ? '#e05d44'
                : gate === 'H'
                  ? '#7491ff'
                  : '#a78bfa'
          return (
            <g
              key={i}
              role="button"
              tabIndex={locked ? -1 : 0}
              aria-label={`Gate ${i + 1}: ${gate}`}
              onClick={() => cycleSlot(i)}
              className={locked ? 'cursor-default' : 'cursor-pointer'}
            >
              {/* Shadow lip */}
              {gate !== 'I' && <rect x={gx} y={45} width={48} height={48} rx={13} fill="rgba(0,0,0,0.32)" />}
              <rect
                x={gx}
                y={42}
                width={48}
                height={48}
                rx={13}
                fill={fill}
                stroke={stroke}
                strokeWidth={2}
                strokeDasharray={gate === 'I' ? '5 4' : undefined}
              />
              {gate !== 'I' && (
                <rect x={gx + 6} y={46} width={36} height={6} rx={3} fill="rgba(255,255,255,0.25)" />
              )}
              <text
                x={gx + 24}
                y={72}
                textAnchor="middle"
                fill={gate === 'I' ? '#94a3b8' : '#ffffff'}
                fontSize={18}
                fontWeight={900}
              >
                {gate === 'I' ? '+' : gate}
              </text>
            </g>
          )
        })}

        {/* Live Bloch State Circle on right */}
        <g>
          <circle cx={278} cy={66} r={36} fill="rgba(97,196,184,0.08)" stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.3)]" strokeWidth={1.6} />
          <line x1={242} y1={66} x2={314} y2={66} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.2)]" strokeWidth={1} strokeDasharray="3 3" />
          <line x1={278} y1={30} x2={278} y2={102} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.2)]" strokeWidth={1} strokeDasharray="3 3" />
          <text x={278} y={23} textAnchor="middle" fontSize={9.5} fill="currentColor" className="text-pmuted font-bold">|0⟩</text>
          <text x={278} y={116} textAnchor="middle" fontSize={9.5} fill="currentColor" className="text-pmuted font-bold">|1⟩</text>
          <text x={324} y={69} textAnchor="middle" fontSize={9} fill="currentColor" className="text-pmuted font-bold">|+⟩</text>
          {/* State vector needle */}
          <line x1={278} y1={66} x2={bx} y2={by} stroke="#61c4b8" strokeWidth={3.2} strokeLinecap="round" />
          <circle cx={bx} cy={by} r={6} fill="#61c4b8" stroke="#ffffff" strokeWidth={2} />
        </g>
      </svg>

      {/* Clean dual probability bars */}
      <div className="grid grid-cols-2 gap-2.5 text-xs font-mono font-extrabold">
        <div className="rounded-2xl bg-[rgb(var(--p-surface-rgb)/0.7)] p-2.5">
          <div className="flex justify-between text-pfg">
            <span>P(|0⟩)</span>
            <span>{probZero}%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[rgb(var(--p-line-rgb)/0.6)]">
            <div className="h-full rounded-full bg-[#7491ff] transition-all duration-300" style={{ width: `${probZero}%` }} />
          </div>
        </div>
        <div className="rounded-2xl bg-[rgb(var(--p-surface-rgb)/0.7)] p-2.5">
          <div className="flex justify-between text-[#61c4b8]">
            <span>P(|1⟩)</span>
            <span>{probOne}%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[rgb(var(--p-line-rgb)/0.6)]">
            <div className="h-full rounded-full bg-[#61c4b8] transition-all duration-300" style={{ width: `${probOne}%` }} />
          </div>
        </div>
      </div>

      <p className="text-center text-[11.5px] font-semibold text-pmuted">
        {lang === 'ru'
          ? 'Нажимайте вентили на проводе: + → X (180°) → H (50/50) → Z'
          : 'Sim ustidagi kataklarni bosing: + → X (180°) → H (50/50) → Z'}
      </p>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  5. HashChainWidget — Blockchain Avalanche & Nonce Mining Explorer         */
/* -------------------------------------------------------------------------- */

function simpleHash(input: string): string {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 6)
}

export function HashChainWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: HashChainStepSpec
  value: number
  onChange: (nonce: number) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const targetNonce = spec.blocks[spec.editableBlockIndex]?.targetNonce ?? 4

  return (
    <BrilliantStageCard checked={checked}>
      <div className="space-y-2.5">
        {spec.blocks.map((blk, idx) => {
          const isEditable = idx === spec.editableBlockIndex
          const nonce = isEditable ? value : blk.targetNonce
          const isValid = isEditable
            ? value === targetNonce
            : idx < spec.editableBlockIndex || value === targetNonce
          const hash = isValid
            ? `00${simpleHash(`${blk.data}:${nonce}`).slice(0, 4)}`
            : simpleHash(`${blk.data}:${nonce}`)

          return (
            <div
              key={blk.id}
              className={cn(
                'rounded-2xl border-2 bg-pcard p-3 transition-colors space-y-2.5',
                isValid
                  ? 'border-[#29cc57] shadow-[0_3px_0_#29cc57]'
                  : 'border-[#ef4444] shadow-[0_3px_0_#ef4444]',
              )}
            >
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="flex items-center gap-1.5 text-pfg">
                  {isValid ? (
                    <ShieldCheck className="h-4 w-4 text-[#29cc57]" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-[#ef4444]" />
                  )}
                  {blk.label}: {blk.data}
                </span>
                <span className="rounded-lg bg-psurface px-2 py-0.5 font-mono text-[11px] text-pprimary">
                  #{hash}
                </span>
              </div>

              {isEditable && (
                <BrilliantSliderRow
                  label="Nonce"
                  value={value}
                  min={0}
                  max={8}
                  step={1}
                  disabled={locked}
                  onChange={(v) => {
                    playSound('click')
                    onChange(v)
                  }}
                />
              )}
            </div>
          )
        })}
      </div>
      <p className="text-center text-[11.5px] font-semibold text-pmuted">
        {lang === 'ru'
          ? 'Валидный хеш начинается с 00… — подберите Nonce!'
          : 'To‘g‘ri xesh 00… bilan boshlanishi kerak — Nonce toping!'}
      </p>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  6. ShapeRearrangeWidget — Cut-and-Rearrange Visual Geometry Proof         */
/* -------------------------------------------------------------------------- */

export interface ShapeRearrangeValue {
  moved: boolean
  optionId: string | null
}

export function ShapeRearrangeWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: ShapeRearrangeStepSpec
  value: ShapeRearrangeValue
  onChange: (next: ShapeRearrangeValue) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const moved = value.moved

  const togglePiece = () => {
    if (locked) return
    playSound(moved ? 'drag-started' : 'drag-released')
    haptics.impact('light')
    onChange({ ...value, moved: !moved })
  }

  return (
    <BrilliantStageCard checked={checked} className="space-y-3">
      {/* Frameless Cut-and-Rearrange Interactive Geometry Canvas */}
      <svg
        viewBox="0 0 320 166"
        onClick={togglePiece}
        className={cn('w-full block select-none overflow-visible', locked ? 'cursor-default' : 'cursor-pointer')}
      >
        {/* Background subtle unit grid */}
        {Array.from({ length: 13 }, (_, i) => 20 + i * 24).map((gx) => (
          <line key={`gx-${gx}`} x1={gx} y1={18} x2={gx} y2={138} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.12)]" strokeWidth={1} />
        ))}
        {Array.from({ length: 6 }, (_, i) => 18 + i * 24).map((gy) => (
          <line key={`gy-${gy}`} x1={20} y1={gy} x2={308} y2={gy} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.12)]" strokeWidth={1} />
        ))}

        {/* Target ghost slot on the right when not yet moved */}
        {!moved && (
          <polygon
            points="212,34 260,34 212,122"
            fill="rgba(97,196,184,0.10)"
            stroke="#61c4b8"
            strokeWidth={1.8}
            strokeDasharray="5 4"
          />
        )}

        {/* Fixed main body */}
        <polygon
          points="92,34 212,34 212,122 92,122"
          fill="rgba(116,145,255,0.28)"
          stroke="#7491ff"
          strokeWidth={2.6}
          strokeLinejoin="round"
        />

        {/* Cut seam line */}
        <line x1={92} y1={34} x2={92} y2={122} stroke="#ffffff" strokeOpacity={0.7} strokeWidth={2} strokeDasharray="5 4" />

        {/* Sliding cut triangle with smooth spring transform */}
        <g
          style={{
            transform: moved ? 'translateX(168px)' : 'translateX(0px)',
            transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <polygon
            points="44,122 92,34 92,122"
            fill="rgba(255,169,90,0.45)"
            stroke="#ffa95a"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          {/* Tactile drag grip dot inside the triangle */}
          <circle cx={75} cy={96} r={9} fill="#ffa95a" stroke="#ffffff" strokeWidth={2} />
        </g>

        {/* Glowing completed rectangle outline when rearranged */}
        {moved && (
          <rect
            x={92}
            y={34}
            width={168}
            height={88}
            fill="none"
            stroke="#61c4b8"
            strokeWidth={3}
            rx={2}
          />
        )}

        {/* Dimension labels */}
        <text x={moved ? 176 : 152} y={142} textAnchor="middle" fontSize={12} fill="currentColor" className="text-pfg font-extrabold">
          {lang === 'ru' ? `Основание = ${spec.base}` : `Asos = ${spec.base}`}
        </text>
        <text x={152} y={82} textAnchor="middle" fontSize={12.5} fill="#9bb1ff" fontWeight={900}>
          h = {spec.height}
        </text>
        <text x={160} y={160} textAnchor="middle" fontSize={10.5} fill="currentColor" className="text-pmuted font-semibold">
          {moved
            ? lang === 'ru'
              ? 'Получился прямоугольник! Нажмите фигуру, чтобы вернуть'
              : 'To‘g‘ri to‘rtburchak hosil bo‘ldi! Qaytarish uchun bosing'
            : lang === 'ru'
              ? 'Нажмите на оранжевый треугольник, чтобы перенести его →'
              : 'To‘q sariq uchburchakni bosing — o‘ng tomonga ko‘chadi →'}
        </text>
      </svg>

      <div className="grid grid-cols-3 gap-2.5">
        {spec.options.map((opt) => (
          <BrilliantTileButton
            key={opt.id}
            active={value.optionId === opt.id}
            checked={checked}
            disabled={locked}
            onClick={() => {
              playSound('lightweight-choice')
              haptics.impact('light')
              onChange({ ...value, optionId: opt.id })
            }}
            className="font-mono text-base"
          >
            {opt.label}
          </BrilliantTileButton>
        ))}
      </div>
    </BrilliantStageCard>
  )
}
