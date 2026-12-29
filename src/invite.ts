import { cleanCode, readCode } from './core/duelCode'

/**
 * Invitación a un duelo que aún no se ha aceptado. Se apunta en el dispositivo para que siga ahí
 * al abrir la app instalada: en Android y ordenador comparte los datos con el navegador.
 */
const KEY = 'verbo-rush:duelo'

export function keepInvite(code: string) {
  try { localStorage.setItem(KEY, code) } catch { /* Sin almacenamiento, el enlace sigue sirviendo aquí. */ }
}
export function dropInvite() {
  try { localStorage.removeItem(KEY) } catch { /* No había nada guardado. */ }
}
function pending(): string {
  try {
    const code = localStorage.getItem(KEY) ?? ''
    return readCode(code) ? code : ''
  } catch { return '' }
}
const atHome = () => location.hash === '' || location.hash === '#/'

// El código va en `?duelo=`, porque algunas redes recortan lo que sigue a la almohadilla.
const linked = new URLSearchParams(location.search).get('duelo')
const first = linked ? cleanCode(linked) : atHome() ? pending() : ''
if (first) history.replaceState(null, '', `${location.pathname}#/duelo/${first}`)

/** Con la app ya abierta en Inicio, el duelo aparece al volver a ella. */
function arrive() {
  if (!document.hidden && atHome() && pending()) location.hash = `#/duelo/${pending()}`
}
document.addEventListener('visibilitychange', arrive)
addEventListener('focus', arrive)
