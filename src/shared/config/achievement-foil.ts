import type { AchievementTier } from './achievements'

/**
 * Procreate 3D Gold Foil (Metallic: 100%, Roughness: 0–10%, #D4AF37)
 * tamoyiliga asoslangan PBR va CSS foil material konfiguratsiyasi.
 *
 * Asosiy vizual sir: mat (xira) karta yuzasi + yaltiroq metall bezak kontrasti.
 * Karta burilganda foil qismlari quyuq bronza/oxradan ko'zgusimon jiloga o'tadi.
 */
export interface FoilMaterialPreset {
  /** Asosiy metall foil rangi (Procreate gold: #D4AF37) */
  foilHex: string
  /** Yorug'likdan uzoq burchakdagi quyuq metall rangi */
  foilDarkHex: string
  /** Specular (ko'zgusimon) eng yorqin jilo rangi */
  foilHighlightHex: string
  /** 3D karta yon qirrasi (bevel edge) rangi */
  edgeHex: string
  /** Mat karta yuzasi (markaziy maydon) — to'q/yorug' kontrast uchun */
  matteCardTop: string
  matteCardBottom: string
  /** PBR parametrlari (Three.js MeshPhysicalMaterial) */
  metalness: number
  roughness: number
  /** Mythic tier uchun qo'shimcha iridescent/holo sheen */
  iridescence: number
  /** CSS gradient (grid kartalari va WebGL fallback uchun) */
  cssFoilGradient: string
  /** Karta ramkasi uchun sokin border rangi */
  borderColor: string
  /** Karta ostidagi subtle muhit soyasi */
  ambientGlow: string
  /** Karta pastki naqshli yorlig'i */
  label: { uz: string; ru: string }
}

export const ACHIEVEMENT_FOIL_PRESETS: Record<AchievementTier, FoilMaterialPreset> = {
  bronze: {
    foilHex: '#CD7F4A',
    foilDarkHex: '#6E3B1B',
    foilHighlightHex: '#FFE2C2',
    edgeHex: '#2A1D18',
    matteCardTop: '#1E1A18',
    matteCardBottom: '#141110',
    metalness: 0.96,
    roughness: 0.14,
    iridescence: 0,
    cssFoilGradient: 'linear-gradient(125deg, #6E3B1B 0%, #CD7F4A 28%, #FFE2C2 48%, #B5632F 68%, #6E3B1B 100%)',
    borderColor: 'rgba(205, 127, 74, 0.45)',
    ambientGlow: 'rgba(205, 127, 74, 0.22)',
    label: { uz: 'BRONZA', ru: 'БРОНЗА' },
  },
  silver: {
    foilHex: '#DCE3EC',
    foilDarkHex: '#647082',
    foilHighlightHex: '#FFFFFF',
    edgeHex: '#1D222C',
    matteCardTop: '#191D26',
    matteCardBottom: '#11141C',
    metalness: 0.98,
    roughness: 0.1,
    iridescence: 0,
    cssFoilGradient: 'linear-gradient(125deg, #647082 0%, #C7D1DF 28%, #FFFFFF 48%, #98A5B8 68%, #647082 100%)',
    borderColor: 'rgba(216, 224, 234, 0.45)',
    ambientGlow: 'rgba(186, 202, 224, 0.22)',
    label: { uz: 'KUMUSH', ru: 'СЕРЕБРО' },
  },
  gold: {
    foilHex: '#D4AF37',
    foilDarkHex: '#7A5B14',
    foilHighlightHex: '#FFF6C8',
    edgeHex: '#231D12',
    matteCardTop: '#1A1815',
    matteCardBottom: '#11100E',
    metalness: 1.0,
    roughness: 0.08,
    iridescence: 0.08,
    cssFoilGradient: 'linear-gradient(125deg, #7A5B14 0%, #D4AF37 26%, #FFF6C8 48%, #C69B2B 68%, #6E5010 100%)',
    borderColor: 'rgba(212, 175, 55, 0.55)',
    ambientGlow: 'rgba(212, 175, 55, 0.28)',
    label: { uz: 'OLTIN', ru: 'ЗОЛОТО' },
  },
  mythic: {
    foilHex: '#E5C158',
    foilDarkHex: '#5B3E8C',
    foilHighlightHex: '#FFF3D1',
    edgeHex: '#1E1630',
    matteCardTop: '#191526',
    matteCardBottom: '#0F0D18',
    metalness: 1.0,
    roughness: 0.06,
    iridescence: 0.75,
    cssFoilGradient: 'linear-gradient(125deg, #5B3E8C 0%, #D4AF37 24%, #FFF3D1 44%, #C084FC 64%, #D4AF37 82%, #4C3378 100%)',
    borderColor: 'rgba(229, 193, 88, 0.6)',
    ambientGlow: 'rgba(192, 132, 252, 0.3)',
    label: { uz: 'AFSONAVIY', ru: 'МИФИЧЕСКИЙ' },
  },
}

export const LOCKED_FOIL_PRESET: FoilMaterialPreset = {
  foilHex: '#6B7280',
  foilDarkHex: '#374151',
  foilHighlightHex: '#9CA3AF',
  edgeHex: '#1F232B',
  matteCardTop: '#242730',
  matteCardBottom: '#191C24',
  metalness: 0.15,
  roughness: 0.82,
  iridescence: 0,
  cssFoilGradient: 'linear-gradient(125deg, #374151 0%, #4B5563 50%, #374151 100%)',
  borderColor: 'rgba(156, 163, 175, 0.2)',
  ambientGlow: 'transparent',
  label: { uz: 'QULFLANGAN', ru: 'ЗАКРЫТО' },
}

export function getFoilPreset(tier: AchievementTier, unlocked: boolean): FoilMaterialPreset {
  return unlocked ? ACHIEVEMENT_FOIL_PRESETS[tier] : LOCKED_FOIL_PRESET
}
