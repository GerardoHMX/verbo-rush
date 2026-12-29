import { cloze, type ClozeForm } from '../core/questions'
import { distinctItems } from '../core/session'
import { getVerb } from '../core/verbs'
import type { Mode } from './types'

const FORMS: Record<string, ClozeForm[]> = {
  explorer: ['third', 'past'],
  pro: ['third', 'past', 'participle'],
}

/** Diez oraciones, cada una con un verbo distinto; los fallos no se repiten dentro de la ronda. */
export const quiz: Mode = {
  id: 'quiz',
  start({ pool, from = pool, progress, route, day, rng }) {
    const questions = distinctItems(from, progress, route, day, rng, FORMS[route])
      .map((i) => cloze(getVerb(i.verb)!, i.form as ClozeForm, rng))
    let at = 0
    return { seconds: null, total: () => questions.length, next: () => questions[at++] ?? null, report() {} }
  },
}
