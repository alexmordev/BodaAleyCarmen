# Plantilla `feat`

Cinco secciones, ni una más. Todo en viñetas. Reemplaza `<...>`; borra lo que no
aplique en el encabezado.

```markdown
# Feat — <título en una línea>

**Worktree:** main | firstTree | n/a — <motivo>
**Fecha:** YYYY-MM-DD
**Tipo:** feat
**Estado:** en iteración
**Plantilla:** v1
**Origen:** <roadmap fase N | spec previa | petición directa>

---

## 1. Objetivo

<Dos o tres líneas: qué queda existiendo cuando esto termine. Sin justificar,
sin contexto histórico, sin beneficios de negocio.>

## 2. Alcance

**Entra**
- <capacidad concreta>

**No entra**
- <lo que alguien podría asumir que entra y no entra>

## 3. Decisiones

- **<Decisión en negritas>** — <por qué esa y no la alternativa obvia>.

## 4. Entregables

Cada uno deja el producto utilizable de punta a punta; se demuestran en orden.

1. **<Corte vertical>** — <qué incluye: sección del sitio + API + datos>.
   *Demo:* <qué se ve funcionando al terminarlo>.

## 5. Validación

- [ ] <condición verificable, no "funciona bien">

## Notas

- <solo si sobra algo que no cabe arriba; puede omitirse la sección entera>
```

## Errores frecuentes

- Entregables por capa (todas las tablas, todos los endpoints) → ver
  `../referencia/cortes-verticales.md`.
- Validación que repite el entregable en lugar de dar una condición comprobable.
- Sección 3 con decisiones que nadie discutió: si no hubo alternativa, no es
  decisión.
- Meter cambios de diseño "de paso": el look del sitio es réplica del prototipo
  y solo se toca si el objetivo de la spec lo dice.
