export interface StudioBilingual {
  uz: string
  ru: string
}

/** Exact Aaryan1524/Visualize Color Lock: 4 Monochrome + 5 Accent Tokens */
export const MONOCHROME_TOKENS = {
  clayLight: '#f1f0ea',
  clayMid: '#d6d4cc',
  clayDark: '#9b9991',
  graphite: '#4b4e54',
} as const

export const ACCENT_TOKENS = {
  orange: '#e05a1e',
  cobalt: '#2563eb',
  ember: '#ef4444',
  teal: '#0d9488',
  gold: '#d69624',
} as const

export type MonochromeKey = keyof typeof MONOCHROME_TOKENS
export type AccentKey = keyof typeof ACCENT_TOKENS
export type StudioTheme = 'light' | 'dark'

export interface StudioCameraPreset {
  yaw: number // radians
  pitch: number // radians
  zoom: number // multiplier
  panX?: number
  panY?: number
}

export interface StudioCalloutSpec {
  target: string
  label: StudioBilingual
  place?: 'top' | 'bottom'
}

export interface StudioTryOutSpec {
  prompt: StudioBilingual
  successText: StudioBilingual
  check: (sim: Record<string, number>, params: Record<string, number>) => boolean
}

export interface StudioStep {
  step: number
  tab: StudioBilingual
  title: StudioBilingual
  narration: StudioBilingual
  focus: readonly string[] | null
  accents?: Partial<Record<string, AccentKey>>
  reveal?: readonly string[] | null
  camera: StudioCameraPreset
  /** Step-specific overrides — never override variant-controlled keys */
  sim?: Record<string, number>
  /** Hard budget: max 2 callouts per step */
  callouts: readonly StudioCalloutSpec[]
  tryOut?: StudioTryOutSpec | null
}

export interface StudioVariant {
  name: string
  label: StudioBilingual
  defaults: Record<string, number>
}

export interface StudioControl {
  id: string
  label: StudioBilingual
  min: number
  max: number
  step: number
  unit: string
}

export interface StudioTelemetrySpec {
  id: string
  label: StudioBilingual
  format: (sim: Record<string, number>, params: Record<string, number>, variant: string) => string
}

export interface StudioLessonConfig {
  sceneId: string
  badge: StudioBilingual
  title: StudioBilingual
  about: StudioBilingual
  hint: StudioBilingual
  themeDefault: StudioTheme
  variants: readonly StudioVariant[]
  controls: readonly StudioControl[]
  telemetry: readonly StudioTelemetrySpec[]
  steps: readonly StudioStep[]
  simModel: (params: Record<string, number>, variant: string, t: number) => Record<string, number>
}

export interface ProjectedPoint {
  x: number
  y: number
  depth: number
  visible: boolean
}
