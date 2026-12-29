import '@fontsource/saira/latin-400.css'
import '@fontsource/saira/latin-600.css'
import '@fontsource/saira-condensed/latin-800.css'
import './styles.css'
import { mount } from 'svelte'
import App from './App.svelte'
import { applyTheme } from './state.svelte'

applyTheme()
mount(App, { target: document.getElementById('app')! })
