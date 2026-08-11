---
name: spec
description: Crea y opera specs de A&C Wedding (feat, fix, refactor, constitution/MVP) — entrevista, plantilla cerrada, estados, revisión con notas inline, bitácora de depuración, desvío del roadmap y automatización de rama/commits/drop. Úsala al crear una spec nueva, al aplicar correcciones sobre una spec existente, al aprobarla para codear, al codearla, al documentar errores encontrados o al descartar lo codeado.
---

# Skill `/spec`

Plantilla: **v1**. Toda spec que esta skill escribe declara con qué versión de
plantilla nació; specs de versiones anteriores no se reescriben.

Este repo es **un solo producto** (A&C Wedding), así que las specs no llevan
nivel de producto: cuelgan de `specs/` directamente.

## Subcomandos

| Invocación | Qué hace |
|---|---|
| `/spec` | Entrevista y crea una spec nueva (estado `en iteración`) |
| `/spec revisar <ruta>` | Aplica las notas inline del usuario, resume y marca los cambios |
| `/spec aprobar <ruta>` | Limpia marcadores, pasa a `lista para codear` y crea la rama |
| `/spec codear <ruta>` | Implementa entregable por entregable, un commit por cambio |
| `/spec debug <ruta>` | Normaliza a bitácora los errores anotados por el usuario |
| `/spec cerrar <ruta>` | Resume la bitácora y pasa a `documentación` |
| `/spec drop <ruta>` | Descarta lo codeado hasta el commit de arranque de la rama |

Sin argumentos, asume `/spec` (crear). Si el usuario nombra una spec sin
subcomando, pregunta cuál de las operaciones quiere.

## Reglas que nunca se rompen

- **Plantilla cerrada.** No se inventan secciones, no se agregan párrafos de
  relleno, no hay texto fuera de viñetas salvo la línea de encabezado de sección.
  Si algo no cabe en el molde, no va en la spec.
- **`Worktree` obligatorio.** Toda spec que toque código lo declara (`main` o el
  nombre de un worktree anidado, p. ej. `firstTree`). Si no es obvio, se
  pregunta. Si solo toca carpetas compartidas (`specs/`, `.claude/`), se escribe
  `n/a` con el motivo.
- **El tipo primero.** El tipo determina la plantilla, no al revés.
- **Entregables en cortes verticales.** Cada entregable deja el producto usable
  de punta a punta. Ver `referencia/cortes-verticales.md`.
- **PRs nunca.** Ramas y commits se automatizan; abrir o mergear un PR lo hace
  el usuario a mano. No ejecutes `gh pr create` ni equivalentes.
- **El diseño no se toca de paso.** Vale la regla 1 de `CLAUDE.md`: tipografías,
  paleta y layout solo cambian si la spec lo pide explícitamente.
- **Brevedad.** Si la spec pasa de ~120 líneas, algo se está explicando de más.

## Crear una spec — `/spec`

1. **Pregunta primero** con `AskUserQuestion`, agrupado: (a) tipo, (b) versión de
   destino, (c) worktree. No escribas nada en disco antes.
2. **Contrasta el roadmap** (`specs/roadmap.md`). Si la petición no corresponde a
   la fase vigente, aplica *Desvío del roadmap*.
3. **Escribe el archivo** con la plantilla del tipo:
   - `feat` → `plantillas/feat.md`
   - `fix` → `plantillas/fix.md`
   - `refactor` → `plantillas/refactor.md`
   - `constitution/MVP` → `plantillas/constitution.md` (cubre proyecto nuevo,
     MVP sobre legacy y replanteamiento por cambio de alcance)
4. **Ruta y nombre**:
   - Dentro de una versión: `specs/Version<N>/<tipo>-<slug>.md`
   - Sin versión (transversal): `specs/Cross/YYYY-MM-DD-<slug>.md`
   - `constitution/MVP`: `specs/{mission,tech-stack,roadmap}.md`
5. **Registra la spec en el plan general** de la versión
   (`specs/Version<N>/plan.md`, molde en `plantillas/plan-general.md`): fila con
   tipo, estado y desvío si lo hubo. Si el plan no existe, créalo con las specs
   que ya viven en esa carpeta.

## Encabezado obligatorio

```
**Worktree:** main | firstTree | n/a — <motivo si es n/a>
**Fecha:** YYYY-MM-DD
**Tipo:** feat | fix | refactor | constitution
**Estado:** en iteración
**Plantilla:** v1
**Origen:** <roadmap, spec previa, o petición directa>
```

Cuando existe rama, se agrega debajo:

```
**Rama:** <tipo>/<slug> @ <sha-de-arranque>
```

## Estados

| Estado | Significa | Se entra con |
|---|---|---|
| `en iteración` | El usuario la lee y deja notas; se corrige | `/spec` |
| `lista para codear` | Cerrada, en cola de desarrollo, con rama creada | `/spec aprobar` |
| `codeada / en depuración` | Implementada; se revisan errores en bitácora | `/spec codear` |
| `documentación` | Cerrada; forma parte de la documentación del proyecto | `/spec cerrar` |

El estado vive en el encabezado. Al cambiarlo, actualiza también la fila de la
spec en el plan general de la versión.

## Revisar — `/spec revisar <ruta>`

El usuario lee la spec completa y deja notas inline (`Nota:` / `Notas:` en
cualquier punto del documento). Ese es el ciclo de iteración.

1. Lee la spec entera, incluidas las notas.
2. Aplica cada nota donde corresponda: alcance, decisiones, entregables o
   validación. Una nota puede tocar varias secciones.
3. **Retira las notas** del documento — quedan consumidas, no se archivan.
4. **Marca lo tocado** con `[vN]` al inicio de cada viñeta modificada, donde `N`
   es el número de ronda de revisión (la primera revisión es `v2`).
5. **Agrega el bloque índice** justo después del `---` del encabezado:

```
## Cambios en revisión (vN)

Bloque temporal: se borra —junto con los marcadores `[vN]`— al aprobar la spec
para codear.

- **<Sección>** · <qué cambió>
```

6. **Resume en el chat** una tabla `nota → dónde quedó`, con una línea por nota.
   El usuario no debe releer la spec: el resumen y los marcadores le bastan.
7. Si una nota es ambigua o abre una decisión de producto, aplícala con el
   supuesto más razonable y dilo explícitamente en el resumen; no bloquees la
   ronda por eso.

Si el usuario propone algo que hace daño al diseño, dilo en una o dos líneas,
propón la alternativa y aplica igual lo que decida.

## Aprobar — `/spec aprobar <ruta>`

1. Borra el bloque `## Cambios en revisión` y todos los marcadores `[vN]`. El
   documento aprobado queda limpio; el historial vive en git.
2. `**Estado:** lista para codear`.
3. Crea la rama y anota `**Rama:**` con el sha de arranque
   (`referencia/git.md`). Si el worktree es `n/a`, se omite.
4. Actualiza la fila en el plan general.

## Codear — `/spec codear <ruta>`

- Se implementa **un entregable a la vez**, en el orden de la spec, y cada uno
  termina demostrable por su *Demo*.
- **Un commit por cambio**, referenciando la spec (`referencia/git.md`).
- Al terminar el primer entregable, `**Estado:** codeada / en depuración`.
- No toques el alcance: si hace falta algo que la spec no contempla, es una nota
  de revisión o un desvío, no una decisión silenciosa.
- Si el cambio toca el esquema de la BD, la migración va en `db/migrations/` con
  el runner existente (`scripts/migrate.mjs`); no se edita el esquema a mano.

## Bitácora de depuración — `/spec debug <ruta>`

Durante `codeada / en depuración` el usuario anota los errores que encuentra
directamente en la spec, en texto libre, bajo `## Bitácora`. La skill los
normaliza a esta tabla:

```
## Bitácora

| Fecha | Síntoma | Causa raíz | Fix | Commit |
|---|---|---|---|---|
```

- Una fila por error. `Síntoma` es lo que el usuario vio, no la hipótesis.
- `Causa raíz` se llena después de diagnosticar; si aún no se sabe, `—`.
- `Commit` es el sha corto del arreglo.
- El texto libre original se reemplaza por su fila; no se duplica.

## Cerrar — `/spec cerrar <ruta>`

1. Verifica que todas las casillas de `## 5. Validación` estén marcadas o
   justificadas; si alguna no aplica, márcala `n/a` con el motivo.
2. Resume la bitácora: las filas resueltas se conservan, las abiertas bloquean
   el cierre.
3. `**Estado:** documentación` y actualiza el plan general.

## Descartar lo codeado — `/spec drop <ruta>`

Operación destructiva. Ver `referencia/git.md` para el procedimiento exacto.
Requiere que el usuario escriba el slug de la spec como confirmación, y solo
retrocede hasta el sha de arranque anotado en `**Rama:**`. Nunca toca `main` ni
trabajo anterior a la rama.

## Desvío del roadmap

Dos niveles, según qué se desvíe:

- **Agregar una spec** que el roadmap no contempla → se registra en el plan
  general de la versión, en la columna `Desvío` de su fila y en la sección
  `## Desvíos` del plan.
- **Ampliar el alcance de una spec ya abierta** → se registra solo en esa spec,
  en un bloque al final:

```
## Desvío del roadmap

- **Fase saltada:** <fase del roadmap que queda pendiente>
- **Justificación:** <por qué ahora>
- **Aprobado:** YYYY-MM-DD
```

En ambos casos: avisa antes de escribir, pide OK explícito y no escribas el
bloque sin él. Si la petición sí encaja en la fase vigente, no escribas nada de
esto — el bloque solo existe cuando hubo desvío.

## Archivos de la skill

- `plantillas/feat.md`, `fix.md`, `refactor.md`, `constitution.md`
- `plantillas/plan-general.md`
- `referencia/cortes-verticales.md` — ejemplos de corte bueno y malo
- `referencia/git.md` — rama, commits y drop
