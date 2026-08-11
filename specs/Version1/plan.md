# Plan — A&C Wedding Version 1

**Fecha:** 2026-08-10
**Plantilla:** v1
**Roadmap:** `specs/roadmap.md`

---

## Specs de la versión

| Spec | Tipo | Estado | Desvío |
|---|---|---|---|
| [`fix-alta-invitado-campos-duplicados.md`](fix-alta-invitado-campos-duplicados.md) | fix | codeada / en depuración | sí |
| [`feat-panel-novios-accesos-sidebar-mesas.md`](feat-panel-novios-accesos-sidebar-mesas.md) | feat | en iteración | sí |
| [`fix-tarjeta-enlace-whatsapp.md`](fix-tarjeta-enlace-whatsapp.md) | fix | codeada / en depuración | — |
| [`feat-compartir-enlace-whatsapp.md`](feat-compartir-enlace-whatsapp.md) | feat | codeada / en depuración | — |
| [`Animacion del gato.md`](Animacion%20del%20gato.md) | feat | documentación | — |
| [`2026-07-22-rsvp-opcional-por-grupo/errores.md`](2026-07-22-rsvp-opcional-por-grupo/errores.md) | fix | documentación | — |

Estados: `pendiente` · `en iteración` · `lista para codear` ·
`codeada / en depuración` · `documentación` · `cancelada`

`feat-panel-novios-accesos-sidebar-mesas.md` nace de la nota
[`Feat improving list of acceses- Mesas - Tabla invitados..md`](Feat%20improving%20list%20of%20acceses-%20Mesas%20-%20Tabla%20invitados..md),
ya consumida por la spec. Las dos filas de `Animacion del gato.md` y
`2026-07-22-rsvp-opcional-por-grupo/errores.md` son specs anteriores a la
plantilla v1; se listan para que el inventario esté completo y no se reescriben.

`fix-tarjeta-enlace-whatsapp.md` y `feat-compartir-enlace-whatsapp.md` salen de
la misma petición: el fix corrige el copy de la tarjeta de WhatsApp y la feat
añade el botón para compartir con el mensaje escrito. Se separan porque un fix no
lleva mejoras de paso. Ambas adelantan puntos ya escritos en la **Fase 7** del
roadmap («SEO/social: título, meta y tarjeta al compartir el enlace» y «Compartir
el enlace final con los invitados»), así que no son desvío. Sus ramas
(`fix/tarjeta-enlace-whatsapp`, `feat/compartir-enlace-whatsapp`) salen de `main`
y no de `develop`, que está 18 commits atrás y no contiene el código afectado.

## Desvíos

- **`fix-alta-invitado-campos-duplicados.md`** — ninguna fase del roadmap lo
  contempla (el panel de novios se cierra en Fase 5 y el pulido pendiente de
  Fase 7 es del sitio, no del panel) · el formulario de alta es la herramienta con
  la que se dan de alta todos los invitados: teclear el nombre dos veces provoca
  etiquetas incoherentes en el sobre · aprobado 2026-08-10
- **`feat-panel-novios-accesos-sidebar-mesas.md`** — mismo caso: ninguna fase
  contempla pulir el panel · el log de accesos crece sin paginar y las mesas se
  acomodan desde el móvil, donde la tabla actual no cabe · aprobado 2026-08-10
