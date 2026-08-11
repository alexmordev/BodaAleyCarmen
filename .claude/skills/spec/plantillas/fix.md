# Plantilla `fix`

Archivo único, corto. El molde es síntoma → causa raíz → fix → validación.

```markdown
# Fix — <título en una línea>

**Worktree:** main | firstTree | n/a — <motivo>
**Fecha:** YYYY-MM-DD
**Tipo:** fix
**Estado:** en iteración
**Plantilla:** v1
**Origen:** <reporte, error en producción, bitácora de otra spec>

---

## 1. Síntoma

- <qué se observa, dónde y desde cuándo — hechos, no hipótesis>
- <si es de producción: navegador/dispositivo y si es móvil o escritorio>

## 2. Causa raíz

- <por qué pasa, con el archivo y línea si se conoce>

## 3. Fix

- <el cambio mínimo que corrige la causa raíz>

## 4. Validación

- [ ] <cómo se comprueba que el síntoma desapareció>
- [ ] <qué no se rompió>
```

## Reglas

- Si la causa raíz aún no se conoce, la spec no está lista: primero se
  diagnostica, no se escribe "investigar" como fix.
- Un fix no trae mejoras de paso. Si aparece una, es otra spec.
- Si el fix nace de la bitácora de una spec en depuración, cítala en `Origen` y
  deja el sha del arreglo en la fila de esa bitácora.
- Errores que solo se ven en producción (Hostinger) se validan también ahí: el
  `next build` local no es prueba suficiente.
