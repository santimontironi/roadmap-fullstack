## 1. Cumplimiento de la arquitectura

- Respetar la arquitectura definida en spec.md.
- Respetar el contexto y propósito definidos en context.md.
- No modificar la arquitectura general sin una razón técnica válida.
- Mantener una separación clara entre mundo 3D, interfaz, contenido educativo, datos y progreso.
- No mezclar indiscriminadamente lógica, renderizado y contenido.
- Mantener el código organizado y modular.
- No introducir dependencias innecesarias.

## 2. Stack tecnológico obligatorio

Utilizar exclusivamente:

- HTML5.
- CSS3.
- JavaScript vanilla ES6+.
- Skills descritas en el spec.

Three.js y las librerías especializadas necesarias para el renderizado 3D están permitidas.

No utilizar:

- React.
- Next.js.
- Vue.
- Angular.
- TypeScript.
- Frameworks de aplicación.
- Frameworks CSS innecesarios.

No incorporar otras tecnologías de frontend que contradigan esta restricción.

## 3. Código limpio

Todo código generado o modificado debe cumplir con los siguientes criterios:

- Ser legible.
- Ser funcional.
- Tener nombres descriptivos.
- Mantener funciones con responsabilidades claras.
- Evitar duplicación.
- Evitar funciones excesivamente grandes.
- Evitar lógica innecesariamente compleja.
- Utilizar módulos cuando corresponda.
- Mantener consistencia en la nomenclatura.
- Mantener consistencia en el formato.
- Utilizar comentarios únicamente cuando aporten claridad.
- No dejar código muerto.
- No dejar variables sin utilizar.
- No dejar funciones sin implementar.
- No dejar funcionalidades simuladas.
- No dejar errores críticos en consola.

No generar código solamente para cumplir visualmente con una funcionalidad.

## 4. Modularización

- Mantener cada módulo dentro de su responsabilidad.
- Evitar concentrar todo en main.js.
- No mezclar lógica de Three.js con la lógica de los paneles educativos.
- No mezclar contenido del roadmap con lógica de renderizado.
- No mezclar persistencia con componentes de interfaz.
- Reutilizar funciones y módulos cuando sea razonable.
- Evitar abstraer en exceso funcionalidades simples.

Cada módulo debe tener una responsabilidad clara y una relación explícita con los demás módulos.

## 5. Arquitectura del mundo 3D

- El mundo debe ser tridimensional real.
- No reemplazar el mundo por una imagen estática.
- No utilizar un mapa 2D como sustituto de la escena 3D.
- No construir toda la experiencia mediante CSS simulando profundidad.
- No utilizar imágenes planas como elemento principal del mundo.
- Utilizar Three.js para el renderizado 3D.
- Mantener separada la lógica de escena, cámara, renderer, objetos e interacciones.
- Reutilizar materiales y geometrías.
- Evitar crear objetos innecesarios.
- Mantener una gestión eficiente de recursos.

## 6. Rendimiento

El rendimiento debe considerarse durante toda la implementación.

- Priorizar la fluidez.
- Evitar renderizados innecesarios.
- Optimizar geometrías.
- Optimizar texturas.
- Reutilizar recursos.
- Limitar sombras costosas.
- Evitar exceso de luces.
- Evitar exceso de partículas.
- Implementar LOD cuando corresponda.
- Utilizar InstancedMesh para elementos repetidos cuando resulte conveniente.
- Liberar recursos cuando ya no se utilicen.
- Evitar memory leaks.
- Adaptar la carga gráfica al hardware cuando sea necesario.
- No sacrificar el rendimiento para incorporar efectos visuales irrelevantes.

No construir un mundo desproporcionadamente grande si compromete la calidad o el rendimiento.

## 7. Diseño y UX/UI

- Mantener la identidad visual medieval.
- Mantener una interfaz intuitiva.
- Priorizar la legibilidad.
- Evitar interfaces recargadas.
- Evitar componentes genéricos sin identidad.
- No utilizar exceso de cards.
- No utilizar efectos visuales innecesarios.
- Mantener coherencia entre los componentes.
- Utilizar animaciones únicamente cuando aporten valor.
- Mantener transiciones suaves.
- Implementar estados visuales de interacción.
- Respetar la jerarquía visual.
- Mantener accesibilidad.
- Adaptar la interfaz a diferentes dispositivos.

La ambientación medieval no debe comprometer la usabilidad.

## 8. Paneles educativos

- Los paneles deben ser funcionales.
- No utilizar modales pequeños para contenidos extensos.
- Mantener una estructura consistente.
- Separar el contenido del renderizado.
- Utilizar datos estructurados.
- Evitar hardcodear contenido dentro de la lógica de interacción.
- Permitir navegación entre conceptos.
- Permitir navegación entre tecnologías relacionadas.
- Mantener una buena legibilidad.
- No cerrar accidentalmente el panel al interactuar con su contenido.
- Implementar correctamente el scroll interno.
- Implementar cierre accesible.
- Implementar navegación por teclado cuando corresponda.

## 9. Contenido educativo

- Explicar correctamente los conceptos.
- No inventar definiciones técnicas.
- No generar contenido superficial cuando se requiere una explicación.
- No asumir conocimientos previos que no correspondan al nivel.
- Explicar los términos técnicos cuando sean necesarios.
- Utilizar ejemplos funcionales.
- Evitar ejemplos de código incorrectos.
- Evitar ejemplos excesivamente complejos para principiantes.
- Mantener progresión pedagógica.
- Diferenciar tecnologías esenciales de alternativas.
- Evitar incorporar tecnologías solamente por popularidad.
- No convertir el roadmap en una lista interminable.

El contenido debe estar enfocado en formar un desarrollador Full Stack.

## 10. Logos y recursos visuales

- Utilizar logos oficiales cuando estén disponibles.
- Priorizar SVG.
- No inventar logos.
- No modificar arbitrariamente la identidad de los logos.
- No reemplazar logos por emojis si existen logos oficiales.
- Organizar los recursos dentro de assets.
- Evitar imágenes de baja calidad.
- Optimizar los recursos.
- No utilizar assets innecesarios.

## 11. Gestión del progreso

- Utilizar LocalStorage.
- No introducir backend.
- No introducir autenticación.
- No introducir cuentas de usuario.
- No introducir login.
- No introducir sistemas de usuarios.
- Mantener el progreso sincronizado con la interfaz.
- Validar los datos persistidos.
- Gestionar datos inexistentes o inválidos.
- Evitar perder progreso al actualizar la página.
- No almacenar datos innecesarios.

## 12. Alcance del proyecto

El proyecto está enfocado en:

- Fundamentos.
- Desarrollo web.
- Frontend.
- Backend.
- Bases de datos.
- Herramientas de desarrollo.
- Testing.
- Docker.
- CI/CD.
- Deploy.
- Proyectos integradores.

No incorporar módulos independientes dedicados a:

- SOLID.
- Design Patterns.
- Observabilidad.
- Logging avanzado.
- Autenticación.
- Autorización.
- JWT.
- Cookies de autenticación.
- Roles y permisos.
- Login.
- Gestión de usuarios.

No expandir el alcance hacia funcionalidades que no contribuyan directamente al objetivo educativo principal.

## 13. Funcionalidades reales

- Todo botón debe tener una funcionalidad real.
- Todo elemento interactivo debe responder correctamente.
- No utilizar placeholders como funcionalidades terminadas.
- No simular persistencia.
- No simular navegación.
- No simular selección de objetos.
- No simular progreso.
- No mostrar información ficticia de funcionalidades que no existen.
- No dejar interacciones incompletas.

Si una funcionalidad no está implementada, no presentarla como funcional.

## 14. Gestión de dependencias

- Utilizar dependencias solamente cuando sean necesarias.
- Preferir soluciones pequeñas y especializadas.
- No incorporar frameworks de frontend.
- No incorporar librerías redundantes.
- Evitar dependencias innecesarias para funcionalidades que pueden resolverse de forma sencilla.
- Evaluar el impacto de cada dependencia sobre el rendimiento.
- Mantener la compatibilidad con la arquitectura.

## 15. Manejo de errores

- Evitar errores de consola.
- Validar referencias a elementos del DOM.
- Gestionar recursos inexistentes.
- Gestionar errores de carga de modelos.
- Gestionar errores de carga de logos.
- Gestionar errores de LocalStorage.
- Gestionar errores de renderizado cuando sea posible.
- No dejar errores silenciosos que afecten la experiencia.
- Mostrar feedback cuando una funcionalidad no pueda ejecutarse.

## 16. Responsive design

- No asumir que el usuario utiliza una pantalla de escritorio.
- Adaptar paneles y controles.
- Evitar elementos fuera de pantalla.
- Evitar superposiciones incorrectas.
- Mantener la navegación funcional.
- Adaptar los controles de exploración.
- Priorizar la legibilidad.
- Mantener la experiencia 3D razonablemente funcional en dispositivos compatibles.

## 17. Accesibilidad

- Utilizar elementos HTML semánticos.
- Utilizar labels.
- Mantener contraste adecuado.
- Mantener focus visible.
- Implementar navegación por teclado en interfaces.
- Utilizar atributos ARIA cuando corresponda.
- Evitar depender exclusivamente del color para comunicar estados.
- Mantener controles accesibles.
- Implementar cierre de modal accesible.

## 18. Gestión de archivos

- No crear archivos innecesarios.
- No duplicar módulos.
- No crear estructuras arbitrarias.
- Respetar la estructura de carpetas del spec.
- Ubicar cada archivo en su responsabilidad correspondiente.
- Mantener los datos separados del renderizado.
- Mantener los recursos organizados.
- No modificar archivos ajenos al alcance sin justificación.

## 19. Modificaciones del código existente

Antes de modificar un módulo:

1. Revisar su implementación actual.
2. Comprender su responsabilidad.
3. Identificar sus dependencias.
4. Evaluar el impacto del cambio.
5. Evitar romper funcionalidades existentes.
6. Mantener consistencia con la arquitectura.

No reescribir módulos completos si un cambio puntual es suficiente.

No eliminar funcionalidades existentes sin una justificación explícita.

## 20. Verificación

Después de implementar o modificar funcionalidades:

- Revisar el código.
- Comprobar las interacciones.
- Verificar el renderizado.
- Verificar errores.
- Verificar persistencia.
- Verificar navegación.
- Verificar responsive.
- Verificar rendimiento cuando corresponda.

No afirmar que algo está probado si no se comprobó realmente.

## 21. Desarrollo incremental

Implementar el proyecto por etapas.

No intentar construir todo el mundo, todas las regiones, todos los contenidos y todas las funcionalidades en una única implementación descontrolada.

Priorizar:

1. Arquitectura.
2. Mundo 3D base.
3. Primera región funcional.
4. Interacciones.
5. Panel educativo.
6. Progreso.
7. Optimización.
8. Expansión del roadmap.

La primera región debe servir como referencia de calidad para el resto del proyecto.

Una vez validada la estructura, expandir el mundo progresivamente.

## 22. Criterio final

Toda decisión de desarrollo debe priorizar:

1. Funcionalidad real.
2. Calidad de código.
3. Rendimiento.
4. Usabilidad.
5. Coherencia arquitectónica.
6. Calidad visual.
7. Experiencia educativa.
8. Mantenibilidad.

The Developer Kingdom debe ser una aplicación funcional, no una maqueta.

El código debe ser limpio, organizado, optimizado y suficientemente sólido para formar parte de un portfolio profesional.