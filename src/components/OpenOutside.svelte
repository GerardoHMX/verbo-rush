<script lang="ts">
  import { t } from '../i18n'
  import { device } from '../install.svelte'
  import { outsideLink } from '../outside'
  let { code = '', soft = false }: { code?: string; soft?: boolean } = $props()
</script>
<div class="outside">
  <p>{t('outside.text')}</p>
  <a class={['btn cut', { soft }]} href={outsideLink(code)}>{t(device === 'ios' ? 'outside.safari' : 'outside.open')}</a>
  <p class="muted">{t(device === 'ios' ? 'outside.menuSafari' : 'outside.menu')}</p>
</div>
<style>
  .outside { display: grid; gap: 12px; } a { text-decoration: none; text-align: center; font-size: clamp(24px, 7vw, 32px); }
</style>
