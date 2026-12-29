interface InstallEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
export type Device = 'ios' | 'android' | 'desktop'

const standalone = matchMedia('(display-mode: standalone)')
const opened = () => standalone.matches || (navigator as { standalone?: boolean }).standalone === true

/** `inside`: abierta como app. `done`: se acaba de instalar desde el navegador. */
export const install = $state({ inside: opened(), done: false, ready: false })
standalone.addEventListener('change', () => { install.inside = opened() })

let event: InstallEvent | null = null
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  event = e as InstallEvent
  install.ready = true
  install.done = false
})
addEventListener('appinstalled', () => { install.done = true; install.ready = false })

export async function askInstall() {
  const e = event
  // El navegador solo deja usar cada aviso una vez.
  event = null
  install.ready = false
  await e?.prompt()
}

const ua = navigator.userAgent
export const device: Device = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
  : /Android/.test(ua) ? 'android' : 'desktop'
