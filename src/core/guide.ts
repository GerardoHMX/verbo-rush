import type { GuideStep, Progress, Verb } from './types'
import type { Lesson } from './lessons'

/** Orden de Explorador para cada lección. Es una guía: nada queda bloqueado. */
export const GUIDE: GuideStep[] = ['learn', 'write', 'voice', 'play']

export interface Guide { step: GuideStep; path: string; mode: string | null }

/**
 * Paso que toca y dónde se hace. Escribe y Dilo usan los dos verbos de la lección;
 * Juega alterna Trío y Quiz con todo lo aprendido. `canSpeak`: hay voz en inglés o micrófono.
 */
export function guide(p: Progress, lesson: Lesson | undefined, known: Verb[], canSpeak: boolean): Guide {
  let step = p.guide
  if (step === 'voice' && !canSpeak) step = 'play'
  if (step === 'learn' && !lesson) step = 'play'
  if (step !== 'learn' && !known.length) step = lesson ? 'learn' : 'play'
  if (step === 'learn') return { step, path: `leccion/${lesson!.id}`, mode: null }
  if (step !== 'play') return { step, path: `jugar/${step}/leccion`, mode: step }
  const mode = Math.floor(known.length / 2) % 2 ? 'trio' : 'quiz'
  return { step, path: `jugar/${mode}/aprendidos`, mode }
}

/** Paso siguiente al terminar una partida. Jugar a otra cosa no hace perder el turno. */
export function afterGame(step: GuideStep, mode: string): GuideStep {
  if (step === 'write' && mode === 'write') return 'voice'
  if (step === 'voice' && mode === 'voice') return 'play'
  return step === 'play' ? 'learn' : step
}
