# The Developer Kingdom

**Un roadmap Full Stack convertido en un reino medieval 3D explorable.**

> 🚀 **Recorrelo online:** [kingdom-developer.netlify.app](https://kingdom-developer.netlify.app/), sin instalar nada. También podés ejecutarlo en tu computadora siguiendo [Cómo ejecutarlo](#cómo-ejecutarlo).

The Developer Kingdom transforma el camino para convertirse en desarrollador Full Stack, desde cero, en una isla de fantasía construida con Three.js. Cada región es una etapa del aprendizaje y cada edificio guarda el conocimiento de una tecnología: explicaciones progresivas, ejemplos de código, ejercicios y un sistema de progreso que ilumina el mundo a medida que avanzás.

## Contenido

- [En pocas palabras](#en-pocas-palabras)
- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologías)
- [Desarrollo con IA](#desarrollo-con-ia)
- [Capturas](#capturas)
- [Cómo ejecutarlo](#cómo-ejecutarlo)
- [Controles](#controles)
- [Las ocho regiones](#las-ocho-regiones)
- [Arquitectura](#arquitectura)
- [Decisiones técnicas](#decisiones-técnicas)
- [Desafíos técnicos](#desafíos-técnicos)
- [Rendimiento](#rendimiento)
- [Accesibilidad](#accesibilidad)
- [Verificación](#verificación)
- [Créditos y licencias](#créditos-y-licencias)
- [Autor](#autor)

## En pocas palabras

| | |
|---|---|
| 🗺️ **Explorar** | Un mundo 3D real con 8 regiones y 39 edificios que representan tecnologías y proyectos. |
| 📖 **Aprender** | Un códice por lugar: explicaciones desde cero, ejemplos de código, ejercicios y proyectos integradores. |
| 🏆 **Progresar** | El avance se guarda en el navegador y se ve en el mapa: faros, caminos dorados y regiones conquistadas. |
| 🌙 **Ambientar** | Ciclo día/noche, música épica medieval, efectos de sonido y tres niveles de calidad gráfica, todo configurable. |
| 📱 **Usar en cualquier lado** | Escritorio, tablet y móvil, con teclado, ratón o pantalla táctil. |

## Funcionalidades

- **Mundo 3D real y procedural.** Isla con relieve, montañas nevadas, río con puentes, lago, bahía, bosques instanciados, aldeas, nubes y partículas. Todo se genera en el navegador con un generador determinista: no se descarga ningún modelo ni textura.
- **Un mundo vivo.** Agua con reflejos reales de la isla y oleaje, césped 3D y copas de árboles que se mecen con el viento, flores silvestres, espuma que va y viene en la orilla, aves que planean en círculos y mariposas sobre las praderas.
- **Tres calidades gráficas.** Baja (por defecto, liviana para cualquier equipo), Media y Alta, con sombras más nítidas, resplandor nocturno, oclusión ambiental, vegetación detallada con texturas y un regulador que baja la resolución si los fps caen.
- **39 lugares interactivos** distribuidos en 8 regiones, con 17 tipos de edificio (castillo, biblioteca, molino, faro, puerto con barco vikingo, mina, templo, ciudadela…). Cada lugar lleva un emblema con el **logo oficial** de una tecnología o herramienta relacionada o, si no corresponde un logo, un monograma.
- **Selección en la escena 3D** mediante raycasting: hover con tooltip, resaltado del edificio y clic o toque para abrir su códice.
- **Cámara tipo mapa**: desplazamiento, rotación, zoom hacia el cursor, transiciones suaves entre regiones y lugares, vista general y límites para no perderse.
- **Códice educativo**: un panel amplio con índice de conceptos, contenido progresivo, bloques de código con resaltado de sintaxis y botón de copiar, ejercicios por nivel y navegación entre tecnologías relacionadas sin cerrar el panel.
- **198 conceptos, 110 ejercicios y 7 proyectos integradores** de dificultad creciente, escritos para personas que empiezan desde cero.
- **Progreso persistente** en LocalStorage, por concepto, tecnología, región y total. El mundo lo refleja: anillos de estado, insignias en los emblemas, faros de luz, caminos dorados y monumentos de región.
- **Ciclo día/noche** con transición suave: cielo estrellado con luna, ventanas que se encienden, luciérnagas.
- **Sonido sintetizado** con Web Audio API: un tema épico medieval con tambores de guerra, bajo galopante, cuerdas, metales y violín y efectos al elegir edificios, navegar, abrir el códice y completar tecnologías. No usa archivos de audio.
- **Configuración** (ícono de engranaje) para activar o desactivar la música, los efectos y el modo noche, y elegir la calidad gráfica, guardada en el navegador.
- **Navegación alternativa sin mapa**: el panel de regiones lista todos los lugares y se puede recorrer con el teclado.
- **Responsive**: el códice pasa a pantalla completa con índice deslizable en móviles, el panel de región se vuelve una hoja inferior y los controles se adaptan al tacto.

## Tecnologías

| Área | Tecnologías |
|---|---|
| Base | HTML5 semántico, CSS3 (variables, Grid, Flexbox, media queries), JavaScript ES2022+ con módulos nativos |
| 3D | [Three.js](https://threejs.org) r187 sobre WebGL 2: geometrías procedurales, `InstancedMesh`, sombras, shaders propios (cielo, estrellas y luna) e inyectados con `onBeforeCompile` (viento, aleteo, espuma de la orilla), agua reflectante (addon `Water`), post-procesado (`UnrealBloomPass`, `GTAOPass`), texturas procedurales con `CanvasTexture`, `MapControls`, raycasting |
| Audio | Web Audio API: secuenciador con programación anticipada, osciladores, filtros, envolventes, compresor y reverberación por convolución, sin archivos de audio |
| Persistencia | LocalStorage, con validación de los datos guardados |
| Interfaz | `<dialog>` nativo, Popover API para notificaciones, SVG inline para íconos |
| Recursos | Logos oficiales de [devicon](https://devicon.dev), fuentes Cinzel, Alegreya Sans y JetBrains Mono (locales) |
| Verificación | Chrome headless con WebGL controlado por scripts, y validación del contenido con Node.js |

Sin frameworks, sin bundler y sin dependencias de npm en tiempo de ejecución, tal como exigen las reglas del proyecto (`.claude/rules.md`).

## Desarrollo con IA

El proyecto se desarrolló con **[Claude Code](https://claude.com/claude-code)**, el agente de programación de Anthropic, siguiendo la metodología **Spec Driven Development (SDD)**: primero se escriben las especificaciones y después el código se implementa a partir de ellas. Las especificaciones son la fuente de verdad del proyecto, no la conversación con la IA.

Las especificaciones viven en el repositorio y definen el qué, el cómo y los límites:

- `.claude/context.md`: propósito, público y filosofía educativa (el **qué** y el **por qué**).
- `.claude/spec.md`: stack, arquitectura, estructura de carpetas y skills a utilizar (el **cómo**).
- `.claude/rules.md`: reglas de código, rendimiento, accesibilidad, alcance y verificación (los **límites** y los criterios de aceptación).

`CLAUDE.md` obliga al agente a leer los tres documentos antes de trabajar. El flujo fue:

1. **Especificar.** Se redactaron el contexto, la especificación técnica y las reglas antes de escribir código.
2. **Implementar por etapas.** El desarrollo siguió las etapas definidas (base, mundo 3D, regiones, interacción, experiencia educativa, progreso, optimización y documentación), tomando cada decisión a la luz del spec.
3. **Verificar contra el spec.** Cada funcionalidad se probó en el navegador según los criterios de `rules.md`, sin dar nada por terminado solo por tener interfaz visual.
4. **Mantener el spec vivo.** Cuando una decisión cambió la estructura (Three.js como copia local, contenido dividido por región, audio sintetizado, skills nuevas), primero se actualizó `spec.md` y después se implementó.

### Skills utilizadas

Las *skills* son paquetes de instrucciones especializadas que el agente consulta antes de trabajar en un área concreta.

| Skill | Para qué se usó |
|---|---|
| **threejs-fundamentals** | Estructura del render: import map con `three/addons/`, `setAnimationLoop`, `Timer` en lugar del `Clock` obsoleto y espacio de color. |
| **threejs-performance** | Sombras estáticas congeladas, instancing de vegetación, límite de resolución y evitar desactivar el *frustum culling*. |
| **threejs-interaction** | Raycasting contra zonas de selección invisibles, `MapControls` con amortiguación y eventos de puntero unificados para ratón y tacto. |
| **threejs-lighting** | Configuración de la luz direccional y sus sombras (`PCFShadowMap`, cámara de sombras ajustada a la isla). |
| **UX/UI Pro Max** | Se consultó para el sistema de diseño. Su paleta sugerida (azul genérico tipo SaaS) se descartó por no encajar con la ambientación, pero se aplicó su checklist: contraste, foco visible, objetivos táctiles de 44 px y `prefers-reduced-motion`. |

### Skills evaluadas y no utilizadas

| Skill | Motivo |
|---|---|
| **Scroll-World** | Genera mundos con video pre-renderizado que avanza con el scroll; las reglas exigen un mundo 3D real e interactivo. |
| **Lemo Opuscar** | Produce cortos animados en código; no aporta a una aplicación interactiva. |
| **threejs-loaders** y **threejs-asset-pipeline** | El mundo es procedural: no hay modelos GLTF ni texturas que cargar. |
| **threejs-react-three-fiber** | Depende de React, prohibido por las reglas del proyecto. |

## Capturas

> Capturas en calidad **Alta** (agua reflectante, césped, follaje detallado y sombras de mayor resolución). El reino arranca en calidad Baja; podés cambiarla en Configuración.

| Bienvenida | Región |
|---|---|
| ![Pantalla de bienvenida](docs/screenshots/bienvenida.png) | ![The Web Village con progreso](docs/screenshots/region.png) |

| Códice | Progreso |
|---|---|
| ![Códice con un concepto de CSS](docs/screenshots/codice.png) | ![Panel de progreso](docs/screenshots/progreso.png) |

## Cómo ejecutarlo

No hay nada que instalar ni compilar: es HTML, CSS y JavaScript puro, con Three.js incluido en el repositorio. Solo hace falta un servidor local.

### Requisitos

- Un navegador moderno con **WebGL 2**: Chrome, Edge, Firefox o Safari actualizados.
- **Python 3** o **Node.js**, solo para levantar el servidor local.

### 1. Clonar el repositorio

```bash
git clone https://github.com/santimontironi/roadmap-fullstack.git
cd roadmap-fullstack
```

### 2. Levantar un servidor local

Elegí una de estas opciones, desde la carpeta del proyecto:

| Opción | Comando | Dirección |
|---|---|---|
| Python | `python -m http.server 5173` | `http://localhost:5173` |
| Node.js | `npx serve .` | `http://localhost:3000` |
| VS Code | Extensión **Live Server** → *Open with Live Server* | La abre sola |

### 3. Abrir el reino

Entrá a la dirección en el navegador, esperá a que termine la carga y tocá **Entrar al reino**.

> **¿Por qué no alcanza con abrir `index.html`?** La aplicación usa ES modules, y los navegadores los bloquean cuando la página se abre con doble clic (`file://`). Por eso hace falta servirla por HTTP.

### Si algo no funciona

- **Pantalla en blanco o error de módulos:** la página se abrió como archivo. Usá una de las opciones del paso 2.
- **Aviso de WebGL no disponible:** actualizá el navegador o activá la aceleración por hardware en su configuración.
- **Va lento:** abrí la configuración (⚙️) y elegí la calidad gráfica **Baja**.

## Controles

| Acción | Ratón y teclado | Pantalla táctil |
|---|---|---|
| Desplazarse | Arrastrar · `W` `A` `S` `D` / flechas | Un dedo |
| Rotar | Clic derecho + arrastrar · `Q` `E` | Dos dedos |
| Zoom | Rueda · `+` `−` | Pellizcar |
| Abrir un lugar | Clic en el edificio | Tocar el edificio |
| Vista general | `H` o botón de inicio | Botón de inicio |
| Día / noche | `N` o botón de sol/luna | Botón de sol/luna |
| Música y efectos | Botón de configuración | Botón de configuración |
| Viajar a una región | `1` … `8` o panel de regiones | Panel de regiones |
| Ayuda | `?` | Botón de ayuda |
| Cerrar paneles | `Esc` | Botón de cerrar |

## Las ocho regiones

| # | Región | Contenido |
|---|---|---|
| I | **The Foundations** | Cómo funciona una computadora, Internet y la Web, terminal y CLI, Git y GitHub, lógica de programación, estructuras de datos |
| II | **The Web Village** | HTML, CSS, JavaScript, DOM y eventos, JavaScript asíncrono |
| III | **The Frontend Kingdom** | React, aplicaciones con React (routing, formularios, TanStack Query, estado, arquitectura, testing), TypeScript · Angular y Vue como alternativas |
| IV | **The Backend Lands** | Fundamentos de APIs, Node.js, Express |
| V | **The Database Realm** | Relacional vs NoSQL, SQL y PostgreSQL, MongoDB, ORM y Prisma |
| VI | **The Development Mountains** | Organización del código, testing, Docker, CI/CD y flujos con Git, performance |
| VII | **The Deployment Kingdom** | Hosting, build y deploy, Linux básico, dominios, DNS y HTTPS, producción y mantenimiento |
| VIII | **The Full Stack Citadel** | Landing page, aplicación CRUD, API REST, dashboard, sistema de gestión, Full Stack con base de datos, proyecto final integrador |

Las tecnologías opcionales (Angular y Vue) se marcan como alternativas y no cuentan para el progreso del camino principal.

## Arquitectura

La aplicación está dividida en cuatro áreas independientes, tal como define la especificación del proyecto:

```text
index.html
css/                     estilos por responsabilidad (variables, componentes, mundo, interfaz, códice, responsive)
js/
├── main.js              punto de entrada: conecta datos, progreso, interfaz y mundo
├── world/               mundo 3D (Three.js)
│   ├── world-manager.js   construye la escena y expone una API pequeña a la interfaz
│   ├── renderer.js        renderer WebGL y control adaptativo de resolución
│   ├── scene.js           escena y niebla
│   ├── camera.js          cámara y transiciones suaves
│   ├── controls.js        MapControls + teclado
│   ├── terrain.js         relieve procedural, río, lago, bahía y explanadas
│   ├── environment.js     luces, cielo, agua, nubes, partículas, vegetación y aldeas
│   ├── grass.js           césped 3D con viento y flores (media y alta)
│   ├── foliage.js         árboles, arbustos y rocas detallados (media y alta)
│   ├── fauna.js           aves y mariposas
│   ├── paths.js           caminos, puentes e iluminación por progreso
│   ├── buildings.js       edificios procedurales fusionados en una sola malla
│   ├── regions.js         sitios interactivos, monumentos y etiquetas
│   ├── day-night.js       transición entre los ambientes de día y de noche
│   └── interactions.js    raycasting, hover y selección
├── learning/            sistema educativo
│   ├── roadmap.js         acceso de solo lectura a regiones, tecnologías y conceptos
│   ├── learning-modal.js  el códice
│   ├── content-renderer.js
│   ├── concepts-navigation.js
│   └── code-blocks.js     resaltado de sintaxis y copiado
├── audio/               música épica y efectos sintetizados (Web Audio API)
├── progress/            progreso con LocalStorage (validado al leer)
├── interface/           bienvenida, HUD, regiones, progreso, notificaciones
├── data/                datos puros, sin lógica de renderizado
│   ├── regions.js         regiones y ubicación de cada lugar en el mapa
│   ├── technologies.js    índice del contenido
│   ├── projects.js        proyectos de la ciudadela
│   └── content/           contenido educativo, un archivo por región
├── utils/
└── vendor/three/        copia local de Three.js (r187)
assets/                  logos oficiales, fuentes e íconos
```

Para agregar una tecnología nueva alcanza con sumar su ubicación en `js/data/regions.js` y su contenido en el archivo de su región: el mundo, el códice y el progreso la incorporan automáticamente.

## Decisiones técnicas

- **Sin frameworks ni bundler.** El stack obligatorio es HTML, CSS y JavaScript vanilla. Three.js se incluye como copia local y se resuelve con un import map, así el proyecto funciona sin conexión y con la versión fijada.
- **Mundo procedural en lugar de modelos GLTF.** El terreno, los edificios y la vegetación se generan con geometrías de Three.js y ruido determinista. Esto evita descargar megabytes de modelos y permite que el mundo se adapte a los datos. La calidad Baja conserva una estética low-poly; Media y Alta reemplazan árboles, rocas y terreno por versiones detalladas en las mismas posiciones.
- **Edificios fusionados con color por vértice.** Cada edificio se arma con piezas simples (cajas, cilindros, conos, prismas) que se fusionan en una sola geometría con un solo material. Las ventanas se fusionan en una segunda malla, con un material compartido que se enciende de noche, y solo quedan aparte las piezas animadas (llamas, cristales y aspas): entre 1 y 5 mallas por edificio.
- **Emblemas como texturas de canvas.** Los logos SVG (o los monogramas) se dibujan en un canvas junto con el anillo e insignia de estado, y se usan como sprites que siempre miran a la cámara.
- **Audio sin archivos.** La música y los efectos se sintetizan con osciladores, filtros y una reverberación generada. El contexto de audio se crea con el clic en "Entrar al reino", como exigen los navegadores, y se suspende cuando la pestaña no está visible.
- **Datos separados del renderizado.** El contenido educativo es una estructura de datos (bloques de párrafo, código, listas, tablas, avisos) que el renderizador convierte en HTML.

## Desafíos técnicos

Algunos problemas que hubo que resolver y cómo se resolvieron.

**Un mundo entero sin descargar recursos.** No hay modelos, texturas ni audio en el repositorio: el relieve, los edificios, la vegetación y las texturas de corteza, hojas, roca, terreno y oleaje se generan al cargar con ruido fractal determinista. Las texturas usan una variante del ruido que se repite sin costuras, así se pueden repetir sin que se note el borde. El mundo es idéntico en cada carga.

**Una banda sonora sin archivos.** La música es un tema compuesto, escrito en una notación compacta (`"D5:2 A4 D5 E5 F5:2 E5"`) y tocado por un secuenciador propio sobre Web Audio API. Como `setInterval` se atrasa, el secuenciador programa las notas con unas décimas de segundo de anticipación sobre el reloj del audio, y el ritmo queda exacto. Tambores, bajo, cuerdas, metales y violín son osciladores con filtros y envolventes, unidos por un compresor.

**Animar cientos de miles de hojas sin recorrerlas.** El césped, las copas de los árboles y las alas de las aves se mueven inyectando código en los shaders de Three.js con `onBeforeCompile`. Cada instancia calcula su balanceo en la GPU a partir de su posición en el mundo, así las ráfagas recorren la isla de forma coherente y la CPU no actualiza nada.

**Tres calidades gráficas sin duplicar la escena.** Cada módulo del mundo ajusta su propio detalle (agua, césped, terreno y fauna con `setQuality(level)`; la vegetación con `setHighDetail(enabled)`) y crea su versión detallada recién la primera vez que se la pide. La vegetación detallada comparte las matrices de instancia de la simple: es el mismo bosque con otra geometría. El post-procesado también se crea a demanda, y un regulador baja la resolución si los fps caen por debajo de unos 45.

**Reflejos reales sin pagar dos veces el césped.** El agua de Media y Alta vuelve a dibujar la escena desde una cámara espejada. El césped vive en una capa que esa cámara no ve, así el reflejo muestra la isla, los árboles y el cielo sin procesar otra vez cientos de miles de hojas.

**Oclusión ambiental sin manchas.** `GTAOPass` dibuja la escena con su propio material, que no conoce la transparencia ni el viento: el agua y los emblemas dejaban sombras falsas y el césped quedaba desfasado. Una subclase oculta durante ese pase los objetos transparentes y los animados por shader.

**Noche sin recalcular sombras.** Las sombras se dibujan una vez y quedan congeladas hasta que se cambia la calidad gráfica. Para que sigan valiendo de noche, la luna ocupa la misma dirección que el sol y solo cambian colores, intensidades y el brillo de un material de ventanas compartido.

**Progreso sin estados contradictorios.** El estado de cada tecnología se guarda junto al de sus conceptos y ambos se sincronizan en cada cambio. Marcar una tecnología como completada completa sus conceptos, y completar todos los conceptos completa la tecnología, así el mapa, el HUD y el códice nunca se contradicen.

## Rendimiento

- `InstancedMesh` para árboles, rocas, arbustos, cabañas, césped, flores, aves y mariposas (unas 47.000 instancias en calidad Alta, con más de 230.000 hojas de césped, en pocas draw calls).
- El viento del césped y de los árboles y el aleteo de los animales se calculan en la GPU: solo se actualizan por CPU las ~120 matrices de los animales.
- El césped vive en una capa propia de la cámara: el reflejo del agua y el raycasting no lo procesan.
- Una sola luz direccional con sombras **estáticas**: el mapa de sombras se dibuja una vez, se congela y solo se vuelve a dibujar al cambiar la calidad gráfica.
- **Tres niveles de calidad gráfica.** Baja (por defecto en escritorio y móvil) dibuja directo y limita la resolución a 1.5×. Media suma sombras más finas, resplandor nocturno, agua con reflejos reales, césped 3D cercano, árboles, arbustos y rocas detallados con texturas y viento, terreno con textura de detalle y aves. Alta suma oclusión ambiental, sombras más nítidas, reflejos de mayor resolución, césped con flores en toda la isla, espuma y arena mojada en la costa y mariposas. Todo se crea recién al elegir esa calidad.
- **Ajuste automático de resolución** en todas las calidades si el promedio cae por debajo de unos 45 fps.
- El render se **pausa** mientras el códice está abierto.
- El hover se resuelve una vez por cuadro contra zonas de selección invisibles y simples.
- Geometrías y materiales compartidos, y liberación de las geometrías temporales tras fusionarlas.
- Sin `backdrop-filter` sobre el canvas mientras se explora, porque el desenfoque se recalcularía en cada cuadro. Solo lo usa el fondo del códice, con el render pausado.

## Accesibilidad

- HTML semántico, `lang="es"`, títulos jerárquicos y etiquetas en todos los controles.
- Diálogos nativos (`<dialog>`) con cierre por `Esc` y botón visible; el foco vuelve al elemento de origen.
- Foco visible en todos los elementos interactivos y navegación completa por teclado en paneles.
- Los estados de aprendizaje no dependen solo del color: siempre van con texto o ícono.
- Navegación alternativa al mapa 3D desde el panel de regiones.
- `prefers-reduced-motion` desactiva animaciones y transiciones de cámara.
- Contraste alto en la lectura: tinta oscura sobre pergamino.

## Verificación

Lo siguiente se verificó en Chrome (headless, con WebGL) a 1440×900 y 390×844:

- Carga sin errores de consola, renderizado del mundo completo y de las 8 regiones.
- Selección de edificios con clic real sobre el canvas (raycasting) y apertura del códice.
- Navegación entre conceptos, ejercicios y tecnologías, y botón de copiar código.
- Cambios de estado de conceptos y tecnologías, actualización inmediata del HUD, del panel de regiones y del mundo.
- Persistencia al recargar y descarte de datos inválidos guardados en LocalStorage.
- Atajos de teclado (`H`, `N`, `1`–`8`, `Esc`).
- Modo noche, configuración de sonido y persistencia de preferencias al recargar; el audio se inicia con el clic de entrada y la música deja de generar notas al desactivarla.
- Diseño móvil: códice a pantalla completa, índice deslizable y sin desbordamiento horizontal.
- Validación automática del contenido: todas las referencias entre tecnologías existen y los 248 bloques de código se resaltan sin perder texto.

Las mejoras gráficas de Media y Alta (agua reflectante, césped, vegetación detallada, fauna, orilla) y la música nueva se validaron con pruebas en Node.js: las geometrías se construyen sin valores inválidos, los cambios entre calidades funcionan y el secuenciador recorre el tema completo. Además, la calidad Alta se ejecutó en Chrome headless sobre el sitio publicado (de ahí salen las capturas) y la música se renderizó en Chrome headless para medir su volumen, sin errores de consola. Quedan pendientes una revisión visual completa de Media y Alta y escuchar la música de oído.

## Créditos y licencias

- [Three.js](https://threejs.org) — MIT (`js/vendor/three/LICENSE`).
- Logos de tecnologías: [devicon](https://devicon.dev) — MIT (`assets/logos/LICENSE-devicon`). Las marcas pertenecen a sus respectivos dueños. El logo de React usa el azul de react.dev (`#087EA4`) en lugar del celeste original para que se lea sobre el pergamino de los emblemas.
- Fuentes: [Cinzel](https://github.com/NDISCOVER/Cinzel), [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) y [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) — SIL Open Font License (`assets/fonts/`).
- Escudo, edificios, terreno y diseño de interfaz: originales de este proyecto.

## Autor

Desarrollado por **Santiago Montironi**.

<a href="https://santiago-montironi.vercel.app/" target="_blank" rel="noopener noreferrer">
  <img src="https://img.shields.io/badge/Ver_portfolio-c9a24a?style=for-the-badge&logoColor=white" alt="Ver portfolio de Santiago Montironi">
</a>
