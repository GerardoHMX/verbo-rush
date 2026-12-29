import './invite'
import { today } from './core/dates'
import { KEY, load, save, type Store } from './storage/storage'
import type { Progress } from './core/types'

/** Si el navegador bloquea el almacenamiento, se juega igual pero sin guardar. */
const store: Store = {
  getItem: (k) => localStorage.getItem(k),
  setItem: (k, v) => localStorage.setItem(k, v),
}

export const app = $state<{ progress: Progress; saveFailed: boolean; day: string; hash: string }>({
  progress: load(store), saveFailed: false, day: today(), hash: location.hash,
})

export function persist() {
  app.saveFailed = !save(store, $state.snapshot(app.progress) as Progress)
}

addEventListener('hashchange', () => { app.hash = location.hash; app.day = today() })
document.addEventListener('visibilitychange', () => { if (!document.hidden) app.day = today() })
// Con dos pestañas abiertas, se queda con lo último guardado.
addEventListener('storage', (e) => { if (e.key === KEY) app.progress = load(store) })

export const go = (path: string) => { location.hash = `#/${path}` }

const dark = matchMedia('(prefers-color-scheme: dark)')
export function applyTheme() {
  const { theme } = app.progress.profile
  const mode = theme === 'system' ? (dark.matches ? 'dark' : 'light') : theme
  document.documentElement.dataset.theme = mode
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', mode === 'dark' ? '#0B1413' : '#F4F6F5')
}
dark.addEventListener('change', applyTheme)
