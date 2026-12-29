<script lang="ts">
  import { t } from '../i18n'
  import { askInstall, device, install } from '../install.svelte'
  import Icon from './Icon.svelte'
</script>
{#snippet steps(kind: 'install' | 'remove')}
  <ol>{#each [1, 2, 3] as const as n}<li>{t(`${kind}.${device}.${n}`)}</li>{/each}</ol>
{/snippet}

{#if install.inside || install.done}<p>{t(install.inside ? 'install.inside' : 'install.done')}</p>
{:else}
  <p class="muted">{t('install.text')}</p>
  {#if install.ready}<button class="btn cut" onclick={askInstall}><Icon name="download" size={28} />{t('install.button')}</button>
  {:else}
    <details><summary><Icon name="download" />{t('install.how')}</summary>{@render steps('install')}
      {#if device === 'ios'}<p class="muted">{t('install.iosNote')}</p>{/if}</details>
  {/if}
{/if}
<details><summary><Icon name="close" />{t('remove.how')}</summary>{@render steps('remove')}
  <p class="muted">{t(device === 'ios' ? 'remove.iosNote' : 'remove.note')}</p></details>

<style>
  details { background: var(--panel); border: 2px solid var(--line); }
  summary { min-height: 52px; padding: 10px 14px; display: flex; align-items: center; gap: 12px; font-weight: 600; cursor: pointer; list-style: none; }
  summary::-webkit-details-marker { display: none; }
  summary::after { content: '+'; margin-left: auto; font-size: var(--t4); line-height: 1; } [open] > summary::after { content: '−'; }
  ol { margin: 0; padding: 4px 16px 14px 40px; display: grid; gap: 8px; } li::marker { font-weight: 600; }
  details p { padding: 0 16px 14px; }
</style>
