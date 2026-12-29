import type { Question } from '../core/questions'
import type { Rng } from '../core/random'
import type { Level, Route, Verb, VerbProgress } from '../core/types'

export interface ModeContext {
  route: Route
  level: Level
  pool: Verb[]
  /** Verbos que se preguntan, si son menos que `pool`: los aprendidos en las lecciones. */
  from?: Verb[]
  progress: Record<string, VerbProgress>
  day: string
  rng: Rng
  /** Micrófono disponible y activado por el jugador. */
  mic: boolean
  /** Reloj activado; solo afecta a Explorador. */
  clock: boolean
  /** Verbo único, desde «Jugar con este verbo». */
  only?: Verb
}

export interface Round {
  /** Segundos, o null si la partida no tiene reloj. */
  seconds: number | null
  /** Preguntas previstas ahora mismo, o null si no hay número fijo. */
  total(): number | null
  next(): Question | null
  report(q: Question, ok: boolean): void
}

export interface Mode {
  id: ModeId
  start(ctx: ModeContext): Round
}

export type ModeId = 'trio' | 'timed' | 'voice' | 'quiz' | 'write' | 'daily'
