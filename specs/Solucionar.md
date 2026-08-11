**Worktree:** main

- [x] El efecto del sobre debe ser personalizado a la familia o al individuo
	- [x] por tanto seguiremos una regla simple. Si es un solo invitado (aunque tenga +1). Usaremos un copy singular, por ejemplo Norma Curiel, 
	- [x] si es una familia o grupo usaremos plural como:  "Familia Curiel".  Esto aplica tambien para el form de confirmacion. 
	- [x] Guarda desde la bd si es una familia o es un invitado.
	- [x] Si en el panel se agregan a más de una persona en el form es un grupo o familia. Dame la opcion de elegir como grupo o como familia. 
	- [x] Si solo es una persona en la invitacion aunque tenga opción de acompañante, entonces se trata como indivioduo. 
- [x] El rol de cada persona cuando se agrega puede ser diferente, podemos tener en un mismo grupo dos padrinos, y el resto invitados. De esa misma forma debe quedar en el rol de la tabla.

---

## Cómo quedó implementado

- **BD** (`db/migrations/008_tipo_invitacion_y_roles_por_persona.sql`):
  - `guests.group_kind ENUM('individual','familia')` — tipo de invitación.
  - `guest_members.role_id` (FK a `roles`) — rol por persona.
  - Backfill del histórico: `familia` si el grupo tiene 2+ miembros; cada persona
    hereda el rol que tenía su grupo.
- **Individual vs familia:** no se elige en el panel, se **deriva** del número de
  personas (`groupKindFor` en `lib/repo.js`). Una sola persona es individual
  aunque tenga +1. Se acordó no usar «grupo» como categoría aparte: solo
  `individual` y `familia`.
- **Copy** (`app/WeddingApp.jsx`): un único flag `grupo` (= `party.isGroup`)
  gobierna singular/plural en sobre, sección RSVP, nota del modal, título del
  modal, pantalla de «ya confirmaron» y agradecimiento. Copy neutro en género
  («Con mucho cariño, X», en vez de «Querido/Querida»).
- **Rol por persona:** `select` por fila en el alta del panel (por defecto, el
  rol de la invitación) y la tabla del panel muestra el rol de la persona. El rol
  del **grupo** se mantiene como rol de la invitación: es quien decide la
  exención de RSVP (`novios`, `proveedor`).
- **Sobre dorado:** se enciende si el grupo es `padrinos` **o** si alguna persona
  del grupo lo es (`party.hasPadrinos`). En invitación familiar se rotula
  «Padrinos» en plural.
