// Regiones del reino y ubicación de cada lugar en el mapa.
// Coordenadas en unidades del mundo: x = este, z = sur. El contenido educativo vive en ./content/.

const LOGOS = "assets/logos";

export const REGIONS = [
  {
    id: "foundations",
    order: 1,
    name: "The Foundations",
    subtitle: "Los cimientos de todo desarrollador",
    description:
      "Una pradera junto al mar donde empieza el viaje. Aquí se aprende qué es una computadora, cómo viaja la información por Internet, a usar la terminal y Git, y a pensar como programador.",
    hub: [10, 148],
    color: "#8fb35a",
  },
  {
    id: "web-village",
    order: 2,
    name: "The Web Village",
    subtitle: "Donde se construyen las primeras páginas",
    description:
      "Una aldea a orillas del río. Sus artesanos dominan los tres oficios de la web: HTML da estructura, CSS da forma y estilo, JavaScript da vida e interacción.",
    hub: [-95, 96],
    color: "#e3a64a",
  },
  {
    id: "frontend",
    order: 3,
    name: "The Frontend Kingdom",
    subtitle: "Interfaces modernas con React y TypeScript",
    description:
      "Un castillo sobre la colina occidental. React gobierna este reino: componentes, estado y hooks. TypeScript custodia sus murallas con tipos. Angular y Vue son reinos vecinos que vale la pena conocer.",
    hub: [-126, 22],
    color: "#4fa3c7",
  },
  {
    id: "backend",
    order: 4,
    name: "The Backend Lands",
    subtitle: "Servidores, APIs y lógica de negocio",
    description:
      "Tierras de piedra y fuego en el corazón de la isla. Aquí se forjan servidores con Node.js y Express, y se aprende el idioma que hablan las aplicaciones entre sí: HTTP y las APIs REST.",
    hub: [-22, 14],
    color: "#c8643c",
  },
  {
    id: "database",
    order: 5,
    name: "The Database Realm",
    subtitle: "Guardar, consultar y modelar datos",
    description:
      "Un reino a orillas del lago donde se custodia la memoria del mundo. Bases relacionales con SQL y PostgreSQL, documentos con MongoDB y el puente entre código y datos: Prisma.",
    hub: [92, 72],
    color: "#3fb1a3",
  },
  {
    id: "mountains",
    order: 6,
    name: "The Development Mountains",
    subtitle: "Oficio profesional: orden, pruebas y automatización",
    description:
      "Montañas exigentes donde se templa el oficio. Organizar el código, probarlo, empaquetarlo en contenedores, automatizar su integración y hacerlo rápido.",
    hub: [112, -38],
    color: "#9aa3b5",
  },
  {
    id: "deployment",
    order: 7,
    name: "The Deployment Kingdom",
    subtitle: "Del puerto local al mundo entero",
    description:
      "Un puerto en la costa norte desde donde zarpan las aplicaciones. Hosting, builds, dominios, HTTPS, Linux y todo lo necesario para publicar y mantener software en producción.",
    hub: [34, -126],
    color: "#5d7fd6",
  },
  {
    id: "citadel",
    order: 8,
    name: "The Full Stack Citadel",
    subtitle: "Donde todo el conocimiento se une",
    description:
      "La ciudadela sobre la meseta del noroeste. Sus torres son proyectos de dificultad creciente que integran frontend, backend, bases de datos, testing y deploy. En el centro, el proyecto final.",
    hub: [-72, -116],
    color: "#d9b44a",
  },
];

// kind: tipo de edificio procedural (ver world/buildings.js). rotation en radianes.
// optional: alternativa fuera del camino principal. mark: monograma si no hay logo oficial.
export const LOCATIONS = [
  // 1 · The Foundations
  { id: "computing", region: "foundations", name: "Cómo funciona una computadora", kind: "stones", position: [-10, 172], mark: "01" },
  { id: "internet", region: "foundations", name: "Internet y la Web", kind: "beacon", position: [30, 170], mark: "www" },
  { id: "terminal", region: "foundations", name: "Terminal y CLI", kind: "forge", position: [42, 140], rotation: -0.6, logo: `${LOGOS}/tools/bash.svg` },
  { id: "git", region: "foundations", name: "Git y GitHub", kind: "hall", position: [-20, 132], rotation: 0.4, logo: `${LOGOS}/tools/git.svg` },
  { id: "logic", region: "foundations", name: "Lógica de programación", kind: "library", position: [14, 116], mark: "if" },
  { id: "data-structures", region: "foundations", name: "Estructuras de datos básicas", kind: "tower", position: [-28, 160], mark: "[ ]" },

  // 2 · The Web Village
  { id: "html", region: "web-village", name: "HTML", kind: "hall", position: [-74, 74], rotation: -0.3, logo: `${LOGOS}/html/html5.svg` },
  { id: "css", region: "web-village", name: "CSS", kind: "hall", position: [-117, 74], rotation: 0.35, logo: `${LOGOS}/css/css3.svg` },
  { id: "javascript", region: "web-village", name: "JavaScript", kind: "library", position: [-98, 120], logo: `${LOGOS}/javascript/javascript.svg` },
  { id: "dom", region: "web-village", name: "DOM y eventos", kind: "tower", position: [-124, 104], logo: `${LOGOS}/javascript/javascript.svg` },
  { id: "async-js", region: "web-village", name: "JavaScript asíncrono", kind: "mill", position: [-70, 108], logo: `${LOGOS}/javascript/javascript.svg` },

  // 3 · The Frontend Kingdom
  { id: "react", region: "frontend", name: "React", kind: "castle", position: [-146, -10], logo: `${LOGOS}/react/react.svg` },
  { id: "react-apps", region: "frontend", name: "Aplicaciones con React", kind: "hall", position: [-104, 4], rotation: 1.2, logo: `${LOGOS}/react/react.svg` },
  { id: "typescript", region: "frontend", name: "TypeScript", kind: "tower", position: [-160, 36], logo: `${LOGOS}/typescript/typescript.svg` },
  { id: "angular", region: "frontend", name: "Angular", kind: "tower", position: [-178, 6], optional: true, logo: `${LOGOS}/react/angular.svg` },
  { id: "vue", region: "frontend", name: "Vue", kind: "tower", position: [-120, -42], optional: true, logo: `${LOGOS}/react/vue.svg` },

  // 4 · The Backend Lands
  { id: "http-apis", region: "backend", name: "Fundamentos de APIs", kind: "gate", position: [-4, 34], rotation: 0.5, logo: `${LOGOS}/tools/json.svg` },
  { id: "nodejs", region: "backend", name: "Node.js", kind: "forge", position: [-46, -6], rotation: 0.9, logo: `${LOGOS}/node/nodejs.svg` },
  { id: "express", region: "backend", name: "Express", kind: "fortress", position: [-8, -16], logo: `${LOGOS}/node/express.svg` },

  // 5 · The Database Realm
  { id: "databases-intro", region: "database", name: "Bases de datos: relacional vs NoSQL", kind: "well", position: [76, 94], mark: "DB" },
  { id: "sql-postgres", region: "database", name: "SQL y PostgreSQL", kind: "library", position: [110, 52], logo: `${LOGOS}/databases/postgresql.svg` },
  { id: "mongodb", region: "database", name: "MongoDB", kind: "tower", position: [146, 60], logo: `${LOGOS}/databases/mongodb.svg` },
  { id: "prisma", region: "database", name: "ORM y Prisma", kind: "temple", position: [104, 126], rotation: 0.6, logo: `${LOGOS}/databases/prisma.svg` },

  // 6 · The Development Mountains
  { id: "code-organization", region: "mountains", name: "Organización del código", kind: "hall", position: [90, -26], rotation: -0.8, mark: "{ }" },
  { id: "testing", region: "mountains", name: "Testing", kind: "forge", position: [128, -12], rotation: 2.4, logo: `${LOGOS}/tools/vitest.svg` },
  { id: "docker", region: "mountains", name: "Docker", kind: "warehouse", position: [140, -48], rotation: 1.9, logo: `${LOGOS}/tools/docker.svg` },
  { id: "ci-cd", region: "mountains", name: "CI/CD y flujos con Git", kind: "mine", position: [104, -64], rotation: 2.8, logo: `${LOGOS}/tools/githubactions.svg` },
  { id: "performance", region: "mountains", name: "Performance", kind: "tower", position: [134, -80], mark: "ms" },

  // 7 · The Deployment Kingdom
  { id: "deploy-basics", region: "deployment", name: "Hosting, build y deploy", kind: "harbor", position: [18, -150], rotation: Math.PI, logo: `${LOGOS}/tools/vercel.svg` },
  { id: "linux", region: "deployment", name: "Linux básico", kind: "hall", position: [58, -114], rotation: -0.5, logo: `${LOGOS}/tools/linux.svg` },
  { id: "domains-https", region: "deployment", name: "Dominios, DNS y HTTPS", kind: "lighthouse", position: [62, -152], mark: "DNS" },
  { id: "production", region: "deployment", name: "Producción y mantenimiento", kind: "fortress", position: [6, -112], logo: `${LOGOS}/tools/nginx.svg` },

  // 8 · The Full Stack Citadel (proyectos, de menor a mayor dificultad)
  { id: "project-landing", region: "citadel", name: "Landing page", kind: "tower", position: [-82, -127], mark: "I" },
  { id: "project-crud", region: "citadel", name: "Aplicación CRUD", kind: "tower", position: [-96, -110], mark: "II" },
  { id: "project-api", region: "citadel", name: "API REST", kind: "tower", position: [-118, -106], mark: "III" },
  { id: "project-dashboard", region: "citadel", name: "Dashboard", kind: "tower", position: [-137, -117], mark: "IV" },
  { id: "project-management", region: "citadel", name: "Sistema de gestión", kind: "tower", position: [-144, -138], mark: "V" },
  { id: "project-fullstack", region: "citadel", name: "Full Stack con base de datos", kind: "tower", position: [-136, -159], mark: "VI" },
  { id: "project-final", region: "citadel", name: "Proyecto final integrador", kind: "citadel", position: [-110, -140], mark: "VII" },
];
