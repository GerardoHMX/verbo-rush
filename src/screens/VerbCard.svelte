<script lang="ts">
  import Drawing from '../components/Drawing.svelte'
  import { app, go } from '../state.svelte'
  import Icon from '../components/Icon.svelte'
  import Medal from '../components/Medal.svelte'
  import { verbMedal } from '../core/mastery'
  import type { Family } from '../core/types'
  import { conjugate, familyOf, getVerb, label, spoken } from '../core/verbs'
  import { t, type Key } from '../i18n'
  import { speak, tts } from '../speech/tts.svelte'
  let { id }: { id: string } = $props()
  const route = $derived(app.progress.profile.route)
  const v = $derived(getVerb(id))
  const variants = $derived([...new Set([...(v?.variants?.past ?? []), ...(v?.variants?.participle ?? [])])])
  const fam: Record<string, Family> = { 'present-simple': 'present', 'past-simple': 'past', 'present-perfect': 'perfect' }
</script>

{#snippet hear(word: string, say: string)}
  {#if tts.status !== 'none'}<button data-quiet class="iconbtn" aria-label={t('verb.listen', { word })} onclick={() => speak(say)}><Icon name="sound" /></button>{/if}
{/snippet}

<div class="page">
  <a class="back" href="#/coleccion"><Icon name="past" />{t('nav.collection')}</a>
  {#if !v}<h1>{t('verb.missing')}</h1>{:else}
    <header>
      <div class="hero"><h1 lang="en" style="--n: {v.base.length}">{v.base}</h1><Drawing verb={v} size="clamp(88px, 28vw, 150px)" /></div>
      <p class="tr">{label(v, 'meaning')}</p>
      <p class="meta"><Medal medal={verbMedal(app.progress.verbs[v.id], route)} /><span>{t(`type.${v.type}.one`)}</span><span>{t('verb.level', { level: v.level })}</span></p>
    </header>
    <button class="btn cut" onclick={() => go(`jugar/trio/${v.id}`)}><Icon name="play" />{t('verb.play')}</button>
    <section><h2>{t('verb.forms')}</h2>
      <div class="forms">
        {#each ['base', 'past', 'participle'] as const as f}
          <div class={familyOf(f)}><span class="top">{t(`form.${f}`)}</span>
            <div><strong class={['big', { long: label(v, f).length > 8 }]} lang="en">{label(v, f)}</strong><span class="ipa">/{v.ipa[f]}/</span></div>{@render hear(label(v, f), spoken(v, f))}</div>
        {/each}
      </div>
      {#if variants.length}<p class="variant">{t('verb.variant', { words: variants.join(', ') })}</p>{/if}
    </section>
    <section><h2>{t('verb.examples')}</h2>
      {#each v.examples.filter((e) => route === 'pro' || e.tense !== 'present-perfect') as e}
        <div class="ex {fam[e.tense]}"><Icon name={fam[e.tense]} /><p><span lang="en">{e.en}</span><br><span class="muted">{e.es}</span></p>{@render hear(e.en, v.id === 'read' && e.tense !== 'present-simple' ? e.en.replace('read', 'red') : e.en)}</div>
      {/each}
    </section>
    <section><h2>{t('verb.tenses')}</h2>
      <dl>
        {#each conjugate(v, route) as r}
          <div><dt><span class="tag {r.family}"><Icon name={r.family} size={18} />{t(`tense.${r.key}` as Key)}</span></dt><dd lang="en">{r.i}<br>{r.he}</dd></div>
        {/each}
      </dl>
    </section>
  {/if}
</div>

<style>
  .back { display: flex; align-items: center; gap: 8px; min-height: 48px; font-weight: 600; text-decoration: none; width: fit-content; }
  header { text-align: center; }
  .hero { display: flex; justify-content: center; align-items: center; gap: 20px; }
  h1 { font-size: min(clamp(84px, 26vw, 150px), 185vw / var(--n, 1)); }
  @media (min-width: 700px) { h1 { font-size: min(150px, 155vw / var(--n, 1)); } }
  .tr { font-size: var(--t4); }
  .meta { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: center; justify-content: center; margin-top: 8px; }
  section { display: grid; gap: 12px; }
  .forms { display: grid; gap: 8px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); }
  .forms > div { background: var(--panel); display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px; padding: 0 12px 12px 16px; }
  .forms .top { grid-column: 1 / -1; background: var(--c); color: var(--night); margin: 0 -12px 0 -16px; padding: 4px 16px; font-weight: 600; font-size: var(--t3); }
  .forms div div { display: grid; gap: 4px; }
  .forms .big { font-size: clamp(36px, 10vw, 50px); }
  .forms .long { font-size: min(35px, 10vw); }
  .ipa { font-family: system-ui, sans-serif; color: var(--muted); }
  .variant { font-weight: 600; }
  .ex { display: grid; grid-template-columns: auto 1fr auto; gap: 14px; align-items: center; font-size: var(--t3); }
  .ex > :global(svg) { background: var(--c); color: var(--night); padding: 6px; width: 36px; height: 36px; }
  dl { margin: 0; display: grid; gap: 0 32px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr)); }
  dl div { display: grid; grid-template-columns: minmax(min-content, 1fr) 1fr; gap: 12px; align-items: center; padding: 12px 0; border-bottom: 2px solid var(--line); }
  dd { margin: 0; font-size: var(--t3); }
  dt { overflow-wrap: normal; } dt .tag { font-size: var(--t3); }
</style>
