# Plantilla `plan general` de versión

Vive en `specs/Version<N>/plan.md`. Es el inventario de las specs que la versión
requiere y el estado de cada una. Lo mantiene `/spec`: cada vez que una spec nace
o cambia de estado, su fila se actualiza.

```markdown
# Plan — A&C Wedding Version <N>

**Fecha:** YYYY-MM-DD
**Plantilla:** v1
**Roadmap:** `specs/roadmap.md`

---

## Specs de la versión

| Spec | Tipo | Estado | Desvío |
|---|---|---|---|
| [`feat-<slug>.md`](feat-<slug>.md) | feat | en iteración | — |
| [`fix-<slug>.md`](fix-<slug>.md) | fix | documentación | — |

Estados: `pendiente` · `en iteración` · `lista para codear` ·
`codeada / en depuración` · `documentación` · `cancelada`

## Desvíos

- **`<spec>`** — <fase del roadmap que no la contemplaba> · <justificación> ·
  aprobado YYYY-MM-DD
```

## Reglas

- Una spec que todavía no existe se lista como `pendiente` con su nombre
  previsto: el plan dice qué falta, no solo qué hay.
- La columna `Desvío` dice `sí` y remite a la sección `## Desvíos`; el detalle no
  se repite en la tabla.
- Una spec cancelada por replanteamiento conserva su fila con estado
  `cancelada` y una línea de motivo en `## Desvíos`.
- El plan no describe el trabajo — eso es la spec. Si una fila necesita
  explicación, va en la spec.
