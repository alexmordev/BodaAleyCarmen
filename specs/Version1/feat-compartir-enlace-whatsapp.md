# Feat — Compartir la invitación por WhatsApp con el mensaje ya escrito

**Worktree:** main
**Fecha:** 2026-08-11
**Tipo:** feat
**Estado:** codeada / en depuración
**Plantilla:** v1
**Origen:** petición directa · roadmap Fase 7 — «Compartir el enlace final con los invitados»
**Rama:** feat/compartir-enlace-whatsapp @ 900ca0b — sale de `main`, no de `develop`: `develop` está 18 commits atrás y no contiene `app/novios/page.jsx`

---

## 1. Objetivo

Desde el panel de novios, cada invitado tiene un botón de WhatsApp que abre el
chat con un mensaje ya redactado (saludo con su nombre + su enlace). Los novios
dejan de escribir el mismo texto a mano para cada invitación.

## 2. Alcance

**Entra**
- Un template de mensaje único, en un solo archivo, con el nombre y el enlace
  del invitado interpolados.
- Botón de WhatsApp junto a *Copiar enlace* en las tres partes del panel que hoy
  copian una URL: tarjeta móvil, fila de la tabla de escritorio y el resultado
  del alta de invitados.

**No entra**
- Envío automático de mensajes (no hay API de WhatsApp Business; el botón solo
  abre el chat con el texto precargado y el usuario pulsa enviar).
- Elegir el número de destino desde el panel: no guardamos teléfonos, así que el
  enlace abre el selector de contacto de WhatsApp.
- Cambiar el comportamiento de *Copiar enlace*: sigue copiando solo la URL.
- Plantillas distintas por rol (novios / proveedor / invitado) o por tipo de
  grupo (familia / individual): un solo texto para todos.
- La vista previa de la tarjeta y su copy → [`fix-tarjeta-enlace-whatsapp.md`](fix-tarjeta-enlace-whatsapp.md).

## 3. Decisiones

- **Botón aparte en vez de cambiar *Copiar enlace*** — decidido por el usuario:
  copiar la URL pelada sigue siendo útil (pegarla en un correo, en una nota, en
  el navegador); meterle el mensaje completo rompería ese uso.
- **`https://wa.me/?text=<mensaje>` sin número** — es el único enlace de WhatsApp
  que funciona igual en móvil y en escritorio y no exige conocer el teléfono del
  invitado; abre el selector de contacto.
- **Template en `app/data/share.js`** — junto a `app/data/gifts.js`, que ya es el
  sitio donde viven los textos y datos editables sin tocar componentes.
- **Mensaje corto y general** — pedido explícito del usuario: un saludo, la
  fecha, el enlace y una línea de cierre. Nada personalizado por invitado más
  allá del nombre.

## 4. Entregables

Cada uno deja el producto utilizable de punta a punta; se demuestran en orden.

1. **Template + botón en la tarjeta móvil** — `app/data/share.js` con
   `mensajeInvitacion({ nombre, link })`, el icono de WhatsApp y el botón en
   `PersonCard` (`app/novios/page.jsx:505`), al lado de *Copiar enlace*.
   *Demo:* en el panel desde el móvil, pulsar WhatsApp en un invitado abre la app
   con el mensaje escrito y el enlace correcto; solo falta elegir contacto.

2. **Botón en la tabla de escritorio y en el alta** — mismo botón en
   `row-actions` (`app/novios/page.jsx:344`) y en el bloque de resultado del alta
   (`app/novios/page.jsx:837`), reutilizando el template del entregable 1.
   *Demo:* dar de alta un invitado nuevo y compartirlo por WhatsApp sin copiar ni
   pegar nada; lo mismo desde la tabla en escritorio.

## 5. Validación

- [x] El mensaje que llega al chat contiene el nombre del invitado y su enlace
      con el token correcto (`?i=<uuid>`). Comprobado sobre `enlaceWhatsApp`: el
      enlace viaja íntegro dentro del texto codificado.
- [x] Los acentos y la `ñ` llegan bien (el texto va con `encodeURIComponent`).
      Comprobado con «Begoña Núñez» → se decodifica sin pérdida.
- [ ] El botón funciona en móvil (abre la app) y en escritorio (abre WhatsApp Web
      o la app de escritorio). — pendiente de prueba en dispositivo real.
- [x] *Copiar enlace* sigue copiando **solo la URL**, sin el mensaje.
- [x] El invitado con `+1` no genera un botón duplicado con enlace distinto: el
      botón no se pinta en las filas `+1`, igual que *Borrar*.
- [x] Cambiar el texto del template en `app/data/share.js` cambia el mensaje en
      los tres puntos, sin tocar `page.jsx`.
- [x] `npm run build` compila y el panel no cambia de layout ni de paleta
      (el botón reutiliza las clases `mini` y `fam-actions` existentes).
