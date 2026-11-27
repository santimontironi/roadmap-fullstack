// Región 8 · The Full Stack Citadel — proyectos integradores de dificultad creciente.
// Las "etapas" de cada proyecto se guardan como `concepts` para reutilizar la navegación y el progreso.

export default {
  "project-landing": {
    intro: "Tu primer proyecto completo: una landing page profesional para un negocio ficticio del reino. Simple en apariencia, exigente en los detalles.",
    difficulty: 1,
    stack: ["HTML", "CSS", "JavaScript", "Git", "Hosting estático"],
    description: [
      "Vas a construir la página de presentación de \"La Forja del Norte\", una herrería artesanal que quiere mostrar sus productos y recibir consultas. Es el tipo de proyecto que más se pide a quienes empiezan a trabajar como freelance.",
      "El foco está en hacer bien lo básico: HTML semántico, diseño responsive, accesibilidad, rendimiento y un deploy real.",
    ],
    objectives: [
      "Aplicar HTML semántico y accesible en una página real.",
      "Diseñar un layout responsive mobile first con Flexbox y Grid.",
      "Agregar interactividad con JavaScript sin frameworks.",
      "Publicar el sitio con un flujo de trabajo basado en Git.",
    ],
    requirements: [
      "Secciones: cabecera con navegación, hero, productos, sobre nosotros, testimonios, contacto y pie.",
      "Menú que en celular se despliega con un botón accesible (`aria-expanded`).",
      "Formulario de contacto con validación en el navegador y mensaje de confirmación (sin backend).",
      "Diseño adaptable entre 360px y 1440px sin desbordamiento horizontal.",
      "Puntaje de Lighthouse de al menos 90 en rendimiento y accesibilidad.",
    ],
    outcome: [
      "Una landing publicada con URL propia y HTTPS.",
      "Un repositorio con README, capturas e historial de commits claro.",
      "Una pieza lista para tu portfolio.",
    ],
    prerequisites: ["html", "css", "dom", "git"],
    concepts: [
      {
        id: "plan",
        title: "Planificación y contenido",
        summary: "Definir qué va a decir la página antes de diseñarla.",
        body: [
          "Antes de escribir código, definí el contenido de cada sección y su objetivo: ¿qué tiene que entender y hacer el visitante? Una landing existe para que alguien realice una acción (en este caso, enviar una consulta).",
          { steps: ["Escribí los textos de cada sección.", "Elegí una paleta de 3 a 5 colores y dos tipografías.", "Hacé un boceto en papel o en Figma de la versión móvil y de escritorio.", "Creá el repositorio y un README inicial."] },
          { tip: "Usá imágenes con licencia libre (Unsplash, Pexels) y optimizalas antes de usarlas. Una imagen de 4 MB arruina cualquier puntaje de rendimiento." },
        ],
      },
      {
        id: "structure",
        title: "Estructura semántica",
        summary: "El HTML completo antes de aplicar estilos.",
        body: [
          "Escribí todo el HTML sin CSS. Si la página se entiende así, la estructura es correcta. Usá `header`, `nav`, `main`, `section`, `article` y `footer`, con una jerarquía de títulos sin saltos.",
          { code: "<main>\n  <section class=\"hero\" aria-labelledby=\"hero-titulo\">\n    <h1 id=\"hero-titulo\">Acero forjado a mano desde 1987</h1>\n    <p>Herramientas y piezas únicas, hechas para durar generaciones.</p>\n    <a class=\"boton\" href=\"#contacto\">Pedí tu presupuesto</a>\n  </section>\n\n  <section id=\"productos\" aria-labelledby=\"productos-titulo\">\n    <h2 id=\"productos-titulo\">Nuestras piezas</h2>\n    <!-- tarjetas de producto con <article> -->\n  </section>\n</main>", lang: "html" },
          "Validá el HTML en validator.w3.org y recorré la página con la tecla Tab para comprobar el orden del foco.",
        ],
      },
      {
        id: "styles",
        title: "Estilos responsive",
        summary: "Sistema de diseño y layout mobile first.",
        body: [
          "Definí primero las variables CSS (colores, espacios, tipografías) y después los estilos base para celular. Agregá media queries para tablet y escritorio.",
          { code: ":root {\n  --color-fondo: #f6eedb;\n  --color-texto: #22180f;\n  --color-acento: #a8392c;\n  --espacio: clamp(1rem, 3vw, 2rem);\n}\n\n.productos__grilla {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: var(--espacio);\n}", lang: "css" },
          "Cuidá el contraste (mínimo 4.5:1 para texto normal), los estados `:hover` y `:focus-visible`, y respetá `prefers-reduced-motion` en las animaciones.",
        ],
      },
      {
        id: "interaction",
        title: "Interactividad",
        summary: "Menú móvil, formulario y pequeños detalles.",
        body: [
          { code: "const boton = document.querySelector('.menu__boton');\nconst menu = document.querySelector('#menu-principal');\n\nboton.addEventListener('click', () => {\n  const abierto = boton.getAttribute('aria-expanded') === 'true';\n  boton.setAttribute('aria-expanded', String(!abierto));\n  menu.classList.toggle('menu--abierto', !abierto);\n});\n\ndocument.querySelector('#form-contacto').addEventListener('submit', (evento) => {\n  evento.preventDefault();\n  const formulario = evento.currentTarget;\n  if (!formulario.checkValidity()) {\n    formulario.reportValidity();\n    return;\n  }\n  document.querySelector('#mensaje-enviado').hidden = false;\n  formulario.reset();\n});", lang: "js" },
          "El formulario no envía datos a ningún servidor todavía: eso llega en los próximos proyectos. Es importante que el mensaje de confirmación sea anunciado por lectores de pantalla (`role=\"status\"`).",
        ],
      },
      {
        id: "deploy",
        title: "Optimización y publicación",
        summary: "Medir, mejorar y publicar.",
        body: [
          { steps: ["Ejecutá Lighthouse y corregí lo que marque.", "Agregá `width`, `height` y `loading=\"lazy\"` a las imágenes.", "Completá el README con descripción, tecnologías, capturas y el enlace.", "Publicá en un hosting estático conectado a GitHub."] },
          "Al terminar, compartí el enlace con alguien y pedile que lo pruebe en su celular: es la mejor prueba de usabilidad.",
        ],
      },
    ],
    exercises: [
      {
        level: "intermedio",
        title: "Modo oscuro",
        goal: "Agregar un tema alternativo.",
        task: "Implementá un selector de tema claro/oscuro que respete `prefers-color-scheme` y recuerde la elección.",
        requirements: ["Variables CSS por tema.", "Persistencia en `localStorage`.", "Botón accesible con estado anunciado."],
        expected: "El tema se mantiene al recargar y respeta la preferencia del sistema la primera vez.",
        concepts: ["Variables CSS", "localStorage", "Accesibilidad"],
      },
      {
        level: "desafio",
        title: "Galería con filtros",
        goal: "Agregar una sección dinámica.",
        task: "Convertí la sección de productos en una galería generada desde un array con filtros por categoría.",
        requirements: ["Renderizado desde datos.", "Filtros accesibles con botones.", "Transición suave al filtrar."],
        expected: "Una galería interactiva sin dependencias.",
        concepts: ["DOM", "Eventos", "Renderizado"],
      },
    ],
    related: ["html", "css", "dom", "deploy-basics"],
    next: ["project-crud"],
  },

  "project-crud": {
    intro: "Una aplicación CRUD completa en el navegador: crear, leer, actualizar y borrar datos con una interfaz cuidada. El corazón de casi cualquier software de gestión.",
    difficulty: 2,
    stack: ["React", "JavaScript", "CSS", "localStorage", "Vitest"],
    description: [
      "Vas a construir \"El Libro de Misiones\", una aplicación para gestionar misiones con título, descripción, prioridad, fecha límite y estado. Todo el estado vive en el frontend y se guarda en `localStorage`.",
      "Este proyecto consolida React: componentes, estado, formularios con validación, listas filtrables y persistencia.",
    ],
    objectives: [
      "Implementar las cuatro operaciones CRUD con React.",
      "Construir formularios controlados con validación accesible.",
      "Organizar el código en componentes y hooks reutilizables.",
      "Escribir los primeros tests de componentes.",
    ],
    requirements: [
      "Crear, editar, completar y eliminar misiones.",
      "Validación de formulario: título obligatorio (mínimo 3 caracteres) y fecha límite no anterior a hoy.",
      "Filtros por estado y prioridad, y búsqueda por texto.",
      "Confirmación antes de eliminar (con un diálogo propio, no `window.confirm`).",
      "Persistencia en `localStorage` y estado vacío explicativo.",
    ],
    outcome: [
      "Una SPA de React publicada.",
      "Componentes y hooks con responsabilidades claras.",
      "Al menos 5 tests con Testing Library.",
    ],
    prerequisites: ["react", "react-apps"],
    concepts: [
      {
        id: "model",
        title: "Modelo de datos y estructura",
        summary: "Definir la forma de una misión y organizar el proyecto.",
        body: [
          { code: "// Forma de una misión\n{\n  id: 'b3f1…',              // crypto.randomUUID()\n  titulo: 'Reparar el puente del río',\n  descripcion: 'Reemplazar las tablas dañadas',\n  prioridad: 'alta',        // 'baja' | 'media' | 'alta'\n  vence: '2026-04-15',\n  completada: false,\n  creadaEn: '2026-03-01T10:00:00.000Z'\n}", lang: "js" },
          { code: "src/\n├── components/        # MisionItem, FormularioMision, Filtros, DialogoConfirmacion\n├── hooks/             # useMisiones (CRUD + persistencia), useLocalStorage\n├── lib/               # validarMision, filtrarMisiones (funciones puras)\n└── App.jsx", lang: "text" },
        ],
      },
      {
        id: "state",
        title: "Estado y operaciones CRUD",
        summary: "Un hook que concentra toda la lógica.",
        body: [
          { code: "export function useMisiones() {\n  const [misiones, setMisiones] = useLocalStorage('misiones', []);\n\n  const crear = (datos) =>\n    setMisiones((previas) => [...previas, { ...datos, id: crypto.randomUUID(), completada: false, creadaEn: new Date().toISOString() }]);\n\n  const actualizar = (id, cambios) =>\n    setMisiones((previas) => previas.map((m) => (m.id === id ? { ...m, ...cambios } : m)));\n\n  const eliminar = (id) => setMisiones((previas) => previas.filter((m) => m.id !== id));\n\n  return { misiones, crear, actualizar, eliminar };\n}", lang: "jsx", file: "src/hooks/useMisiones.js" },
          "Los componentes reciben las misiones y las funciones por props: no conocen `localStorage`. Cuando en el próximo proyecto los datos vengan de una API, solo cambia este hook.",
        ],
      },
      {
        id: "forms",
        title: "Formulario de alta y edición",
        summary: "Un mismo formulario para crear y editar.",
        body: [
          "El formulario recibe valores iniciales opcionales: vacío para crear, con los datos de la misión para editar. La validación vive en una función pura (`validarMision`) fácil de probar.",
          "Mostrá los errores junto a cada campo con `aria-invalid` y `aria-describedby`, y mové el foco al primer campo con error al enviar.",
        ],
      },
      {
        id: "lists",
        title: "Listado, filtros y búsqueda",
        summary: "Datos derivados sin estado duplicado.",
        body: [
          "Guardá en el estado solo los criterios de filtro, y calculá la lista filtrada durante el render:",
          { code: "const visibles = filtrarMisiones(misiones, { estado, prioridad, busqueda });\n\nexport function filtrarMisiones(misiones, { estado, prioridad, busqueda }) {\n  const texto = busqueda.trim().toLowerCase();\n  return misiones\n    .filter((m) => estado === 'todas' || (estado === 'completadas' ? m.completada : !m.completada))\n    .filter((m) => prioridad === 'todas' || m.prioridad === prioridad)\n    .filter((m) => m.titulo.toLowerCase().includes(texto))\n    .sort((a, b) => a.vence.localeCompare(b.vence));\n}", lang: "js" },
        ],
      },
      {
        id: "tests",
        title: "Tests y publicación",
        summary: "Probar los flujos principales y desplegar.",
        body: [
          "Escribí tests para `validarMision` y `filtrarMisiones` (unitarios) y para el flujo de crear y eliminar una misión (Testing Library). Después publicá la app en un hosting estático.",
          { tip: "Mencioná en el README las decisiones técnicas: por qué guardaste solo los filtros en el estado, cómo organizaste los hooks. Eso demuestra criterio en una entrevista." },
        ],
      },
    ],
    exercises: [
      {
        level: "intermedio",
        title: "Deshacer eliminación",
        goal: "Mejorar la experiencia ante errores del usuario.",
        task: "Al eliminar una misión, mostrá un aviso con un botón \"Deshacer\" durante 5 segundos.",
        requirements: ["La misión se restaura en su posición original.", "El aviso es accesible (`role=\"status\"`)."],
        expected: "Eliminar deja de ser una acción irreversible.",
        concepts: ["Estado", "UX", "Temporizadores"],
      },
      {
        level: "desafio",
        title: "Exportar e importar",
        goal: "Trabajar con archivos en el navegador.",
        task: "Permití exportar las misiones como JSON e importarlas desde un archivo, validando su contenido.",
        requirements: ["Descarga con `Blob` y `URL.createObjectURL`.", "Lectura con `FileReader` o `file.text()`.", "Rechazar archivos con formato inválido."],
        expected: "Los datos se pueden respaldar y restaurar.",
        concepts: ["Archivos", "JSON", "Validación"],
      },
    ],
    related: ["react", "react-apps", "testing"],
    next: ["project-api"],
  },

  "project-api": {
    intro: "Ahora del otro lado: una API REST profesional con Express, validación, arquitectura por capas, base de datos y tests. El backend que tus frontends van a consumir.",
    difficulty: 3,
    stack: ["Node.js", "Express", "PostgreSQL", "Prisma", "Zod", "Vitest", "Supertest"],
    description: [
      "Vas a construir la API de \"El Gremio de Aventureros\": aventureros, misiones y la asignación de misiones a aventureros. Es una API REST completa con base de datos relacional.",
      "El objetivo es que sea profesional en su estructura: capas separadas, validación de entradas, errores consistentes, documentación y tests de integración.",
    ],
    objectives: [
      "Diseñar e implementar endpoints REST coherentes.",
      "Aplicar arquitectura por capas con Express.",
      "Modelar datos relacionales con Prisma y PostgreSQL.",
      "Probar la API con tests de integración.",
    ],
    requirements: [
      "CRUD de aventureros y misiones.",
      "Asignar y desasignar misiones a aventureros (relación muchos a muchos con fecha de asignación).",
      "Filtros, orden y paginación en los listados.",
      "Validación con Zod y respuestas de error uniformes (400, 404, 409, 500).",
      "Configuración por variables de entorno, CORS y Helmet.",
      "Documentación de endpoints en el README y tests con Supertest.",
    ],
    outcome: [
      "Una API funcional con base de datos, lista para conectarse a un frontend.",
      "Migraciones versionadas y un seed de datos de prueba.",
      "Una suite de tests de integración que pasa en CI.",
    ],
    prerequisites: ["express", "prisma", "testing"],
    concepts: [
      {
        id: "design",
        title: "Diseño de la API",
        summary: "Endpoints y contratos antes del código.",
        body: [
          { table: { head: ["Método", "Endpoint", "Descripción"], rows: [
            ["`GET`", "`/api/aventureros?clase=&pagina=&limite=`", "Listar con filtros y paginación"],
            ["`POST`", "`/api/aventureros`", "Crear aventurero"],
            ["`GET`", "`/api/aventureros/:id`", "Detalle con sus misiones"],
            ["`PATCH`", "`/api/aventureros/:id`", "Modificar"],
            ["`DELETE`", "`/api/aventureros/:id`", "Eliminar"],
            ["`POST`", "`/api/misiones/:id/asignaciones`", "Asignar una misión a un aventurero"],
            ["`DELETE`", "`/api/misiones/:id/asignaciones/:aventureroId`", "Quitar la asignación"],
          ] } },
          "Definí también el formato de error y el de las respuestas paginadas: `{ datos: [...], total, pagina, limite }`.",
        ],
      },
      {
        id: "data",
        title: "Modelo de datos con Prisma",
        summary: "Schema, migraciones y seed.",
        body: [
          { code: "model Aventurero {\n  id           Int          @id @default(autoincrement())\n  nombre       String\n  clase        Clase\n  nivel        Int          @default(1)\n  asignaciones Asignacion[]\n}\n\nmodel Mision {\n  id           Int          @id @default(autoincrement())\n  titulo       String       @unique\n  recompensa   Int\n  asignaciones Asignacion[]\n}\n\nmodel Asignacion {\n  aventurero   Aventurero @relation(fields: [aventureroId], references: [id], onDelete: Cascade)\n  aventureroId Int\n  mision       Mision     @relation(fields: [misionId], references: [id], onDelete: Cascade)\n  misionId     Int\n  asignadaEn   DateTime   @default(now())\n\n  @@id([aventureroId, misionId])\n}\n\nenum Clase {\n  GUERRERO\n  ARQUERO\n  MAGO\n}", lang: "prisma" },
          "Levantá PostgreSQL con Docker Compose, generá la migración inicial y escribí un seed con datos realistas.",
        ],
      },
      {
        id: "layers",
        title: "Capas, validación y errores",
        summary: "Routes, controllers, services y repositories.",
        body: [
          "Seguí la estructura de The Backend Lands: rutas con middleware de validación, controladores delgados, servicios con las reglas de negocio y repositorios con Prisma.",
          "Reglas de negocio de ejemplo para el servicio: un aventurero no puede tener más de 3 misiones asignadas a la vez (409), y no se puede asignar dos veces la misma misión.",
          { code: "export async function asignar(misionId, aventureroId) {\n  const activas = await asignacionesRepositorio.contarPorAventurero(aventureroId);\n  if (activas >= 3) throw new HttpError(409, 'El aventurero ya tiene 3 misiones activas');\n  return asignacionesRepositorio.crear({ misionId, aventureroId });\n}", lang: "js" },
        ],
      },
      {
        id: "tests",
        title: "Tests de integración",
        summary: "Probar la API con una base de datos de prueba.",
        body: [
          "Usá una base de datos exclusiva para tests (un segundo servicio en Compose o una variable `DATABASE_URL` distinta), aplicá las migraciones y limpiá las tablas antes de cada test.",
          "Cubrí el caso feliz y los errores de cada endpoint, en especial la regla de las 3 misiones y la validación de datos.",
        ],
      },
      {
        id: "docs",
        title: "Documentación y CI",
        summary: "Que otra persona pueda usar tu API sin preguntarte.",
        body: [
          { steps: ["Documentá cada endpoint en el README con ejemplos de request y response.", "Agregá un `.env.example`.", "Configurá un workflow de GitHub Actions que ejecute los tests con PostgreSQL como servicio.", "Agregá el badge de estado del CI al README."] },
          { tip: "Para una documentación interactiva podés generar un documento OpenAPI y mostrarlo con Swagger UI. Es un plus muy valorado." },
        ],
      },
    ],
    exercises: [
      {
        level: "intermedio",
        title: "Búsqueda por texto",
        goal: "Agregar búsqueda insensible a mayúsculas.",
        task: "Agregá un parámetro `busqueda` que filtre aventureros y misiones por nombre o título.",
        requirements: ["Usar `contains` con `mode: 'insensitive'`.", "Tests de la búsqueda."],
        expected: "Búsquedas que funcionan sin importar mayúsculas.",
        concepts: ["Prisma", "Query params"],
      },
      {
        level: "desafio",
        title: "Estadísticas del gremio",
        goal: "Consultas agregadas.",
        task: "Creá un endpoint `/api/estadisticas` con la cantidad de aventureros por clase, la recompensa total asignada y los 3 aventureros con más misiones.",
        requirements: ["Usar `groupBy` o `_count` de Prisma.", "Una sola respuesta JSON bien estructurada.", "Test de integración."],
        expected: "Un endpoint de reportes eficiente.",
        concepts: ["Agregaciones", "Performance"],
      },
    ],
    related: ["express", "prisma", "testing", "ci-cd"],
    next: ["project-dashboard"],
  },

  "project-dashboard": {
    intro: "Un panel de control que convierte datos en información: métricas, gráficos, tablas y filtros, consumiendo una API real con TanStack Query.",
    difficulty: 4,
    stack: ["React", "TypeScript", "TanStack Query", "React Router", "Librería de gráficos", "Vitest"],
    description: [
      "Vas a construir \"El Observatorio del Reino\", un dashboard que muestra estadísticas de la API del proyecto anterior: aventureros por clase, misiones completadas, recompensas en el tiempo y tablas filtrables.",
      "El desafío está en la experiencia con datos: estados de carga y error, filtros sincronizados con la URL, tablas paginadas y visualizaciones claras.",
    ],
    objectives: [
      "Consumir una API con TanStack Query y TypeScript.",
      "Diseñar una interfaz de datos clara y accesible.",
      "Sincronizar filtros y paginación con la URL.",
      "Elegir el tipo de gráfico adecuado para cada dato.",
    ],
    requirements: [
      "Vista general con tarjetas de métricas (KPIs) y al menos dos gráficos.",
      "Tabla de aventureros con orden, filtros y paginación del lado del servidor.",
      "Filtros reflejados en la URL (`?clase=MAGO&pagina=2`) para poder compartir la vista.",
      "Estados de carga (skeletons), error con reintento y vacío en cada bloque.",
      "Diseño responsive: en celular, las tablas se transforman en tarjetas.",
      "Código en TypeScript estricto, con tipos compartidos para las respuestas de la API.",
    ],
    outcome: [
      "Un dashboard publicado conectado a tu API.",
      "Una base de componentes de datos reutilizables (tarjeta de métrica, tabla, filtros).",
      "Tests de los componentes principales.",
    ],
    prerequisites: ["react-apps", "typescript", "project-api"],
    concepts: [
      {
        id: "information",
        title: "Arquitectura de la información",
        summary: "Qué decisiones tiene que ayudar a tomar el dashboard.",
        body: [
          "Un dashboard no es una colección de gráficos: responde preguntas. Listá las preguntas (\"¿qué clase tiene más aventureros?\", \"¿cómo evolucionaron las recompensas este mes?\") y elegí el formato para cada una.",
          { table: { head: ["Pregunta", "Formato"], rows: [
            ["Un número clave", "Tarjeta de métrica"],
            ["Comparar categorías", "Gráfico de barras"],
            ["Evolución en el tiempo", "Gráfico de líneas"],
            ["Detalle consultable", "Tabla con filtros"],
          ] } },
          { warn: "Evitá los gráficos de torta con muchas categorías y los efectos 3D: dificultan comparar valores." },
        ],
      },
      {
        id: "data-layer",
        title: "Capa de datos tipada",
        summary: "Tipos compartidos y hooks de TanStack Query.",
        body: [
          { code: "export interface Paginado<T> {\n  datos: T[];\n  total: number;\n  pagina: number;\n  limite: number;\n}\n\nexport interface FiltrosAventureros {\n  clase?: 'GUERRERO' | 'ARQUERO' | 'MAGO';\n  pagina: number;\n}\n\nexport function useAventureros(filtros: FiltrosAventureros) {\n  return useQuery({\n    queryKey: ['aventureros', filtros],\n    queryFn: () => obtener<Paginado<Aventurero>>(`/api/aventureros?${new URLSearchParams(aString(filtros))}`),\n    placeholderData: keepPreviousData,   // evita parpadeos al cambiar de página\n  });\n}", lang: "ts" },
        ],
      },
      {
        id: "url-state",
        title: "Filtros en la URL",
        summary: "La URL como fuente de verdad de la vista.",
        body: [
          "Con `useSearchParams` de React Router, los filtros viven en la URL: se pueden compartir, sobreviven a una recarga y el botón \"atrás\" funciona como el usuario espera.",
          { code: "const [parametros, setParametros] = useSearchParams();\nconst filtros = {\n  clase: parametros.get('clase') ?? undefined,\n  pagina: Number(parametros.get('pagina') ?? 1),\n};\n\nconst cambiarClase = (clase) => setParametros((previos) => {\n  const siguientes = new URLSearchParams(previos);\n  clase ? siguientes.set('clase', clase) : siguientes.delete('clase');\n  siguientes.set('pagina', '1');\n  return siguientes;\n});", lang: "jsx" },
        ],
      },
      {
        id: "visualization",
        title: "Visualizaciones y tablas",
        summary: "Gráficos legibles y tablas accesibles.",
        body: [
          "Usá una librería de gráficos para React (por ejemplo, Recharts o Chart.js) y cuidá: títulos claros, ejes con unidades, colores con buen contraste y un texto alternativo o tabla con los mismos datos para lectores de pantalla.",
          "Las tablas usan `<table>` semántico con `<caption>` y `<th scope>`. El orden por columna se indica con `aria-sort`.",
        ],
      },
      {
        id: "states",
        title: "Estados, responsive y tests",
        summary: "Pulir la experiencia en todas las situaciones.",
        body: [
          { list: ["Skeletons con el mismo tamaño que el contenido final (evita saltos de layout).", "Errores por bloque: si falla un gráfico, el resto del dashboard sigue funcionando.", "Tablas que se convierten en tarjetas en pantallas angostas.", "Tests: estados de carga y error simulando la API, y filtros que actualizan la URL."] },
        ],
      },
    ],
    exercises: [
      {
        level: "intermedio",
        title: "Exportar a CSV",
        goal: "Permitir llevarse los datos.",
        task: "Agregá un botón que exporte la tabla filtrada actual como archivo CSV.",
        requirements: ["Respetar los filtros vigentes.", "Escapar correctamente comas y comillas."],
        expected: "Un CSV que se abre correctamente en una planilla de cálculo.",
        concepts: ["Archivos", "Datos"],
      },
      {
        level: "desafio",
        title: "Actualización en vivo",
        goal: "Datos frescos sin recargar.",
        task: "Hacé que las métricas se actualicen automáticamente cada 30 segundos solo mientras la pestaña está visible.",
        requirements: ["Usar `refetchInterval` de TanStack Query.", "Pausar cuando la pestaña no está activa.", "Indicar la hora de la última actualización."],
        expected: "Un dashboard que se mantiene al día sin desperdiciar peticiones.",
        concepts: ["TanStack Query", "Performance"],
      },
    ],
    related: ["react-apps", "typescript", "performance"],
    next: ["project-management"],
  },

  "project-management": {
    intro: "Un sistema de gestión con varias entidades relacionadas, reglas de negocio reales y flujos completos de alta, edición y seguimiento. El tipo de software que usan las empresas todos los días.",
    difficulty: 5,
    stack: ["React", "TypeScript", "Express", "PostgreSQL", "Prisma", "Docker Compose"],
    description: [
      "Vas a construir \"La Intendencia del Reino\", un sistema de gestión de inventario y pedidos para los mercados del reino: productos, proveedores, stock, pedidos con varios ítems y su ciclo de vida (pendiente → preparado → entregado o cancelado).",
      "Es tu primer sistema Full Stack de varias entidades: el foco está en el modelado relacional, las reglas de negocio con transacciones y una interfaz eficiente para uso intensivo.",
    ],
    objectives: [
      "Modelar un dominio con varias entidades y relaciones.",
      "Implementar reglas de negocio consistentes con transacciones.",
      "Construir una interfaz de gestión productiva (tablas, formularios, búsquedas).",
      "Levantar todo el entorno con Docker Compose.",
    ],
    requirements: [
      "Gestión de productos (con categoría y proveedor), proveedores y pedidos.",
      "Un pedido tiene varios ítems; al confirmarlo se descuenta el stock en una transacción.",
      "No se puede confirmar un pedido si algún producto no tiene stock suficiente (409 con detalle).",
      "Cambios de estado válidos únicamente (no se puede entregar un pedido cancelado).",
      "Alertas de productos con stock bajo.",
      "Historial de movimientos de stock.",
      "`docker compose up` levanta frontend, API y base de datos.",
    ],
    outcome: [
      "Un sistema Full Stack completo en local con Docker.",
      "Reglas de negocio probadas con tests.",
      "Un diagrama entidad-relación en la documentación.",
    ],
    prerequisites: ["project-api", "project-dashboard", "docker"],
    concepts: [
      {
        id: "domain",
        title: "Modelado del dominio",
        summary: "Entidades, relaciones y estados.",
        body: [
          "Dibujá primero el diagrama entidad-relación: `Proveedor 1—N Producto`, `Categoria 1—N Producto`, `Pedido 1—N ItemPedido N—1 Producto` y `Producto 1—N MovimientoStock`.",
          "Guardá en cada ítem el **precio al momento del pedido**: si el precio del producto cambia después, los pedidos viejos no deben alterarse.",
          { code: "enum EstadoPedido {\n  PENDIENTE\n  PREPARADO\n  ENTREGADO\n  CANCELADO\n}", lang: "prisma" },
        ],
      },
      {
        id: "rules",
        title: "Reglas de negocio y transacciones",
        summary: "Consistencia garantizada aunque algo falle a mitad de camino.",
        body: [
          { code: "export async function confirmarPedido(pedidoId) {\n  return prisma.$transaction(async (tx) => {\n    const pedido = await tx.pedido.findUniqueOrThrow({ where: { id: pedidoId }, include: { items: true } });\n    if (pedido.estado !== 'PENDIENTE') throw new HttpError(409, 'Solo se pueden confirmar pedidos pendientes');\n\n    for (const item of pedido.items) {\n      const { count } = await tx.producto.updateMany({\n        where: { id: item.productoId, stock: { gte: item.cantidad } },\n        data: { stock: { decrement: item.cantidad } },\n      });\n      if (count === 0) throw new HttpError(409, `Stock insuficiente para el producto ${item.productoId}`);\n      await tx.movimientoStock.create({ data: { productoId: item.productoId, cantidad: -item.cantidad, motivo: `Pedido ${pedidoId}` } });\n    }\n\n    return tx.pedido.update({ where: { id: pedidoId }, data: { estado: 'PREPARADO' } });\n  });\n}", lang: "js" },
          "Si cualquier ítem no tiene stock, se lanza un error y la transacción revierte todos los descuentos anteriores. El `updateMany` con la condición `stock >= cantidad` evita además que dos pedidos simultáneos dejen el stock en negativo.",
          "Definí las transiciones de estado permitidas en un solo lugar (un objeto `{ PENDIENTE: ['PREPARADO', 'CANCELADO'], ... }`) y validalas en el servicio.",
        ],
      },
      {
        id: "ui",
        title: "Interfaz de gestión",
        summary: "Productividad para quien la usa ocho horas por día.",
        body: [
          { list: ["Tablas con búsqueda, filtros y orden.", "Formularios de alta con selects de entidades relacionadas (proveedor, categoría).", "Creación de pedidos con ítems dinámicos (agregar y quitar filas).", "Acciones de estado con confirmación y mensajes claros cuando una regla de negocio lo impide.", "Indicadores visibles de stock bajo."] },
          "Mostrá el mensaje de error que devuelve la API (por ejemplo, \"Stock insuficiente para Escudo de roble\") en lugar de un genérico \"Algo salió mal\".",
        ],
      },
      {
        id: "environment",
        title: "Entorno con Docker Compose",
        summary: "Todo el sistema con un comando.",
        body: [
          "Definí tres servicios (base de datos, API y frontend), con healthcheck en la base, migraciones al iniciar la API y un seed opcional. El README explica cómo levantar el proyecto desde cero en menos de cinco minutos.",
        ],
      },
      {
        id: "quality",
        title: "Tests de reglas de negocio",
        summary: "Las reglas críticas, siempre probadas.",
        body: [
          "Escribí tests de integración para: confirmar un pedido con stock suficiente, rechazar uno sin stock (y verificar que el stock no cambió), transiciones de estado inválidas y alertas de stock bajo.",
          { tip: "El test \"el stock no cambió tras un error\" es el que demuestra que entendés las transacciones. Destacalo en el README." },
        ],
      },
    ],
    exercises: [
      {
        level: "intermedio",
        title: "Reposición automática",
        goal: "Extender las reglas de negocio.",
        task: "Generá un borrador de pedido al proveedor cuando un producto queda por debajo de su stock mínimo.",
        requirements: ["Stock mínimo configurable por producto.", "Un borrador por proveedor agrupando productos."],
        expected: "Borradores de reposición generados automáticamente.",
        concepts: ["Reglas de negocio", "Relaciones"],
      },
      {
        level: "desafio",
        title: "Reporte mensual",
        goal: "Consultas complejas y exportación.",
        task: "Creá un reporte mensual de ventas por categoría y producto, con comparación respecto del mes anterior.",
        requirements: ["Consulta eficiente (agregaciones en la base, no en JavaScript).", "Vista en el frontend con gráfico y tabla.", "Exportación a CSV."],
        expected: "Un reporte útil para la toma de decisiones.",
        concepts: ["SQL", "Agregaciones", "Visualización"],
      },
    ],
    related: ["prisma", "sql-postgres", "docker", "react-apps"],
    next: ["project-fullstack"],
  },

  "project-fullstack": {
    intro: "Una aplicación Full Stack completa, con frontend y backend separados, base de datos, tests, CI/CD y deploy en producción con dominio propio. Todo el reino en un solo proyecto.",
    difficulty: 6,
    stack: ["React", "TypeScript", "Express", "PostgreSQL", "Prisma", "Docker", "GitHub Actions", "Hosting"],
    description: [
      "Vas a construir \"La Gran Biblioteca\", una plataforma para organizar lecturas: libros, autores, listas de lectura, reseñas y estadísticas de progreso. Los datos se obtienen de tu propia API y se complementan con una API pública de libros.",
      "La diferencia con los proyectos anteriores es el ciclo completo: el proyecto termina publicado en producción, con CI/CD, monitoreo básico y documentación de operación.",
    ],
    objectives: [
      "Integrar frontend, backend y base de datos en un producto publicado.",
      "Automatizar verificación y despliegue con CI/CD.",
      "Consumir una API externa desde el backend y cachear sus resultados.",
      "Operar la aplicación en producción.",
    ],
    requirements: [
      "Catálogo de libros con búsqueda, que importa datos desde la API pública de Open Library a través de tu backend.",
      "Listas de lectura con estados (quiero leer, leyendo, leído) y progreso por páginas.",
      "Reseñas con puntuación y estadísticas de lectura por mes.",
      "Monorepo con `frontend/` y `api/`, o dos repositorios bien documentados.",
      "CI que ejecuta lint, tests y build de ambas partes en cada pull request.",
      "Deploy automático: frontend en hosting estático, API en un PaaS o VPS, PostgreSQL administrado.",
      "Dominio propio (o subdominios gratuitos) con HTTPS y endpoint `/health` monitoreado.",
    ],
    outcome: [
      "Una aplicación en producción accesible públicamente.",
      "Pipelines de CI/CD funcionando.",
      "Documentación de arquitectura, instalación y operación.",
    ],
    prerequisites: ["project-management", "ci-cd", "deploy-basics", "domains-https"],
    concepts: [
      {
        id: "architecture",
        title: "Arquitectura del sistema",
        summary: "Decidir cómo se conectan todas las piezas.",
        body: [
          { code: "Usuario ──HTTPS──► Frontend (hosting estático + CDN)\n                       │  fetch con VITE_API_URL\n                       ▼\n                  API Express (PaaS / VPS) ──► PostgreSQL administrado\n                       │\n                       └──► Open Library API (con caché)", lang: "text" },
          "Documentá esta arquitectura en el README con un diagrama y explicá cada decisión: por qué ese hosting, por qué esa base, cómo se configuran los entornos.",
        ],
      },
      {
        id: "external-api",
        title: "Integración con una API externa",
        summary: "Consumir servicios de terceros de forma robusta.",
        body: [
          "El frontend no llama directamente a la API externa: lo hace tu backend. Así podés normalizar los datos, cachear resultados y protegerte de cambios o caídas del servicio externo.",
          { code: "const cache = new Map();\nconst DURACION_MS = 1000 * 60 * 60;   // 1 hora\n\nexport async function buscarLibros(texto) {\n  const clave = texto.trim().toLowerCase();\n  const enCache = cache.get(clave);\n  if (enCache && Date.now() - enCache.guardado < DURACION_MS) return enCache.datos;\n\n  const respuesta = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(clave)}&limit=20`);\n  if (!respuesta.ok) throw new HttpError(502, 'El servicio de libros no está disponible');\n\n  const { docs } = await respuesta.json();\n  const datos = docs.map((libro) => ({\n    clave: libro.key,\n    titulo: libro.title,\n    autores: libro.author_name ?? [],\n    anio: libro.first_publish_year ?? null,\n  }));\n  cache.set(clave, { datos, guardado: Date.now() });\n  return datos;\n}", lang: "js" },
          { tip: "Una caché en memoria se pierde al reiniciar y no se comparte entre instancias. Para este proyecto alcanza; en sistemas más grandes se usa Redis." },
        ],
      },
      {
        id: "pipeline",
        title: "CI/CD de punta a punta",
        summary: "Del pull request a producción sin pasos manuales.",
        body: [
          { steps: ["Pull request → CI ejecuta lint, tests y build del frontend y la API en paralelo.", "Revisión y fusión en `main` (rama protegida).", "El hosting del frontend despliega automáticamente.", "La API se despliega con su comando de build que incluye `prisma migrate deploy`.", "Una verificación del endpoint `/health` confirma que la nueva versión está viva."] },
        ],
      },
      {
        id: "production",
        title: "Producción y operación",
        summary: "Dominio, HTTPS, monitoreo y respaldos.",
        body: [
          { list: ["Dominio o subdominios con HTTPS y redirecciones canónicas.", "CORS limitado al dominio del frontend.", "Monitoreo externo del `/health` con alertas por email.", "Respaldos automáticos de la base (los del proveedor) y una restauración probada.", "Runbook: cómo desplegar, revertir y diagnosticar."] },
        ],
      },
      {
        id: "presentation",
        title: "Presentación del proyecto",
        summary: "Que el proyecto se entienda en dos minutos.",
        body: [
          "Tu README es la portada: descripción en una frase, enlace a la demo, capturas o GIF, tecnologías, arquitectura, cómo ejecutarlo localmente, decisiones técnicas y próximos pasos.",
          { tip: "Grabá un video corto (2 a 3 minutos) recorriendo la aplicación y explicando una decisión técnica interesante. Es una excelente pieza para LinkedIn y entrevistas." },
        ],
      },
    ],
    exercises: [
      {
        level: "intermedio",
        title: "Previews por pull request",
        goal: "Probar cada cambio en un entorno real.",
        task: "Configurá despliegues de preview del frontend para cada pull request, apuntando a una API de staging.",
        requirements: ["URL de preview comentada en el PR.", "Variables de entorno distintas para preview y producción."],
        expected: "Cada PR se puede probar antes de fusionarlo.",
        concepts: ["CI/CD", "Entornos"],
      },
      {
        level: "desafio",
        title: "Rendimiento en producción",
        goal: "Medir y optimizar el sistema publicado.",
        task: "Medí los Core Web Vitals del frontend y los tiempos de la API en producción, y optimizá los dos puntos más lentos.",
        requirements: ["Mediciones antes y después.", "Al menos una optimización de frontend y una de backend.", "Resultados documentados en el README."],
        expected: "Mejoras medibles en la aplicación real.",
        concepts: ["Performance", "Producción"],
      },
    ],
    related: ["deploy-basics", "ci-cd", "production", "project-final"],
    next: ["project-final"],
  },

  "project-final": {
    intro: "El corazón de la ciudadela. Un proyecto propio, de punta a punta, que demuestra todo lo que aprendiste en el reino: tu carta de presentación como desarrollador Full Stack.",
    difficulty: 7,
    stack: ["Elegido por vos, justificado", "Frontend + backend + base de datos", "Testing", "Docker", "CI/CD", "Deploy"],
    description: [
      "El proyecto final integrador lo definís vos: una aplicación que resuelva un problema real que te interese, para una comunidad, un negocio o tu propia vida. Lo importante no es la idea, sino la calidad de la ejecución y tu capacidad de explicar cada decisión.",
      "Ideas de referencia: un sistema de turnos para un consultorio, una plataforma para que un club organice actividades, un gestor de recetas con planificación semanal, un registro de entrenamiento con estadísticas, un marketplace de intercambio de libros en tu ciudad.",
    ],
    objectives: [
      "Llevar una idea propia desde el análisis hasta la producción.",
      "Tomar y justificar decisiones de arquitectura y tecnologías.",
      "Demostrar dominio de frontend, backend, datos, testing, automatización y deploy.",
      "Comunicar el proyecto de forma profesional.",
    ],
    requirements: [
      "Documento de requisitos con usuarios objetivo, funcionalidades y alcance de la primera versión.",
      "Modelo de datos con al menos 5 entidades relacionadas.",
      "Frontend con rutas, formularios validados, estados de carga y error, y diseño responsive y accesible.",
      "API REST en capas con validación, manejo de errores y documentación.",
      "Tests unitarios y de integración de las reglas de negocio críticas.",
      "Entorno local con Docker Compose y pipeline de CI/CD.",
      "Aplicación publicada con HTTPS, monitoreo básico y respaldos.",
      "README profesional, diagrama de arquitectura y video demo.",
    ],
    outcome: [
      "Un proyecto de portfolio completo y publicado.",
      "La experiencia de haber recorrido el ciclo completo de un producto.",
      "Material concreto para entrevistas técnicas: decisiones, problemas resueltos y aprendizajes.",
    ],
    prerequisites: ["project-fullstack"],
    concepts: [
      {
        id: "discovery",
        title: "Descubrimiento y alcance",
        summary: "Definir qué problema resolvés y qué entra en la primera versión.",
        body: [
          "Escribí en una página: el problema, quién lo tiene, cómo lo resuelve hoy y cómo lo va a resolver tu aplicación. Después listá las funcionalidades y separalas en **imprescindibles** (versión 1) y **deseables** (después).",
          { warn: "El error más común es el alcance infinito. Una versión 1 pequeña, terminada y publicada vale mucho más que un proyecto enorme a medio hacer." },
          "Escribí historias de usuario con criterios de aceptación: \"Como socio del club, quiero inscribirme a una actividad para reservar mi lugar. Criterio: no puedo inscribirme si el cupo está completo.\"",
        ],
      },
      {
        id: "design",
        title: "Diseño técnico",
        summary: "Arquitectura, modelo de datos, API e interfaz.",
        body: [
          { list: ["Diagrama entidad-relación y schema de Prisma.", "Lista de endpoints con sus contratos.", "Bocetos de las pantallas principales (móvil y escritorio).", "Elección de tecnologías con una justificación breve por cada una.", "Estrategia de testing: qué vas a probar y con qué."] },
          "Registrá las decisiones importantes en un archivo `docs/decisiones.md` (qué decidiste, qué alternativas consideraste y por qué). En una entrevista, esto vale oro.",
        ],
      },
      {
        id: "build",
        title: "Construcción iterativa",
        summary: "Entregar valor en pasos pequeños y verificables.",
        body: [
          "Organizá el trabajo en issues de GitHub y avanzá en iteraciones cortas. Cada funcionalidad recorre todas las capas (base, API, frontend, tests) antes de pasar a la siguiente: así siempre tenés algo que funciona de punta a punta.",
          { steps: ["Esqueleto: repositorio, Docker Compose, CI y deploy de un \"hola mundo\" desde la primera semana.", "Funcionalidad 1 completa (vertical), con tests.", "Funcionalidad 2, 3… cada una con su PR.", "Pulido: accesibilidad, rendimiento, estados vacíos y errores."] },
          { tip: "Desplegar desde la primera semana elimina la sorpresa del final: los problemas de producción aparecen temprano, cuando son fáciles de resolver." },
        ],
      },
      {
        id: "quality",
        title: "Calidad y producción",
        summary: "Lo que separa un proyecto de práctica de un producto.",
        body: [
          { list: ["Cobertura de tests en las reglas de negocio críticas.", "Lighthouse con buen puntaje en rendimiento y accesibilidad.", "Validación en frontend y backend.", "Errores comprensibles para el usuario.", "Monitoreo del endpoint de salud y respaldos de la base.", "Revisión de seguridad básica: dependencias (`npm audit`), CORS, cabeceras, secretos fuera del repositorio."] },
        ],
      },
      {
        id: "showcase",
        title: "Presentación y defensa",
        summary: "Comunicar tu trabajo como un profesional.",
        body: [
          { list: ["README con demo, capturas, arquitectura, instalación y decisiones.", "Video de 3 minutos: problema, demo y una decisión técnica destacada.", "Publicación en LinkedIn contando qué construiste y qué aprendiste.", "Preparar respuestas para entrevistas: el mayor desafío técnico, qué harías distinto y cómo escalaría el sistema."] },
          "Completar este proyecto significa que recorriste el reino entero: desde cómo funciona una computadora hasta operar una aplicación en producción. Ya sos un desarrollador o desarrolladora Full Stack. El aprendizaje no termina acá: cada proyecto nuevo es un reino por explorar.",
        ],
      },
    ],
    exercises: [
      {
        level: "intermedio",
        title: "Revisión entre pares",
        goal: "Recibir feedback de otra persona desarrolladora.",
        task: "Pedile a otra persona que revise tu código mediante un pull request y respondé cada comentario.",
        requirements: ["Al menos 10 comentarios atendidos.", "Cambios aplicados en commits separados."],
        expected: "Un proyecto mejorado y experiencia real de code review.",
        concepts: ["Colaboración", "Git workflows"],
      },
      {
        level: "desafio",
        title: "Usuarios reales",
        goal: "Validar el producto con personas reales.",
        task: "Conseguí que al menos 3 personas usen tu aplicación y registrá sus observaciones.",
        requirements: ["Observar sin intervenir mientras realizan una tarea.", "Priorizar los problemas encontrados.", "Resolver los dos más importantes."],
        expected: "Un producto validado y una historia concreta para contar en entrevistas.",
        concepts: ["UX", "Iteración", "Producto"],
      },
    ],
    closing: [
      "Llegaste al corazón de The Full Stack Citadel. Mirá hacia atrás: cada edificio del mapa es algo que ahora sabés hacer. El reino seguirá ahí para repasar, y siempre habrá nuevas tierras por descubrir.",
    ],
    related: ["project-fullstack"],
    next: [],
  },
};
