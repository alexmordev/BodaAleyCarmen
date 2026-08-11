# Feat — Panel de novios (accesos, sidebar, mesas) y ajustes del sitio (música y dress code)

**Worktree:** main
**Fecha:** 2026-08-10
**Tipo:** feat
**Estado:** en iteración
**Plantilla:** v1
**Origen:** petición directa (nota `Feat improving list of acceses- Mesas - Tabla invitados..md`)

---

## Cambios en revisión (v3)

Bloque temporal: se borra —junto con los marcadores `[v2]` y `[v3]`— al aprobar la
spec para codear.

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
qué no y con qué clima contar.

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

**No entra**
- Ver la foto o la historia de la mesa en el sitio de los invitados: esto es solo
  del panel.
- Cambiar el diseño del panel más allá de lo que exigen el sidebar y el dropdown
  (paleta, tipografías y tarjetas siguen igual).
- Reordenar mesas, cambiar su número de lugares ni sentar por arrastre.
- Paginar el *Resumen por invitado* (su buscador y filtros ya existen y bastan).
- Editar nombre, rol o grupo de una persona desde el sidebar.
- [v2] Tocar el botón de silencio, las dos canciones o el fundido cruzado de la
  sección Boda: la pausa por visibilidad se añade sin cambiar nada de eso.
- [v3] Rediseñar la sección de vestimenta: los bloques nuevos reutilizan los
  estilos que ya existen (`.dress`, `.rc`, `.free`); nada de fotos, moodboard,
  swatches nuevos ni cambios de paleta o tipografía.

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
  *Contenido y copy*, no una fase nueva.
- **Aprobado:** 2026-08-10