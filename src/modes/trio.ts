import { choice, type Question } from '../core/questions'
import { shuffle } from '../core/random'
import { pickItems, spread, type Item } from '../core/session'
import type { Form } from '../core/types'
import { queueRound } from './queue'
import type { Mode, ModeContext } from './types'

const oneVerb = ({ only, route, rng }: ModeContext): Item[] => {
  const main: Form[] = route === 'explorer' ? ['past', 'meaning', 'third'] : ['past', 'participle', 'meaning', 'third']
  return [...shuffle(main, rng), ...shuffle(main.slice(0, 2), rng)].map((form) => ({ verb: only!.id, form }))
}

export const trio: Mode = {
  id: 'trio',
  start(ctx) {
    const items = ctx.only ? oneVerb(ctx) : spread(pickItems(ctx.from ?? ctx.pool, ctx.progress, ctx.route, ctx.day, ctx.rng))
    const questions: Question[] = items.map((i) => choice(i, ctx.pool, ctx.rng))
    // Ronda de voz ocasional, con puntos extra; se puede saltar.
    if (ctx.mic && !ctx.only) {
      const verb = questions[4].verb
      questions.splice(5, 0, { kind: 'say', verb, form: 'past', showWord: true })
    }
    return queueRound(questions, (q) => (q.kind === 'choice' ? choice({ verb: q.verb.id, form: q.form }, ctx.pool, ctx.rng) : null))
  },
}
