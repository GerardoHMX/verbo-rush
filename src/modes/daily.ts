import { choice } from '../core/questions'
import { routeForms } from '../core/mastery'
import { seeded, shuffle } from '../core/random'
import { ROUND } from '../core/session'
import type { Mode } from './types'

/** Mismas preguntas y opciones para todos los jugadores de una ruta y un nivel en una fecha. */
export const daily: Mode = {
  id: 'daily',
  start({ pool, route, level, day }) {
    const rng = seeded(`${day}:${route}${route === 'pro' ? `:${level}` : ''}`)
    const sorted = [...pool].sort((a, b) => (a.id < b.id ? -1 : 1))
    const forms = routeForms(route)
    const questions = shuffle(sorted, rng).slice(0, ROUND)
      .map((v, i) => choice({ verb: v.id, form: forms[i % forms.length] }, sorted, rng))
    let at = 0
    return { seconds: null, total: () => questions.length, next: () => questions[at++] ?? null, report() {} }
  },
}
