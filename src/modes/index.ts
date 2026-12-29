import { daily } from './daily'
import { timed } from './timed'
import { trio } from './trio'
import type { Mode, ModeId } from './types'
import { voice } from './voice'

export const MODES: Record<ModeId, Mode> = { trio, timed, voice, daily }
export const isMode = (id: string): id is ModeId => id in MODES
export type { ModeId }
