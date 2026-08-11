// Texto con el que se comparte la invitacion por WhatsApp desde el panel de
// novios. Unico lugar que hay que editar para cambiar el mensaje: los tres
// botones de compartir (tarjeta movil, tabla y alta) leen de aqui.

// Fecha en palabras. Si cambia, cambiarla tambien en el Hero de
// app/WeddingApp.jsx y en el <title> de app/layout.jsx.
export const FECHA_BODA = 'sábado 7 de noviembre de 2026'

// Emoji del saludo. Tiene que ser del plano basico (BMP, 3 bytes en UTF-8): el
// anillo 💍 (U+1F48D) es de plano astral —4 bytes, par suplente en UTF-16— y
// llegaba al chat convertido en «?». Candidatos seguros si se quiere cambiar:
// ✨ U+2728 · ❤ U+2764 · ⛪ U+26EA · ♥ U+2665.
const EMOJI = '✨'

// Dia de la boda como fecha de calendario (mes 0-indexado). Mismo dia que
// WEDDING_TARGET en app/WeddingApp.jsx, sin hora: aqui solo se cuentan dias.
const BODA = [2026, 10, 7]
const MS_DIA = 24 * 60 * 60 * 1000

// Dias que faltan contados por fecha de calendario local, no por horas: el dia
// de la boda es 0 y el dia anterior es 1 a cualquier hora. Negativo si ya paso.
export function diasParaLaBoda(hoy = new Date()) {
  const desde = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  const hasta = Date.UTC(...BODA)
  return Math.round((hasta - desde) / MS_DIA)
}

// Coletilla de la cuenta atras. Se omite (cadena vacia) el mismo dia de la boda
// y despues: "faltan 0 dias" o un numero negativo no tienen sentido en el chat.
function coletillaDias(dias) {
  if (dias > 1) return ` ¡Faltan ${dias} días!`
  if (dias === 1) return ' ¡Falta 1 día!'
  return ''
}

// Saludo + fecha + cuenta atras + enlace + cierre. Dos variantes segun a quien
// se le manda, porque el enlace es del grupo entero:
//   - familia  -> saluda a la etiqueta del grupo y habla en plural (ustedes),
//                 igual que el sitio ("no seria lo mismo sin ustedes").
//   - individual -> saluda a la persona y habla en singular.
// `nombre` es la etiqueta de la familia o el nombre de la persona; si viene
// vacio, el saludo queda generico en vez de decir "¡Hola undefined!".
export function mensajeInvitacion({ nombre, link, esFamilia = false, hoy }) {
  const saludo = nombre ? `¡Hola ${String(nombre).trim()}!` : '¡Hola!'
  const dias = coletillaDias(diasParaLaBoda(hoy))
  const cuerpo = esFamilia
    ? {
      invitacion: `Nos casamos el ${FECHA_BODA} y queremos que estén ahí.${dias}`,
      enlace: 'Esta es la invitación de su familia, con todos los detalles:',
      cierre: 'Ábranla para confirmar su asistencia. ¡Los esperamos!',
    }
    : {
      invitacion: `Nos casamos el ${FECHA_BODA} y queremos que estés ahí.${dias}`,
      enlace: 'Esta es tu invitación, con todos los detalles:',
      cierre: 'Ábrela para confirmar tu asistencia. ¡Te esperamos!',
    }
  return [
    `${saludo} ${EMOJI}`,
    '',
    cuerpo.invitacion,
    '',
    cuerpo.enlace,
    link,
    '',
    cuerpo.cierre,
    '',
    '— Alejandro & Carmen',
  ].join('\n')
}

// wa.me sin numero de destino: abre el selector de contacto de WhatsApp. Es el
// unico formato que funciona igual en movil (app) y en escritorio (WhatsApp Web
// o app de escritorio), y no exige guardar el telefono del invitado.
// encodeURIComponent conserva acentos, ñ y los saltos de linea del mensaje.
export function enlaceWhatsApp({ nombre, link, esFamilia = false }) {
  return `https://wa.me/?text=${encodeURIComponent(mensajeInvitacion({ nombre, link, esFamilia }))}`
}
