<script lang="ts">
  import { t } from '../i18n'
  import { device } from '../install.svelte'
  import { embedded } from '../outside'
  import Icon from './Icon.svelte'
  import OpenOutside from './OpenOutside.svelte'
  let { kind }: { kind: 'install' | 'remove' } = $props()
</script>
{#if kind === 'install' && embedded}<div class="embedded"><OpenOutside /></div>
{:else}
<ol>{#each [1, 2, 3] as const as n}<li>{t(`${kind}.${device}.${n}`)}{#if kind === 'install' && device === 'ios' && n === 1}<span class="ico"><Icon name="iosShare" /></span>{/if}</li>{/each}</ol>
{#if kind === 'install'}<p class="muted">{(device === 'ios' ? [t('install.iosMenu'), t('install.outside'), t('install.iosNote')] : [t('install.outside')]).join(' ')}</p>{/if}
{/if}
<style>
  ol { margin: 0; padding: 4px 16px 14px 40px; display: grid; gap: 8px; } li::marker { font-weight: 600; }
  .embedded { padding: 12px 0; }
  p { padding: 0 16px 14px; } .ico { display: inline-block; vertical-align: -5px; margin-left: 8px; }
</style>
