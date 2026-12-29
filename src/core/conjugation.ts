import type { ClozeForm } from './questions'
import { naivePast } from './questions'
import { shuffle, type Rng } from './random'
import type { Family, Route, Verb } from './types'

export type TenseKey = 'presentSimple' | 'pastSimple' | 'goingTo' | 'presentPerfect'
export interface Person { who: string[]; text: string }
export interface TenseTable { key: TenseKey; family: Family; persons: Person[] }

const SHE = ['he', 'she', 'it']
const WE = ['you', 'we', 'they']

/** Rato para leer un tiempo con calma: un segundo por fila y algo más para el título. */
export const readingMs = (table: TenseTable) => 1500 + table.persons.length * 1000

/** Conjugación por personas de los tiempos que se enseñan en cada ruta. */
export function tables(v: Verb, route: Route): TenseTable[] {
  const be = v.id === 'be'
  const out: TenseTable[] = [
    {
      key: 'presentSimple', family: 'present',
      persons: be
        ? [{ who: ['I'], text: 'am' }, { who: SHE, text: 'is' }, { who: WE, text: 'are' }]
        : [{ who: ['I', ...WE], text: v.base }, { who: SHE, text: v.thirdPerson }],
    },
    {
      key: 'pastSimple', family: 'past',
      persons: be
        ? [{ who: ['I', ...SHE], text: 'was' }, { who: WE, text: 'were' }]
        : [{ who: ['I', ...WE, ...SHE], text: v.past[0] }],
    },
    {
      key: 'goingTo', family: 'future',
      persons: [
        { who: ['I'], text: `am going to ${v.base}` }, { who: SHE, text: `is going to ${v.base}` }, { who: WE, text: `are going to ${v.base}` },
      ],
    },
  ]
  if (route === 'pro') {
    const pp = v.participle[0]
    out.push({ key: 'presentPerfect', family: 'perfect', persons: [{ who: ['I', ...WE], text: `have ${pp}` }, { who: SHE, text: `has ${pp}` }] })
  }
  return out
}

/** Elegir la forma que corresponde a una persona en un tiempo. */
export interface ConjugateQuestion {
  kind: 'conjugate'
  verb: Verb
  tense: TenseKey
  family: Family
  who: string
  options: string[]
  answer: string
  /** Forma que se registra en el progreso, si la hay. */
  form?: ClozeForm
}

function ask(verb: Verb, table: TenseTable, person: Person, rng: Rng): ConjugateQuestion {
  const { key, family, persons } = table
  const answer = person.text
  const extra: Record<TenseKey, string[]> = {
    presentSimple: [verb.gerund, verb.past[0]],
    pastSimple: [verb.base, verb.thirdPerson, naivePast(verb.base)],
    goingTo: [],
    presentPerfect: [`have ${verb.base}`, `has ${verb.gerund}`],
  }
  const wrong = [...persons.map((p) => p.text), ...shuffle(extra[key], rng), verb.gerund]
    .filter((o, i, a) => o !== answer && a.indexOf(o) === i && !verb.variants?.past?.includes(o) && !(key === 'pastSimple' && verb.avoid?.includes(o)))
  return {
    kind: 'conjugate', verb, tense: key, family, answer, who: shuffle(person.who, rng)[0],
    options: shuffle([answer, ...wrong.slice(0, 2)], rng),
    form: key === 'pastSimple' ? 'past' : key === 'presentSimple' && person.who.includes('she') ? 'third' : undefined,
  }
}

/** Presente con y sin «she», y una pregunta de cada uno de los demás tiempos. */
export function conjugateQuestions(verb: Verb, route: Route, rng: Rng): ConjugateQuestion[] {
  const [present, ...rest] = tables(verb, route)
  const [she, other] = [present.persons.find((p) => p.who.includes('she'))!, present.persons.find((p) => !p.who.includes('she'))!]
  return [
    ask(verb, present, other, rng), ask(verb, present, she, rng),
    ...rest.map((t) => ask(verb, t, shuffle(t.persons, rng)[0], rng)),
  ]
}
