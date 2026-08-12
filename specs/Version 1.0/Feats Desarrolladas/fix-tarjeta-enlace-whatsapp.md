# Fix — La tarjeta del enlace en WhatsApp muestra un texto mal redactado

**Worktree:** main
**Fecha:** 2026-08-11
**Tipo:** fix
**Estado:** codeada / en depuración
**Plantilla:** v1
**Origen:** petición directa (captura `specs/screen/image.png`) · roadmap Fase 7 — «SEO/social: `<title>`, meta y tarjeta al compartir el enlace»
**Rama:** fix/tarjeta-enlace-whatsapp @ 900ca0b — sale de `main`, no de `develop`: `develop` está 18 commits atrás y no contiene el código afectado

---

## 1. Síntoma

- Al pegar el enlace de invitación en WhatsApp, la vista previa muestra
  **«Nos casamos donde y queremos que estés ahí.»** — la palabra *donde* sobra y
  la frase queda rota.
- Se ve en WhatsApp Web (captura `specs/screen/image.png`) y en la app móvil;
  es el mismo texto para cualquier enlace del sitio, con o sin token.
- El título (`Alejandro & Carmen · 07.11.2026`) y el dominio (`aleycarmen.site`)
  sí salen bien.

## 2. Causa raíz

- `app/layout.jsx:5` — `metadata.description` está escrita con la errata:
  `'Nos casamos donde y queremos que estés ahí.'`. Next la emite como
  `<meta name="description">` y WhatsApp la usa como bajada de la tarjeta.
- No hay `openGraph` declarado, así que la tarjeta se arma solo con `title` +
  `description`; no existe una segunda fuente que tape la errata.
- El mismo copy vive duplicado y también mal en el hero
  (`app/WeddingApp.jsx:295`: `Nos casamos y queremos que estés ahí..`, con
  punto doble).

## 3. Fix

- Corregir `metadata.description` en `app/layout.jsx` a
  **«Abre tu invitación: nos casamos y queremos que estés ahí.»**
- Declarar `metadata.openGraph` (`title`, `description`, `url`, `locale: 'es_MX'`,
  `type: 'website'`) con el mismo copy, para que la tarjeta no dependa de la meta
  genérica.
- Corregir el punto doble del hero en `app/WeddingApp.jsx:295`
  (`… estés ahí..` → `… estés ahí.`).

## 4. Validación

- [ ] Pegar un enlace de invitación en WhatsApp (móvil y Web) y ver la bajada
      **«Abre tu invitación: nos casamos y queremos que estés ahí.»**, sin la
      palabra *donde*. — pendiente de despliegue.
- [x] El HTML generado devuelve la nueva `<meta name="description">` y las `og:*`
      con ese texto (`og:title`, `og:description`, `og:url`, `og:site_name`,
      `og:locale`, `og:type`). Verificado sobre el build local.
- [x] El hero del sitio muestra un solo punto final.
- [x] `npm run build` compila y el título de la pestaña sigue siendo
      `Alejandro & Carmen · 07.11.2026`.
- [ ] Validado en producción (Hostinger), no solo en local: WhatsApp cachea la
      vista previa, así que se comprueba con un enlace no compartido antes.

## Notas

- La **imagen** de la vista previa (hoy el icono gris de la captura) queda
  **fuera de alcance** por decisión del usuario: se atiende en el pase de
  SEO/social de Fase 7 junto con el `og:image` definitivo.
- El template de mensaje para compartir por WhatsApp no entra aquí (un fix no
  trae mejoras de paso): va en
  [`feat-compartir-enlace-whatsapp.md`](feat-compartir-enlace-whatsapp.md).

nota:
Se sigue mostrando el mensaje mal redactado ![[Pasted image 20260811142912.png]]