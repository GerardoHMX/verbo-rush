<script lang="ts">
  import type { Verb } from '../core/types'
  /** Dibujo del verbo, si lo tiene. Es un apoyo: el significado siempre está también en texto. */
  let { verb, size = 40 }: { verb: Verb; size?: number | string } = $props()
</script>
{#if verb.drawing}<img src="emoji/{verb.drawing}.svg" alt="" style="width: {typeof size === 'number' ? `${size}px` : size}">{/if}
<style>img { flex: none; aspect-ratio: 1; height: auto; display: block; }</style>
