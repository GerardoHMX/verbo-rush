import { daily } from './daily'
import { quiz } from './quiz'
import { timed } from './timed'
import { trio } from './trio'
import type { Mode, ModeId } from './types'
import { voice } from './voice'
import { write } from './write'

export const MODES: Record<ModeId, Mode> = { trio, timed, voice, quiz, write, daily }
export const isMode = (id: string): id is ModeId => id in MODES
export type { ModeId }
