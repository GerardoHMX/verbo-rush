import { daysBetween } from './dates'
import type { Streak } from './types'

export const MAX_RESTS = 2
/** Cada siete días de racha se gana un descanso. */
export const REST_EVERY = 7

export const newStreak = (): Streak => ({ days: 0, best: 0, total: 0, restDaysLeft: 1, lastPlayed: null })

export function playToday(s: Streak, day: string): Streak {
  const gap = s.lastPlayed ? daysBetween(s.lastPlayed, day) : null
  // Mismo día, o reloj del dispositivo atrasado: no cambia nada.
  if (gap !== null && gap <= 0) return s
  const missed = gap === null ? 0 : gap - 1
  const alive = gap !== null && missed <= s.restDaysLeft
  const days = alive ? s.days + 1 : 1
  let rests = alive ? s.restDaysLeft - missed : 1
  if (alive && days % REST_EVERY === 0) rests = Math.min(MAX_RESTS, rests + 1)
  return { days, best: Math.max(s.best, days), total: s.total + 1, restDaysLeft: rests, lastPlayed: day }
}

/** Lo que se enseña hoy: descuenta los descansos ya gastados y no muestra rachas perdidas. */
export function currentStreak(s: Streak, day: string): { days: number; rests: number } {
  if (!s.lastPlayed) return { days: 0, rests: s.restDaysLeft }
  const missed = Math.max(0, daysBetween(s.lastPlayed, day) - 1)
  return missed > s.restDaysLeft ? { days: 0, rests: 1 } : { days: s.days, rests: s.restDaysLeft - missed }
}
