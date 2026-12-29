import path from '../../content/path.json'
import { conjugateQuestions, type ConjugateQuestion } from './conjugation'
import { choice, cloze, type ChoiceQuestion, type ClozeQuestion, type WriteQuestion } from './questions'
import { shuffle, type Rng } from './random'
import type { Level, Route, Verb } from './types'
import { getVerb, LEVELS } from './verbs'

export interface Lesson { id: string; level: Level; number: number; verbs: Verb[] }

const ALL: Lesson[] = LEVELS.flatMap((level) =>
  path[level].map((ids, i) => ({ id: ids.join('-'), level, number: i + 1, verbs: ids.map((id) => getVerb(id)!) })))

export const lessonsFor = (route: Route) => ALL.filter((l) => l.verbs.every((v) => v.routes.includes(route)))
export const getLesson = (id: string) => ALL.find((l) => l.id === id)
export const isDone = (l: Lesson, learned: string[]) => l.verbs.every((v) => learned.includes(v.id))

/** La primera pendiente desde el nivel del jugador; si no quedan, la primera de cualquier nivel. */
export function nextLesson(route: Route, level: Level, learned: string[]): Lesson | undefined {
  const pending = lessonsFor(route).filter((l) => !isDone(l, learned))
  if (route === 'explorer') return pending[0]
  return pending.find((l) => LEVELS.indexOf(l.level) >= LEVELS.indexOf(level)) ?? pending[0]
}

export type LessonQuestion = ConjugateQuestion | ChoiceQuestion | ClozeQuestion | WriteQuestion
export type Stage = 'meet' | 'conjugate' | 'practise'
export const STAGES: Stage[] = ['meet', 'conjugate', 'practise']
export type Step =
  | { stage: Stage; kind: 'card' | 'table'; verb: Verb }
  | { stage: Stage; kind: 'question'; q: LessonQuestion; again?: boolean }

/** Conocer los verbos, conjugarlos uno a uno y practicarlos mezclados. */
export function lessonSteps(lesson: Lesson, route: Route, pool: Verb[], rng: Rng): Step[] {
  const { verbs } = lesson
  const question = (stage: Stage) => (q: LessonQuestion): Step => ({ stage, kind: 'question', q })
  return [
    ...verbs.map((verb): Step => ({ stage: 'meet', kind: 'card', verb })),
    ...verbs.flatMap((verb): Step[] => [
      { stage: 'conjugate', kind: 'table', verb },
      ...conjugateQuestions(verb, route, rng).map(question('conjugate')),
    ]),
    ...[
      ...shuffle(verbs, rng).map((v) => choice({ verb: v.id, form: 'meaning' }, pool, rng)),
      ...shuffle(verbs, rng).map((v) => cloze(v, 'past', rng)),
      ...shuffle(verbs, rng).map((verb): WriteQuestion => ({ kind: 'write', verb, form: 'meaning' })),
    ].map(question('practise')),
  ]
}

/** Un fallo vuelve a salir una vez, un poco después y dentro del mismo paso. */
export function repeatLater(steps: Step[], at: number): Step[] {
  const step = steps[at]
  if (step.kind !== 'question' || step.again) return steps
  let to = at + 1
  while (to < steps.length && to < at + 3 && steps[to].stage === step.stage && steps[to].kind === 'question') to++
  return [...steps.slice(0, to), { ...step, again: true }, ...steps.slice(to)]
}
