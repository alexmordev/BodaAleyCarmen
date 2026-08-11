# Fix — El alta de invitado pide dos veces los mismos datos

**Worktree:** main
**Fecha:** 2026-08-10
**Tipo:** fix
**Estado:** codeada / en depuración
**Plantilla:** v1
**Origen:** petición directa (captura del panel `/novios`, formulario «Nuevo invitado»)
**Rama:** fix/alta-invitado-campos-duplicados @ 133168c — sale de `main`
(`develop` está 13 commits por detrás y no tiene la base de la que depende el fix)

---

## 1. Síntoma

- En `/novios` → «Nuevo invitado», con una invitación individual se escribe el
  mismo nombre dos veces: en el campo «Invitada / invitado» y otra vez en la fila
  del invitado principal.
- El «Rol de la invitación» de la cabecera repite el `select` de rol que ya tiene
  cada persona en su fila.
- Escritorio, panel de novios. Presente desde que el alta pasó a pedir nombre y
  rol por persona.

## 2. Causa raíz

- El bloque de cabecera del formulario (`app/novios/page.jsx:691-726`: campo
  `group` + `row2` con rol y +1) es anterior a la lista de personas: cuando se
  añadió `guest_members` con nombre y rol por persona (migración
  `008_tipo_invitacion_y_roles_por_persona.sql`), la cabecera se quedó tal cual.
- `group` alimenta `guests.family`, que es la etiqueta que el sitio muestra en el
  sobre y en el RSVP (`party.family`). Por eso el campo no se podía borrar sin
  más: hay que derivar la etiqueta.

## 3. Fix

- Borrar el bloque de cabecera. El formulario empieza en «Invitados · el primero
  es el invitado principal».
- **Etiqueta (`guests.family`)**: con una sola persona es el nombre del principal.
  Con dos o más aparece un campo «Etiqueta de la familia», **editable**,
  prellenado con «Familia \<último apellido del principal\>»; se sigue
  reprellenando mientras el usuario no lo edite a mano.
- **Rol de la invitación**: se deriva del rol de la fila del principal (por
  defecto `invitado`). El `select` del principal deja de tener la opción
  «heredar»; las demás filas siguen heredando ese rol cuando su valor es `''`.
- **+1**: el toggle pasa a la fila del principal, donde ya se rotula «recibe el
  enlace y el +1». El `POST` sigue enviando `allowPlusOne` a nivel de grupo — el
  sitio y `saveRsvp` leen `guests.allow_plus_one` (`lib/repo.js:139`, `:219`) y
  esa ruta no se toca.
- La insignia «Invitación individual / familiar» y la nota de singular/plural se
  mueven al bloque «Invitados». Se mueven, no se reescriben: el copy del sitio y
  `groupKindFor` quedan igual.
- Validación del formulario: el guardia `!group.trim()` se sustituye por «el
  principal necesita un nombre», que es lo que garantiza una `family` no vacía
  (la API rechaza el body sin `family`, `app/api/admin/guests/route.js:56`).
- Sin cambio de esquema y sin cambio de contrato de la API.

## 4. Validación

- [ ] Alta con una persona: no aparece campo de etiqueta, se crea con
      `family` = nombre del principal, `group_kind = individual`, y el sitio abre
      en singular («…sin ti»).
- [ ] Alta con dos o más: aparece la etiqueta prellenada «Familia \<apellido\>»,
      se puede editar, y el sitio abre en plural («…sin ustedes»).
- [ ] Ningún dato se escribe dos veces: el nombre del principal solo se teclea en
      su fila.
- [ ] +1 activado en la fila del principal → `party.allowPlusOne` verdadero y el
      RSVP ofrece acompañante.
- [ ] Rol derivado: principal `padrinos` → sobre dorado; principal `novios` →
      exención de RSVP y botón *Panel de novios*.
- [ ] No se rompió: la tabla del panel, accesos, mesas y el CSV siguen mostrando
      la etiqueta; los grupos dados de alta antes del fix no cambian.
