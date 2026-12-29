import { routeForms } from './mastery'
import { shuffle, type Rng } from './random'
import type { Form, Route, Verb, VerbProgress } from './types'
import { levelRank } from './verbs'

export interface Item { verb: string; form: Form }
export const ROUND = 10
export const MIX = { due: 6, active: 3, fresh: 1 }
/** Tope de verbos nuevos cuando no hay repasos suficientes. */
export const MAX_NEW_VERBS = 4

const key = (i: Item) => `${i.verb}:${i.form}`

export function pickItems(
  pool: Verb[], progress: Record<string, VerbProgress>, route: Route, day: string, rng: Rng,
  size = ROUND, forms: Form[] = routeForms(route),
): Item[] {
  const due: (Item & { at: string })[] = []
  const active: Item[] = []
  const fresh: Item[] = []
  // Los verbos nuevos empiezan por el nivel más alto del jugador.
  for (const v of shuffle(pool, rng).sort((a, b) => levelRank(b) - levelRank(a))) {
    const seen = progress[v.id]
    for (const form of forms) {
      const p = seen?.[form]
      const item = { verb: v.id, form }
      if (!p) (seen ? active : fresh).push(item)
      else if (p.nextReview <= day) due.push({ ...item, at: p.nextReview })
      else active.push(item)
    }
  }
  due.sort((a, b) => a.at.localeCompare(b.at))

  const share = size / ROUND
  const out: Item[] = []
  const used = new Set<string>()
  const take = (from: Item[], n: number) => {
    for (const { verb, form } of from) {
      if (n <= 0 || out.length >= size) return
      if (used.has(key({ verb, form }))) continue
      used.add(key({ verb, form }))
      out.push({ verb, form })
      n--
    }
  }
  take(due, Math.round(MIX.due * share))
  take(active, Math.round(MIX.active * share))
  take(fresh, Math.max(1, Math.round(MIX.fresh * share)))
  // Huecos: primero repasos, luego verbos en curso y, si faltan, unos pocos nuevos.
  take(due, size)
  take(active, size)
  const newVerbs = [...new Set(fresh.map((i) => i.verb))].slice(0, MAX_NEW_VERBS)
  take(fresh.filter((i) => newVerbs.includes(i.verb)), size)
  // Un jugador nuevo repite los mismos pocos verbos.
  for (let i = 0, n = out.length; n > 0 && out.length < size; i++) out.push(out[i % n])
  return spread(shuffle(out, rng))
}

/** Como `pickItems`, pero cada verbo sale una sola vez; si hay pocos verbos, una vez por forma. */
export function distinctItems(
  pool: Verb[], progress: Record<string, VerbProgress>, route: Route, day: string, rng: Rng, forms: Form[],
): Item[] {
  // Lo que falte se completa con verbos ya vistos y, después, con nuevos del nivel del jugador.
  const extra = shuffle(pool, rng)
    .sort((a, b) => Number(!!progress[b.id]) - Number(!!progress[a.id]) || levelRank(b) - levelRank(a))
    .map((v): Item => ({ verb: v.id, form: shuffle(forms, rng)[0] }))
  const out = new Map<string, Item>()
  for (const i of [...pickItems(pool, progress, route, day, rng, ROUND, forms), ...extra]) {
    if (out.size < ROUND && !out.has(i.verb)) out.set(i.verb, i)
  }
  if (pool.length < ROUND) {
    const rest = pool.flatMap((v) => forms.map((form): Item => ({ verb: v.id, form }))).filter((i) => out.get(i.verb)?.form !== i.form)
    return spread(shuffle([...out.values(), ...shuffle(rest, rng)].slice(0, ROUND), rng))
  }
  return shuffle([...out.values()], rng)
}

/** Evita, cuando se puede, que el mismo verbo salga dos veces seguidas. */
export function spread(items: Item[]): Item[] {
  const left = [...items]
  const out: Item[] = []
  while (left.length) {
    const last = out.at(-1)?.verb
    const count = (v: string) => left.filter((i) => i.verb === v).length
    let best = -1
    left.forEach((it, i) => {
      if (it.verb !== last && (best < 0 || count(it.verb) > count(left[best].verb))) best = i
    })
    out.push(left.splice(Math.max(best, 0), 1)[0])
  }
  return out
}
