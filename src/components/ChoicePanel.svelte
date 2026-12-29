<script lang="ts">
  import type { ChoiceQuestion, ListenQuestion } from '../core/questions'
  import type { Form, Route } from '../core/types'
  import { exampleFor, familyOf, label, spoken, verbsFor } from '../core/verbs'
  import { t } from '../i18n'
  import { speak } from '../speech/tts.svelte'
  import Drawing from './Drawing.svelte'
  import Icon from './Icon.svelte'

  let { q, route, picked, phase, slots, onpick, onnext }: {
    q: ChoiceQuestion | ListenQuestion; route: Route; picked: string; phase: 'ask' | 'right' | 'wrong'
    slots: boolean; onpick: (v: string) => void; onnext: () => void
  } = $props()

  const family = $derived(familyOf(q.form))
  const trio = $derived<(Form | 'base')[]>(route === 'explorer' ? ['base', 'past', 'meaning'] : ['base', 'past', 'participle'])
  const showSlots = $derived(slots && q.kind === 'choice' && trio.includes(q.form as Form))
  const example = $derived(q.form === 'base' ? null : exampleFor(q.verb, q.form as Form))
  const drawn = $derived(route === 'explorer')
  /** Al elegir el significado cada opción lleva su dibujo; el del verbo saldría como pista y se ve después. */
  const pictures = $derived(new Map(drawn && q.form === 'meaning' ? verbsFor('explorer').map((v) => [label(v, 'meaning'), v]) : []))
  /** Letras de la palabra más larga: de ella depende el tamaño del texto. */
  const longest = (text: string) => Math.max(...text.split(' ').map((w) => w.length))
  const focus = (el: HTMLElement) => el.focus()
</script>

<div class="panel">
  <div class="ask">
    {#if q.kind === 'listen'}
      <h1 class="title">{t('listen.title')}</h1>
      {#if drawn}<div class="center"><Drawing verb={q.verb} size={96} /></div>{/if}
      <button data-quiet class="hear cut" aria-label={t('listen.again')} onclick={() => speak(spoken(q.verb, q.form))}><Icon name="sound" size={72} /></button>
    {:else}
      <div>
        {#if q.form === 'meaning'}<span class="tag"><Icon name="meaning" size={22} />{t('form.meaning')}</span>
        {:else}<span class="tag {family}"><Icon name={family} size={22} />{t(`form.${q.form}`)}</span>{/if}
        <div class="row">
          <h1 lang="en" style="--n: {q.verb.base.length}">{q.verb.base}</h1>
          {#if drawn && (q.form !== 'meaning' || phase !== 'ask')}<Drawing verb={q.verb} size="clamp(68px, 23vw, 150px)" />{/if}
        </div>
        {#if q.form !== 'meaning' && !(showSlots && route === 'explorer')}<p class="muted">{label(q.verb, 'meaning')}</p>{/if}
      </div>
      {#if showSlots}
        <div class="slots">
          {#each trio as f}
                        <div class={[f !== 'meaning' && familyOf(f), { target: f === q.form }]}>
              <span>{t(`form.${f}`)}</span>
              <strong class={{ tight: label(q.verb, f).length > 8 && f !== 'meaning' }} lang={f === 'meaning' ? 'es' : 'en'}>{#if f === q.form && phase === 'ask'}<span aria-hidden="true">?</span><span class="sr">{t('play.missing')}</span>{:else}{label(q.verb, f)}{/if}</strong>
            </div>
          {/each}
        </div>
      {/if}
    {/if}
  </div>

  <div class="answers">
    <div class="grid">
      {#each q.options as o (o)}
        <button class={['cut opt', { long: longest(o) > 7, stack: longest(o) > 7 && !o.includes(' '), pictured: pictures.has(o), good: phase !== 'ask' && o === q.answer, bad: phase === 'wrong' && o === picked }]}
          lang={q.form === 'meaning' ? 'es' : 'en'} style="--n: {longest(o)}" aria-disabled={phase !== 'ask'} onclick={() => onpick(o)}>
          {#if pictures.has(o)}<Drawing verb={pictures.get(o)!} size="clamp(30px, 5dvh, 60px)" />{/if}
          {#if phase !== 'ask' && o === q.answer}<Icon name="check" />{:else if phase === 'wrong' && o === picked}<Icon name="close" />{/if}<span>{o}</span>
        </button>
      {/each}
    </div>
    <div class="feedback" aria-live="polite">
      {#if phase === 'right'}<p class="big">{t('play.right')}</p>
      {:else if phase === 'wrong'}
        <div class="fix">
          <p>{t(q.form === 'meaning' ? 'play.meaningWrong' : 'play.wrong')} <strong lang={q.form === 'meaning' ? 'es' : 'en'}>{q.answer}</strong></p>
          {#if example}<p><span lang="en">{example.en}</span><br><span class="muted">{example.es}</span></p>{/if}
        </div>
        <button class="btn cut" {@attach focus} onclick={onnext}>{t('play.next')}</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .panel { flex: 1; display: flex; flex-direction: column; gap: 16px; text-align: center; }
  .ask { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 16px; }
  .row { display: flex; align-items: center; justify-content: center; gap: 20px; }
  .center { display: grid; place-items: center; }
  h1 { font-size: min(clamp(72px, min(34vw, 17dvh), 136px), 185vw / var(--n, 1)); line-height: .98; margin: 6px 0 2px; padding-bottom: .1em; }
  .row:has(:global(img)) h1 { font-size: min(clamp(64px, min(28vw, 17dvh), 136px), 185vw / var(--n, 1)); }
  h1.title { font-size: clamp(42px, 11.5vw, 60px); text-align: center; }
  .hear { --cut: 28px; background: var(--lime); color: var(--night); width: min(200px, 60vw); height: clamp(110px, 22dvh, 180px); margin: 0 auto; display: grid; place-items: center; }
  p { font-size: var(--t3); }
  .slots { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .slots div { background: var(--panel); padding: 8px 6px 8px 8px; display: grid; gap: 2px; font-size: min(var(--t1), 4.4vw); align-content: start; border-top: 4px solid var(--line); }
  .slots strong { font-size: var(--t4); font-weight: 600; line-height: 1.2; overflow-wrap: anywhere; }
  .slots .tight { font: 800 clamp(13px, 4.2vw, 24px)/1.3 'Saira Condensed', 'Arial Narrow', sans-serif; }
  .slots .target { background: var(--c, var(--lime)); border-color: var(--c, var(--lime)); color: var(--night); }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .opt { background: var(--card); min-height: clamp(64px, 11.5dvh, 108px); padding: 8px 10px; display: flex; align-items: center; justify-content: center; gap: 5px; font: 800 min(clamp(28px, 9.4vw, 46px), (111vw - 178px) / var(--n, 1))/1.05 'Saira Condensed', 'Arial Narrow', sans-serif; }
  /* Palabra larga: la marca de acierto o fallo va encima y el texto usa todo el ancho. */
  .stack { flex-direction: column; gap: 0; font-size: min(clamp(28px, 9.4vw, 46px), (111vw - 104px) / var(--n, 1)); }
  /* El dibujo va encima y el texto, con su icono, debajo. */
  .pictured { display: grid; grid-template-columns: auto auto; place-content: center; place-items: center; gap: 2px 8px; padding-block: 6px; font-size: clamp(21px, 6.9vw, 34px); }
  .pictured > :global(img) { grid-column: 1 / -1; } .pictured > span:nth-child(2) { grid-column: 1 / -1; }
  .good { background: var(--perfect); color: var(--night); }
  .bad { background: var(--ink); color: var(--bg); text-decoration: line-through; }
  .feedback { min-height: 40px; margin-top: clamp(16px, 3.4dvh, 32px); display: grid; gap: clamp(16px, 3.4dvh, 32px); }
  .feedback .big { font-size: clamp(36px, 10vw, 50px); text-align: center; }
  .fix { display: grid; gap: clamp(8px, 1.8dvh, 16px); }
  .fix p { font-size: var(--t3); }
  .fix strong { font-size: var(--t4); }
  @media (min-width: 700px) {
    h1 { font-size: min(clamp(110px, 17vw, 210px), 185vw / var(--n, 1)); }
    .row:has(:global(img)) h1 { font-size: min(clamp(100px, 14vw, 150px), 95vw / var(--n, 1)); }
    .opt { font-size: 52px; min-height: 130px; } .long { font-size: 36px; }
    .slots strong { font-size: clamp(28px, 8vw, 38px); } .slots .tight { font-size: 24px; }
  }
  @media (min-width: 900px), (min-width: 700px) and (orientation: landscape) {
    .panel { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center; }
    h1 { font-size: min(clamp(110px, 13vw, 180px), 95vw / var(--n, 1)); }
  }
</style>
