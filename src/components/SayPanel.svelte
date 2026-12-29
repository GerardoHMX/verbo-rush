<script lang="ts">
  import { onDestroy } from 'svelte'
  import type { SayQuestion } from '../core/questions'
  import type { Route } from '../core/types'
  import { familyOf, label, spoken } from '../core/verbs'
  import { t, type Key } from '../i18n'
  import { understood } from '../speech/match'
  import { hear } from '../speech/recognition'
  import { hush, speak, tts } from '../speech/tts.svelte'
  import Drawing from './Drawing.svelte'
  import Icon from './Icon.svelte'

  let { q, route, bonus, ok, ondone, ondenied }: {
    q: SayQuestion; route: Route; bonus: boolean; ok: boolean; ondone: (ok: boolean) => void; ondenied: () => void
  } = $props()
  const TRIES = 3
  let tries = $state(0)
  let listening = $state(false)
  let message = $state<Key | null>(null)
  let session: ReturnType<typeof hear> | null = null
  let gone = false

  const family = $derived(familyOf(q.form))
  const spent = $derived(tries >= TRIES)
  const visible = $derived(q.showWord || spent || ok)

  async function talk() {
    if (listening || ok) return
    hush()
    listening = true
    message = null
    session = hear()
    const r = await session.result
    if (gone) return
    listening = false
    if ('error' in r) {
      if (r.error === 'denied') return ondenied()
      message = 'voice.error'
      return
    }
    if (understood(q.verb, q.form, r.heard)) return ondone(true)
    tries++
    message = spent ? 'voice.enough' : 'voice.retry'
  }
  onDestroy(() => { gone = true; session?.cancel() })
</script>

<div class="say">
  <div class="ask">
    {#if bonus}<p class="bonus">{t('voice.bonus')}</p>{/if}
    <p>{t(q.showWord ? 'voice.sayWord' : 'voice.sayForm')}</p>
    <span class="tag {family}"><Icon name={family} size={22} />{t(`form.${q.form}`)}</span>
    <div class="row"><h1 lang="en" style="--n: {label(q.verb, q.form).length}">{visible ? label(q.verb, q.form) : q.verb.base}</h1>{#if route === 'explorer'}<Drawing verb={q.verb} size="clamp(72px, 24vw, 130px)" />{/if}</div>
    <p class="muted">{#if visible}<span class="ipa">/{q.verb.ipa[q.form]}/</span>{/if} {label(q.verb, 'meaning')}</p>
    {#if visible && tts.status !== 'none'}
      <button data-quiet class="iconbtn" aria-label={t('verb.listen', { word: label(q.verb, q.form) })} disabled={listening} onclick={() => speak(spoken(q.verb, q.form))}><Icon name="sound" /></button>
    {/if}
  </div>
  <div class="actions">
    <p aria-live="polite" class="msg">{#if ok}<strong>{t('voice.ok')}</strong>{:else if message}{t(message)}{/if}</p>
    {#if !spent && !ok}
      <button data-quiet class={['btn cut mic', { listening }]} onclick={talk}><Icon name="mic" size={36} />{t(listening ? 'voice.listening' : 'voice.speak')}</button>
    {/if}
    {#if !ok}<button class={['btn cut', { soft: !spent }]} onclick={() => ondone(false)}>{t(spent ? 'play.next' : 'voice.skip')}</button>{/if}
  </div>
</div>

<style>
  .say { flex: 1; display: flex; flex-direction: column; gap: 16px; text-align: center; }
  .ask { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 8px; }
  h1 { font-size: min(clamp(64px, min(27vw, 17dvh), 170px), 185vw / var(--n, 1)); }
  .row { width: 100%; display: flex; align-items: center; justify-content: center; gap: 20px; }
  p { font-size: var(--t3); }
  .bonus { font-weight: 600; background: var(--lime); color: var(--night); padding: 4px 10px; }
  .ipa { font-family: system-ui, sans-serif; margin-right: 8px; }
  .actions { display: grid; gap: 12px; }
  .msg { min-height: 52px; display: grid; align-content: end; }
  .msg strong { font: 800 clamp(36px, 10vw, 50px)/1 'Saira Condensed', sans-serif; }
  .mic { min-height: 104px; font-size: 36px; }
  @media (max-height: 700px) { .mic { min-height: 80px; } .msg { min-height: 28px; } }
  .listening { background: var(--past); animation: beat 1s infinite alternate; }
  @keyframes beat { to { opacity: .7; } }
  @media (min-width: 900px), (min-width: 700px) and (orientation: landscape) { .say { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center; } h1 { font-size: min(150px, 95vw / var(--n, 1)); } }
</style>
