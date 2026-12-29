import type { Achievements } from './core/achievements'
import { clock, type DuelResult, type DuelTense } from './core/duel'
import { showCode } from './core/duelCode'
import { t } from './i18n'

/** Se comparte la presentación: explica el juego y desde ella se abre. */
export const APP_URL = 'https://gerardohmx.github.io/verbo-rush/conoce/'
const SHORT_URL = 'gerardohmx.github.io/verbo-rush'

export type Shared = 'shared' | 'copied' | 'cancelled' | 'failed'
/** Abre el menú de compartir o, si no hay, copia. `failed` pide enseñar el texto para copiarlo a mano. */
async function share(text: string, url: string, copy: string): Promise<Shared> {
  if (navigator.share) {
    try {
      await navigator.share({ title: t('app.name'), text, url })
      return 'shared'
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return 'cancelled'
    }
  }
  try {
    await navigator.clipboard.writeText(copy)
    return 'copied'
  } catch {
    return 'failed'
  }
}
export const shareApp = () => share(t('share.appMessage'), APP_URL, APP_URL)
/** El enlace lleva el código: al abrirlo ya sale el duelo. */
const duelUrl = (code: string) => `https://${SHORT_URL}/?duelo=${code}`
export const duelText = (code: string) => `${t('duel.dareText', { code: showCode(code) })} ${duelUrl(code)}`
export function shareDuel(code: string) {
  const text = t('duel.invite', { code: showCode(code) })
  const url = duelUrl(code)
  return share(text, url, `${text} ${url}`)
}

export const canShareImage = () => !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] })

export const W = 1080
export const H = 1350
const NIGHT = '#0B1413', LIME = '#D9FF43', PANEL = '#1E2C29', SOFT = '#A9B8B3'
const big = (px: number) => `800 ${px}px 'Saira Condensed', 'Arial Narrow', sans-serif`
const text = (px: number, weight = 600) => `${weight} ${px}px Saira, system-ui, sans-serif`

const picture = (src: string) => new Promise<HTMLImageElement | null>((done) => {
  const img = new Image()
  img.onload = () => done(img)
  img.onerror = () => done(null)
  img.src = src
})

/** Lienzo con las piezas comunes a las imágenes que se comparten. */
async function board() {
  await Promise.all([document.fonts.load(big(80), 'Verbo').catch(() => {}), document.fonts.load(text(40), 'días').catch(() => {})])
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')!
  c.fillStyle = NIGHT
  c.fillRect(0, 0, W, H)
  return {
    c,
    block(x: number, y: number, w: number, h: number, color: string, cut: number) {
      c.fillStyle = color
      c.beginPath()
      c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h - cut); c.lineTo(x + w - cut, y + h); c.lineTo(x, y + h)
      c.fill()
    },
    /** Escribe en una línea; si no cabe, reduce la letra. */
    write(s: string, x: number, y: number, max: number, color: string, font: (px: number) => string, px: number, align: CanvasTextAlign = 'left') {
      c.textAlign = align
      c.font = font(px)
      const width = c.measureText(s).width
      if (width > max) c.font = font(Math.floor(px * max / width))
      c.fillStyle = color
      c.fillText(s, x, y)
    },
    async file(name: string) {
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
      if (!blob) throw new Error('sin imagen')
      return new File([blob], name, { type: 'image/png' })
    },
  }
}

/** Dibuja la imagen en el dispositivo. No lleva fechas; el apodo, solo si se pide. */
export async function drawCard(a: Achievements, avatar: string, nickname: string): Promise<File> {
  const [{ c, block, write, file }, face] = await Promise.all([board(), picture(`emoji/${avatar}.svg`)])
  write(t('app.name'), 70, 142, 720, LIME, big, 100)
  write(nickname ? t('share.of', { name: nickname }) : t('awards.title'), 70, 216, 720, '#FFFFFF', text, 50)
  if (face) c.drawImage(face, 830, 60, 180, 180)

  block(70, 290, 940, 400, LIME, 70)
  write(String(a.days), 120, 575, 840, NIGHT, big, 330)
  write(t(a.days === 1 ? 'awards.days.one' : 'awards.days'), 120, 647, 780, NIGHT, text, 54)

  const cells = [[a.best, a.best === 1 ? 'awards.best.one' : 'awards.best'], [a.learned, a.learned === 1 ? 'awards.learned.one' : 'awards.learned']] as const
  cells.forEach(([n, key], i) => {
    const x = 70 + i * 480
    block(x, 720, 460, 220, PANEL, 36)
    write(String(n), x + 34, 850, 390, '#FFFFFF', big, 140)
    write(t(key), x + 34, 908, 370, SOFT, text, 37)
  })

  const medals = [[a.gold, 'gold', '#FFC93A'], [a.silver, 'silver', '#B4C0C6'], [a.bronze, 'bronze', '#D99A5B']] as const
  medals.forEach(([n, key, color], i) => {
    const x = 70 + i * 320
    block(x, 970, 300, 190, color, 36)
    write(String(n), x + 28, 1080, 240, NIGHT, big, 116)
    write(t(`medal.${key}`), x + 28, 1134, 220, NIGHT, text, 38)
  })

  write(t('share.invite'), 70, 1247, 940, '#FFFFFF', big, 60)
  write(SHORT_URL, 70, 1303, 940, SOFT, text, 36)
  return file('verbo-rush-logros.png')
}

const TENSE_COLOR: Record<DuelTense, string> = {
  infinitive: LIME, present: '#35C7FF', past: '#FF6B86', future: '#C6A0FF', gerund: '#35C7FF', participle: '#6FE58F',
}

/** Imagen del duelo: cuántos verbos acierta en cada tiempo. El apodo, solo si se pide. */
export async function drawDuel(r: DuelResult, code: string, avatar: string, nickname: string): Promise<File> {
  const [{ c, block, write, file }, face] = await Promise.all([board(), picture(`emoji/${avatar}.svg`)])
  write(t('duel.title'), 70, 142, 720, LIME, big, 100)
  const mode = t(`duel.mode.${r.mode}`).toLowerCase()
  write(nickname ? t('duel.by', { name: nickname, level: r.level, mode }) : t('duel.upTo', { level: r.level, mode }), 70, 212, 720, '#FFFFFF', text, 46)
  if (face) c.drawImage(face, 830, 60, 180, 180)

  block(70, 270, 940, 270, LIME, 60)
  write(String(r.right), 110, 478, 400, NIGHT, big, 230)
  // La anchura del número decide dónde empieza el texto.
  c.font = big(230)
  const x = 150 + Math.min(400, c.measureText(String(r.right)).width)
  write(t(r.right === 1 ? 'duel.right.one' : 'duel.right'), x, 420, 960 - x, NIGHT, text, 54)
  write(r.mode === 'normal' ? t('duel.ofTime', { n: r.asked, time: clock(r.ms) }) : t('duel.of', { n: r.asked }), x, 478, 960 - x, NIGHT, text, 44)

  // Seis filas como mucho; con menos, cada una es más alta.
  const step = Math.min(112, 640 / r.rows.length)
  r.rows.forEach(({ tense, right, asked }, i) => {
    const y = 570 + i * step
    const h = step - 12
    const base = y + h / 2 + 20
    block(70, y, 400, h, TENSE_COLOR[tense], 0)
    write(t(`duel.tense.${tense}`), 100, base, 350, NIGHT, big, 58)
    block(482, y, 528, h, PANEL, 0)
    if (right) block(482, y + h - 10, 528 * right / asked, 10, TENSE_COLOR[tense], 0)
    write(String(right), 640, base, 140, '#FFFFFF', big, 66, 'right')
    write(t('duel.of', { n: asked }), 664, base - 2, 320, SOFT, text, 38)
  })

  write(t('duel.dare'), 70, 1266, 440, '#FFFFFF', big, 60)
  write(t('duel.codeIs', { code: showCode(code) }), 1010, 1266, 480, LIME, big, 54, 'right')
  write(SHORT_URL, 70, 1316, 940, SOFT, text, 34)
  return file('verbo-rush-duelo.png')
}
