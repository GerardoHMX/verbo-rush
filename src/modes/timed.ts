import levels from '../../content/levels.json'
import { choice, type Question } from '../core/questions'
import { pickItems, type Item } from '../core/session'
import type { Form } from '../core/types'
import type { Mode } from './types'

const FORMS: Record<string, Form[]> = {
  explorer: ['past', 'third', 'meaning'],
  pro: ['past', 'participle', 'third'],
}
export const UNTIMED_QUESTIONS = 15

export const timed: Mode = {
  id: 'timed',
  start(ctx) {
    const clock = ctx.route === 'pro' || ctx.clock
    const batch = () => pickItems(ctx.from ?? ctx.pool, ctx.progress, ctx.route, ctx.day, ctx.rng, 10, FORMS[ctx.route])
    let queue: Item[] = batch()
    let asked = 0
    let last = ''
    return {
      seconds: clock ? levels.routes[ctx.route].timedSeconds : null,
      total: () => (clock ? null : UNTIMED_QUESTIONS),
      next(): Question | null {
        if (!clock && asked >= UNTIMED_QUESTIONS) return null
        // La siguiente tanda ya tiene en cuenta lo respondido en esta partida.
        if (queue.length < 3) queue.push(...batch())
        const i = Math.max(0, queue.findIndex((it) => it.verb !== last))
        const [item] = queue.splice(i, 1)
        asked++
        last = item.verb
        return choice(item, ctx.pool, ctx.rng)
      },
      report(q, ok) {
        if (!ok && q.kind === 'choice') queue.splice(2, 0, { verb: q.verb.id, form: q.form })
      },
    }
  },
}
