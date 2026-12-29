# Verbo Rush

App web gratuita para aprender y dominar los verbos en inglés en todos los tiempos, jugando en partidas de alrededor de un minuto.

- **Estado:** fase 1 programada, pendiente de revisar el contenido y probarla con jugadores.
- **Fecha:** 29 de diciembre de 2026.
- **Siguiente paso:** revisar `content/verbs.json` y probar la app en móviles reales.

Marcas de este documento:

- **[Decidido]**: lo pidió o confirmó Juan.
- **[Propuesto]**: planteado en la conversación o añadido aquí para poder empezar. Se puede cambiar.

---

## 1. Idea central

Partidas de 60 a 90 segundos que terminan con un verbo mejor aprendido. La app recuerda qué falla cada jugador y se lo vuelve a poner antes de que lo olvide.

Un diccionario de verbos sirve para consultar. Verbo Rush sirve para memorizar, e incluye además una colección consultable.

## 2. Decisiones

| Tema | Decisión | Estado |
|---|---|---|
| Nombre | Verbo Rush | Decidido |
| Público | Todos, con foco en primaria y adolescentes | Decidido |
| Uso | Familiar y público abierto | Decidido |
| Precio | Gratuita | Decidido |
| Publicidad | Ninguna | Propuesto |
| Idioma de la interfaz | Español, preparada para añadir otros | Decidido |
| Inglés | Británico | Decidido |
| Estética | Minimalista, rápida, moderna y gamer, no retro | Decidido |
| Temas | Modo claro y modo oscuro | Decidido |
| Dispositivos | Prioridad a móviles y tablets | Decidido |
| Evolución | Debe poder crecer y actualizarse | Decidido |
| Contenido | Niveles, retos, quizzes, interactividad y micrófono en algunas ocasiones | Decidido |
| Motivación | Que apetezca jugar a ratos, con límites sanos | Objetivo decidido, límites propuestos |

## 3. Rutas [Propuesto]

La mecánica es la misma; cambian el contenido y el ritmo. Se elige ruta al entrar y se puede cambiar cuando se quiera, sin perder progreso.

| | Explorador (primaria, 8-11) | Pro (12 en adelante y adultos) |
|---|---|---|
| Verbos | Cotidianos: *eat, run, play* | 100 irregulares y más |
| Tiempos | Presente, pasado simple y futuro con *going to* | Todos, con condicionales y pasiva |
| Apoyo | Dibujos, audio y botones grandes | Frases, contexto y menos pistas |
| Ritmo | Sin reloj o con tiempo amplio | Contrarreloj y combos |

## 4. Niveles [Propuesto]

| Nivel | Contenido |
|---|---|
| 1. Básico | *To be*, *have*, *do*; presente simple y continuo |
| 2. Pasado | Regulares, 40 irregulares esenciales, pasado continuo |
| 3. Futuro y perfecto | *Will*, *going to*, presente perfecto |
| 4. Avanzado | Pasado perfecto, perfectos continuos, 100 irregulares |
| 5. Maestro | Condicionales, pasiva y todos los tiempos mezclados |

Explorador usa una selección de los niveles 1 a 3. Pro recorre los cinco.

Los irregulares se agrupan por patrón (*sing-sang-sung*, *ring-rang-rung*), no por orden alfabético.

## 5. Modos de juego [Propuesto]

| Modo | Qué se hace | Fase |
|---|---|---|
| Contrarreloj | Todas las formas posibles en 60 segundos | 1 |
| Trío | Completar base, pasado y participio | 1 |
| Dilo en voz alta | Pronunciar el verbo o la frase y recibir una nota | 1 |
| Quiz | Completar 10 oraciones eligiendo entre tres opciones; al final, el puntaje [Decidido] | 1 |
| Escribe | Escribir el verbo en inglés a partir de su significado, con el teclado del dispositivo, y escucharlo después [Decidido] | 1 |
| Caza el error | Encontrar el verbo incorrecto en una frase | 2 |
| Línea del tiempo | Elegir el tiempo verbal según la situación | 2 |
| Jefe final | Quiz mixto que desbloquea el siguiente nivel | 2 |

El **reto diario** es igual para todos los jugadores de una misma ruta y entra en la fase 1. Las preguntas se eligen a partir de la fecha, así que no necesita servidor.

En Explorador, Contrarreloj se juega con tiempo amplio o sin reloj.

### Aprende paso a paso [Decidido]

Guía para principiantes. **Aprende** ordena los verbos en lecciones de dos (`content/path.json`): 12 en Explorador y 71 en Pro, por niveles. Cada lección tiene tres pasos:

1. **Conoce:** significado, dibujo, audio y un ejemplo.
2. **Conjuga:** tabla por personas y preguntas de presente, pasado y futuro; en Pro, también presente perfecto. Los tiempos se iluminan por turno para guiar la lectura y «Lo tengo» se activa al terminar.
3. **Practica:** elegir el significado, completar una oración y escribir el verbo.

Al terminar, los demás modos se pueden jugar solo con los verbos aprendidos. En Explorador, el botón grande de Inicio va cambiando con cada lección: Aprende, Escribe, Dilo y Juega; después, la lección siguiente. Es una guía: todas las opciones están siempre debajo y no se bloquea ninguna. Si el dispositivo no tiene voz en inglés ni micrófono, se salta Dilo.

Las lecciones no se bloquean: se recomienda la siguiente, pero se puede abrir cualquiera. Quien elige Pro A1 entra primero aquí.

### Página de presentación [Decidido]

Está en `/conoce/`, separada de la app. Solo ella carga el widget; la app sigue sin publicidad ni servicios externos. Perfil enlaza a ella y a los textos legales.

## 6. Pantallas [Propuesto]

1. **Inicio:** gran botón «Jugar», reto diario y racha.
2. **Partida:** pregunta arriba, respuestas abajo, combo y tiempo.
3. **Resultado:** puntos, verbos que suben y verbos que toca repasar, con «Otra» o «Terminar».
4. **Colección:** todos los verbos, con buscador y filtros por tipo, patrón, nivel y dominio. También A-Z y «los que más fallas».
5. **Perfil:** ruta, apodo, avatar, tema, sonido y micrófono.

Ficha de cada verbo: traducción, formas, guía de pronunciación, audio, ejemplos, conjugación por tiempos y botón «Jugar con este verbo».

## 7. Recorrido de una partida [Propuesto]

1. Se pulsa «Jugar» y la partida empieza en menos de dos segundos.
2. Salen unas 10 preguntas: 6 de repaso, 3 de verbos en curso y 1 nueva. Contrarreloj no tiene número fijo, pero mantiene la proporción.
3. Al acertar, suena el verbo y sube el combo.
4. Al fallar, se ve la forma correcta con un ejemplo, y el verbo vuelve a salir poco después.
5. A veces aparece una ronda de voz con puntos extra, que se puede saltar.
6. Al acabar se muestra qué verbos han avanzado.

Un jugador nuevo no tiene repasos: su primera partida se llena con pocos verbos nuevos repetidos.

## 8. Dominio y repaso [Propuesto]

Cada verbo sube de nuevo a bronce, plata y oro. Cuenta acertar en **días distintos**, no repetir muchas veces seguidas.

Valores iniciales, para ajustar con pruebas:

| Dominio | Días distintos con acierto |
|---|---|
| Bronce | 1 |
| Plata | 3 |
| Oro | 5 |

- Próximo repaso tras cada día acertado: 1, 3, 7, 14 y 30 días.
- Un fallo acerca el siguiente repaso al día siguiente, pero no quita la medalla.
- Se registra por verbo y forma, para saber si falla el pasado o el participio.

## 9. Motivación sana

Se incluye [Propuesto]:

- Puntos, combos y récord personal.
- Reto diario que se termina.
- Racha con días de descanso.
- Colección de verbos que suben de medalla.
- Tras unos 15 minutos, la app celebra lo logrado y sugiere parar.

Se evita [Propuesto]: vidas que bloquean el juego, avisos culpabilizadores y partidas sin final claro.

## 10. Voz y pronunciación

### Micrófono [Propuesto]

- Se empieza con el reconocimiento de voz del navegador, configurado en `en-GB`.
- Comprueba si se entendió la palabra; **no analiza cada sonido**. La nota se presenta como «se te entiende».
- No funciona igual en todos los navegadores. Hay que detectar si existe y ofrecer siempre una alternativa sin voz.
- Requiere HTTPS y permiso de micrófono.
- Un servicio especializado que puntúe sonido por sonido tiene coste por uso. Se valora más adelante.

Casos que probar:

- **Read:** base y pasado se escriben igual y suenan distinto. El texto reconocido no los distingue.
- **Palabras que suenan igual,** como *ate/eight* o *read/red*: el navegador puede devolver la otra.
- **Voces infantiles:** el reconocimiento puede fallar más. Ante la duda, no penalizar.

### Audio británico [Propuesto]

- Se usa una voz `en-GB` del dispositivo.
- Si no hay ninguna, se usa otra voz inglesa y se avisa de que el acento no es británico. Sin ninguna voz inglesa, se juega sin audio. [Decidido]

### Variantes

- Se enseñan *got* y *learnt*.
- *Gotten* y *learned* no cuentan como fallo: se explican como variantes.

## 11. Diseño

**Diseño elegido [Decidido]:** «Marcador» (opción C): cifras enormes, esquinas cortadas, tipografías Saira Condensed y Saira, y lima `#D9FF43` como color de acción. Pantallas de referencia: <https://claude.ai/artifact/RXziBBnEFCiDL8MkDbZNTs>

- Una sola acción por pantalla, texto grande y botones al alcance del pulgar.
- Fondo neutro y un color vivo por cada familia de tiempos, el mismo en toda la app [Decidido]. Las variantes, como el continuo, se distinguen con texto:

| Familia | Color |
|---|---|
| Presente | Azul `#35C7FF` |
| Pasado | Rosa `#FF6B86` |
| Futuro | Violeta `#C6A0FF` |
| Perfecto | Verde `#6FE58F` |
| Condicional | Ámbar `#FFC53D` |

- El color nunca es la única pista: va siempre con texto o icono.
- Respuesta inmediata, sonidos cortos y vibración donde el dispositivo lo permita.
- El tema sigue al dispositivo y se puede cambiar a mano.
- La tablet tiene diseño propio que aprovecha el ancho.
- Se respeta la opción del sistema de reducir movimiento.

## 12. Privacidad y menores

> No es asesoramiento legal. Conviene una revisión legal antes de abrir la app al público.

- En España, por debajo de 14 años hace falta el consentimiento de padres o tutores para tratar datos basándose en el consentimiento (LOPDGDD, art. 7).
- Según las fuentes consultadas, el proyecto de ley que lo subía a 16 caducó en octubre de 2026. Podría volver a presentarse.
- Otros países tienen sus propias reglas.

Medidas [Propuesto]:

- Jugar sin cuenta, con apodo y avatar, y progreso guardado en el dispositivo.
- Sin publicidad, chat ni clasificación pública con nombres reales.
- Cuenta opcional más adelante, creada por un adulto y con varios perfiles.
- Micrófono siempre opcional y desactivado al principio.
- Avisar de que el reconocimiento del navegador puede enviar la voz a servidores externos, y pedir permiso a un adulto.
- Verbo Rush no guarda grabaciones de voz.

## 13. Arquitectura

### Principios [Propuesto]

- **Contenido separado del código:** añadir verbos, frases o niveles es editar datos.
- **Modos independientes:** cada juego es un módulo con la misma interfaz.
- **Web instalable (PWA):** se añade a la pantalla de inicio, se actualiza sin tiendas y puede jugarse sin conexión, salvo la voz.
- **Progreso compatible:** datos con número de versión y migraciones. Los identificadores de los verbos no cambian nunca.
- **Textos de interfaz en archivos de idioma,** no escritos dentro del código.
- **Firebase** como candidato para cuentas y sincronización, en la fase 2.

**Framework [Decidido]:** Svelte 5 + Vite + TypeScript, con `vite-plugin-pwa`, Vitest y CSS propio con variables para los temas.

### Carpetas sugeridas

```text
verbo-rush/
├── verbo-rush.md          este documento
├── content/
│   ├── verbs.json         verbos, formas y ejemplos
│   ├── levels.json        niveles y rutas
│   └── i18n/es.json       textos de la interfaz
├── src/
│   ├── core/              repaso, dominio, puntos, racha
│   ├── modes/             un módulo por modo de juego
│   ├── screens/           inicio, partida, resultado, colección, perfil
│   ├── speech/            voz del dispositivo y reconocimiento
│   └── storage/           guardado y migraciones
└── tests/
```

### Ejemplo de verbo

```json
{
  "id": "learn",
  "base": "learn",
  "past": ["learnt"],
  "participle": ["learnt"],
  "variants": { "past": ["learned"], "participle": ["learned"] },
  "thirdPerson": "learns",
  "gerund": "learning",
  "translation": ["aprender"],
  "type": "irregular",
  "pattern": "abb-t",
  "routes": ["explorer", "pro"],
  "examples": [
    {
      "tense": "past-simple",
      "en": "I learnt a new song yesterday.",
      "es": "Ayer aprendí una canción nueva."
    }
  ]
}
```

### Ejemplo de progreso guardado

```json
{
  "schemaVersion": 1,
  "profile": { "nickname": "Leo", "route": "explorer", "theme": "system" },
  "streak": { "days": 4, "restDaysLeft": 1, "lastPlayed": "2026-12-29" },
  "verbs": {
    "learn": {
      "past": {
        "correctDays": 2,
        "lastCorrect": "2026-12-29",
        "nextReview": "2027-01-01",
        "misses": 1
      }
    }
  }
}
```

Las fechas usan el día local del jugador, no UTC. La estructura completa está en `src/core/types.ts`.

## 14. Fases

### Fase 1: prototipo jugable

Objetivo: comprobar si engancha antes de invertir en el resto.

- [x] Elegir framework y crear el proyecto
- [ ] Contenido de los 428 verbos, revisado (escrito en `content/verbs.json`; falta la revisión de una persona que domine el inglés)
- [x] Motor de repaso y dominio, con pruebas
- [x] Guardado en el dispositivo, con versión
- [x] Rutas Explorador y Pro
- [x] Modo Trío
- [x] Modo Contrarreloj
- [x] Modo Dilo en voz alta, con alternativa sin micrófono (falta probarlo con voces reales en móvil)
- [x] Aprende paso a paso, con lecciones de dos verbos
- [x] Modo Quiz
- [x] Modo Escribe
- [x] Página de presentación, con aviso legal, privacidad y cookies
- [x] Reto diario y racha con descansos
- [x] Inicio, Partida, Resultado, Colección y Perfil
- [x] Modo claro y oscuro
- [x] Diseño para móvil y tablet
- [x] Instalable en la pantalla de inicio
- [ ] Prueba con varios niños y adolescentes

**Se da por buena si:**

- La partida empieza en menos de dos segundos tras pulsar «Jugar».
- Se puede jugar entera sin micrófono y sin cuenta.
- Cerrar y abrir la app conserva el progreso.
- Se usa bien en un móvil de 360 px de ancho y en tablet.
- Los jugadores de prueba piden otra partida sin que nadie insista.

### Fase 2: versión completa

- [x] Los cinco niveles, de A1 a C1
- [ ] Caza el error, Línea del tiempo y Jefe final
- [ ] Cuentas creadas por un adulto, con varios perfiles
- [ ] Progreso en varios dispositivos
- [ ] Revisión legal y política de privacidad
- [ ] Publicación abierta

### Fase 3: comunidad

- [ ] Ligas y duelos sin nombres reales
- [ ] Grupos de clase
- [ ] Valorar la puntuación avanzada de pronunciación

### Los 40 verbos de la fase 1 [Propuesto]

Hay 32 irregulares y 8 regulares.

| Patrón | Verbos |
|---|---|
| Las tres formas iguales | cut-cut-cut, put-put-put, read-read-read |
| Pasado y participio en *-ought / -aught* | buy-bought-bought, bring-brought-brought, think-thought-thought, teach-taught-taught, catch-caught-caught |
| Pasado y participio iguales | make-made-made, have-had-had, say-said-said, tell-told-told, find-found-found, sleep-slept-slept, feel-felt-felt, learn-learnt-learnt, get-got-got |
| Vocales *i-a-u* | sing-sang-sung, drink-drank-drunk, swim-swam-swum, begin-began-begun |
| Participio en *-en / -n* | write-wrote-written, speak-spoke-spoken, take-took-taken, give-gave-given, eat-ate-eaten, see-saw-seen |
| Base y participio iguales | come-came-come, run-ran-run |
| Únicos | be-was/were-been, go-went-gone, do-did-done |
| Regulares | play-played, work-worked, watch-watched, want-wanted, study-studied, stop-stopped, like-liked, help-helped |

### Ampliación por nivel de inglés [Decidido]

Una profesora recomendó al menos 206 irregulares y 205 regulares. Hay 428: 213 irregulares y 215 regulares. En Pro se elige nivel: los verbos nuevos salen primero del nivel elegido y también entran los anteriores. El reto diario es igual para quienes comparten ruta y nivel. C1 reúne verbos poco frecuentes o literarios. La clasificación es aproximada y está pendiente de revisar.

| Nivel | Verbos | Cuáles |
|---|---|---|
| A1 | 88 | be, have, do, go, come, eat, drink, sleep, run, swim, sing, read, write, see, make, take, give, learn, play, watch, like, want, help, study, put, buy, think, teach, say, tell, find, feel, get, speak, work, stop, know, meet, sit, drive, wear, live, open, ask, call, clean, close, cook, dance, finish, laugh, listen, look, love, need, paint, rain, smile, start, talk, touch, turn, use, visit, wait, walk, wash, answer, jump, kiss, cry, brush, count, climb, enjoy, hate, change, add, move, phone, shop, thank, point, push, pull, kick, stand, show |
| A2 | 108 | cut, bring, catch, begin, lose, win, pay, send, spend, sell, keep, fly, ride, break, build, choose, forget, grow, hear, hold, hurt, leave, understand, wake, throw, draw, steal, become, travel, arrive, carry, try, decide, invite, plan, drop, chat, prefer, agree, allow, appear, believe, belong, book, camp, collect, compare, complete, continue, copy, cross, deliver, describe, die, discuss, download, earn, end, explore, fail, fill, fix, follow, guess, happen, hope, hurry, imagine, include, introduce, join, lift, mix, offer, order, pack, plant, practise, prepare, pass, promise, receive, relax, remember, rent, repair, repeat, reply, return, save, share, shout, skate, sign, stay, taste, tidy, train, type, wish, worry, cost, mean, lie, ring, shine, light, upset |
| B1 | 100 | fall, lend, lead, blow, beat, burn, dream, shake, hide, bite, freeze, feed, fight, hang, hit, let, shut, set, rise, shoot, smell, spell, spill, avoid, improve, complain, recommend, manage, achieve, borrow, apologise, explain, accept, advise, announce, argue, attack, behave, breathe, cancel, cause, celebrate, connect, control, create, damage, deny, destroy, develop, disappear, discover, encourage, escape, expect, involve, mention, notice, organise, perform, prevent, produce, protect, provide, realise, reduce, refuse, remind, replace, search, solve, succeed, suggest, support, survive, warn, quit, undo, redo, rebuild, rewrite, mistake, misunderstand, oversleep, overeat, overhear, overtake, stink, sting, slide, kneel, knit, sew, leap, reset, repay, misread, misspell, mishear, spit, retell |
| B2 | 92 | bend, bet, bleed, burst, deal, dig, forbid, forgive, overcome, seek, shrink, sink, spread, spin, split, stick, strike, swear, sweep, swing, tear, withdraw, spoil, lean, undergo, ensure, reveal, struggle, persuade, rely, acknowledge, emphasise, abandon, adapt, assume, demand, hesitate, investigate, maintain, neglect, negotiate, postpone, pretend, pursue, reject, resign, resist, threaten, lay, arise, awake, bear, bind, bid, breed, broadcast, cast, cling, creep, flee, fling, foresee, forecast, grind, mislead, mow, oversee, override, outgrow, outdo, outrun, overdo, overthrow, overspend, prove, rethink, saw, shed, sow, speed, spring, strive, swell, tread, unwind, uphold, weave, weep, withhold, withstand, wring, offset |
| C1 | 40 | allocate, alleviate, compel, comply, contemplate, deter, dismantle, endure, enhance, infer, mitigate, refrain, thwart, undermine, thrust, befall, behold, beset, dwell, forgo, foretell, forsake, partake, slay, sling, slit, smite, stride, strew, sublet, undercut, outbid, outshine, overhang, interweave, shear, mislay, underlie, underwrite, hew |

**Verbos de Explorador [Decidido]:** 24, todos de A1; Pro usa todos.

- Irregulares (18): *be, have, do, go, come, eat, drink, sleep, run, swim, sing, read, write, see, make, take, give, learn*.
- Regulares (6): *play, watch, like, want, help, study*.

**Trío en Explorador [Decidido]:** base, pasado y traducción, porque esa ruta no incluye tiempos con participio. Pro completa las tres formas.

## 15. Pendiente de decidir

- [x] Framework de la app: Svelte 5 + Vite + TypeScript + `vite-plugin-pwa` + Vitest, con CSS propio y variables para los temas claro y oscuro
- [x] Dónde se publica: GitHub Pages, en <https://gerardohmx.github.io/verbo-rush/>
- [x] Qué hacer si el dispositivo no tiene voz británica: usar otra voz inglesa y avisar de que el acento no es británico; si no hay ninguna, jugar sin audio
- [x] Qué verbos de los 40 entran en Explorador: 24 (lista en el apartado 14)
- [x] Color de cada tiempo verbal: cinco colores por familia (apartado 11)
- [x] Origen de los dibujos: Fluent Emoji de Microsoft (licencia MIT), incluidos en la app; los 24 verbos de Explorador llevan dibujo en todas las pantallas; en Pro, solo algunos
- [x] Logros: días practicando, racha, verbos aprendidos y medallas, con una imagen que se crea en el dispositivo. El apodo solo sale si se marca. De los días se guarda la cantidad, no cuáles
- [x] Compartir e instalar desde Perfil. Una web no puede desinstalarse sola: se enseñan los pasos de cada dispositivo
- [x] Duelo, solo en Pro: cada persona juega sola, en su dispositivo. Rondas de infinitivo, presente, pasado, futuro, gerundio y participio, con 10, 20, 50 o todos los verbos del nivel. Tres modos: fácil sin tiempo, normal con reloj de toda la prueba y difícil con 5 segundos por pregunta y avance automático. Al final, aciertos por tiempo e imagen para compararse. Un código de seis caracteres repite las mismas preguntas en otro dispositivo, sin servidor; deja de valer si cambia el contenido de los verbos
- [ ] Disponibilidad del nombre: dominio, tiendas de apps y registro de marcas. Una búsqueda web rápida no encontró ninguna app con ese nombre, pero eso no confirma que esté libre

## 16. Referencia: verboseningles.com.mx

<https://www.verboseningles.com.mx/verbos>

Solo se revisó la página del listado, no sus juegos ni las fichas por dentro.

| Ellos | Verbo Rush |
|---|---|
| Orden alfabético | Por patrón, nivel, dominio o fallos, y también A-Z |
| Buscador y pestañas de regulares e irregulares | Lo mismo, más filtros por dominio |
| Fichas con audio, pronunciación y ejemplos | Lo mismo en británico, más micrófono y todos los tiempos |
| Juegos aparte, sin niveles a la vista | «Jugar con este verbo» en cada ficha |
| Anuncios en la lista | Sin publicidad |

Sirve de inspiración. No se copian sus textos, iconos ni audios.

## 17. Fuentes sobre privacidad

- [Ley de protección de menores digitales: qué obliga hoy](https://lndigital.es/proteccion-menores-entornos-digitales-tiendas-online/)
- [Leyes de protección de menores en internet por país](https://www.xoul.me/blog/leyes-menores-internet-por-pais)
- [Proyecto de Ley Orgánica 121/000052, Congreso de los Diputados](https://www.congreso.es/public_oficiales/L15/CONG/BOCG/A/BOCG-15-A-52-1.PDF)
