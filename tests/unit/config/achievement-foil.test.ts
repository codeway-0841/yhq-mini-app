import { describe, it, expect } from 'vitest'
import { ACHIEVEMENT_FOIL_PRESETS, LOCKED_FOIL_PRESET, getFoilPreset } from '../../../src/shared/config/achievement-foil'

describe('achievement-foil presets', () => {
  it('gold tier uses Procreate #D4AF37 metallic foil with low roughness', () => {
    const gold = getFoilPreset('gold', true)
    expect(gold.foilHex).toBe('#D4AF37')
    expect(gold.metalness).toBe(1.0)
    expect(gold.roughness).toBeLessThanOrEqual(0.1)
  })

  it('returns distinct metallic presets for all unlocked tiers', () => {
    const hexes = new Set([
      ACHIEVEMENT_FOIL_PRESETS.bronze.foilHex,
      ACHIEVEMENT_FOIL_PRESETS.silver.foilHex,
      ACHIEVEMENT_FOIL_PRESETS.gold.foilHex,
      ACHIEVEMENT_FOIL_PRESETS.mythic.foilHex,
    ])
    expect(hexes.size).toBe(4)
  })

  it('returns matte locked preset when achievement is locked', () => {
    const locked = getFoilPreset('gold', false)
    expect(locked).toBe(LOCKED_FOIL_PRESET)
    expect(locked.metalness).toBeLessThan(0.3)
    expect(locked.roughness).toBeGreaterThan(0.7)
  })
})
