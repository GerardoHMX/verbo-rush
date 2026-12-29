import { addDays } from './dates'
import type { Form, FormProgress, Medal, Route, VerbProgress } from './types'
import levels from '../../content/levels.json'

export const REVIEW_DAYS = [1, 3, 7, 14, 30]
export const MEDAL_DAYS = { bronze: 1, silver: 3, gold: 5 }
export const MEDALS: Medal[] = ['new', 'bronze', 'silver', 'gold']

/** Formas que hay que dominar en cada ruta para ganar la medalla del verbo. */
export const routeForms = (route: Route) => levels.routes[route].forms as Form[]

const fresh = (day: string): FormProgress => ({
  correctDays: 0, step: 0, lastCorrect: null, lastMiss: null, nextReview: day, misses: 0,
})

export function recordAnswer(prev: FormProgress | undefined, ok: boolean, day: string): FormProgress {
  const p = prev ? { ...prev } : fresh(day)
  if (!ok) {
    return { ...p, misses: p.misses + 1, step: 0, lastMiss: day, nextReview: addDays(day, 1) }
  }
  // Solo cuenta el primer acierto de cada día.
  if (p.lastCorrect === day) return p
  p.correctDays++
  p.lastCorrect = day
  if (p.lastMiss === day) {
    p.nextReview = addDays(day, 1)
  } else {
    p.nextReview = addDays(day, REVIEW_DAYS[Math.min(p.step, REVIEW_DAYS.length - 1)])
    p.step++
  }
  return p
}

export function formMedal(p: FormProgress | undefined): Medal {
  const d = p?.correctDays ?? 0
  if (d >= MEDAL_DAYS.gold) return 'gold'
  if (d >= MEDAL_DAYS.silver) return 'silver'
  if (d >= MEDAL_DAYS.bronze) return 'bronze'
  return 'new'
}

/** La medalla del verbo es la de su forma más floja. */
export function verbMedal(v: VerbProgress | undefined, route: Route): Medal {
  const ranks = routeForms(route).map((f) => MEDALS.indexOf(formMedal(v?.[f])))
  return MEDALS[Math.min(...ranks)]
}

export const verbMisses = (v: VerbProgress | undefined) =>
  Object.values(v ?? {}).reduce((n, f) => n + (f?.misses ?? 0), 0)
