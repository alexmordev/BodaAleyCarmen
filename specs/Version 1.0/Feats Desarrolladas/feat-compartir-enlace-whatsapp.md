# Feat — Compartir la invitación por WhatsApp con el mensaje ya escrito

**Worktree:** main
**Fecha:** 2026-08-11
**Tipo:** feat
**Estado:** codeada / en depuración
**Plantilla:** v1
**Origen:** petición directa · roadmap Fase 7 — «Compartir el enlace final con los invitados»
**Rama:** feat/compartir-enlace-whatsapp @ 900ca0b — sale de `main`, no de `develop`: `develop` está 18 commits atrás y no contiene `app/novios/page.jsx`

---

## Cambios en revisión (v2)

Bloque temporal: se borra —junto con los marcadores `[v2]`— al cerrar la spec.

- **Objetivo / Alcance** · el mensaje pasa a tener dos variantes (familia e individual) y suma los días que faltan.
- **Decisiones** · a quién saluda el mensaje, por qué desaparece «es personal y solo tuya» y cómo se cuentan los días.
- **Entregables** · firma real del template (`esFamilia`) y el dato de tipo de grupo que guarda el alta.
- **Validación** · casillas nuevas para el saludo por tipo de grupo, la concordancia plural/singular y la cuenta atrás.

---

## 1. Objetivo

[v2] Desde el panel de novios, cada invitado tiene un botón de WhatsApp que abre
el chat con un mensaje ya redactado (saludo + fecha con cuenta atrás + su
enlace). Los novios dejan de escribir el mismo texto a mano para cada
invitación.

## 2. Alcance

**Entra**
- [v2] Un template en un solo archivo, con dos variantes según el tipo de grupo
  (familia / individual): saluda a la etiqueta de la familia o a la persona, e
  interpola el enlace del grupo.
- [v2] Los días que faltan para la boda, calculados en el momento de compartir.
- Botón de WhatsApp junto a *Copiar enlace* en las tres partes del panel que hoy
  copian una URL: tarjeta móvil, fila de la tabla de escritorio y el resultado
  del alta de invitados.

**No entra**
- Envío automático de mensajes (no hay API de WhatsApp Business; el botón solo
  abre el chat con el texto precargado y el usuario pulsa enviar).
- Elegir el número de destino desde el panel: no guardamos teléfonos, así que el
  enlace abre el selector de contacto de WhatsApp.
- Cambiar el comportamiento de *Copiar enlace*: sigue copiando solo la URL.
- [v2] Plantillas distintas por rol (novios / proveedor / invitado): el rol no
  cambia el texto. Por tipo de grupo sí hay dos variantes (ver *Entra*).
- [v2] Personalizar el mensaje invitado a invitado desde el panel: el texto sale
  del template y solo se edita en `app/data/share.js`.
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
- **[v2] El mensaje saluda al destinatario del enlace, no a la fila pulsada** —
  el enlace es del grupo entero: en una invitación familiar saluda a la etiqueta
  de la familia («¡Hola Familia Curiel-Ramírez!») y en una individual a la
  persona. Pulsar WhatsApp en cualquier miembro de una familia da el mismo
  mensaje.
- **[v2] Fuera «es personal y solo tuya»** — era falso en una invitación
  familiar. En su lugar, dos variantes con concordancia propia: la familiar
  habla en plural («queremos que estén ahí… ¡Los esperamos!»), igual que el sitio
  con `group_kind = familia`, y la individual en singular. El `+1` no cambia la
  variante: el grupo sigue siendo individual, como en el resto del panel.
- **[v2] Cuenta atrás por fecha de calendario, no por horas** — la víspera dice
  «¡Falta 1 día!» a cualquier hora. El mismo día de la boda y después la frase
  desaparece, para no mandar «faltan 0 días» ni un número negativo.

## 4. Entregables

Cada uno deja el producto utilizable de punta a punta; se demuestran en orden.

1. **Template + botón en la tarjeta móvil** — `app/data/share.js` con
   [v2] `mensajeInvitacion({ nombre, link, esFamilia })` y `diasParaLaBoda()`, el
   icono de WhatsApp y el botón en `PersonCard` (`app/novios/page.jsx:505`), al
   lado de *Copiar enlace*. [v2] `shareWa` decide nombre y variante a partir de
   `groupKind` de la fila.
   *Demo:* en el panel desde el móvil, pulsar WhatsApp en un invitado abre la app
   con el mensaje escrito y el enlace correcto; solo falta elegir contacto.

2. **Botón en la tabla de escritorio y en el alta** — mismo botón en
   `row-actions` (`app/novios/page.jsx:344`) y en el bloque de resultado del alta
   (`app/novios/page.jsx:837`), reutilizando el template del entregable 1.
   [v2] El alta guarda en `result` a quién saluda (`greet`: etiqueta de familia o
   principal) y si es familiar (`esFamilia`), porque el enlace recién creado aún
   no está en la tabla.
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
- [x] [v2] Un grupo `familia` saluda a la etiqueta del grupo y un `individual` a
      la persona, desde cualquiera de los tres botones.
- [x] [v2] La variante familiar concuerda en plural de punta a punta (estén ·
      su familia · Ábranla · su asistencia · Los esperamos) y la individual en
      singular. Sin rastro de «es personal y solo tuya».
- [x] [v2] La cuenta atrás dice «¡Faltan 88 días!» hoy, «¡Falta 1 día!» el 6 de
      noviembre de 2026 y desaparece el día 7 y después.
- [x] [v2] El template se puede probar fuera del navegador: `mensajeInvitacion`
      acepta `hoy` para fijar la fecha en pruebas.
- [ ] [v2] El emoji del saludo llega entero al chat. — pendiente de confirmar en
      el mismo cliente donde se vio roto el anillo.

## Bitácora

| Fecha | Síntoma | Causa raíz | Fix | Commit |
|---|---|---|---|---|
| 2026-08-11 | El emoji del anillo llega al chat como «?»: «¡Hola Familia Barrón Curiel! ?», con los acentos de la misma línea intactos | 💍 es U+1F48D, de plano astral: 4 bytes en UTF-8 y par suplente en UTF-16. Algo del camino hasta el chat solo digiere el plano básico y lo colapsa en un único U+FFFD; `app/data/share.js` guarda los bytes correctos | Emoji aislado en la constante `EMOJI` de `app/data/share.js`, con un BMP de 3 bytes (✨) y los candidatos seguros anotados al lado | af4f7ad |
