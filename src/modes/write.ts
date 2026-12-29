import type { Question } from '../core/questions'
import { distinctItems } from '../core/session'
import { getVerb } from '../core/verbs'
import { queueRound } from './queue'
import type { Mode } from './types'

const MIN = 6

/** Del significado en español al verbo escrito en inglés. */
export const write: Mode = {
  id: 'write',
  start({ pool, from = pool, progress, route, day, rng }) {
    const items = distinctItems(from, progress, route, day, rng, ['meaning'])
    // Con pocos verbos se dan varias vueltas, y desde la segunda sin la primera letra.
    const laps = Math.max(1, Math.ceil(MIN / items.length))
    const questions = Array.from({ length: laps }, (_, lap) =>
      items.map((i): Question => ({ kind: 'write', verb: getVerb(i.verb)!, form: 'meaning', bare: lap > 0 }))).flat()
    return queueRound(questions, (q) => q)
  },
}
