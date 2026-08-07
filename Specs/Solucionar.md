
- [ ] El efecto del sobre debe ser personalizado a la familia, o grupo, por tanto seguiremos una regla simple. Si es un solo invitado en el grupo. Usaremos un copy de una persona. Si es una persona pero tiene opcion +1, entonces usaremos un copy que diga algo como "Estas invitado tu y un acompañante", si es más de uno en el grupo, independientemente de si tienen +1  o no, mostrar un mensaje en plural "Querida Familia Morales Ramirez, nos gustaria..." Esto aplica tambien para el form de confirmacion 
      **Familia Morales - Ramirez, este día no sería lo mismo sin ustedes.**

  > **Estado: PENDIENTE** (revisado 2026-07-25). Nada de esto existe todavía.
  >
  > **Qué hay hoy:**
  > - `app/WeddingApp.jsx:211` — sobre estándar (lila) con copy fijo: *"Con mucho
  >   cariño, **{guest}**, queremos que estés ahí."* No mira ni el tamaño del
  >   grupo ni `allowPlusOne`.
  > - `app/WeddingApp.jsx:166` — sobre dorado (padrinos) con copy fijo *"Querido
  >   **{guest}**…"*, siempre en masculino singular.
  > - `app/WeddingApp.jsx:905` — RSVP con plural fijo: *"{party.family}, este día
  >   no sería lo mismo sin **ustedes**."* Se ve igual para un grupo de una sola
  >   persona.
  > - `openerFor(party)` (`app/WeddingApp.jsx:1478`) solo decide dorado/lila por
  >   `role`; es el punto natural donde inyectar los copys (ya acepta `letterHi`).
  >
  > **Datos disponibles** (los sirve `/api/party`, ver `lib/repo.js:60`):
  > `party.guests[]` (→ tamaño del grupo), `party.allowPlusOne`, `party.family`,
  > `party.role`. Es decir, las tres ramas (1 persona / 1 persona +1 / grupo) se
  > pueden resolver en cliente sin tocar la BD ni el esquema.
  >
  > **A decidir antes de implementar:**
  > 1. **Género del copy singular.** No hay campo de género en `guest_members`
  >    (`db/migrations/003_guest_members.sql`), así que hoy no se puede elegir
  >    entre "Querido/Querida". Opciones: (a) copy neutro ("Te esperamos, **X**"),
  >    (b) añadir columna `gender` + selector en el panel. **Sugerencia: (a)** —
  >    cero coste y cero riesgo de equivocarse con alguien.
  > 2. **Regla de "grupo".** Se propone `party.guests.length > 1` → plural. Ojo:
  >    los miembros con `editable_name` (nombre vacío para rellenar en el form)
  >    cuentan igual como persona; confirmar que es lo esperado.
  > 3. **Etiqueta del grupo.** El plural usa `party.family` tal cual, que hoy es
  >    texto libre del panel ("Familia Morales - Ramírez", pero también podría ser
  >    "Norma Curiel"). Si se escribe un nombre suelto en un grupo de varios, el
  >    copy queda raro. ¿Se valida en el panel o se asume disciplina al dar de alta?
  > 4. **Copys exactos** de las tres variantes (sobre y RSVP) — pendientes de
  >    redacción final por los novios.
  >
  > **Alcance del cambio:** solo `app/WeddingApp.jsx` (Opener + sección RSVP).
  > Sin migración, sin cambios en API.

- [ ] El rol de cada persona cuando se agrega puede ser diferente, podemos tener en un mismo grupo dos padrinos, y el resto invitados. De esa misma forma debe quedar en el rol de la tabla.

  > **Estado: PENDIENTE** (revisado 2026-07-25). El rol sigue siendo **de grupo**,
  > no de persona.
  >
  > **Qué hay hoy:**
  > - `guests.role_id` (`db/migrations/002_guests.sql`) es el único rol; los
  >   miembros (`guest_members`) **no tienen columna de rol**.
  > - El panel solo pide el rol una vez, para todo el grupo:
  >   `app/novios/page.jsx:591` (`useState('invitado')`) y el `<select id="fRole">`
  >   de `app/novios/page.jsx:671`.
  > - La tabla de invitados pinta el rol del grupo en cada fila:
  >   `app/novios/page.jsx:142-150` copia `f.role` a cada persona y a cada +1;
  >   se renderiza en `app/novios/page.jsx:326` (`<RoleBadge role={p.role} />`).
  > - `createGuest()` (`lib/repo.js:324`) resuelve un solo `roleId` para el grupo.
  >
  > **Trabajo necesario (no trivial, toca esquema + API + panel):**
  > 1. Migración `008`: `ALTER TABLE guest_members ADD COLUMN role_id TINYINT
  >    UNSIGNED NULL` + FK a `roles`. `NULL` = hereda el rol del grupo, para no
  >    romper los grupos ya cargados.
  > 2. `lib/repo.js`: devolver el rol efectivo por miembro (`COALESCE(m.role_id,
  >    g.role_id)`) en `listGuests`/`getParty`, y aceptar rol por miembro en
  >    `createGuest` y en el update.
  > 3. `app/novios/page.jsx`: selector de rol por persona en el alta y en la
  >    edición; la tabla ya solo tiene que dejar de heredar `f.role`.
  >
  > **A decidir antes de implementar:**
  > 1. **¿El rol del grupo sigue existiendo?** Sí hace falta: manda en cosas de
  >    grupo — la variante dorada del sobre (`openerFor`, `WeddingApp.jsx:1478`)
  >    y la exención de RSVP (`rsvpRequiredForRole`, `lib/repo.js:25`, que excluye
  >    `novios`/`proveedor` también de las estadísticas). **Propuesta:** el rol de
  >    persona es **solo etiqueta** para la tabla/seating; el sobre y el RSVP
  >    siguen mandados por el rol del grupo. Confirmar que es lo que se quiere.
  > 2. **Caso mixto en el sobre.** Si un grupo tiene 2 padrinos + 2 invitados,
  >    ¿el sobre es dorado para todo el grupo (comparten enlace, así que sí por
  >    fuerza) o esos padrinos deberían ir en su propio grupo? Con enlace único
  >    por grupo no hay forma de dar dos sobres distintos.
  > 3. **Rol del +1.** Hoy hereda el del grupo. Propuesta: heredar el de su
  >    anfitrión.
  >
  > **Bloqueo:** el punto 1 (rol de grupo vs. rol de persona) hay que cerrarlo
  > antes de tocar código; cambia el diseño de la migración.
