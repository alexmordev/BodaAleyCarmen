// Texto con el que se comparte la invitacion por WhatsApp desde el panel de
// novios. Unico lugar que hay que editar para cambiar el mensaje: los tres
// botones de compartir (tarjeta movil, tabla y alta) leen de aqui.

// Fecha en palabras. Si cambia, cambiarla tambien en el Hero de
// app/WeddingApp.jsx y en el <title> de app/layout.jsx.
export const FECHA_BODA = 'sábado 7 de noviembre de 2026'

// Saludo + fecha + enlace + cierre. Un solo texto para todos: no cambia por rol
// ni por tipo de grupo. `nombre` es la persona a la que se le manda; si viene
// vacio, el saludo queda generico en vez de decir "¡Hola undefined!".
export function mensajeInvitacion({ nombre, link }) {
  const saludo = nombre ? `¡Hola ${String(nombre).trim()}!` : '¡Hola!'
  return [
    `${saludo} 💍`,
    '',
    `Nos casamos el ${FECHA_BODA} y queremos que estés ahí.`,
    '',
    'Esta es tu invitación, es personal y solo tuya:',
    link,
    '',
    'Ábrela para ver todos los detalles y confirmar tu asistencia. ¡Te esperamos!',
    '',
    '— Alejandro & Carmen',
  ].join('\n')
}

// wa.me sin numero de destino: abre el selector de contacto de WhatsApp. Es el
// unico formato que funciona igual en movil (app) y en escritorio (WhatsApp Web
// o app de escritorio), y no exige guardar el telefono del invitado.
// encodeURIComponent conserva acentos, ñ y los saltos de linea del mensaje.
export function enlaceWhatsApp({ nombre, link }) {
  return `https://wa.me/?text=${encodeURIComponent(mensajeInvitacion({ nombre, link }))}`
}
