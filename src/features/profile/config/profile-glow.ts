export type ProfileGlowId = 'crimson' | 'blue' | 'violet' | 'emerald' | 'gold' | 'amber'

export type ProfileGlowAnimId = 'ripple' | 'breathe' | 'orbit' | 'stars' | 'spiral' | 'wave'

export interface ProfileGlowAnimOption {
  id: ProfileGlowAnimId
  label: { uz: string; ru: string }
}

export const PROFILE_GLOW_ANIMS: readonly ProfileGlowAnimOption[] = [
  { id: 'ripple',  label: { uz: 'To‘lqin',   ru: 'Волна' } },
  { id: 'breathe', label: { uz: 'Nafas',     ru: 'Дыхание' } },
  { id: 'orbit',   label: { uz: 'Orbita',    ru: 'Орбита' } },
  { id: 'stars',   label: { uz: 'Yulduzlar', ru: 'Звёзды' } },
  { id: 'spiral',  label: { uz: 'Spiral',    ru: 'Спираль' } },
  { id: 'wave',    label: { uz: 'Oqim',      ru: 'Поток' } },
] as const

export function getProfileGlowAnim(id?: string): ProfileGlowAnimOption {
  return PROFILE_GLOW_ANIMS.find((a) => a.id === id) ?? PROFILE_GLOW_ANIMS[0]
}

export interface ProfileGlowPalette {
  id: ProfileGlowId
  label: { uz: string; ru: string }
  swatch: string
  avatarBg: string
  avatarGlow: string
  auroraDark: string
  auroraLight: string
  auroraDriftDark: string
  auroraDriftLight: string
  /** RGB kanallari: tashqi chuqur -> o'rta yorqin -> uchqun -> light rejim (asosiy + chuqur) */
  matrix: {
    low: [number, number, number]
    mid: [number, number, number]
    high: [number, number, number]
    spark: [number, number, number]
    light: [number, number, number]
    lightDeep: [number, number, number]
  }
}

export const PROFILE_GLOW_PALETTES: readonly ProfileGlowPalette[] = [
  {
    id: 'crimson',
    label: { uz: 'Qizil', ru: 'Красный' },
    swatch: '#ff1f3d',
    avatarBg: 'linear-gradient(135deg, #ff3352 0%, #dc1435 55%, #7c0a1e 100%)',
    avatarGlow: 'rgba(255, 31, 61, 0.56)',
    auroraDark:
      'radial-gradient(ellipse 98% 82% at 78% 2%, rgba(255, 18, 54, 0.98) 0%, rgba(232, 14, 48, 0.68) 38%, rgba(128, 8, 28, 0.28) 66%, transparent 88%), radial-gradient(circle at 50% 44%, rgba(255, 36, 72, 0.48) 0%, rgba(178, 12, 38, 0.2) 44%, transparent 74%)',
    auroraLight:
      'radial-gradient(ellipse 104% 86% at 78% 0%, rgba(255, 16, 56, 1) 0%, rgba(255, 38, 76, 0.82) 32%, rgba(255, 92, 122, 0.42) 58%, transparent 86%), radial-gradient(circle at 50% 44%, rgba(255, 28, 68, 0.52) 0%, rgba(255, 96, 126, 0.2) 46%, transparent 74%)',
    auroraDriftDark:
      'radial-gradient(ellipse 74% 62% at 54% 16%, rgba(255, 64, 96, 0.52) 0%, rgba(212, 16, 50, 0.22) 50%, transparent 80%)',
    auroraDriftLight:
      'radial-gradient(ellipse 78% 66% at 54% 14%, rgba(255, 42, 82, 0.62) 0%, rgba(255, 98, 128, 0.26) 50%, transparent 78%)',
    matrix: {
      low: [168, 14, 36],
      mid: [255, 36, 68],
      high: [255, 160, 176],
      spark: [255, 242, 245],
      light: [248, 18, 56],
      lightDeep: [164, 6, 32],
    },
  },
  {
    id: 'blue',
    label: { uz: 'Ko‘k', ru: 'Синий' },
    swatch: '#3557ff',
    avatarBg: 'linear-gradient(135deg, #5274ff 0%, #3557ff 55%, #172782 100%)',
    avatarGlow: 'rgba(53, 87, 255, 0.58)',
    auroraDark:
      'radial-gradient(ellipse 98% 82% at 78% 2%, rgba(36, 92, 255, 0.98) 0%, rgba(32, 72, 236, 0.68) 38%, rgba(18, 36, 132, 0.28) 66%, transparent 88%), radial-gradient(circle at 50% 44%, rgba(64, 118, 255, 0.48) 0%, rgba(28, 58, 182, 0.2) 44%, transparent 74%)',
    auroraLight:
      'radial-gradient(ellipse 104% 86% at 78% 0%, rgba(28, 78, 255, 1) 0%, rgba(52, 102, 255, 0.82) 32%, rgba(108, 152, 255, 0.42) 58%, transparent 86%), radial-gradient(circle at 50% 44%, rgba(42, 92, 255, 0.52) 0%, rgba(96, 144, 255, 0.2) 46%, transparent 74%)',
    auroraDriftDark:
      'radial-gradient(ellipse 74% 62% at 54% 16%, rgba(84, 144, 255, 0.52) 0%, rgba(37, 74, 224, 0.22) 50%, transparent 80%)',
    auroraDriftLight:
      'radial-gradient(ellipse 78% 66% at 54% 14%, rgba(48, 108, 255, 0.62) 0%, rgba(96, 148, 255, 0.26) 50%, transparent 78%)',
    matrix: {
      low: [28, 54, 178],
      mid: [64, 116, 255],
      high: [158, 194, 255],
      spark: [238, 246, 255],
      light: [28, 76, 255],
      lightDeep: [16, 38, 168],
    },
  },
  {
    id: 'violet',
    label: { uz: 'Binafsha', ru: 'Фиолетовый' },
    swatch: '#8b5cf6',
    avatarBg: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 55%, #3b1278 100%)',
    avatarGlow: 'rgba(139, 92, 246, 0.58)',
    auroraDark:
      'radial-gradient(ellipse 98% 82% at 78% 2%, rgba(138, 62, 255, 0.98) 0%, rgba(112, 38, 228, 0.68) 38%, rgba(58, 18, 126, 0.28) 66%, transparent 88%), radial-gradient(circle at 50% 44%, rgba(162, 98, 255, 0.48) 0%, rgba(94, 34, 186, 0.2) 44%, transparent 74%)',
    auroraLight:
      'radial-gradient(ellipse 104% 86% at 78% 0%, rgba(118, 42, 255, 1) 0%, rgba(138, 72, 255, 0.82) 32%, rgba(178, 128, 255, 0.42) 58%, transparent 86%), radial-gradient(circle at 50% 44%, rgba(128, 62, 255, 0.52) 0%, rgba(168, 122, 255, 0.2) 46%, transparent 74%)',
    auroraDriftDark:
      'radial-gradient(ellipse 74% 62% at 54% 16%, rgba(182, 108, 255, 0.52) 0%, rgba(109, 40, 217, 0.22) 50%, transparent 80%)',
    auroraDriftLight:
      'radial-gradient(ellipse 78% 66% at 54% 14%, rgba(142, 74, 255, 0.62) 0%, rgba(176, 124, 255, 0.26) 50%, transparent 78%)',
    matrix: {
      low: [96, 36, 186],
      mid: [154, 96, 255],
      high: [212, 180, 255],
      spark: [247, 240, 255],
      light: [112, 42, 248],
      lightDeep: [68, 16, 168],
    },
  },
  {
    id: 'emerald',
    label: { uz: 'Zumrad', ru: 'Изумрудный' },
    swatch: '#10b981',
    avatarBg: 'linear-gradient(135deg, #34d399 0%, #059669 55%, #064e3b 100%)',
    avatarGlow: 'rgba(16, 185, 129, 0.56)',
    auroraDark:
      'radial-gradient(ellipse 98% 82% at 78% 2%, rgba(0, 214, 134, 0.96) 0%, rgba(5, 164, 112, 0.66) 38%, rgba(6, 84, 62, 0.28) 66%, transparent 88%), radial-gradient(circle at 50% 44%, rgba(24, 218, 152, 0.46) 0%, rgba(6, 124, 88, 0.2) 44%, transparent 74%)',
    auroraLight:
      'radial-gradient(ellipse 104% 86% at 78% 0%, rgba(0, 198, 124, 1) 0%, rgba(16, 204, 138, 0.82) 32%, rgba(72, 224, 172, 0.42) 58%, transparent 86%), radial-gradient(circle at 50% 44%, rgba(8, 192, 128, 0.52) 0%, rgba(52, 216, 158, 0.2) 46%, transparent 74%)',
    auroraDriftDark:
      'radial-gradient(ellipse 74% 62% at 54% 16%, rgba(36, 232, 166, 0.5) 0%, rgba(5, 156, 108, 0.22) 50%, transparent 80%)',
    auroraDriftLight:
      'radial-gradient(ellipse 78% 66% at 54% 14%, rgba(12, 210, 142, 0.62) 0%, rgba(52, 218, 160, 0.26) 50%, transparent 78%)',
    matrix: {
      low: [8, 124, 88],
      mid: [24, 212, 148],
      high: [142, 245, 208],
      spark: [236, 255, 248],
      light: [0, 166, 106],
      lightDeep: [0, 98, 62],
    },
  },
  {
    id: 'gold',
    label: { uz: 'Oltin', ru: 'Золотой' },
    swatch: '#f59e0b',
    avatarBg: 'linear-gradient(135deg, #fbbf24 0%, #d97706 55%, #78350f 100%)',
    avatarGlow: 'rgba(245, 158, 11, 0.56)',
    auroraDark:
      'radial-gradient(ellipse 98% 82% at 78% 2%, rgba(255, 174, 12, 0.96) 0%, rgba(218, 124, 8, 0.66) 38%, rgba(120, 60, 10, 0.28) 66%, transparent 88%), radial-gradient(circle at 50% 44%, rgba(255, 194, 34, 0.46) 0%, rgba(176, 98, 10, 0.2) 44%, transparent 74%)',
    auroraLight:
      'radial-gradient(ellipse 104% 86% at 78% 0%, rgba(255, 158, 0, 1) 0%, rgba(255, 178, 22, 0.84) 32%, rgba(255, 212, 92, 0.44) 58%, transparent 86%), radial-gradient(circle at 50% 44%, rgba(250, 162, 10, 0.52) 0%, rgba(253, 200, 64, 0.22) 46%, transparent 74%)',
    auroraDriftDark:
      'radial-gradient(ellipse 74% 62% at 54% 16%, rgba(255, 202, 48, 0.5) 0%, rgba(212, 122, 8, 0.22) 50%, transparent 80%)',
    auroraDriftLight:
      'radial-gradient(ellipse 78% 66% at 54% 14%, rgba(255, 176, 16, 0.62) 0%, rgba(253, 202, 68, 0.26) 50%, transparent 78%)',
    matrix: {
      low: [164, 96, 12],
      mid: [248, 174, 28],
      high: [255, 224, 138],
      spark: [255, 250, 232],
      light: [218, 118, 0],
      lightDeep: [138, 68, 0],
    },
  },
  {
    id: 'amber',
    label: { uz: 'Olovrang', ru: 'Оранжевый' },
    swatch: '#f97316',
    avatarBg: 'linear-gradient(135deg, #fb923c 0%, #ea580c 55%, #7c2d12 100%)',
    avatarGlow: 'rgba(249, 115, 22, 0.56)',
    auroraDark:
      'radial-gradient(ellipse 98% 82% at 78% 2%, rgba(255, 102, 18, 0.96) 0%, rgba(232, 74, 14, 0.66) 38%, rgba(128, 38, 12, 0.28) 66%, transparent 88%), radial-gradient(circle at 50% 44%, rgba(255, 132, 46, 0.48) 0%, rgba(186, 62, 14, 0.2) 44%, transparent 74%)',
    auroraLight:
      'radial-gradient(ellipse 104% 86% at 78% 0%, rgba(255, 88, 10, 1) 0%, rgba(255, 116, 28, 0.84) 32%, rgba(255, 168, 98, 0.44) 58%, transparent 86%), radial-gradient(circle at 50% 44%, rgba(255, 106, 22, 0.52) 0%, rgba(255, 152, 78, 0.22) 46%, transparent 74%)',
    auroraDriftDark:
      'radial-gradient(ellipse 74% 62% at 54% 16%, rgba(255, 144, 58, 0.52) 0%, rgba(226, 74, 16, 0.22) 50%, transparent 80%)',
    auroraDriftLight:
      'radial-gradient(ellipse 78% 66% at 54% 14%, rgba(255, 116, 28, 0.62) 0%, rgba(255, 158, 86, 0.26) 50%, transparent 78%)',
    matrix: {
      low: [176, 58, 14],
      mid: [255, 118, 42],
      high: [255, 194, 144],
      spark: [255, 245, 236],
      light: [232, 78, 8],
      lightDeep: [152, 42, 4],
    },
  },
] as const

export function getProfileGlowPalette(id?: string): ProfileGlowPalette {
  return PROFILE_GLOW_PALETTES.find((p) => p.id === id) ?? PROFILE_GLOW_PALETTES[0]
}
