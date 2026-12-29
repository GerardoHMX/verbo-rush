<script lang="ts">
  import { t } from '../i18n'
  import { APP_URL, shareApp } from '../share'
  import Icon from './Icon.svelte'
  let state = $state<Awaited<ReturnType<typeof shareApp>> | ''>('')
</script>
<button class="btn soft cut" onclick={async () => { state = ''; state = await shareApp() }}><Icon name="share" size={28} />{t('share.app')}</button>
<p role="status" class={{ sr: state !== 'copied' && state !== 'failed' }}>{state === 'copied' ? t('share.copied') : state === 'failed' ? t('share.failed') : ''}</p>
{#if state === 'failed'}<input readonly value={APP_URL} aria-label={t('share.link')} onfocus={(e) => e.currentTarget.select()}>{/if}
<style>
  input { width: 100%; min-height: 52px; padding: 0 14px; background: var(--panel); border: 2px solid var(--line); border-radius: 0; }
</style>
