import { verbMedal } from './mastery'
import { currentStreak } from './streak'
import type { Progress } from './types'
import { verbsFor } from './verbs'

export interface Achievements {
  /** Días en los que se ha terminado una partida o una lección. */
  days: number
  streak: number
  best: number
  learned: number
  gold: number
  silver: number
  bronze: number
  /** Récord de Contrarreloj en la ruta actual. */
  record: number
}

export function achievements(p: Progress, day: string): Achievements {
  const { route } = p.profile
  const count = { new: 0, bronze: 0, silver: 0, gold: 0 }
  for (const v of verbsFor(route)) count[verbMedal(p.verbs[v.id], route)]++
  return {
    days: p.streak.total, streak: currentStreak(p.streak, day).days, best: p.streak.best, learned: p.learned.length,
    gold: count.gold, silver: count.silver, bronze: count.bronze, record: p.records[`timed:${route}`] ?? 0,
  }
}

const GOALS = [3, 7, 15, 30, 50, 75, 100]
/** Siguiente meta de días: después de 100, cada 50. */
export const nextGoal = (days: number) => GOALS.find((g) => g > days) ?? (Math.floor(days / 50) + 1) * 50
