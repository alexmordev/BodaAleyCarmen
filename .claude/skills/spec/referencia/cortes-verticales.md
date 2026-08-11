# Cortes verticales

Un entregable es un corte vertical cuando, al terminarlo, alguien puede usar algo
que antes no existía. Si al terminarlo no hay nada que enseñar, es una capa.

## Ejemplo: alta de invitados desde el panel de novios

**Bien** — cada punto atraviesa interfaz, API y datos:

1. **Alta de un grupo con enlace listo** — formulario en `/novios`, endpoint que
   lo atiende y las filas mínimas en `guests` + `guest_members`.
   *Demo:* dar de alta una familia y abrir su enlace en otra pestaña.
2. **Los miembros del grupo en la interfaz** — la tabla del panel muestra el
   grupo con sus personas y su estado de confirmación.
   *Demo:* confirmar desde el enlace y ver el cambio en el panel.
3. **Edición y baja del grupo** — cambiar nombres o eliminar el grupo desde el
   panel. *Demo:* borrar el grupo de prueba y ver que su enlace deja de entrar.

**Mal** — nada es usable hasta el final:

1. Crear todas las migraciones.
2. Crear la interfaz del panel.
3. Crear los endpoints.

## Cómo detectar el corte malo

- El entregable nombra una tecnología o una capa (migraciones, endpoints, CSS)
  en vez de una capacidad.
- Su *Demo* es "la migración corrió" o "el endpoint responde 200" en lugar de
  algo que el invitado o los novios ven en el sitio.
- Reordenar los entregables no cambia nada, porque ninguno se puede probar solo.

## Cuando de verdad hace falta cimiento

A veces el primer corte carga con infraestructura (una migración, el acceso por
token, un helper de `lib/`). Está bien: se incluye **dentro** del primer corte
vertical, lo mínimo para que ese corte funcione. No se convierte en un entregable
propio.

## Cortes en un sitio de una sola página

`app/WeddingApp.jsx` concentra las secciones, así que la tentación es cortar por
archivo. No: se corta por **sección visible del sitio** (Hero, Nosotros, Plan,
Venue, Gifts, RSVP). Un entregable deja una sección completa —contenido, estilo y
responsive— antes de pasar a la siguiente, igual que el enfoque acordado en
`specs/roadmap.md`.
