import type { Question } from '../core/questions'
import { distinctItems } from '../core/session'
import { getVerb } from '../core/verbs'
import { queueRound } from './queue'
import type { Mode } from './types'

/** Del significado en español al verbo escrito en inglés. */
export const write: Mode = {
  id: 'write',
  start({ pool, from = pool, progress, route, day, rng }) {
    const questions = distinctItems(from, progress, route, day, rng, ['meaning'])
      .map((i): Question => ({ kind: 'write', verb: getVerb(i.verb)!, form: 'meaning' }))
    return queueRound(questions, (q) => q)
  },
}
