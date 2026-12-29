import { listen, type Question } from '../core/questions'
import { shuffle } from '../core/random'
import type { SpokenForm } from '../core/types'
import { levelRank } from '../core/verbs'
import { queueRound } from './queue'
import type { Mode } from './types'

export const VOICE_QUESTIONS = 8

export const voice: Mode = {
  id: 'voice',
  start({ pool, progress, rng, route, mic }) {
    const mixed = shuffle(pool, rng).sort((a, b) => levelRank(b) - levelRank(a))
    // Mejor pronunciar verbos ya vistos que verbos desconocidos.
    const verbs = [...shuffle(mixed.filter((v) => progress[v.id]), rng), ...mixed.filter((v) => !progress[v.id])].slice(0, VOICE_QUESTIONS)
    const forms: SpokenForm[] = route === 'explorer' ? ['base', 'past'] : ['past', 'participle']
    const questions = verbs.map((verb, i): Question => {
      const form = forms[i % forms.length]
      if (!mic) return listen(verb, form, pool, rng)
      return { kind: 'say', verb, form, showWord: route === 'explorer' || !progress[verb.id] }
    })
    return queueRound(questions, (q) => (q.kind === 'listen' ? listen(q.verb, q.form, pool, rng) : null))
  },
}
