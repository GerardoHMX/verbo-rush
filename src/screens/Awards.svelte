<script lang="ts">
  import { onDestroy } from 'svelte'
  import Icon from '../components/Icon.svelte'
  import ShareApp from '../components/ShareApp.svelte'
  import { achievements, nextGoal } from '../core/achievements'
  import { t } from '../i18n'
  import { canShareImage, drawCard, H, W } from '../share'
  import { app } from '../state.svelte'

  const profile = $derived(app.progress.profile)
  const a = $derived(achievements(app.progress, app.day))
  const goal = $derived(nextGoal(a.days))
  const missing = $derived(goal - a.days)
  let named = $state(false)
  let file = $state.raw<File | null>(null)
  let url = $state('')
  const sharing = canShareImage()
  let failed = $state(false)
  let made = ''

  // La imagen se prepara antes: al compartir, el navegador exige responder al toque sin esperas.
  $effect(() => {
    if (!a.days) return
    let old = false
    // Mientras se rehace no se puede compartir la anterior: podría llevar el apodo recién quitado.
    file = null
    failed = false
    drawCard(a, profile.avatar, named ? profile.nickname : '').then((f) => {
      if (old) return
      file = f
      if (made) URL.revokeObjectURL(made)
      url = made = URL.createObjectURL(f)
    }).catch(() => { if (!old) failed = true })
    return () => { old = true }
  })
  onDestroy(() => { if (made) URL.revokeObjectURL(made) })

  function download() {
    const link = document.createElement('a')
    link.href = url
    link.download = file!.name
    link.click()
  }
  async function share() {
    try { await navigator.share({ files: [file!] }) }
    catch (e) { if ((e as Error)?.name !== 'AbortError') download() }
  }
</script>

{#snippet stat(n: number, text: string)}<div><dt>{text}</dt><dd class="big">{n}</dd></div>{/snippet}

<div class="page">
  <h1>{t('awards.title')}</h1>
  <section>
    <div class="days cut">
      <p><span class="big">{a.days}</span><strong>{t(a.days === 1 ? 'awards.days.one' : 'awards.days')}</strong></p>
      {#if a.days}
        <div class="bar" aria-hidden="true"><div style="width: {a.days / goal * 100}%"></div></div>
        <p>{t(missing === 1 ? 'awards.goal.one' : 'awards.goal', { goal, n: missing })}</p>
      {:else}<p>{t('awards.empty')}</p>{/if}
    </div>
    <dl class="medals">
      {#each ['gold', 'silver', 'bronze'] as const as m}
        <div style="--m: var(--{m})"><dt><Icon name="medal" size={20} />{t(`medal.${m}`)}</dt><dd class="big">{a[m]}</dd></div>
      {/each}
    </dl>
    <dl class="stats">
      {@render stat(a.streak, t(a.streak === 1 ? 'home.streak.one' : 'home.streak'))}
      {@render stat(a.best, t(a.best === 1 ? 'awards.best.one' : 'awards.best'))}
      {@render stat(a.learned, t(a.learned === 1 ? 'awards.learned.one' : 'awards.learned'))}
      {#if a.record}{@render stat(a.record, t('home.record'))}{/if}
    </dl>
    <p class="muted">{t('awards.help')}</p>
  </section>
  <section>
    {#if a.days}
      <h2>{t('awards.image')}</h2>
      {#if failed}<p role="alert">{t('awards.imageFailed')}</p>
      {:else}
        <div class="preview">{#if url}<img src={url} alt={t('awards.imageAlt')} width={W} height={H}>{/if}</div>
        {#if profile.nickname}
          <label class="named"><input type="checkbox" bind:checked={named}><span>{t('awards.named')}</span></label>
        {/if}
        {#if sharing}<button class="btn cut" disabled={!file} onclick={share}><Icon name="share" size={28} />{t('awards.share')}</button>{/if}
        <button class={['btn cut', { soft: sharing }]} disabled={!file} onclick={download}><Icon name="download" size={28} />{t('awards.save')}</button>
        <p class="muted">{t('awards.privacy')}</p>
      {/if}
    {/if}
    <ShareApp />
  </section>
</div>

<style>
  section { display: grid; gap: 14px; align-content: start; }
  .days { --cut: 36px; background: var(--lime); color: var(--night); padding: 20px 24px 26px; display: grid; gap: 12px; }
  .days p { font-weight: 600; } .days .big { display: block; font-size: clamp(110px, 34vw, 190px); line-height: .85; padding-bottom: 6px; }
  .days strong { font-size: var(--t4); font-weight: 600; }
  .bar { height: 12px; background: rgb(11 20 19 / .2); } .bar div { height: 100%; background: var(--night); }
  dl { margin: 0; display: grid; gap: 8px; } dd { margin: 0; font-size: clamp(48px, 14vw, 72px); }
  dl div { padding: 14px; display: flex; flex-direction: column-reverse; justify-content: flex-end; gap: 4px; background: var(--card); }
  dt { font-size: var(--t1); font-weight: 600; line-height: 1.2; }
  .medals { grid-template-columns: repeat(3, 1fr); } .medals div { background: var(--m); color: var(--night); padding: 12px 10px; }
  .medals dt { display: grid; gap: 4px; }
  .stats { grid-template-columns: 1fr 1fr; } .stats div:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .preview { aspect-ratio: 1080 / 1350; background: var(--card); outline: 2px solid var(--line); } img { width: 100%; height: auto; display: block; }
  .named { display: flex; align-items: center; gap: 12px; min-height: 48px; font-weight: 600; cursor: pointer; }
  .named input { width: 26px; height: 26px; margin: 0; flex: none; accent-color: var(--ink); }
  @media (min-width: 700px) { .page { grid-template-columns: 1fr 1fr; gap: 32px; } .page > h1 { grid-column: 1 / -1; } .days .big { font-size: clamp(110px, 17vw, 190px); } dd { font-size: clamp(48px, 6vw, 72px); } }
</style>
