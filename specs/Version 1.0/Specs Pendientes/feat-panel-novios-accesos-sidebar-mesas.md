# Feat — Panel de novios (orden, menú, accesos, sidebar, mesas) y ajustes del sitio (música, dress code y copys)

**Worktree:** main
**Fecha:** 2026-08-10
**Tipo:** feat
**Estado:** en iteración
**Plantilla:** v1
**Origen:** petición directa (nota `Feat improving list of acceses- Mesas - Tabla invitados..md`)

---

## Cambios en revisión (v5)

Bloque temporal: se borra —junto con los marcadores `[v2]`, `[v3]`, `[v4]` y
`[v5]`— al aprobar la spec para codear.

**v5 · copys de alojamiento, regalos y RSVP**

- **Título y Objetivo** · los ajustes del sitio dejan de ser solo dress code y
  honor: entran tres copys sueltos (alojamiento, regalos, fecha de RSVP).
- **Alcance** · entra quitar la nota al pie de *Dónde quedarse*, reescribir el
  párrafo de regalos sin nombrar el efectivo y adelantar la fecha límite del RSVP
  al 30 de septiembre 2026; no entra tocar el bloque de transferencia ni la
  lógica del RSVP.
- **Decisiones** · el bloque bancario ya dice de qué va el regalo, así que el
  párrafo puede ser indirecto; la nota al pie se borra en vez de reescribirse.
- **Entregables** · uno nuevo: 9 (copys del sitio).
- **Validación** · tres condiciones nuevas.
- **Desvío del roadmap** · la justificación anota los tres copys como
  refinamiento de la Fase 3, misma puerta que el dress code.

**v4 · orden del panel, menú rápido, paginación del resumen y copy de honor**

- **Título y Objetivo** · el panel además se reordena y gana navegación; el sitio
  deja de hablar de «padrinos».
- **Alcance** · entran el orden nuevo de secciones, el menú rápido, la paginación
  del *Resumen por invitado* y el cambio de copy a «Asistente de Honor»; sale del
  «No entra» la línea que descartaba paginar el resumen; no entra renombrar el rol
  `padrinos` en BD ni rediseñar el sobre dorado.
- **Decisiones** · la paginación del resumen es de cliente (los datos ya llegan
  completos), el menú rápido es navegación por anclas, el orden va «alta →
  consulta → log», y «Asistente de Honor» es solo etiqueta visible.
- **Entregables** · tres nuevos: 6 (orden + menú), 7 (resumen paginado) y 8 (copy).
- **Validación** · cinco condiciones nuevas.
- **Desvío del roadmap** · la justificación anota el copy de honor como
  refinamiento de la Fase 3.

**v3 · dress code**

- **Título y Objetivo** · la spec cubre también el copy del código de vestimenta.
- **Alcance** · entran ejemplos por persona, los dos colores reservados con su
  nombre exacto, las prendas que no encajan y el aviso de jardín en noviembre; no
  entra rediseñar la sección ni añadirle fotos.
- **Decisiones** · el «no» se redacta en positivo; el azul reservado se nombra
  **Azul Navy**; los ejemplos se dan por tipo de prenda, no como norma rígida.
- **Entregables** · nuevo entregable 5 (segundo que toca el sitio).
- **Validación** · dos condiciones nuevas de dress code.
- **Desvío del roadmap** · la justificación anota que amplía un punto ya cerrado
  de la Fase 3.

**v2 · audio**

- **Título y Objetivo** · la spec ya no es solo del panel: incluye el
  comportamiento del audio del sitio.
- **Alcance** · entra la pausa automática de la música al perder visibilidad la
  pestaña; no entra tocar el botón de silencio, las canciones ni el crossfade.
- **Decisiones** · pausa por visibilidad reversible, con el botón de silencio como
  fuente de verdad.
- **Entregables** · nuevo entregable 4 (el único que toca el sitio, no el panel).
- **Validación** · dos condiciones nuevas de audio.
- **Desvío del roadmap** · la justificación menciona el pendiente de audio.

## 1. Objetivo

El panel de `/novios` deja de ser una lista larga: los ingresos se ven de 10 en 10
con buscador, la tabla de invitados se adelgaza y el detalle de cada persona
(dieta, tipo, enlace, borrado) vive en un panel lateral, y cada mesa se puede
renombrar y adornar con foto e historia desde el propio panel. **[v2]** Además, la
música del sitio deja de sonar sola en una pestaña que el invitado ya no está
mirando **[v3]** y la sección de código de vestimenta dice con ejemplos qué ponerse,
qué no y con qué clima contar. **[v4]** El panel además se lee en el orden en que se
usa —dar de alta, consultar, acomodar mesas, revisar el log— con un menú rápido
para saltar entre secciones, y el sitio deja de llamar «padrino» a nadie: quien
recibe el sobre dorado es **Asistente de Honor**. **[v5]** Y tres copys sueltos se
ponen al día: la nota al pie de *Dónde quedarse* deja de prometer una lista que no
va a llegar, el párrafo de regalos deja de decir «efectivo» y la fecha límite para
confirmar se adelanta al 30 de septiembre 2026.

## 2. Alcance

**Entra**
- Ingresos recientes paginados de 10 en 10, con buscador por grupo.
- Panel lateral (sidebar) que se abre al pulsar un invitado, con sus datos y sus
  acciones; la tabla pierde las columnas `Tipo` y `Dieta`.
- Edición de `dieta` y `tipo` (adulto/infancia) de una persona desde el sidebar.
- Mesas con **nombre editable**, **foto** y **historia**, foto e historia dentro
  de un dropdown de la tarjeta de la mesa.
- Subida de la foto de mesa desde el panel, guardada en
  `public/images/mesas/<id>.<ext>`; la BD guarda solo la ruta.
- [v2] La música del sitio se pausa cuando la pestaña deja de estar visible
  (cambiar de pestaña, minimizar, irse a otra app) y se reanuda al volver.
- [v3] Sección `Dress` del sitio con cuatro cosas nuevas: ejemplos de formal
  (vestido largo o midi · traje o camisa con pantalón de vestir), los dos colores
  reservados nombrados (**Blanco** para la novia, **Azul Navy** para el novio),
  aviso amable de qué prendas no encajan (jeans, chándal, gorras) y nota de que es
  un jardín en noviembre.
- [v4] Orden nuevo de las secciones del panel: cuadros de resumen (donde están),
  *Nuevo invitado*, *Resumen por invitado*, *Mesas* y, al final, *Ingresos
  recientes*.
- [v4] Menú rápido de navegación a esas cuatro secciones (los cuadros de resumen
  quedan fuera del menú).
- [v4] *Resumen por invitado* paginado de 10 en 10, sobre el resultado ya
  filtrado por su buscador y sus filtros.
- [v4] Copy visible del sitio y del panel sin «padrino/madrina»: el rol se llama
  **Asistente de Honor** (rol impreso en el sobre, etiqueta de la carta, badge del
  panel y textos que lo nombren). El sobre dorado se conserva tal cual.
- [v5] La nota al pie de la sección *Dónde quedarse* («Enlaces de búsqueda por
  zona · fijaremos casas concretas recomendadas pronto») desaparece.
- [v5] El párrafo de la sección *Regalos* se reescribe sin nombrar el efectivo ni
  la luna de miel de forma explícita: la insinuación basta y el bloque de
  transferencia que va debajo ya dice el cómo.
- [v5] La fecha límite del RSVP pasa de «15 de octubre 2026» a «30 de septiembre
  2026».

**No entra**
- Ver la foto o la historia de la mesa en el sitio de los invitados: esto es solo
  del panel.
- Cambiar el diseño del panel más allá de lo que exigen el sidebar y el dropdown
  (paleta, tipografías y tarjetas siguen igual).
- Reordenar mesas, cambiar su número de lugares ni sentar por arrastre.
- Editar nombre, rol o grupo de una persona desde el sidebar.
- [v4] Renombrar el rol `padrinos` en la BD ni en el código (tabla `roles`,
  `lib/repo.js`, API): el slug interno sigue igual y no hay migración; solo cambia
  el texto que se lee.
- [v4] Rediseñar el sobre dorado ni sus animaciones: cambia el texto del rol, no
  la variante `.opener.padrinos` ni sus estilos.
- [v4] Rediseñar la topbar del panel ni convertir el menú rápido en un sidebar de
  navegación: es un salto a secciones, no una reestructura.
- [v2] Tocar el botón de silencio, las dos canciones o el fundido cruzado de la
  sección Boda: la pausa por visibilidad se añade sin cambiar nada de eso.
- [v3] Rediseñar la sección de vestimenta: los bloques nuevos reutilizan los
  estilos que ya existen (`.dress`, `.rc`, `.free`); nada de fotos, moodboard,
  swatches nuevos ni cambios de paleta o tipografía.
- [v5] Tocar el bloque de transferencia de *Regalos* (`BANK`, campos copiables,
  concepto) ni la lista de alojamientos de *Dónde quedarse*: solo se quita la nota
  al pie y se reescribe el párrafo.
- [v5] Cambiar la lógica del RSVP, su cierre automático ni la fecha de la boda: la
  fecha límite es texto visible, no una regla que el código aplique.

## 3. Decisiones

- **La paginación de ingresos es del servidor** — `GET /api/admin/access` acepta
  `page` y `q` y devuelve 10 filas más el total; hoy trae 100 filas de golpe y con
  la boda encima el log crece sin techo. `summary` y `stats` siguen completos.
- **La foto se sube al servidor, no se pega por URL** — se sube desde el móvil
  mientras se acomodan las mesas, que es cuando se usa. Contrapartida aceptada: un
  redeploy limpio de Hostinger borra `public/images/mesas/` y hay que volver a
  subirlas (ver *Notas*).
- **Sin `sharp` en la subida** — es `devDependency` y puede no existir en
  producción; se valida tipo (`jpeg`/`png`/`webp`) y peso (≤ 4 MB) y se guarda el
  archivo tal cual.
- **El sidebar reemplaza a las columnas, no las duplica** — `Tipo` y `Dieta` salen
  de la tabla para que `Grupo`, `Rol`, `RSVP` y las acciones quepan sin apretarse;
  el detalle completo se lee en el panel lateral.
- **La edición de persona es un `PATCH /api/admin/guests`** — mismo endpoint que ya
  crea y borra miembros, con `memberId` y los campos a cambiar.
- **Las tarjetas de invitado en móvil siguen mostrando lo mismo** — ahí no hay
  columnas que estorben; pulsarlas abre el mismo sidebar.
- [v2] **La pausa por visibilidad es reversible y el botón de silencio manda** —
  al ocultarse la pestaña se pausa el audio activo; al volver, se reanuda **solo
  si el invitado no lo había silenciado a mano**. La alternativa (dejarlo
  silenciado hasta que lo reactive) obligaría a explicar por qué la música no
  vuelve. Se usa `visibilitychange` sobre el elemento activo, sin tocar el fundido
  cruzado ni el estado `muted`.
- [v3] **El azul reservado se llama Azul Navy** — el swatch ya es azul marino, pero
  la tarjeta dice solo «Azul»: nombrarlo evita que alguien llegue de azul cielo
  creyendo que cumple.
- [v3] **Las prendas que no encajan se dicen en positivo y una sola vez** — una
  línea amable («la fiesta pide algo más arreglado que jeans, chándal o gorra»), no
  una lista de prohibiciones: es una invitación, no un reglamento.
- [v3] **Los ejemplos se agrupan por prenda, no por «hombre / mujer» rígido** — se
  redactan como referencias de qué funciona («vestido largo o midi», «traje o
  camisa con pantalón de vestir») para que nadie quede fuera de la guía.
- [v3] **El clima va junto al dress code, no en `Venue`** — enterarse de que es un
  jardín en noviembre importa cuando se está eligiendo qué ponerse.
- [v4] **El orden del panel sigue el uso real: alta → consulta → mesas → log** —
  hoy *Nuevo invitado* está al final, después del log, y es lo primero que se hace
  al preparar la boda; los ingresos recientes son diagnóstico y bajan al pie.
- [v4] **La paginación del *Resumen por invitado* es de cliente** — al contrario
  que la de ingresos: `summary` ya llega completo en la misma carga y son cientos
  de filas, no un log que crece sin techo. Se pagina de 10 en 10 sobre el
  resultado ya filtrado y se vuelve a la página 1 al buscar o cambiar de filtro.
- [v4] **El menú rápido es navegación por anclas, no un router** — cada sección
  recibe un `id` y el menú hace scroll suave hasta ella; sin rutas nuevas ni estado
  compartido. Los cuadros de resumen quedan fuera porque están siempre a la vista.
- [v4] **«Asistente de Honor» es etiqueta visible, el slug interno sigue siendo
  `padrinos`** — renombrar el rol en BD obligaría a migración y a tocar
  `lib/repo.js`, la API y el panel por un cambio de palabra. La regla: el código
  dice `padrinos`, la persona lee «Asistente de Honor».
- [v4] **El sobre dorado se queda y solo cambia su texto** — la nota pide quitar la
  palabra, no el sobre: la variante dorada sigue distinguiendo a quien lo recibe.
- [v5] **La nota de alojamiento se borra, no se reescribe** — promete una lista
  curada («fijaremos casas concretas pronto») que nadie va a publicar; a un mes de
  la boda una promesa sin cumplir resta más que la aclaración que aporta.
- [v5] **El párrafo de regalos insinúa y el bloque bancario concreta** — decir
  «efectivo» encima de una CLABE es redundante y suena a tarifa; el texto habla del
  viaje y deja que los datos de transferencia digan el resto sin ponerle nombre.
- [v5] **La fecha límite solo cambia de texto** — no hay validación ni cierre
  automático atado a ella, así que adelantarla es una edición de copy en un único
  punto de `app/WeddingApp.jsx`.

## 4. Entregables

Cada uno deja el producto utilizable de punta a punta; se demuestran en orden.

1. **Ingresos recientes de 10 en 10 con buscador** — `GET /api/admin/access` con
   `page`/`q` y total; en el panel, buscador por grupo y controles
   *Anterior / Siguiente* con «página N de M» (tabla de escritorio y lista móvil).
   *Demo:* buscar una familia en el log, entrar a su enlace en otra pestaña,
   *Actualizar* y verla aparecer en la primera página.
2. **Sidebar del invitado con dieta y tipo editables** — la fila y la tarjeta
   abren un panel lateral (cierra con Escape o clic fuera) con grupo, rol, tipo,
   dieta, mesa, RSVP y las acciones de copiar enlace y borrar; `Tipo` y `Dieta`
   desaparecen de la tabla y se editan dentro del sidebar contra
   `PATCH /api/admin/guests`.
   *Demo:* abrir un invitado, cambiarle la dieta a «vegetariana», cerrar,
   *Actualizar* y ver el dato persistido al reabrir el sidebar.
3. **Mesas con nombre, foto e historia** — migración que añade `photo_path` y
   `story` a `tables`, `PATCH /api/admin/tables` para nombre/historia,
   `POST /api/admin/tables/photo` para el archivo, y en la tarjeta de cada mesa el
   nombre editable más un dropdown con la foto y la historia.
   *Demo:* renombrar una mesa a «Los primos», subirle una foto, escribir su
   historia, recargar el panel y ver todo en su dropdown.
4. [v2] **La música se pausa al salir de la pestaña** — `AudioController` en
   `app/WeddingApp.jsx` escucha `visibilitychange`: al ocultarse pausa el audio en
   curso, al volver lo reanuda si no estaba silenciado a mano. Único entregable
   que toca el sitio del invitado y no el panel.
   *Demo:* abrir el sobre con música, cambiar de pestaña y comprobar que se calla;
   volver y oírla otra vez; silenciar con el botón, cambiar de pestaña y volver:
   sigue en silencio.
5. [v3] **Dress code con ejemplos, colores reservados y clima** — la sección
   `Dress` de `app/WeddingApp.jsx` suma los ejemplos de qué es «formal» aquí, la
   línea de prendas que no encajan y la nota de jardín en noviembre; las tarjetas
   de color pasan a decir **Blanco** y **Azul Navy**. Solo copy y markup sobre los
   estilos existentes.
   *Demo:* abrir la sección en el móvil y leer de un tirón qué ponerse, qué evitar,
   qué dos colores están reservados y con qué clima contar.
6. [v4] **Panel reordenado con menú rápido** — en `app/novios/page.jsx` las
   secciones pasan a ir *Nuevo invitado* → *Resumen por invitado* → *Mesas* →
   *Ingresos recientes* (los cuadros de resumen no se mueven), cada una con su
   `id`, y encima aparece un menú de cuatro accesos que hace scroll hasta ellas.
   *Demo:* abrir el panel en el móvil, pulsar «Mesas» en el menú y aterrizar en la
   sección; bajar del todo y comprobar que el log queda al final.
7. [v4] **Resumen por invitado paginado** — controles *Anterior / Siguiente* con
   «página N de M» sobre la lista ya filtrada, en tabla de escritorio y en tarjetas
   móviles; buscar o cambiar de filtro devuelve a la página 1.
   *Demo:* con más de 10 invitados, recorrer dos páginas, filtrar por «Sin resp.»
   y ver que la paginación se recalcula desde la primera página.
8. [v4] **«Asistente de Honor» en todo el copy visible** — el rol impreso del sobre
   dorado, la etiqueta de la carta y el badge del panel dejan de decir
   «Padrino/Madrina/Padrinos»; el fallback de `getGuestRole()` en
   `app/WeddingApp.jsx` pasa a «Asistente de Honor». Sin migración: el slug
   `padrinos` sigue intacto en BD y código.
   *Demo:* abrir un enlace de ese rol y leer «Asistente de Honor» en el sobre y en
   la carta; abrir el panel y ver el mismo texto en el badge de esa persona.
9. [v5] **Copys de alojamiento, regalos y RSVP al día** — en `app/WeddingApp.jsx`
   se borra el `<p className="note">` del final de `Stay`, se reescribe el párrafo
   del bloque `.money` de `Gifts` sin nombrar el efectivo y la línea `.fine` del
   RSVP pasa a decir «antes del 30 de septiembre 2026». Tres ediciones de texto,
   sin estilos ni lógica nuevos.
   *Demo:* recorrer el sitio de un tirón: *Dónde quedarse* termina en la lista de
   casas, *Regalos* se lee sin la palabra «efectivo» y el RSVP pide respuesta antes
   del 30 de septiembre.

## 5. Validación

- [ ] Con más de 10 registros en `access_logs`, el panel muestra 10 filas y
      «página 1 de N»; *Siguiente* trae las 10 siguientes sin repetir ninguna.
- [ ] El buscador de ingresos filtra por nombre de grupo y la paginación se
      recalcula sobre el resultado filtrado (vuelve a la página 1).
- [ ] La tabla de escritorio no tiene columnas `Tipo` ni `Dieta`, y esos datos se
      leen en el sidebar.
- [ ] Pulsar una fila o una tarjeta abre el sidebar del invitado correcto; Escape
      y el clic fuera lo cierran.
- [ ] Cambiar dieta y tipo desde el sidebar sobrevive a un recargado completo de
      la página.
- [ ] Borrar y copiar enlace funcionan desde el sidebar igual que antes (el modal
      de confirmación sigue apareciendo).
- [ ] `npm run migrate` aplica la migración nueva sobre una BD ya migrada sin
      error y sin tocar las mesas existentes.
- [ ] Una mesa nueva se renombra, acepta una foto (`.jpg`/`.png`/`.webp`) y una
      historia, y los tres datos siguen ahí tras recargar.
- [ ] Un archivo que no sea imagen o que pese más de 4 MB se rechaza con aviso en
      el panel, sin dejar basura en `public/images/mesas/`.
- [ ] [v2] Al cambiar de pestaña (o minimizar) la música deja de oírse en menos de
      un segundo, y al volver a la pestaña suena de nuevo desde donde iba.
- [ ] [v2] Si el invitado silenció con el botón, salir y volver a la pestaña **no**
      reactiva la música; el crossfade de la sección Boda sigue funcionando tras
      un ciclo de salir y volver.
- [ ] [v3] La sección de vestimenta muestra los cuatro puntos (ejemplos, colores
      reservados con «Azul Navy», prendas que no encajan, jardín en noviembre) sin
      salirse del ancho de la columna en móvil ni introducir estilos nuevos de
      paleta o tipografía.
- [ ] [v3] Un tercero lee la sección y sabe decir qué ponerse y qué dos colores no
      usar, sin preguntar por WhatsApp.
- [ ] [v4] El panel muestra las secciones en el orden pedido y *Ingresos
      recientes* es la última antes del pie.
- [ ] [v4] El menú rápido lleva a las cuatro secciones y funciona igual en móvil y
      escritorio, sin tapar contenido al aterrizar.
- [ ] [v4] Con más de 10 invitados, el *Resumen por invitado* muestra 10 por página
      y «página 1 de N» en tabla y en tarjetas; *Siguiente* no repite filas.
- [ ] [v4] Buscar o cambiar de filtro en el resumen devuelve a la página 1 y el
      total de páginas se recalcula sobre lo filtrado.
- [ ] [v4] Ningún texto visible del sitio ni del panel dice «padrino», «madrina» ni
      «padrinos»; el rol se lee «Asistente de Honor» y el sobre dorado sigue
      apareciendo para quien lo tenía (el slug `padrinos` sigue en BD).
- [ ] [v5] La sección *Dónde quedarse* termina en la última tarjeta de
      alojamiento: no queda ninguna nota al pie ni hueco visible donde estaba.
- [ ] [v5] El párrafo de *Regalos* no contiene «efectivo» ni pide dinero de forma
      literal, y el bloque de transferencia sigue completo y copiable.
- [ ] [v5] El sitio dice «30 de septiembre 2026» como fecha límite del RSVP y no
      queda ninguna mención al 15 de octubre.
- [ ] `npm run build` compila sin errores nuevos.

## Notas

- Las fotos de mesa viven en el disco de Hostinger, fuera de git: un despliegue
  que reconstruya el árbol de trabajo las borra y las mesas quedan sin imagen (el
  dropdown debe tolerar `photo_path` apuntando a un archivo ausente). Si esto
  molesta en la práctica, mover las fotos a la BD es una spec aparte.

## Desvío del roadmap

- **Fase saltada:** ninguna fase lo contempla — la Fase 5 cerró el panel de novios
  y el pulido pendiente de la Fase 7 es del sitio, no del panel.
- [v2] **Justificación:** el panel es la herramienta con la que se administra la
  boda; el log de accesos ya crece sin paginar y las mesas se acomodan a mano en el
  móvil, donde la tabla actual no cabe. La pausa por visibilidad cierra además el
  pendiente de audio anotado en `roadmap.md` («en ocasiones la canción no se puede
  apagar»), que tampoco cuelga de ninguna fase. [v3] El dress code amplía un punto
  ya marcado como hecho en la Fase 3: es refinamiento de copy, del backlog
  *Contenido y copy*, no una fase nueva. [v4] El renombrado a «Asistente de Honor»
  entra por la misma puerta que el dress code (copy de la Fase 3); el reorden, el
  menú y la paginación del resumen son del mismo bloque de panel ya justificado.
  [v5] Los copys de alojamiento, regalos y RSVP entran por esa misma puerta:
  refinan puntos ya marcados como hechos en la Fase 3 (`Stay`, `Gifts`, RSVP) sin
  abrir fase nueva.
- **Aprobado:** 2026-08-10
