export type Route = 'explorer' | 'pro'
export type Medal = 'new' | 'bronze' | 'silver' | 'gold'
/** Forma que se practica y se registra por separado en el progreso. */
export type Form = 'past' | 'participle' | 'third' | 'meaning'
export type SpokenForm = 'base' | 'past' | 'participle'
export type Family = 'present' | 'past' | 'future' | 'perfect' | 'conditional'

export interface Example {
  tense: 'present-simple' | 'past-simple' | 'present-perfect'
  en: string
  es: string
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
  level: number
  routes: Route[]
  drawing?: string
  stative?: boolean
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
  theme: 'system' | 'light' | 'dark'
  sound: boolean
  mic: boolean
  /** Reloj en Contrarreloj de Explorador. */
  clock: boolean
  /** Último modo elegido en Inicio. */
  mode: 'trio' | 'timed' | 'voice'
  onboarded: boolean
}

export interface Streak {
  days: number
  best: number
  restDaysLeft: number
  lastPlayed: string | null
}

export interface Progress {
  schemaVersion: 1
  profile: Profile
  streak: Streak
  verbs: Record<string, VerbProgress>
  records: Record<string, number>
  daily: { date: string; route: Route; points: number; correct: number; total: number }[]
  playtime: { date: string; seconds: number; notices: number }
}
