# THE DEVELOPER KINGDOM — ESPECIFICACIÓN TÉCNICA

## 1. Objetivo del documento

Este documento define las especificaciones técnicas, tecnologías, arquitectura, estructura de archivos, funcionalidades, estrategia de renderizado, gestión de datos, interacciones y criterios de implementación de The Developer Kingdom.

Todas las decisiones técnicas deben respetar esta especificación, salvo que se detecte una limitación técnica importante que justifique proponer una modificación.

## 2. Stack tecnológico

### Tecnologías principales

- HTML5: estructura de la aplicación.
- CSS3: estilos, interfaz, animaciones y responsive design.
- JavaScript vanilla ES6+: lógica, interacciones, gestión de estados y funcionalidades.
- Three.js: renderizado y construcción del mundo 3D.
- WebGL: renderizado gráfico acelerado por GPU.
- LocalStorage: persistencia local del progreso del usuario.

### Tecnologías y recursos complementarios

Se podrán utilizar herramientas adicionales cuando sean estrictamente necesarias para mejorar la experiencia o resolver una funcionalidad.

Para modelos tridimensionales:

- GLTF.
- GLB.

Para iconografía y logos:

- Logos oficiales en SVG cuando sea posible.
- Imágenes optimizadas cuando corresponda.
- Iconos complementarios únicamente si aportan valor.

Para iluminación, materiales y renderizado:

- Three.js.
- Materiales estándar o PBR.
- Texturas optimizadas.
- Técnicas de renderizado eficientes.

No utilizar frameworks de aplicación.

## 3. Uso de plugins y skills

Antes de implementar funcionalidades relacionadas, consultar las instrucciones y capacidades de las herramientas disponibles.

### Scroll-World

Utilizar para complementar la construcción del mundo explorable, sus mecánicas, regiones, conexiones, interacción y experiencia de navegación.

### UX/UI Pro Max

Utilizar para definir y optimizar la experiencia visual, el diseño, la interfaz, la jerarquía, los componentes, la accesibilidad y el responsive design.

### Lemo Opuscar

Utilizar como herramienta complementaria, aprovechando sus capacidades reales según las instrucciones disponibles.

### Skills de Three.js

Ubicadas en `~/.agents/skills/`. Antes de implementar cada parte del mundo 3D, leer el `SKILL.md` de la skill correspondiente y aplicar sus recomendaciones dentro del stack vanilla del proyecto.

| Skill | Usar para |
|---|---|
| `threejs-fundamentals` | Escena, cámara, renderer, loop de render, resize y estructura base. |
| `threejs-geometry` | Terreno, edificios, caminos, vegetación, BufferGeometry e InstancedMesh. |
| `threejs-materials` | Materiales estándar/PBR, reutilización y configuración de materiales. |
| `threejs-textures` | Texturas (incluidas CanvasTexture para logos y carteles), filtrado, color space y optimización. |
| `threejs-lighting` | Iluminación ambiental, luz direccional, sombras y su costo. |
| `threejs-shaders` | Agua, cielo, niebla o efectos puntuales que requieran shaders propios. |
| `threejs-animation` | Animaciones de objetos, transiciones de cámara y feedback de interacción. |
| `threejs-interaction` | Raycasting, hover, selección, controles de cámara y eventos de puntero/táctiles. |
| `threejs-loaders` | Carga de modelos GLTF/GLB y texturas, con manejo de errores. |
| `threejs-asset-pipeline` | Preparación y optimización de modelos y texturas antes de incorporarlos. |
| `threejs-postprocessing` | Post-procesado solo si aporta valor real y no compromete el rendimiento. |
| `threejs-performance` | Draw calls, instancing, LOD, culling, sombras, resolución y liberación de recursos. |

**No utilizar `threejs-react-three-fiber`**: depende de React, que está prohibido por `rules.md`.

### Anatomy

Ubicada en `~/.agents/skills/anatomy`. Construye figuras SVG isométricas, detalladas e interactivas que explican un concepto técnico como un objeto físico real (la máquina *es* la explicación).

Utilizar para las **figuras explicativas del panel educativo** en conceptos donde una ilustración aporta comprensión real (por ejemplo: cliente-servidor, Event Loop, Box Model, contenedores Docker, pipeline de CI/CD).

- Las figuras se generan en tiempo de desarrollo con un script Node (`build.mjs`) usando el kit de la skill (`kit/iso-kit.mjs`), siguiendo el camino "Standalone / non-React" de su `SKILL.md`.
- El resultado (SVG estático, o HTML con su script de movimiento) se guarda en `assets/figures/` y el panel educativo lo referencia desde los datos del concepto (`figure`). La app no depende de Node en tiempo de ejecución.
- Cumplir el workflow de la skill: tamaño "Figure" (40–80 piezas), verdad primero, objeto real, lista de piezas, verificación con sus scripts.
- Mantener la paleta del proyecto (tonos pergamino/tinta) adaptando el tema claro u oscuro del kit.
- Una figura es opcional por concepto: si no existe, el panel se renderiza igual sin ella.

Las herramientas no deben reemplazar las decisiones arquitectónicas, el código funcional ni la verificación del resultado.

## 4. Arquitectura general

La aplicación debe estar dividida en cuatro áreas principales.

### A. Mundo 3D

Responsable de:

- Inicializar Three.js.
- Crear la escena.
- Configurar la cámara.
- Configurar el renderer.
- Construir el terreno.
- Generar las regiones.
- Renderizar edificios.
- Renderizar caminos.
- Renderizar elementos ambientales.
- Gestionar la interacción con objetos.
- Gestionar selección de ubicaciones.
- Gestionar la cámara y navegación.
- Optimizar renderizado.

### B. Interfaz de usuario

Responsable de:

- Pantalla de bienvenida.
- Paneles.
- Modal educativo.
- Navegación.
- Barra de progreso.
- Paneles de información.
- Indicadores de estado.
- Interacciones HTML.
- Responsive design.

### C. Sistema educativo

Responsable de:

- Datos del roadmap.
- Regiones.
- Tecnologías.
- Conceptos.
- Ejemplos de código.
- Ejercicios.
- Relaciones entre conocimientos.
- Navegación educativa.

### D. Sistema de progreso

Responsable de:

- Estado de aprendizaje.
- Progreso de conceptos.
- Progreso de tecnologías.
- Progreso por regiones.
- Persistencia mediante LocalStorage.
- Restauración del estado.

## 5. Estructura de carpetas

Utilizar la siguiente estructura como base:

```text
the-developer-kingdom/
│
├── index.html
│
├── css/
│   ├── main.css
│   ├── reset.css
│   ├── variables.css
│   ├── world.css
│   ├── interface.css
│   ├── modal.css
│   ├── components.css
│   └── responsive.css
│
├── js/
│   ├── main.js
│   │
│   ├── world/
│   │   ├── scene.js
│   │   ├── renderer.js
│   │   ├── camera.js
│   │   ├── controls.js
│   │   ├── terrain.js
│   │   ├── environment.js
│   │   ├── grass.js           # césped 3D instanciado (solo calidad alta)
│   │   ├── buildings.js
│   │   ├── paths.js
│   │   ├── regions.js
│   │   ├── interactions.js
│   │   └── world-manager.js
│   │
│   ├── learning/
│   │   ├── roadmap.js
│   │   ├── learning-modal.js
│   │   ├── content-renderer.js
│   │   ├── concepts-navigation.js
│   │   └── code-blocks.js
│   │
│   ├── progress/
│   │   ├── progress-manager.js
│   │   └── progress-storage.js
│   │
│   ├── interface/
│   │   ├── ui-manager.js
│   │   ├── navigation.js
│   │   ├── region-panel.js
│   │   ├── progress-panel.js
│   │   └── notifications.js
│   │
│   ├── data/
│   │   ├── regions.js
│   │   ├── technologies.js    # índice: reúne el contenido de cada región
│   │   ├── projects.js
│   │   └── content/           # contenido educativo, un archivo por región
│   │       ├── foundations.js
│   │       ├── web-village.js
│   │       └── ...
│   │
│   ├── audio/
│   │   ├── audio-manager.js   # contexto de audio, efectos y volúmenes
│   │   └── music.js           # tema épico medieval sintetizado (tambores, bajo, cuerdas, metales, violín)
│   │
│   ├── utils/
│   │   ├── settings-store.js  # preferencias (música, efectos, modo noche)
│   │   ├── helpers.js
│   │   ├── dom.js
│   │   └── resource-manager.js
│   │
│   └── vendor/
│       └── three/                 # copia local de Three.js (sin CDN)
│           ├── three.module.js
│           ├── three.core.js
│           ├── LICENSE
│           └── addons/controls/   # OrbitControls / MapControls
│
├── assets/
│   ├── models/
│   │   ├── environment/
│   │   ├── buildings/
│   │   ├── vegetation/
│   │   └── props/
│   │
│   ├── textures/
│   │   ├── terrain/
│   │   ├── buildings/
│   │   └── environment/
│   │
│   ├── logos/
│   │   ├── html/
│   │   ├── css/
│   │   ├── javascript/
│   │   ├── react/
│   │   ├── typescript/
│   │   ├── node/
│   │   ├── databases/
│   │   └── tools/
│   │
│   ├── figures/       # figuras isométricas generadas con Anatomy
│   ├── icons/
│   ├── fonts/
│   └── audio/
│
└── README.md

### Notas sobre la estructura

- **Three.js se incluye como copia local** en `js/vendor/three/` y se resuelve mediante un import map en `index.html` (`"three"` y `"three/addons/"`). No se usa CDN ni bundler.
- **El contenido educativo se divide por región** en `js/data/content/` para evitar archivos gigantes. Cada tecnología contiene sus propios conceptos, por lo que no existe un `concepts.js` separado.
- **Los logos oficiales** provienen de [devicon](https://devicon.dev) (licencia MIT, incluida en `assets/logos/LICENSE-devicon`).
- Las carpetas de `assets/` sin contenido (modelos, texturas, audio) se crean recién cuando se incorpore un recurso real. El mundo se construye de forma procedural con geometrías de Three.js.
- La aplicación usa ES modules, por lo que debe servirse por HTTP (no funciona abriendo `index.html` con `file://`).
- `docs/screenshots/` contiene las capturas que usa el README (no las carga la aplicación).
- El audio (música y efectos) se sintetiza con Web Audio API en `js/audio/`: no hay archivos en `assets/audio/`. Las preferencias de sonido y ambiente se guardan en LocalStorage con una clave propia, separada del progreso.
- `js/world/day-night.js` controla el ciclo día/noche; `js/interface/settings-panel.js` el diálogo de configuración.
- **Calidad gráfica** (diálogo de configuración, se guarda con las demás preferencias; por defecto `low`). La define `js/world/renderer.js`:
  - **Baja:** render directo, sombras 2048 px, resolución hasta 1.5×.
  - **Media:** sombras 4096 px y resplandor (`UnrealBloomPass`) que de noche hace brillar las ventanas; resolución hasta 2×.
  - **Alta:** suma oclusión ambiental (`GTAOPass`, solo con geometría opaca) y resolución hasta 2.5×. Además (desde `world-manager.js`): agua con reflejos reales de la isla y oleaje animado (addon `Water`), césped 3D instanciado que se mece con el viento y se desvanece con la distancia (`grass.js`, en una capa que el reflejo y los rayos de selección no ven), y terreno con sombreado suave y textura de detalle procedural.
  - El post-procesado se crea recién al elegir media o alta. El regulador de cuadros sigue bajando la resolución si los fps caen.
  - Los pases de post-procesado de Three.js están copiados en `js/vendor/three/addons/` (`postprocessing/`, `shaders/`, `math/`, `objects/Water.js`).
