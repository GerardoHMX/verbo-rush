<script lang="ts">
  import { app, persist } from '../state.svelte'
  import Icon from '../components/Icon.svelte'
  import InstallApp from '../components/InstallApp.svelte'
  import MicConsent from '../components/MicConsent.svelte'
  import LevelPicker from '../components/LevelPicker.svelte'
  import RoutePicker from '../components/RoutePicker.svelte'
  import ShareApp from '../components/ShareApp.svelte'
  import { t } from '../i18n'
  import { micSupported } from '../speech/recognition'
  import { tts } from '../speech/tts.svelte'
  const p = $derived(app.progress.profile)
  const avatars = ['fox', 'panda', 'owl', 'lion', 'octopus', 'frog', 'penguin', 'robot'] as const
  function set(change: Partial<typeof p>) {
    Object.assign(app.progress.profile, change)
    persist()
  }
</script>

{#snippet toggle(id: string, text: string, on: boolean, change: (v: boolean) => void)}
  <label class="toggle" for={id}><span>{text}</span><input {id} type="checkbox" role="switch" checked={on} onchange={(e) => change(e.currentTarget.checked)}></label>
{/snippet}

<div class="page">
  <h1>{t('nav.profile')}</h1>
  <a class="btn cut wide" href="#/logros"><Icon name="medal" size={30} />{t('profile.awards')}</a>
  <section>
    <label for="nick"><h2>{t('profile.nickname')}</h2></label>
    <input id="nick" type="text" maxlength="14" autocomplete="off" value={p.nickname} oninput={(e) => set({ nickname: e.currentTarget.value.trim() })}>
    <p class="muted">{t('profile.nicknameHelp')}</p>
  </section>
  <section><h2>{t('profile.avatar')}</h2>
    <div class="avatars">
      {#each avatars as a}<button aria-label={t(`avatar.${a}`)} aria-pressed={p.avatar === a} onclick={() => set({ avatar: a })}><img src="emoji/{a}.svg" alt="" width="48" height="48"></button>{/each}
    </div>
  </section>
  <section class="wide"><h2>{t('profile.route')}</h2><RoutePicker value={p.route} onpick={(route) => set({ route })} /></section>
  {#if p.route === 'pro'}
    <section class="wide"><h2>{t('level.title')}</h2><LevelPicker value={p.level} onpick={(level) => set({ level })} /><p class="muted">{t('level.text')}</p></section>
  {/if}
  <section><h2>{t('profile.theme')}</h2>
    <div class="seg">{#each ['system', 'light', 'dark'] as const as m}<button aria-pressed={p.theme === m} onclick={() => set({ theme: m })}>{t(`theme.${m}`)}</button>{/each}</div>
  </section>
  <section>
    <h2>{t('profile.sound')}</h2>
    {@render toggle('sound', t('profile.sound'), p.sound, (sound) => set({ sound }))}
    <p>{t('profile.voice')}: <span class="muted">{t(`tts.${tts.status}`)}</span></p>
    {#if p.route === 'explorer'}
      {@render toggle('clock', t('profile.clock'), p.clock, (clock) => set({ clock }))}
      <p class="muted">{t('profile.clockHelp')}</p>
    {/if}
  </section>
  <section><h2>{t('profile.mic')}</h2>
    {#if !micSupported}<p>{t('profile.micUnsupported')}</p>
    {:else if p.mic}{@render toggle('mic', t('profile.mic'), p.mic, (mic) => set({ mic }))}
    {:else}<p class="muted">{t('profile.micOff')}</p><MicConsent />{/if}
  </section>
  <section><h2>{t('install.title')}</h2><InstallApp /></section>
  <section><h2>{t('share.title')}</h2><p class="muted">{t('share.text')}</p><ShareApp /></section>
  <p class="muted wide">{t('profile.privacy')}</p>
  <nav class="wide" aria-label={t('profile.about')}>
    {#each [['', 'about'], ['legal/#aviso', 'legal'], ['legal/#privacidad', 'privacyPage'], ['legal/#cookies', 'cookies']] as const as [path, key]}
      <a href="conoce/{path}" target="_blank" rel="noopener">{t(`profile.${key}`)}</a>
    {/each}
  </nav>
</div>

<style>
  .page { gap: 36px; }
  section { display: grid; gap: 12px; align-content: start; }
  #nick { min-height: 52px; padding: 0 14px; font-size: var(--t3); background: var(--panel); border: 2px solid var(--line); border-radius: 0; width: 100%; }
  .avatars { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .avatars button { background: var(--card); min-height: 72px; display: grid; place-items: center; }
  .avatars [aria-pressed='true'] { background: var(--lime); }
  nav { display: flex; flex-wrap: wrap; gap: 0 24px; } nav a { min-height: 48px; display: flex; align-items: center; }
  .seg { display: grid; grid-template-columns: repeat(3, auto); gap: 8px; }
  .seg button { min-height: 52px; background: var(--card); font-weight: 600; }
  .seg [aria-pressed='true'] { background: var(--ink); color: var(--bg); }
  .toggle { display: flex; justify-content: space-between; align-items: center; min-height: 52px; font-weight: 600; cursor: pointer; }
  .toggle input { appearance: none; margin: 0; width: 60px; height: 34px; background: var(--card); border: 2px solid var(--muted); position: relative; cursor: pointer; flex: none; }
  .toggle input::after { content: ''; position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; background: var(--muted); }
  .toggle input:checked { background: var(--lime); border-color: var(--night); }
  .toggle input:checked::after { left: auto; right: 3px; background: var(--night); }
  @media (min-width: 700px) { .page { grid-template-columns: 1fr 1fr; } .wide, .page > h1 { grid-column: 1 / -1; } }
</style>
