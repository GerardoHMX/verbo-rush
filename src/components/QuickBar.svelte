<script lang="ts">
  import { tap } from '../feedback'
  import { t } from '../i18n'
  import { askInstall, install } from '../install.svelte'
  import { APP_URL, shareApp } from '../share'
  import { app } from '../state.svelte'
  import Icon from './Icon.svelte'
  import InstallSteps from './InstallSteps.svelte'

  let dialog: HTMLDialogElement
  let showing = $state<'install' | 'link'>('install')
  let copied = $state(false)
  let timer: ReturnType<typeof setTimeout>

  function show(what: typeof showing) {
    showing = what
    dialog.showModal()
  }
  /** Si el navegador deja, se instala al momento; si no, se explica cómo. */
  function add() {
    tap(app.progress.profile.sound)
    if (install.ready) askInstall()
    else show('install')
  }
  async function share() {
    tap(app.progress.profile.sound)
    const result = await shareApp()
    if (result === 'failed') show('link')
    copied = result === 'copied'
    clearTimeout(timer)
    timer = setTimeout(() => { copied = false }, 2500)
  }
</script>
<div class="quick">
  {#if !install.inside && !install.done}<button onclick={add}><Icon name="download" size={22} />{t('install.short')}</button>{/if}
  <button onclick={share}><Icon name={copied ? 'check' : 'share'} size={22} /><span aria-live="polite">{t(copied ? 'share.done' : 'share.title')}</span></button>
</div>
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={dialog} aria-labelledby="quick-title" onclick={(e) => { if (e.target === dialog) dialog.close() }}>
  <div class="head"><h2 id="quick-title">{t(showing === 'install' ? 'install.how' : 'share.title')}</h2>
    <button class="iconbtn" aria-label={t('install.close')} onclick={() => dialog.close()}><Icon name="close" /></button></div>
  {#if showing === 'install'}<p class="muted">{t('install.text')}</p><InstallSteps kind="install" />
  {:else}<p>{t('share.failed')}</p><input readonly value={APP_URL} aria-label={t('share.link')} onfocus={(e) => e.currentTarget.select()}>{/if}
</dialog>
<style>
  .quick { display: flex; gap: 8px; }
  .quick button { flex: 1; min-height: 44px; padding: 4px 8px; background: #1E2C29; color: #fff; display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: 600; white-space: nowrap; }
  dialog { border: 0; padding: 20px; margin: auto; width: min(460px, 100% - 32px); background: var(--bg); color: var(--ink); } dialog::backdrop { background: rgb(11 20 19 / .75); }
  .head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px; } h2 { font-size: clamp(30px, 9vw, 38px); }
  dialog > :global(ol) { padding: 14px 0 14px 24px; } dialog > :global(p) { padding: 0; }
  input { width: 100%; min-height: 52px; margin-top: 12px; padding: 0 14px; background: var(--panel); border: 2px solid var(--line); border-radius: 0; }
</style>
