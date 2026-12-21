import type { TimerMode } from '@/features/timer/utils/engine'
import type { PlanetId } from './store/model'

export const colorPresets = {
  cyan: { focus: '#00E5FF', shortBreak: '#5EEAD4', longBreak: '#93B4FF' },
  silver: { focus: '#D5E5FF', shortBreak: '#BAE6FD', longBreak: '#B8B5E8' },
  crimson: { focus: '#FF765E', shortBreak: '#FFAB80', longBreak: '#FF91AA' },
  amber: { focus: '#FFAD60', shortBreak: '#FFD19A', longBreak: '#EBA28F' },
  gold: { focus: '#FFD580', shortBreak: '#FFE8AE', longBreak: '#E5B8F4' },
  violet: { focus: '#BD86FF', shortBreak: '#E5A4FF', longBreak: '#A39BFF' },
  rose: { focus: '#FF739D', shortBreak: '#FFA5BC', longBreak: '#D695FF' },
  sunset: { focus: '#FF907C', shortBreak: '#FFC18D', longBreak: '#EB98DE' },
  azure: { focus: '#65AAFF', shortBreak: '#83D8FF', longBreak: '#A59BFF' },
} satisfies Record<string, Record<TimerMode, string>>

export type ColorPresetId = keyof typeof colorPresets
export const presetIds = Object.keys(colorPresets) as ColorPresetId[]
export const defaultPresets: Record<PlanetId, ColorPresetId> = {
  earth: 'cyan', moon: 'silver', mars: 'crimson', jupiter: 'amber', saturn: 'gold',
  nebula: 'violet', crescent: 'rose', butterfly: 'sunset', whirlpool: 'azure',
}
