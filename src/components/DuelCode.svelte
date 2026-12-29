<script lang="ts">
  import { showCode } from '../core/duelCode'
  import { t } from '../i18n'
  import { shareDuel, type Shared } from '../share'
  import Icon from './Icon.svelte'
  let { code }: { code: string } = $props()
  let state = $state<Shared | ''>('')
</script>
<div class="code">
  <p>{t('duel.code')} <strong class="big">{showCode(code)}</strong></p>
  <button class="iconbtn" aria-label={t('duel.shareCode')} onclick={async () => { state = ''; state = await shareDuel(code) }}><Icon name="share" /></button>
  <p class="help" role="status">{t(state === 'copied' ? 'duel.copied' : 'duel.codeHelp')}</p>
</div>
<style>
  .code { background: var(--panel); border: 2px solid var(--line); padding: 10px 14px; display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; align-items: center; text-align: left; font-weight: 600; }
  .big { font-size: clamp(34px, 10vw, 46px); white-space: nowrap; user-select: all; vertical-align: -4px; }
  .help { grid-column: 1 / -1; font-weight: 400; color: var(--muted); font-size: var(--t1); }
</style>
