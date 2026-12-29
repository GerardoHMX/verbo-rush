<script lang="ts">
  import { showCode } from '../core/duelCode'
  import { t } from '../i18n'
  import { askInstall, device, install } from '../install.svelte'
  import { embedded } from '../outside'
  import Icon from './Icon.svelte'
  import InstallSteps from './InstallSteps.svelte'
  import OpenOutside from './OpenOutside.svelte'
  /** Cómo pasar este duelo a la app instalada. */
  let { code }: { code: string } = $props()
  let copied = $state(false)
  async function copy() {
    try { await navigator.clipboard.writeText(showCode(code)); copied = true } catch { copied = false }
  }
</script>
<section>
  <h2>{t('invite.app')}</h2>
  {#if embedded}<OpenOutside {code} soft />
  {:else}
    {#if install.ready}<button class="btn soft cut" onclick={askInstall}><Icon name="download" size={28} />{t('install.button')}</button>{/if}
    <p>{t(device === 'ios' ? 'invite.ios' : 'invite.waiting')}</p>
    <button class="btn soft cut" onclick={copy}><Icon name={copied ? 'check' : 'copy'} size={28} /><span aria-live="polite">{copied ? t('invite.copied') : t('invite.copy', { code: showCode(code) })}</span></button>
    {#if !install.ready && !install.done}<details><summary><Icon name="download" />{t('install.how')}</summary><InstallSteps kind="install" /></details>{/if}
  {/if}
</section>
<style>
  section { display: grid; gap: 12px; margin-top: 12px; } h2 { font-size: clamp(26px, 7.4vw, 36px); }
  .btn { font-size: clamp(24px, 6.8vw, 32px); }
  details { background: var(--panel); border: 2px solid var(--line); }
  summary { min-height: 52px; padding: 10px 14px; display: flex; align-items: center; gap: 12px; font-weight: 600; cursor: pointer; list-style: none; }
  summary::-webkit-details-marker { display: none; } summary::after { content: '+'; margin-left: auto; font-size: var(--t4); line-height: 1; } [open] > summary::after { content: '−'; }
</style>
