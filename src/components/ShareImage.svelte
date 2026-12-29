<script lang="ts">
  import { onDestroy } from 'svelte'
  import { t } from '../i18n'
  import { canShareImage, H, W } from '../share'
  import Icon from './Icon.svelte'
  /** `draw` crea la imagen; se repite cuando cambia algo de lo que usa. */
  let { draw, alt, note, text }: { draw: () => Promise<File>; alt: string; note: string; text?: string } = $props()
  const sharing = canShareImage()
  let file = $state.raw<File | null>(null)
  let url = $state('')
  let failed = $state(false)
  let made = ''

  // La imagen se prepara antes: al compartir, el navegador exige responder al toque sin esperas.
  $effect(() => {
    let old = false
    // Mientras se rehace no se puede compartir la anterior: podría llevar un apodo recién quitado.
    file = null
    failed = false
    draw().then((f) => {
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
    try { await navigator.share({ files: [file!], ...(text && { text }) }) }
    catch (e) { if ((e as Error)?.name !== 'AbortError') download() }
  }
</script>

{#if failed}<p role="alert">{t('awards.imageFailed')}</p>
{:else}
  <div class="preview">{#if url}<img src={url} {alt} width={W} height={H}>{/if}</div>
  {#if sharing}<button class="btn cut" disabled={!file} onclick={share}><Icon name="share" size={28} />{t('awards.share')}</button>{/if}
  <button class={['btn cut', { soft: sharing }]} disabled={!file} onclick={download}><Icon name="download" size={28} />{t('awards.save')}</button>
  <p class="muted">{note}</p>
{/if}

<style>
  .preview { aspect-ratio: 1080 / 1350; background: var(--card); outline: 2px solid var(--line); } img { width: 100%; height: auto; display: block; }
</style>
