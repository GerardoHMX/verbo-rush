<script lang="ts">
  import type { WriteQuestion } from '../core/questions'
  import type { Route } from '../core/types'
  import { label, spoken } from '../core/verbs'
  import { checkWritten } from '../core/written'
  import { t } from '../i18n'
  import { speak, tts } from '../speech/tts.svelte'
  import Drawing from './Drawing.svelte'
  import Icon from './Icon.svelte'

  let { q, number, route, picked, phase, onanswer, onnext }: {
    q: WriteQuestion; number: number; route: Route; picked: string; phase: 'ask' | 'right' | 'wrong'
    onanswer: (ok: boolean, text: string) => void; onnext: () => void
  } = $props()
  let text = $state('')
  let hint = $state(false)
  let message = $state('')
  let slipped = false
  let field: HTMLInputElement

  // El campo es siempre el mismo: así el teclado no se cierra entre preguntas.
  $effect(() => {
    void number
    text = message = ''
    hint = route === 'explorer' && !q.bare
    slipped = false
    field.focus()
  })

  function submit(e: SubmitEvent) {
    e.preventDefault()
    if (phase !== 'ask') return onnext()
    const word = text.trim()
    if (!word) return field.focus()
    const result = checkWritten(q.verb, word)
    if (result === 'synonym') {
      message = t('write.synonym', { word })
      hint = true
    } else if (result === 'almost' && !slipped) {
      slipped = true
      message = t('write.almost')
    } else onanswer(result === 'right', word)
  }
  // Pulsar un botón no quita el foco al campo.
  const keep = (e: PointerEvent | MouseEvent) => e.preventDefault()
</script>

<form class="panel" onsubmit={submit} autocomplete="off">
  <div class="ask">
    <label for="word">{t('write.title')}</label>
    <div class="row">
      <h1 class={{ long: label(q.verb, 'meaning').length > 12 }}>{label(q.verb, 'meaning')}</h1>
      {#if route === 'explorer'}<Drawing verb={q.verb} size="clamp(56px, 10dvh, 110px)" />{/if}
    </div>
  </div>
  <div class="reply">
    {#if phase === 'ask'}
      <p class="muted">{hint ? t('write.starts', { n: q.verb.base.length, letter: q.verb.base[0] }) : t('write.letters', { n: q.verb.base.length })}</p>
    {/if}
    <input id="word" type="text" class={{ done: phase !== 'ask' }} bind:this={field} bind:value={text} aria-label={t('write.field')}
      lang="en" maxlength="24" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint={phase === 'ask' ? 'done' : 'next'}>
    <div class="feedback" aria-live="polite">
      {#if phase === 'ask'}{#if message}<p><strong>{message}</strong></p>{/if}
      {:else}
        <div class={['answer', phase]}>
          <Icon name={phase === 'right' ? 'check' : 'close'} size={30} />
          <p><span class="sr">{t(phase === 'right' ? 'play.right' : 'play.wrong')}</span><strong class="big" lang="en">{q.verb.base}</strong> <span class="ipa">/{q.verb.ipa.base}/</span></p>
          {#if tts.status !== 'none'}<button data-quiet type="button" class="hear" aria-label={t('verb.listen', { word: q.verb.base })} onpointerdown={keep} onmousedown={keep} onclick={() => speak(spoken(q.verb, 'base'))}><Icon name="sound" />{t('write.listen')}</button>{/if}
        </div>
        {#if phase === 'wrong'}<p class="muted">{t('write.yours', { word: picked })}</p>{/if}
      {/if}
    </div>
    <div class="buttons">
      {#if phase === 'ask' && !hint}<button type="button" class="btn soft cut" onpointerdown={keep} onmousedown={keep} onclick={() => { hint = true }}>{t('write.hint')}</button>{/if}
      <button class="btn cut" onpointerdown={keep} onmousedown={keep}>{t(phase === 'ask' ? 'write.check' : 'play.next')}</button>
    </div>
  </div>
</form>

<style>
  /* Todo va arriba, a la vista por encima del teclado. */
  .panel { flex: 1; display: grid; gap: 12px; align-content: start; text-align: center; }
  label { font-weight: 600; font-size: var(--t3); color: var(--muted); }
  .row { display: flex; align-items: center; justify-content: center; gap: 20px; min-height: 64px; }
 
  h1 { font-size: clamp(40px, 13vw, 88px); } .long { font-size: clamp(30px, 9vw, 60px); }
  .reply { display: grid; gap: 10px; position: relative; }
  input { text-align: center; width: 100%; height: 64px; padding: 0 16px; background: var(--panel); border: 3px solid var(--ink); border-radius: 0; font: 800 36px/1 'Saira Condensed', 'Arial Narrow', sans-serif; }
  input:focus-visible { outline: 3px solid var(--lime); outline-offset: 0; }
  /* Invisible pero con el foco: si se ocultara del todo, el móvil cerraría el teclado. */
  .done { position: absolute; width: 1px; height: 1px; padding: 0; border: 0; opacity: 0; }
  .feedback:empty { display: none; }
  .feedback { font-size: var(--t3); display: grid; gap: 6px; }
  .answer { display: flex; align-items: center; gap: 12px; padding: 8px 8px 8px 14px; min-height: 64px; color: var(--night); }
  .answer p { flex: 1; text-align: left; }
  .right { background: var(--perfect); } .wrong { background: var(--past); }
  .answer .big { font-size: clamp(36px, 10vw, 50px); }
  .ipa { font-family: system-ui, sans-serif; font-size: var(--t2); }
  .hear { background: var(--night); color: #fff; min-height: 48px; padding: 0 14px; display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: var(--t2); }
  .buttons { display: flex; gap: 10px; } .buttons .btn { flex: 1; } .buttons .soft { flex: 0 0 auto; }
  @media (max-height: 460px) { .panel, .reply { gap: 8px; } .row { min-height: 48px; } input { height: 56px; } }
  @media (max-width: 379px) { .ipa { display: block; } }
  @media (min-width: 700px) { .panel { width: 100%; max-width: 760px; margin: 0 auto; padding-top: 24px; } }
</style>
