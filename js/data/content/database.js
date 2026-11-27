// Región 5 · The Database Realm

export default {
  "databases-intro": {
    intro: "Una aplicación sin base de datos olvida todo al reiniciarse. Este pozo guarda la memoria del reino: acá aprendés qué es una base de datos y cómo elegir el tipo adecuado.",
    docs: { label: "PostgreSQL: conceptos", url: "https://www.postgresql.org/docs/current/tutorial-concepts.html" },
    description: [
      "Una **base de datos** es un sistema organizado para guardar, consultar y modificar información de forma **persistente**, segura y eficiente, incluso con miles de usuarios accediendo a la vez. El programa que la administra se llama **SGBD** (sistema de gestión de bases de datos).",
      "Existen dos grandes familias: las **relacionales** (SQL), que organizan los datos en tablas relacionadas, y las **NoSQL**, que usan otros modelos como documentos. Ninguna es mejor en absoluto: cada una encaja con distintos problemas.",
    ],
    goal: "Entender qué resuelve una base de datos y comparar el modelo relacional con el NoSQL para elegir con criterio.",
    importance: "Casi toda aplicación real guarda datos. Elegir y modelar bien la base de datos es una de las decisiones técnicas que más impacto tiene a largo plazo.",
    applications: [
      "Guardar usuarios, productos, pedidos y pagos.",
      "Mantener el historial y el progreso de una aplicación.",
      "Consultar y combinar grandes volúmenes de información.",
      "Generar reportes y estadísticas.",
    ],
    prerequisites: ["data-structures", "express"],
    concepts: [
      {
        id: "why",
        title: "Por qué una base de datos",
        summary: "Lo que un archivo JSON no puede garantizar.",
        body: [
          "Podrías guardar datos en un archivo JSON, como hiciste en Node.js. Funciona para un usuario, pero falla cuando la aplicación crece. Una base de datos resuelve problemas que un archivo no:",
          {
            list: [
              "**Concurrencia:** cientos de usuarios escribiendo al mismo tiempo sin pisarse.",
              "**Consultas eficientes:** encontrar un registro entre millones en milisegundos, gracias a los índices.",
              "**Integridad:** reglas que impiden datos inválidos (un pedido sin cliente, un email duplicado).",
              "**Transacciones:** operaciones que se completan enteras o no se hacen.",
              "**Durabilidad y respaldo:** los datos sobreviven a cortes y se pueden respaldar y restaurar.",
            ],
          },
          "Las operaciones básicas sobre los datos se resumen con la sigla **CRUD**: **C**reate (crear), **R**ead (leer), **U**pdate (actualizar) y **D**elete (borrar). Mapean directamente con los métodos de tu API REST: POST, GET, PUT/PATCH y DELETE.",
        ],
      },
      {
        id: "relational",
        title: "El modelo relacional",
        summary: "Tablas, filas, columnas y relaciones.",
        body: [
          "En una base **relacional**, los datos se organizan en **tablas**. Cada tabla representa una entidad (usuarios, pedidos); cada **fila** es un registro y cada **columna** un atributo con un tipo definido.",
          {
            table: {
              head: ["id", "nombre", "email", "region_id"],
              rows: [
                ["1", "Astrid", "astrid@reino.dev", "3"],
                ["2", "Leif", "leif@reino.dev", "5"],
              ],
            },
          },
          "Las tablas se **relacionan** mediante claves: `region_id` apunta a la fila de la tabla `regiones` con ese id. Así no se repite información y cada dato vive en un solo lugar.",
          "Se consultan con **SQL** (Structured Query Language). Ejemplos de bases relacionales: **PostgreSQL**, MySQL, SQLite y SQL Server.",
          "Garantizan las propiedades **ACID** en sus transacciones: Atomicidad, Consistencia, Aislamiento (Isolation) y Durabilidad.",
        ],
      },
      {
        id: "nosql",
        title: "Bases NoSQL",
        summary: "Otros modelos para otros problemas.",
        body: [
          "**NoSQL** (\"not only SQL\") agrupa bases de datos que no usan tablas relacionales. Las más comunes:",
          {
            table: {
              head: ["Tipo", "Cómo guarda", "Ejemplo", "Uso típico"],
              rows: [
                ["Documentos", "Objetos tipo JSON", "MongoDB", "Catálogos, contenidos, perfiles"],
                ["Clave-valor", "Pares clave → valor", "Redis", "Caché, sesiones, contadores"],
                ["Columnar", "Columnas agrupadas", "Cassandra", "Grandes volúmenes de escritura"],
                ["Grafos", "Nodos y relaciones", "Neo4j", "Redes sociales, recomendaciones"],
              ],
            },
          },
          "Las bases de documentos, como **MongoDB**, guardan cada registro como un documento que puede tener estructura flexible y datos anidados, muy parecido a un objeto de JavaScript.",
        ],
      },
      {
        id: "comparison",
        title: "Relacional vs NoSQL: cómo elegir",
        summary: "Características, ventajas, limitaciones y casos de uso.",
        body: [
          {
            table: {
              head: ["", "Relacional (PostgreSQL)", "Documentos (MongoDB)"],
              rows: [
                ["Estructura", "Esquema fijo y definido de antemano", "Esquema flexible por documento"],
                ["Relaciones", "Excelentes: claves foráneas y JOIN", "Limitadas: referencias o datos embebidos"],
                ["Integridad", "Garantizada por la base de datos", "Depende más de la aplicación"],
                ["Consultas complejas", "Muy potentes con SQL", "Buenas con agregaciones, menos naturales para cruzar colecciones"],
                ["Cambios de estructura", "Requieren migraciones", "Más sencillos"],
                ["Escalado horizontal", "Posible, más complejo", "Diseñado para ello"],
              ],
            },
          },
          "**Elegí relacional** cuando los datos tienen relaciones claras y la integridad es crítica: tiendas, sistemas de gestión, finanzas, reservas. Es la opción por defecto razonable para la mayoría de las aplicaciones.",
          "**Elegí documentos** cuando la estructura varía mucho entre registros, los datos se leen casi siempre juntos y las relaciones son pocas: catálogos con atributos variables, contenidos de un CMS, registros de eventos.",
          { tip: "Si dudás, empezá con PostgreSQL. Además de ser relacional, soporta columnas JSON, lo que te da flexibilidad cuando la necesites." },
        ],
      },
      {
        id: "modeling",
        title: "Modelado de datos",
        summary: "Pensar las entidades y sus relaciones antes de crear tablas.",
        body: [
          "**Modelar** es decidir qué entidades existen, qué atributos tienen y cómo se relacionan, antes de escribir código. Se suele dibujar un **diagrama entidad-relación** (ER).",
          "Hay tres tipos de relación:",
          {
            list: [
              "**Uno a uno (1:1):** un usuario tiene un perfil.",
              "**Uno a muchos (1:N):** una región tiene muchas tecnologías; cada tecnología pertenece a una región.",
              "**Muchos a muchos (N:M):** un estudiante cursa muchos cursos y un curso tiene muchos estudiantes. Se resuelve con una **tabla intermedia**.",
            ],
          },
          { code: "regiones (id, nombre)\n   │ 1\n   │\n   │ N\ntecnologias (id, nombre, region_id)\n   │ N\n   │\n   │ M\nusuarios_tecnologias (usuario_id, tecnologia_id, estado)   ← tabla intermedia\n   │ N\n   │\n   │ 1\nusuarios (id, nombre, email)", lang: "text", caption: "Modelo del progreso de este mismo roadmap." },
          { tip: "Para modelar, subrayá los sustantivos de los requisitos (posibles entidades) y los verbos que los conectan (posibles relaciones)." },
        ],
      },
    ],
    exercises: [
      {
        level: "principiante",
        title: "¿Qué base elegirías?",
        goal: "Aplicar los criterios de elección.",
        task: "Para cinco sistemas (banco, blog, red social, catálogo de productos con atributos muy variables, sistema de turnos médicos), elegí relacional o documentos y justificá.",
        requirements: ["Una justificación de al menos dos razones por sistema.", "Mencionar integridad, relaciones o flexibilidad según corresponda."],
        expected: "Una tabla de decisiones argumentadas.",
        concepts: ["Relacional", "NoSQL", "Casos de uso"],
      },
      {
        level: "intermedio",
        title: "Diagrama de una biblioteca",
        goal: "Modelar entidades y relaciones.",
        task: "Diseñá el diagrama entidad-relación de una biblioteca con libros, autores, socios y préstamos.",
        requirements: ["Identificar al menos 4 entidades con sus atributos.", "Una relación muchos a muchos resuelta con tabla intermedia.", "Indicar la cardinalidad de cada relación."],
        expected: "Un diagrama claro, hecho a mano o con una herramienta como dbdiagram.io.",
        concepts: ["Modelado", "Relaciones", "Tablas intermedias"],
      },
      {
        level: "desafio",
        title: "Mismo dominio, dos modelos",
        goal: "Comparar en la práctica ambos enfoques.",
        task: "Modelá un sistema de pedidos de una tienda en versión relacional (tablas) y en versión documentos (colecciones), y analizá las consultas.",
        requirements: ["Ambos modelos completos.", "Escribir en pseudocódigo cómo obtener \"todos los pedidos de un cliente con sus productos\" en cada modelo.", "Discutir qué pasa si cambia el precio de un producto."],
        expected: "Dos modelos y un análisis de ventajas y desventajas concretas.",
        concepts: ["Modelado relacional", "Modelado de documentos", "Integridad"],
      },
    ],
    closing: ["Ya sabés qué tipo de base elegir y cómo modelarla. Ahora vas a dominar la más importante: SQL con PostgreSQL."],
    related: ["sql-postgres", "mongodb", "prisma"],
    next: ["sql-postgres"],
  },

  "sql-postgres": {
    intro: "SQL es el idioma universal de los datos relacionales, y PostgreSQL es la base de datos de código abierto más avanzada. Esta biblioteca guarda los pergaminos para hablar con ella.",
    docs: { label: "Tutorial oficial de PostgreSQL", url: "https://www.postgresql.org/docs/current/tutorial.html" },
    description: [
      "**SQL** es un lenguaje **declarativo**: describís **qué** datos querés y el motor decide **cómo** obtenerlos. Con él se crean tablas, se insertan, consultan, modifican y borran datos.",
      "**PostgreSQL** es un SGBD relacional robusto, gratuito y muy usado en producción. Podés instalarlo localmente, usarlo con Docker o crear una base gratuita en servicios como Neon o Supabase. Para conectarte desde la terminal se usa `psql`.",
    ],
    goal: "Crear tablas con claves y relaciones, escribir consultas CRUD y JOIN, y aplicar índices, transacciones y normalización.",
    importance: "SQL es una de las habilidades más duraderas en tecnología: lleva décadas vigente y se usa en todo tipo de empresas. Incluso usando un ORM, entender SQL te permite resolver problemas de rendimiento y datos.",
    applications: [
      "La base de datos de tu API en Express.",
      "Reportes y análisis de datos con consultas.",
      "Sistemas transaccionales: ventas, reservas, pagos.",
      "Integridad de datos críticos con restricciones.",
    ],
    prerequisites: ["databases-intro"],
    concepts: [
      {
        id: "tables",
        title: "Tablas, tipos y restricciones",
        summary: "Definir la estructura con CREATE TABLE.",
        body: [
          "Una tabla se crea indicando sus columnas, el tipo de dato de cada una y sus **restricciones** (reglas que la base hace cumplir):",
          { code: "CREATE TABLE regiones (\n  id     SERIAL PRIMARY KEY,\n  nombre VARCHAR(80) NOT NULL UNIQUE,\n  orden  INTEGER NOT NULL CHECK (orden > 0)\n);\n\nCREATE TABLE tecnologias (\n  id         SERIAL PRIMARY KEY,\n  nombre     VARCHAR(80) NOT NULL,\n  opcional   BOOLEAN NOT NULL DEFAULT false,\n  region_id  INTEGER NOT NULL REFERENCES regiones (id) ON DELETE CASCADE,\n  creada_en  TIMESTAMP NOT NULL DEFAULT now()\n);", lang: "sql" },
          {
            table: {
              head: ["Tipo", "Para qué"],
              rows: [
                ["`INTEGER`, `SERIAL`", "Enteros; `SERIAL` se autoincrementa"],
                ["`VARCHAR(n)`, `TEXT`", "Texto con o sin límite"],
                ["`BOOLEAN`", "Verdadero o falso"],
                ["`NUMERIC(10, 2)`", "Decimales exactos (dinero)"],
                ["`TIMESTAMP`, `DATE`", "Fechas y horas"],
                ["`JSONB`", "Datos JSON consultables"],
              ],
            },
          },
          "Restricciones: `NOT NULL` (obligatorio), `UNIQUE` (sin repetidos), `CHECK` (condición), `DEFAULT` (valor por defecto).",
          { warn: "Para dinero usá `NUMERIC`, nunca `REAL` o `FLOAT`: los tipos de punto flotante tienen errores de redondeo (0.1 + 0.2 ≠ 0.3)." },
        ],
      },
      {
        id: "keys",
        title: "Primary keys, foreign keys y relaciones",
        summary: "Identificar filas y conectarlas entre tablas.",
        body: [
          "La **clave primaria** (primary key) identifica cada fila de forma única: no se repite ni puede ser nula. Normalmente es un `id` numérico autoincremental o un UUID.",
          "La **clave foránea** (foreign key) es una columna que apunta a la clave primaria de otra tabla. La base de datos garantiza que el valor exista: no podés crear una tecnología con un `region_id` inexistente.",
          { code: "INSERT INTO tecnologias (nombre, region_id) VALUES ('React', 999);\n-- ERROR: insert or update on table \"tecnologias\" violates foreign key constraint", lang: "sql" },
          "Las relaciones muchos a muchos usan una tabla intermedia cuya clave primaria combina ambas claves foráneas:",
          { code: "CREATE TABLE usuarios (\n  id     SERIAL PRIMARY KEY,\n  nombre VARCHAR(80) NOT NULL,\n  email  VARCHAR(120) NOT NULL UNIQUE\n);\n\nCREATE TABLE progreso (\n  usuario_id    INTEGER REFERENCES usuarios (id) ON DELETE CASCADE,\n  tecnologia_id INTEGER REFERENCES tecnologias (id) ON DELETE CASCADE,\n  estado        VARCHAR(20) NOT NULL DEFAULT 'sin-empezar'\n                CHECK (estado IN ('sin-empezar', 'en-progreso', 'completado')),\n  PRIMARY KEY (usuario_id, tecnologia_id)\n);", lang: "sql" },
          "`ON DELETE CASCADE` indica que si se borra la fila referenciada, también se borran las que dependen de ella. Otras opciones: `RESTRICT` (impedir el borrado) o `SET NULL`.",
        ],
      },
      {
        id: "crud",
        title: "CRUD: INSERT, SELECT, UPDATE y DELETE",
        summary: "Las cuatro operaciones fundamentales.",
        body: [
          { code: "-- CREATE\nINSERT INTO regiones (nombre, orden)\nVALUES ('The Foundations', 1), ('The Web Village', 2)\nRETURNING id, nombre;\n\n-- READ\nSELECT nombre, orden FROM regiones;\nSELECT * FROM tecnologias WHERE region_id = 2 AND opcional = false;\nSELECT nombre FROM tecnologias WHERE nombre ILIKE '%script%';   -- búsqueda sin distinguir mayúsculas\nSELECT nombre, creada_en FROM tecnologias ORDER BY creada_en DESC LIMIT 10 OFFSET 20;\n\n-- UPDATE\nUPDATE tecnologias SET opcional = true WHERE nombre IN ('Angular', 'Vue');\n\n-- DELETE\nDELETE FROM tecnologias WHERE id = 42;", lang: "sql" },
          "`RETURNING` (propio de PostgreSQL) devuelve las filas afectadas: muy útil para responder en la API con el recurso creado.",
          "Las **funciones de agregación** resumen datos, y `GROUP BY` las calcula por grupo:",
          { code: "SELECT region_id, COUNT(*) AS cantidad\nFROM tecnologias\nGROUP BY region_id\nHAVING COUNT(*) > 3\nORDER BY cantidad DESC;", lang: "sql" },
          { warn: "Un `UPDATE` o `DELETE` sin `WHERE` afecta a **todas** las filas de la tabla. Escribí siempre el `WHERE` primero y probalo con un `SELECT`." },
        ],
      },
      {
        id: "joins",
        title: "JOIN: combinar tablas",
        summary: "Consultar datos relacionados en una sola consulta.",
        body: [
          "`JOIN` combina filas de varias tablas según una condición, normalmente la relación entre clave foránea y clave primaria:",
          { code: "-- INNER JOIN: solo las filas que tienen coincidencia en ambas tablas\nSELECT t.nombre AS tecnologia, r.nombre AS region\nFROM tecnologias t\nINNER JOIN regiones r ON r.id = t.region_id\nORDER BY r.orden;\n\n-- LEFT JOIN: todas las regiones, aunque no tengan tecnologías\nSELECT r.nombre, COUNT(t.id) AS tecnologias\nFROM regiones r\nLEFT JOIN tecnologias t ON t.region_id = r.id\nGROUP BY r.id, r.nombre;\n\n-- Varios JOIN: progreso de un usuario con nombres legibles\nSELECT u.nombre AS usuario, t.nombre AS tecnologia, p.estado\nFROM progreso p\nJOIN usuarios u ON u.id = p.usuario_id\nJOIN tecnologias t ON t.id = p.tecnologia_id\nWHERE u.email = 'astrid@reino.dev';", lang: "sql" },
          {
            table: {
              head: ["Tipo", "Devuelve"],
              rows: [
                ["`INNER JOIN`", "Solo filas con coincidencia en ambas tablas"],
                ["`LEFT JOIN`", "Todas las filas de la izquierda; si no hay coincidencia, columnas en `NULL`"],
                ["`RIGHT JOIN`", "Lo inverso (poco usado: se reescribe como LEFT)"],
                ["`FULL JOIN`", "Todas las filas de ambas tablas"],
              ],
            },
          },
          { tip: "Usá alias cortos (`t`, `r`) y prefijá siempre las columnas con el alias cuando hay JOIN: evita ambigüedades y hace la consulta más legible." },
        ],
      },
      {
        id: "indexes-transactions",
        title: "Índices y transacciones",
        summary: "Consultas rápidas y operaciones seguras.",
        body: [
          "Un **índice** es una estructura auxiliar que acelera las búsquedas por una columna, como el índice alfabético de un libro. Sin índice, la base revisa fila por fila.",
          { code: "CREATE INDEX idx_tecnologias_region ON tecnologias (region_id);\n\n-- Ver cómo ejecuta PostgreSQL una consulta\nEXPLAIN ANALYZE SELECT * FROM tecnologias WHERE region_id = 3;", lang: "sql" },
          "Las claves primarias y las columnas `UNIQUE` ya tienen índice automáticamente. Conviene indexar las claves foráneas y las columnas que usás seguido en `WHERE`, `JOIN` u `ORDER BY`. Pero cada índice ocupa espacio y hace un poco más lentas las escrituras: no indexes todo.",
          "Una **transacción** agrupa varias operaciones que deben ocurrir juntas o no ocurrir. El ejemplo clásico es una transferencia:",
          { code: "BEGIN;\n\nUPDATE cuentas SET saldo = saldo - 500 WHERE id = 1;\nUPDATE cuentas SET saldo = saldo + 500 WHERE id = 2;\n\nCOMMIT;     -- confirma ambos cambios\n-- ROLLBACK; -- si algo falla, deshace todo lo hecho desde BEGIN", lang: "sql" },
          "Si el servidor se cae entre los dos `UPDATE`, sin transacción el dinero desaparecería. Con transacción, la base garantiza que se apliquen ambos o ninguno.",
        ],
      },
      {
        id: "normalization",
        title: "Normalización y uso desde Node.js",
        summary: "Evitar la duplicación y consultar de forma segura.",
        body: [
          "**Normalizar** es organizar las tablas para que cada dato se guarde una sola vez. Evita inconsistencias: si el nombre de una región estuviera repetido en cada tecnología, cambiarlo exigiría actualizar cientos de filas.",
          {
            list: [
              "**1FN:** cada celda guarda un solo valor (nada de listas separadas por comas).",
              "**2FN:** cada columna depende de toda la clave primaria, no de una parte.",
              "**3FN:** las columnas no dependen de otras columnas que no son clave (el nombre de la región va en `regiones`, no en `tecnologias`).",
            ],
          },
          "Desde Node.js te conectás con el paquete `pg`. Usá siempre **consultas parametrizadas** (`$1`, `$2`): nunca concatenes datos del usuario en el SQL.",
          { code: "import pg from 'pg';\n\nconst pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });\n\nexport async function tecnologiasPorRegion(regionId) {\n  const { rows } = await pool.query(\n    'SELECT id, nombre FROM tecnologias WHERE region_id = $1 ORDER BY nombre',\n    [regionId],\n  );\n  return rows;\n}", lang: "js", file: "src/repositories/tecnologias.repository.js" },
          { warn: "Concatenar texto del usuario en una consulta (`'... WHERE nombre = ' + nombre`) permite la **inyección SQL**: un atacante podría leer o borrar toda tu base. Los parámetros lo impiden." },
        ],
      },
    ],
    exercises: [
      {
        level: "principiante",
        title: "Esquema del roadmap",
        goal: "Crear tablas con claves y restricciones.",
        task: "Creá en PostgreSQL las tablas `regiones` y `tecnologias` y cargá datos de al menos tres regiones.",
        requirements: ["Claves primarias y una clave foránea.", "Restricciones `NOT NULL`, `UNIQUE` y `CHECK`.", "Consultas SELECT con `WHERE`, `ORDER BY` y `LIMIT`."],
        expected: "Tablas creadas y consultas que devuelven los datos esperados.",
        concepts: ["Tablas", "Primary keys", "Foreign keys", "SELECT"],
      },
      {
        level: "intermedio",
        title: "Consultas de una tienda",
        goal: "Practicar JOIN y agregaciones.",
        task: "Modelá clientes, productos, pedidos y detalle de pedidos, cargá datos y resolvé consultas de negocio.",
        requirements: ["Total gastado por cliente (JOIN + SUM + GROUP BY).", "Los 3 productos más vendidos.", "Clientes que nunca compraron (LEFT JOIN + IS NULL).", "Un índice justificado con `EXPLAIN ANALYZE`."],
        expected: "Cinco consultas correctas con sus resultados.",
        concepts: ["JOIN", "Agregaciones", "Índices"],
      },
      {
        level: "desafio",
        title: "API Express con PostgreSQL",
        goal: "Conectar el backend con una base de datos real.",
        task: "Reemplazá el array en memoria de tu API de tareas por PostgreSQL usando `pg`.",
        requirements: ["Solo el repositorio cambia; servicios y controladores quedan igual.", "Todas las consultas parametrizadas.", "Una operación que use transacción (por ejemplo, mover varias tareas de proyecto).", "Script SQL de creación de tablas en el repositorio."],
        expected: "La API persiste los datos entre reinicios y es inmune a inyección SQL.",
        concepts: ["CRUD", "Transacciones", "Consultas parametrizadas", "Integración con backend"],
      },
    ],
    closing: ["Dominás el modelo relacional. Antes de ver cómo simplificar este trabajo con un ORM, conocé el otro gran enfoque: los documentos de MongoDB."],
    related: ["databases-intro", "prisma", "express"],
    next: ["mongodb", "prisma"],
  },

  mongodb: {
    intro: "MongoDB guarda los datos como documentos flexibles, muy parecidos a los objetos de JavaScript. Esta torre enseña cuándo esa flexibilidad es una ventaja y cómo modelarla bien.",
    docs: { label: "MongoDB Manual", url: "https://www.mongodb.com/docs/manual/" },
    description: [
      "**MongoDB** es una base de datos **NoSQL orientada a documentos**. En lugar de tablas y filas, tiene **colecciones** y **documentos**. Cada documento se almacena en BSON (una versión binaria de JSON) y puede contener objetos anidados y arrays.",
      "Podés usarla localmente, con Docker o con **MongoDB Atlas**, su servicio en la nube con un plan gratuito. Desde la terminal se usa `mongosh` y desde Node.js el driver oficial `mongodb` o la librería **Mongoose**.",
    ],
    goal: "Realizar operaciones CRUD con MongoDB, modelar documentos con datos embebidos o referencias, y saber cuándo conviene usarlo.",
    importance: "MongoDB es la base NoSQL más popular y aparece en muchas ofertas laborales. Comprender el modelo de documentos completa tu visión sobre el almacenamiento de datos.",
    applications: [
      "Catálogos de productos con atributos variables.",
      "Contenidos de blogs y CMS.",
      "Registros de eventos y actividad.",
      "Prototipos donde la estructura todavía cambia mucho.",
    ],
    prerequisites: ["databases-intro", "nodejs"],
    concepts: [
      {
        id: "documents",
        title: "Documentos y colecciones",
        summary: "La unidad de datos de MongoDB.",
        body: [
          "Un **documento** es un conjunto de pares clave-valor. Los documentos se agrupan en **colecciones**, y las colecciones en una **base de datos**:",
          { code: "{\n  \"_id\": ObjectId(\"665f1c2ab4e8a1f3c9d2e7a1\"),\n  \"nombre\": \"Escudo de roble\",\n  \"precio\": 4500,\n  \"categorias\": [\"defensa\", \"madera\"],\n  \"fabricante\": { \"nombre\": \"Herrería del Norte\", \"pais\": \"Noruega\" },\n  \"atributos\": { \"peso\": \"4 kg\", \"diametro\": \"80 cm\" },\n  \"creadoEn\": ISODate(\"2026-03-01T10:00:00Z\")\n}", lang: "js" },
          "Cada documento tiene un campo `_id` único, generado automáticamente como `ObjectId` si no lo indicás. Dos documentos de la misma colección pueden tener campos distintos: otro producto podría tener `atributos.material` en lugar de `atributos.diametro`.",
          {
            table: {
              head: ["Relacional", "MongoDB"],
              rows: [
                ["Base de datos", "Base de datos"],
                ["Tabla", "Colección"],
                ["Fila", "Documento"],
                ["Columna", "Campo"],
                ["JOIN", "Datos embebidos o `$lookup`"],
              ],
            },
          },
        ],
      },
      {
        id: "crud",
        title: "CRUD y consultas",
        summary: "Insertar, buscar, actualizar y borrar documentos.",
        body: [
          "Estos comandos funcionan en `mongosh`; en Node.js el driver usa los mismos métodos con `await`:",
          { code: "// CREATE\ndb.productos.insertOne({ nombre: 'Casco', precio: 3200, stock: 8, categorias: ['defensa'] });\ndb.productos.insertMany([{ nombre: 'Hacha', precio: 5100 }, { nombre: 'Arco', precio: 6400 }]);\n\n// READ\ndb.productos.find({ precio: { $lt: 5000 } });                     // precio menor a 5000\ndb.productos.find({ categorias: 'defensa' });                     // el array contiene 'defensa'\ndb.productos.find({ 'fabricante.pais': 'Noruega' });              // campo anidado\ndb.productos.find({}, { nombre: 1, precio: 1, _id: 0 }).sort({ precio: -1 }).limit(5);\ndb.productos.findOne({ nombre: 'Casco' });\n\n// UPDATE\ndb.productos.updateOne({ nombre: 'Casco' }, { $set: { precio: 3400 }, $inc: { stock: -1 } });\ndb.productos.updateMany({ stock: 0 }, { $set: { agotado: true } });\n\n// DELETE\ndb.productos.deleteOne({ nombre: 'Arco' });", lang: "js" },
          "Los **operadores** empiezan con `$`: `$gt`, `$gte`, `$lt`, `$in` y `$or` para filtrar; `$set`, `$inc`, `$push` y `$pull` para actualizar.",
          "Para análisis más complejos existe el **pipeline de agregación**, una secuencia de etapas que transforman los documentos:",
          { code: "db.productos.aggregate([\n  { $match: { stock: { $gt: 0 } } },\n  { $unwind: '$categorias' },\n  { $group: { _id: '$categorias', cantidad: { $sum: 1 }, precioPromedio: { $avg: '$precio' } } },\n  { $sort: { cantidad: -1 } },\n]);", lang: "js" },
        ],
      },
      {
        id: "modeling",
        title: "Modelado: embeber o referenciar",
        summary: "La decisión más importante al diseñar con documentos.",
        body: [
          "En MongoDB las relaciones se modelan de dos formas:",
          {
            list: [
              "**Embeber:** guardar los datos relacionados dentro del mismo documento. Ideal cuando se leen siempre juntos y la cantidad es acotada (las direcciones de un usuario, los ítems de un pedido).",
              "**Referenciar:** guardar el `_id` de otro documento, como una clave foránea. Ideal cuando los datos se comparten entre muchos documentos, crecen sin límite o se consultan por separado.",
            ],
          },
          { code: "// Embebido: el pedido guarda una copia de los ítems al momento de la compra\n{\n  _id: ObjectId('...'),\n  clienteId: ObjectId('...'),          // referencia al cliente\n  items: [\n    { productoId: ObjectId('...'), nombre: 'Escudo', precio: 4500, cantidad: 1 },\n    { productoId: ObjectId('...'), nombre: 'Casco', precio: 3200, cantidad: 2 }\n  ],\n  total: 10900\n}", lang: "js" },
          "La regla práctica: **diseñá según cómo vas a leer los datos**. Si la pantalla principal muestra un pedido con sus ítems, embebelos y obtenés todo en una sola consulta.",
          { warn: "Un documento tiene un límite de 16 MB. No embebas listas que crecen sin fin (todos los comentarios de un post muy popular): usá referencias en esos casos." },
        ],
      },
      {
        id: "node",
        title: "MongoDB desde Node.js con Mongoose",
        summary: "Esquemas y modelos sobre una base flexible.",
        body: [
          "**Mongoose** agrega esquemas, validaciones y modelos sobre MongoDB. Recupera parte de la estructura que da el modelo relacional, sin perder flexibilidad:",
          { code: "npm install mongoose", lang: "bash" },
          { code: "import mongoose from 'mongoose';\n\nconst productoSchema = new mongoose.Schema(\n  {\n    nombre: { type: String, required: true, trim: true },\n    precio: { type: Number, required: true, min: 0 },\n    stock: { type: Number, default: 0 },\n    categorias: [String],\n  },\n  { timestamps: true },   // agrega createdAt y updatedAt\n);\n\nexport const Producto = mongoose.model('Producto', productoSchema);", lang: "js", file: "src/models/producto.model.js" },
          { code: "import mongoose from 'mongoose';\nimport { Producto } from './models/producto.model.js';\n\nawait mongoose.connect(process.env.MONGODB_URI);\n\nconst escudo = await Producto.create({ nombre: 'Escudo', precio: 4500, categorias: ['defensa'] });\nconst baratos = await Producto.find({ precio: { $lt: 5000 } }).sort({ precio: 1 });\nawait Producto.findByIdAndUpdate(escudo._id, { $inc: { stock: 10 } });", lang: "js" },
          "Mongoose valida los datos antes de guardarlos: si falta `nombre` o el precio es negativo, lanza un error de validación que tu manejador de errores de Express puede convertir en un `400`.",
        ],
      },
      {
        id: "use-cases",
        title: "Casos de uso y limitaciones",
        summary: "Cuándo MongoDB brilla y cuándo no es la mejor opción.",
        body: [
          "**Casos donde encaja muy bien:**",
          {
            list: [
              "Datos con estructura variable: un catálogo donde cada categoría tiene atributos distintos.",
              "Datos que se leen como unidad: un artículo con sus metadatos, un perfil completo.",
              "Grandes volúmenes de escritura de eventos o registros.",
              "Prototipos donde el modelo cambia cada semana.",
            ],
          },
          "**Limitaciones a tener en cuenta:**",
          {
            list: [
              "Consultas que cruzan muchas colecciones son menos naturales que un JOIN.",
              "La integridad referencial no la garantiza la base: si borrás un cliente, sus pedidos no se borran solos.",
              "Duplicar datos (al embeber) exige mantenerlos sincronizados cuando cambian.",
              "La flexibilidad sin disciplina lleva a documentos inconsistentes: usá esquemas (Mongoose) o validación.",
            ],
          },
          { tip: "MongoDB soporta transacciones multidocumento, pero si tu sistema las necesita en todas partes, es una señal de que el modelo relacional probablemente encaje mejor." },
        ],
      },
    ],
    exercises: [
      {
        level: "principiante",
        title: "Colección de héroes",
        goal: "Practicar CRUD en mongosh.",
        task: "Creá una colección `heroes` con al menos 8 documentos (nombre, clase, nivel, habilidades) y resolvé consultas.",
        requirements: ["Héroes con nivel mayor a 10 ordenados descendentemente.", "Héroes que tengan una habilidad concreta.", "Subir de nivel a todos los de una clase con `$inc`.", "Borrar los de nivel 1."],
        expected: "Consultas correctas y la colección modificada como se pidió.",
        concepts: ["Documentos", "CRUD", "Operadores"],
      },
      {
        level: "intermedio",
        title: "Modelado de un blog",
        goal: "Decidir entre embeber y referenciar.",
        task: "Diseñá las colecciones de un blog con autores, artículos, etiquetas y comentarios, justificando cada decisión.",
        requirements: ["Explicar qué se embebe y qué se referencia, y por qué.", "Contemplar artículos con miles de comentarios.", "Escribir la consulta para mostrar un artículo con su autor."],
        expected: "Un modelo justificado con consultas de ejemplo.",
        concepts: ["Modelado", "Referencias", "Datos embebidos"],
      },
      {
        level: "desafio",
        title: "API de catálogo con Mongoose",
        goal: "Integrar MongoDB con la arquitectura por capas de Express.",
        task: "Construí una API de productos con atributos variables por categoría usando Mongoose.",
        requirements: ["Esquema con validaciones y `timestamps`.", "Filtros por categoría, rango de precios y texto.", "Un endpoint de estadísticas con el pipeline de agregación.", "Errores de validación de Mongoose convertidos en respuestas 400."],
        expected: "Una API funcional sobre MongoDB Atlas o local, con la misma estructura en capas que tu API de PostgreSQL.",
        concepts: ["Mongoose", "Agregaciones", "Integración con backend"],
      },
    ],
    closing: ["Conocés los dos grandes modelos de datos. El último lugar del reino te muestra cómo trabajar con bases de datos desde el código de forma segura y productiva: los ORM y Prisma."],
    related: ["databases-intro", "sql-postgres", "express"],
    next: ["prisma"],
  },

  prisma: {
    intro: "Un ORM es un traductor entre tu código y la base de datos. Prisma lo hace con un esquema claro, consultas con autocompletado y migraciones que versionan cada cambio de estructura.",
    docs: { label: "Documentación de Prisma", url: "https://www.prisma.io/docs" },
    description: [
      "Un **ORM** (Object-Relational Mapping) permite trabajar con la base de datos usando objetos y métodos de tu lenguaje en lugar de escribir SQL a mano. Traduce `prisma.tarea.findMany()` a la consulta SQL correspondiente.",
      "**Prisma** es el ORM más popular del ecosistema Node.js. Tiene tres piezas: el **schema** (donde definís modelos y relaciones), **Prisma Migrate** (que genera y aplica migraciones) y **Prisma Client** (el cliente con el que hacés las consultas, con tipos generados automáticamente).",
      { code: "npm install prisma --save-dev\nnpm install @prisma/client\nnpx prisma init --datasource-provider postgresql", lang: "bash" },
    ],
    goal: "Definir modelos y relaciones en el schema de Prisma, gestionar migraciones y realizar consultas con Prisma Client integradas en una API.",
    importance: "En proyectos reales se usa un ORM casi siempre: acelera el desarrollo, reduce errores y mantiene la estructura de la base versionada junto al código.",
    applications: [
      "La capa de acceso a datos de tu API Express.",
      "Versionar los cambios de la base de datos con el equipo.",
      "Consultas tipadas en proyectos con TypeScript.",
      "Cargar datos iniciales (seed) para desarrollo y pruebas.",
    ],
    prerequisites: ["sql-postgres", "express"],
    concepts: [
      {
        id: "orm",
        title: "Qué es un ORM y cuándo usarlo",
        summary: "Ventajas, costos y el lugar del SQL.",
        body: [
          "Un ORM **mapea** tablas a modelos y filas a objetos. En lugar de escribir SQL y transformar los resultados, llamás métodos que devuelven objetos listos para usar.",
          {
            table: {
              head: ["Ventajas", "Costos"],
              rows: [
                ["Menos código repetitivo", "Una capa más que aprender"],
                ["Protección automática contra inyección SQL", "Consultas muy complejas pueden ser menos eficientes"],
                ["Autocompletado y tipos", "Puede ocultar lo que realmente ocurre en la base"],
                ["Migraciones versionadas", "Dependencia de la herramienta"],
              ],
            },
          },
          "El ORM no reemplaza saber SQL: lo complementa. Cuando una consulta va lenta, vas a necesitar entender qué SQL genera el ORM y qué índices faltan. Prisma también permite escribir SQL directo con `prisma.$queryRaw` cuando hace falta.",
        ],
      },
      {
        id: "models",
        title: "El schema: modelos y relaciones",
        summary: "Describir la base de datos en un solo archivo legible.",
        body: [
          "Toda la estructura de la base se define en `prisma/schema.prisma`:",
          { code: "generator client {\n  provider = \"prisma-client-js\"\n}\n\ndatasource db {\n  provider = \"postgresql\"\n  url      = env(\"DATABASE_URL\")\n}\n\nmodel Region {\n  id          Int          @id @default(autoincrement())\n  nombre      String       @unique\n  orden       Int\n  tecnologias Tecnologia[]\n}\n\nmodel Tecnologia {\n  id        Int        @id @default(autoincrement())\n  nombre    String\n  opcional  Boolean    @default(false)\n  region    Region     @relation(fields: [regionId], references: [id], onDelete: Cascade)\n  regionId  Int\n  progresos Progreso[]\n  creadaEn  DateTime   @default(now())\n\n  @@index([regionId])\n}\n\nmodel Usuario {\n  id        Int        @id @default(autoincrement())\n  nombre    String\n  email     String     @unique\n  progresos Progreso[]\n}\n\nmodel Progreso {\n  usuario      Usuario    @relation(fields: [usuarioId], references: [id], onDelete: Cascade)\n  usuarioId    Int\n  tecnologia   Tecnologia @relation(fields: [tecnologiaId], references: [id], onDelete: Cascade)\n  tecnologiaId Int\n  estado       Estado     @default(SIN_EMPEZAR)\n\n  @@id([usuarioId, tecnologiaId])\n}\n\nenum Estado {\n  SIN_EMPEZAR\n  EN_PROGRESO\n  COMPLETADO\n}", lang: "prisma", file: "prisma/schema.prisma" },
          {
            list: [
              "`@id`, `@default`, `@unique` son atributos de campo; `@@index` y `@@id` aplican al modelo.",
              "`Tecnologia[]` declara el lado \"muchos\" de una relación; `@relation` define la clave foránea en el lado \"uno\".",
              "`Progreso` es la tabla intermedia de una relación muchos a muchos con un dato extra (`estado`).",
              "`enum` restringe los valores posibles, como un `CHECK` en SQL.",
            ],
          },
        ],
      },
      {
        id: "migrations",
        title: "Migraciones",
        summary: "Versionar cada cambio de estructura de la base.",
        body: [
          "Una **migración** es un archivo SQL que transforma la base de un estado al siguiente. Prisma las genera comparando el schema con la base actual:",
          { code: "npx prisma migrate dev --name crear-modelos-iniciales\n# 1. compara schema.prisma con la base\n# 2. genera prisma/migrations/20260301_crear_modelos_iniciales/migration.sql\n# 3. la aplica a tu base de desarrollo\n# 4. regenera Prisma Client\n\nnpx prisma migrate deploy   # en producción: aplica las migraciones pendientes\nnpx prisma studio           # interfaz visual para explorar los datos", lang: "bash" },
          "Las migraciones se suben al repositorio. Así todo el equipo, y el servidor de producción, llegan exactamente a la misma estructura aplicando las mismas migraciones en orden.",
          "Cuando agregás un campo al schema (por ejemplo, `descripcion String?` en `Tecnologia`), corrés `migrate dev` de nuevo y se genera una nueva migración solo con ese cambio.",
          { warn: "`migrate dev` puede pedir resetear la base si detecta cambios incompatibles: es solo para desarrollo. En producción usá siempre `migrate deploy` y revisá el SQL generado antes de aplicarlo." },
        ],
      },
      {
        id: "queries",
        title: "Consultas con Prisma Client",
        summary: "CRUD, filtros, relaciones y transacciones.",
        body: [
          { code: "import { PrismaClient } from '@prisma/client';\n\nexport const prisma = new PrismaClient();", lang: "js", file: "src/lib/prisma.js" },
          { code: "import { prisma } from './lib/prisma.js';\n\n// CREATE con relación\nconst react = await prisma.tecnologia.create({\n  data: { nombre: 'React', region: { connect: { nombre: 'The Frontend Kingdom' } } },\n});\n\n// READ con filtros, orden, paginación y relaciones\nconst tecnologias = await prisma.tecnologia.findMany({\n  where: { opcional: false, nombre: { contains: 'script', mode: 'insensitive' } },\n  include: { region: true },             // trae la región (como un JOIN)\n  orderBy: { nombre: 'asc' },\n  skip: 0,\n  take: 20,\n});\n\nconst region = await prisma.region.findUnique({\n  where: { id: 3 },\n  select: { nombre: true, _count: { select: { tecnologias: true } } },\n});\n\n// UPDATE y DELETE\nawait prisma.tecnologia.update({ where: { id: react.id }, data: { opcional: false } });\nawait prisma.tecnologia.delete({ where: { id: react.id } });\n\n// UPSERT: crear o actualizar el progreso\nawait prisma.progreso.upsert({\n  where: { usuarioId_tecnologiaId: { usuarioId: 1, tecnologiaId: 5 } },\n  update: { estado: 'COMPLETADO' },\n  create: { usuarioId: 1, tecnologiaId: 5, estado: 'COMPLETADO' },\n});\n\n// Transacción: ambas operaciones o ninguna\nawait prisma.$transaction([\n  prisma.tecnologia.deleteMany({ where: { regionId: 9 } }),\n  prisma.region.delete({ where: { id: 9 } }),\n]);", lang: "js" },
          "Si una consulta no encuentra el registro, `findUnique` devuelve `null`, mientras que `update` y `delete` lanzan un error con código `P2025`. Tu servicio puede traducirlo a un `404`.",
          { tip: "Activá `log: ['query']` al crear el cliente (`new PrismaClient({ log: ['query'] })`) para ver en consola el SQL que genera cada consulta." },
        ],
      },
      {
        id: "integration",
        title: "Integración con el backend",
        summary: "Prisma como capa de repositorio en tu API Express.",
        body: [
          "En la arquitectura por capas, Prisma vive en el **repositorio**. Los servicios y controladores no cambian:",
          { code: "import { prisma } from '../lib/prisma.js';\n\nexport const listar = ({ estado }) =>\n  prisma.tarea.findMany({\n    where: estado ? { estado } : undefined,\n    orderBy: { creadaEn: 'desc' },\n  });\n\nexport const buscarPorId = (id) => prisma.tarea.findUnique({ where: { id } });\nexport const buscarPorTitulo = (titulo) => prisma.tarea.findFirst({ where: { titulo } });\nexport const insertar = (datos) => prisma.tarea.create({ data: datos });", lang: "js", file: "src/repositories/tareas.repository.js" },
          "Para cargar datos de ejemplo se usa un script **seed**, que se ejecuta con `npx prisma db seed` (configurado en `package.json` en `\"prisma\": { \"seed\": \"node prisma/seed.js\" }`):",
          { code: "import { PrismaClient } from '@prisma/client';\n\nconst prisma = new PrismaClient();\n\nconst regiones = ['The Foundations', 'The Web Village', 'The Frontend Kingdom'];\n\nfor (const [indice, nombre] of regiones.entries()) {\n  await prisma.region.upsert({\n    where: { nombre },\n    update: {},\n    create: { nombre, orden: indice + 1 },\n  });\n}\n\nawait prisma.$disconnect();", lang: "js", file: "prisma/seed.js" },
          "Usá **una sola instancia** de `PrismaClient` en toda la aplicación (exportada desde `lib/prisma.js`): cada instancia abre su propio grupo de conexiones a la base.",
        ],
      },
    ],
    exercises: [
      {
        level: "principiante",
        title: "Primer schema",
        goal: "Definir modelos y aplicar la primera migración.",
        task: "Inicializá Prisma en un proyecto con PostgreSQL y definí los modelos `Region` y `Tecnologia` con su relación.",
        requirements: ["Ejecutar `migrate dev` y revisar el SQL generado.", "Explorar los datos con `prisma studio`.", "Un script que cree datos y los liste con `include`."],
        expected: "Una base creada a partir del schema y consultas que devuelven tecnologías con su región.",
        concepts: ["ORM", "Modelos", "Migraciones", "Prisma Client"],
      },
      {
        level: "intermedio",
        title: "Evolución del esquema",
        goal: "Practicar migraciones sucesivas.",
        task: "Agregá al proyecto el modelo `Usuario`, la relación muchos a muchos `Progreso` y un `enum` de estado, en migraciones separadas.",
        requirements: ["Al menos tres migraciones con nombres descriptivos.", "Un seed que cargue datos de prueba.", "Consulta del progreso de un usuario agrupado por región."],
        expected: "Un historial de migraciones claro y datos de prueba cargados con un comando.",
        concepts: ["Relaciones", "Migraciones", "Seed"],
      },
      {
        level: "desafio",
        title: "API Express con Prisma",
        goal: "Integrar Prisma en la arquitectura por capas.",
        task: "Migrá tu API de tareas del repositorio con `pg` a Prisma sin tocar servicios ni controladores.",
        requirements: ["Repositorio implementado con Prisma Client.", "Errores `P2025` y `P2002` (único duplicado) traducidos a 404 y 409.", "Una operación con `$transaction`.", "Paginación con `skip` y `take`."],
        expected: "La API funciona igual que antes, con menos código de acceso a datos y migraciones versionadas.",
        concepts: ["Integración con backend", "Consultas", "Transacciones", "Manejo de errores"],
      },
    ],
    closing: [
      "Completaste The Database Realm: sabés modelar datos, usar SQL y MongoDB, y trabajar con Prisma. Ya podés construir aplicaciones Full Stack completas. Las montañas que siguen te enseñan a hacerlo como un profesional: organizado, probado y automatizado.",
    ],
    related: ["sql-postgres", "express", "typescript"],
    next: ["code-organization"],
  },
};
