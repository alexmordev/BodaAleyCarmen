# Plantilla `constitution / MVP`

Cubre tres situaciones con el mismo molde: proyecto nuevo, MVP sobre un proyecto
ya iniciado (legacy) y replanteamiento por cambio de alcance.

**Obligatorio:** entrevista con `AskUserQuestion` agrupada en mission /
tech-stack / roadmap **antes** de escribir nada en disco.

Produce tres archivos en `specs/`:

## `mission.md`

```markdown
# Mission — A&C Wedding

**Fecha:** YYYY-MM-DD
**Plantilla:** v1

- **Idea central:** <una frase>
- **Para quién:** <usuario real, no "el negocio">
- **Qué deja de pasar cuando existe:** <el dolor que elimina>
- **Fuera de misión:** <lo que este producto nunca va a hacer>
```

## `tech-stack.md`

```markdown
# Tech stack — A&C Wedding

**Fecha:** YYYY-MM-DD
**Plantilla:** v1

- **<Capa>:** <tecnología> — <por qué esa>
- **Worktrees:** <qué se trabaja en la raíz (`main`) y qué en anidados>
- **Despliegue:** <rama que sirve Hostinger y cómo arranca>
- **Huecos conocidos:** <lo que falta decidir>
```

## `roadmap.md`

```markdown
# Roadmap — A&C Wedding

**Fecha:** YYYY-MM-DD
**Plantilla:** v1

## Version <N>

1. **<Fase>** — <qué queda usable al terminarla>
```

Fases muy pequeñas: si una fase no cabe en una spec, todavía es dos fases.

## Caso legacy

Cuando el proyecto ya existe y nunca tuvo specs:

1. Lee `CLAUDE.md`, `README.md`, `schema_database.md` y el código antes de
   preguntar; llega a la entrevista con una propuesta, no con una hoja en blanco.
2. El roadmap se reconstruye desde lo que ya está hecho: la fase 1 es siempre
   *lo que hoy funciona*, para que el resto cuelgue de ahí.
3. Marca en `tech-stack.md` lo que se heredó y no se eligió — es distinto de una
   decisión.

## Caso replanteamiento

Cuando cambia el alcance de una versión en curso:

1. No reescribas el roadmap anterior: agrega `## Version <N> — replanteada` con
   fecha y una línea de motivo.
2. Las specs de la versión que quedan sin sentido pasan a estado
   `documentación` con nota de cancelación en el plan general; no se borran.
3. Las specs que sobreviven se revisan con `/spec revisar` — el replanteamiento
   es una ronda de notas más, no una spec nueva.
