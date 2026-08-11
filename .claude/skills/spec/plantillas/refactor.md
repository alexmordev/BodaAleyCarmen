# Plantilla `refactor`

Lo que distingue a un refactor: el comportamiento no cambia. La spec tiene que
decir explícitamente qué queda invariante y qué riesgo se corre.

```markdown
# Refactor — <título en una línea>

**Worktree:** main | firstTree | n/a — <motivo>
**Fecha:** YYYY-MM-DD
**Tipo:** refactor
**Estado:** en iteración
**Plantilla:** v1
**Origen:** <deuda detectada, spec que lo dejó pendiente>

---

## 1. Objetivo

<Qué estructura queda distinta y por qué estorba la actual.>

## 2. Comportamiento invariante

- <qué debe seguir haciendo exactamente lo mismo, observable desde fuera>
- <si toca UI: el render queda idéntico píxel a píxel>

## 3. Riesgo

- **<Riesgo>** — <qué se rompería> · *Mitigación:* <cómo se detecta a tiempo>

## 4. Entregables

Cada paso deja el sistema funcionando; no hay estados intermedios rotos.

1. **<Paso>** — <qué mueve>. *Demo:* <qué sigue funcionando igual>.

## 5. Validación

- [ ] <prueba que pasaba antes y sigue pasando>
- [ ] <medición de que el objetivo se logró: menos duplicación, un solo punto de
      entrada, etc.>
```

## Reglas

- Si el comportamiento cambia, aunque sea "para mejor", no es refactor: es
  `feat` o `fix`.
- Sin forma de verificar el invariante (prueba, script, comparación de salida),
  el refactor no arranca.
- Partir `app/WeddingApp.jsx` o reorganizar `app/globals.css` es refactor solo
  si el sitio se ve exactamente igual al terminar.
