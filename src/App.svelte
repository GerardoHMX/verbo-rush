<script lang="ts">
  import './install.svelte'
  import { registerSW } from 'virtual:pwa-register'
  import { app, applyTheme } from './state.svelte'
  import { tapEverywhere } from './feedback'
  import Icon from './components/Icon.svelte'
  import { t } from './i18n'
  import { readCode } from './core/duelCode'
  import { isMode } from './modes'
  import Awards from './screens/Awards.svelte'
  import Collection from './screens/Collection.svelte'
  import Learn from './screens/Learn.svelte'
  import Lesson from './screens/Lesson.svelte'
  import Duel from './screens/Duel.svelte'
  import Home from './screens/Home.svelte'
  import Play from './screens/Play.svelte'
  import Profile from './screens/Profile.svelte'
  import VerbCard from './screens/VerbCard.svelte'
  import Welcome from './screens/Welcome.svelte'

  const path = $derived(app.hash.replace(/^#\/?/, '').split('/'))
  const playing = $derived(path[0] === 'jugar' && isMode(path[1] ?? ''))
  const studying = $derived(path[0] === 'leccion')
  /** Duelo: solo en Pro. Con una invitación se entra siempre: al aceptarla se pasa a Pro. */
  const dueling = $derived(path[0] === 'duelo' && (app.progress.profile.route === 'pro' || !app.progress.profile.onboarded || !!readCode(path[1] ?? '')))
  const tabs = [
    { id: '', icon: 'home', key: 'nav.home' },
    { id: 'aprende', icon: 'learn', key: 'nav.learn' },
    { id: 'coleccion', icon: 'book', key: 'nav.collection' },
    { id: 'perfil', icon: 'user', key: 'nav.profile' },
  ] as const
  const tab = $derived(path[0] === 'verbo' ? 'coleccion' : ['aprende', 'coleccion', 'perfil'].includes(path[0]) ? path[0] : path[0] === 'logros' ? 'perfil' : '')

  let updateReady = $state(false)
  /** Recién abierta o recargada, aún no hay nada que interrumpir. */
  let untouched = $state(true)
  $effect(() => {
    const touch = () => { untouched = false }
    addEventListener('pointerdown', touch, { once: true })
    addEventListener('keydown', touch, { once: true })
    return () => { removeEventListener('pointerdown', touch); removeEventListener('keydown', touch) }
  })
  const update = registerSW({ onNeedRefresh: () => { updateReady = true } })
  // Nunca se recarga a mitad de una partida.
  $effect(() => { if (updateReady && (untouched || (!playing && !studying && !dueling))) void update(true) })
  $effect(() => { void app.progress.profile.theme; applyTheme() })
  $effect(() => tapEverywhere(() => app.progress.profile.sound))
  $effect(() => { void app.hash; scrollTo(0, 0) })
</script>

{#if !app.progress.profile.onboarded && !dueling}
  <Welcome />
{:else if playing && isMode(path[1])}
  {#key app.hash}<Play modeId={path[1]} verbId={path[2]} />{/key}
{:else if dueling}
  {#key app.hash}<Duel code={path[1]} />{/key}
{:else if studying}
  {#key path[1]}<Lesson id={path[1] ?? ''} />{/key}
{:else}
  <div class="shell">
    <nav aria-label={t('nav.label')}>
      {#each tabs as x}
        <a href="#/{x.id}" aria-current={tab === x.id ? 'page' : undefined}><Icon name={x.icon} /><span>{t(x.key)}</span></a>
      {/each}
    </nav>
    <main>
      {#if app.saveFailed}<p class="warn" role="alert">{t('storage.failed')}</p>{/if}
      {#if path[0] === 'aprende'}<Learn />
      {:else if path[0] === 'coleccion'}<Collection />
      {:else if path[0] === 'verbo'}{#key path[1]}<VerbCard id={path[1] ?? ''} />{/key}
      {:else if path[0] === 'perfil'}<Profile />
      {:else if path[0] === 'logros'}<Awards />
      {:else}<Home />{/if}
    </main>
  </div>
{/if}

<style>
  .shell { min-height: 100dvh; display: flex; flex-direction: column-reverse; }
  main { flex: 1; display: flex; flex-direction: column; }
  nav {
    position: sticky; bottom: 0; z-index: 2; display: flex; background: var(--panel); border-top: 2px solid var(--line);
    padding: 4px 12px calc(4px + env(safe-area-inset-bottom));
  }
  a { flex: 1; min-height: 56px; display: grid; justify-items: center; align-content: center; gap: 2px; font-size: var(--t1); font-weight: 600; color: var(--muted); text-decoration: none; }
  a[aria-current] { color: var(--ink); box-shadow: inset 0 4px 0 var(--ink); }
  .warn { background: var(--conditional); color: var(--night); padding: 12px 20px; font-weight: 600; }
  @media (min-width: 700px) {
    .shell { flex-direction: row; }
    nav { top: 0; height: 100dvh; width: 112px; flex: none; flex-direction: column; gap: 8px; border-top: 0; border-right: 2px solid var(--line); padding: 24px 0; }
    a { flex: none; min-height: 80px; }
    a[aria-current] { box-shadow: inset 6px 0 0 var(--ink); }
  }
</style>
