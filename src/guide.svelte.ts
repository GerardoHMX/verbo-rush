import { guide } from './core/guide'
import { nextLesson } from './core/lessons'
import type { Verb } from './core/types'
import { getVerb } from './core/verbs'
import { micSupported } from './speech/recognition'
import { tts } from './speech/tts.svelte'
import { app } from './state.svelte'

/** Verbos aprendidos que se ven en Explorador, los últimos al final. */
export const learnedExplorer = (): Verb[] =>
  app.progress.learned.map((id) => getVerb(id)).filter((v): v is Verb => !!v && v.routes.includes('explorer'))

/** Paso que toca en Explorador; en Pro no hay guía. */
export function currentGuide() {
  const { profile, learned } = app.progress
  if (profile.route !== 'explorer') return null
  const lesson = nextLesson('explorer', profile.level, learned)
  const known = learnedExplorer()
  const g = guide(app.progress, lesson, known, tts.status !== 'none' || (profile.mic && micSupported))
  return { ...g, lesson, known, verbs: g.step === 'learn' ? lesson!.verbs : known.slice(-2) }
}
