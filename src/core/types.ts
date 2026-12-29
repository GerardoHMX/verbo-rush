export type Route = 'explorer' | 'pro'
/** Nivel del Marco Común Europeo de Referencia. */
export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1'
export type Medal = 'new' | 'bronze' | 'silver' | 'gold'
/** Forma que se practica y se registra por separado en el progreso. */
export type Form = 'past' | 'participle' | 'third' | 'meaning'
export type SpokenForm = 'base' | 'past' | 'participle'
export type Family = 'present' | 'past' | 'future' | 'perfect' | 'conditional'

export interface Example {
  tense: 'present-simple' | 'past-simple' | 'present-perfect'
  en: string
  es: string
  /** Sujeto plural, o colectivo que admite singular y plural (the team). Solo si no empieza por pronombre. */
  subject?: 'plural' | 'group'
}

export interface Verb {
  id: string
  base: string
  past: string[]
  participle: string[]
  variants?: { past?: string[]; participle?: string[] }
  thirdPerson: string
  gerund: string
  translation: string[]
  type: 'regular' | 'irregular'
  pattern: string
  level: Level
  routes: Route[]
  drawing?: string
  stative?: boolean
  /** Palabras que no deben ofrecerse como opción falsa. */
  avoid?: string[]
  ipa: Record<SpokenForm, string>
  /** Texto que se da a la voz cuando la grafía engaña (read → «red»). */
  speakAs?: Partial<Record<SpokenForm, string>>
  homophones?: Partial<Record<SpokenForm, string[]>>
  examples: Example[]
}

export interface FormProgress {
  correctDays: number
  /** Posición en la escala de repasos; un fallo la reinicia sin tocar la medalla. */
  step: number
  lastCorrect: string | null
  lastMiss: string | null
  nextReview: string
  misses: number
}

export type VerbProgress = Partial<Record<Form, FormProgress>>

export interface Profile {
  nickname: string
  avatar: string
  route: Route
  /** Nivel en la ruta Pro: entran sus verbos y los de niveles anteriores. */
  level: Level
  theme: 'system' | 'light' | 'dark'
  sound: boolean
  mic: boolean
  /** Reloj en Contrarreloj de Explorador. */
  clock: boolean
  /** Último modo elegido en Inicio. */
  mode: 'trio' | 'timed' | 'voice' | 'quiz' | 'write'
  onboarded: boolean
}

export interface Streak {
  days: number
  best: number
  /** Días con alguna partida o lección terminada. Es solo un número: no se guarda cuáles. */
  total: number
  restDaysLeft: number
  lastPlayed: string | null
}

export interface Progress {
  schemaVersion: 1
  profile: Profile
  streak: Streak
  verbs: Record<string, VerbProgress>
  records: Record<string, number>
  /** Verbos cuya lección se ha completado. */
  learned: string[]
  /** Paso del camino guiado de Explorador. */
  guide: GuideStep
  daily: { date: string; route: Route; points: number; correct: number; total: number }[]
  playtime: { date: string; seconds: number; notices: number }
}

export type GuideStep = 'learn' | 'write' | 'voice' | 'play'
