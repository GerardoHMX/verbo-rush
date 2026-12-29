# Verbo Rush

![Presentación de Verbo Rush: «Aprende los verbos en inglés jugando» y una partida con las formas go, went y una casilla por completar](docs/portada.png)

**Verbo Rush** es un juego web para aprender los verbos en inglés. Empiezas por dos verbos, aprendes a conjugarlos y los practicas en partidas cortas. Es para niños desde 8 años, adolescentes y adultos.

> **Pruébalo:** <https://gerardohmx.github.io/verbo-rush/>
>
> **Página de presentación:** <https://gerardohmx.github.io/verbo-rush/conoce/>

Es gratis y no pide cuenta. Funciona en el móvil, la tableta y el ordenador. Se puede instalar como app y usar sin conexión.

## Qué ofrece

![Cuatro pantallas de la app: inicio, ficha del verbo drink, su conjugación y una pregunta de Trío](docs/app.png)

- **Aprende paso a paso:** lecciones de dos verbos en tres pasos: conocerlos, conjugarlos y practicarlos.
- **428 verbos de A1 a C1** (213 irregulares y 215 regulares), con significado, pronunciación, ejemplos y conjugación.
- **Dos rutas:** Explorador, de 8 a 11 años, con 24 verbos, dibujos y un botón que guía el orden (aprender, escribir, decir y jugar); y Pro, desde 12 años y para adultos, con todos los verbos y niveles.
- **Repaso espaciado:** cada verbo vuelve a los 1, 3, 7, 14 y 30 días. Las medallas piden acertar en días distintos.
- **Logros:** días practicando, racha, verbos aprendidos y medallas, con una imagen para compartir.
- **Un color para cada tiempo:** presente, pasado, futuro, perfecto y condicional.

| Modo | Cómo se juega |
|---|---|
| Trío | Completar base, pasado y participio |
| Quiz | Diez oraciones con un hueco y tres opciones |
| Escribe | Del significado en español al verbo en inglés, con el teclado |
| Contrarreloj | Todas las respuestas posibles antes de que acabe el tiempo |
| Dilo | Decir el verbo en voz alta o, sin micrófono, escuchar y elegir |
| Duelo | Cuántos verbos dominas en cada tiempo, en modo fácil, normal (con reloj) o difícil (5 segundos por pregunta), con una imagen y un código para que tu pareja haga el mismo duelo. Solo en Pro |
| Reto diario | Una partida distinta cada día |

## Privacidad

El apodo y el progreso se guardan solo en el dispositivo. El micrófono es opcional; el navegador puede enviar la voz a sus servidores para reconocerla, y Verbo Rush no guarda grabaciones. Más detalles en [Aviso legal, privacidad y cookies](https://gerardohmx.github.io/verbo-rush/conoce/legal/).

## Desarrollo

Hecho con Svelte 5, TypeScript y Vite. Necesita Node 22.

```bash
npm install
npm run dev      # desarrollo
npm test         # pruebas del motor, los modos, las lecciones y el contenido
npm run check    # tipos
npm run build    # versión final en dist/
npm run preview  # probar la versión final, instalable y sin conexión
```

| Qué | Dónde |
|---|---|
| Verbos y frases | `content/verbs.json` |
| Orden de las lecciones | `content/path.json` |
| Textos de la interfaz | `content/i18n/es.json` |
| Página de presentación | `public/conoce/`. Es independiente de la app y la única que carga el widget. En local se ve con `npm run build` y `npm run preview`, en `/conoce/` |
| Textos legales | `public/conoce/legal/`. Se generan desde el repositorio `lienzo-web`: no se editan aquí |
| Decisiones y fases | [verbo-rush.md](verbo-rush.md) |

Cada cambio en `main` se publica solo en GitHub Pages.

## Créditos

- Dibujos: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft, licencia MIT (`public/emoji/LICENSE.txt`).
- Tipografías: Saira y Saira Condensed, licencia OFL (`public/conoce/fuentes/LICENSE.txt`).

Un proyecto de [Tu web a precio de estudiante](https://tuwebapp.es/).
