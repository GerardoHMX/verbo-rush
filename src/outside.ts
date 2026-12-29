import { device } from './install.svelte'

const ua = navigator.userAgent
/** Navegador metido dentro de otra app, como Instagram o Facebook: desde él no se puede instalar. */
export const embedded = /FBAN|FBAV|FB_IAB|Instagram|Messenger|TikTok|musical_ly|Bytedance|Snapchat|LinkedInApp|Twitter|WhatsApp|Line\/|; wv\)/i.test(ua)
  || (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua))

const SITE = 'gerardohmx.github.io/verbo-rush/'
/** Enlace que sale de la otra app y abre el navegador del dispositivo. */
export function outsideLink(code = ''): string {
  const page = SITE + (code && `?duelo=${code}`)
  if (device === 'android') return `intent://${page}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${encodeURIComponent(`https://${page}`)};end`
  return device === 'ios' ? `x-safari-https://${page}` : `https://${page}`
}
