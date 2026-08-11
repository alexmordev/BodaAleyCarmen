-- Tipo de invitación (individual / familia) y rol por persona.
--
-- 1) guests.group_kind: de quién habla la invitación. Decide el copy del sitio
--    (singular "Norma Curiel, este día no sería lo mismo sin ti" vs plural
--    "Familia Curiel ... sin ustedes"), tanto en el sobre como en el RSVP.
--    Regla: una sola persona -> 'individual' AUNQUE tenga +1; dos o más ->
--    'familia'. Se deriva del número de miembros al crear el grupo (ver
--    createGuest en lib/repo.js), no es un campo suelto que el panel elija.
ALTER TABLE guests
  ADD COLUMN group_kind ENUM('individual','familia') NOT NULL DEFAULT 'individual' AFTER family;

-- Backfill del histórico con la misma regla.
UPDATE guests g
   SET g.group_kind = CASE
     WHEN (SELECT COUNT(*) FROM guest_members m WHERE m.guest_id = g.id) > 1 THEN 'familia'
     ELSE 'individual'
   END;

-- 2) guest_members.role_id: el rol es de la PERSONA, no del grupo. Un mismo
--    grupo puede llevar dos padrinos y el resto invitados, y así debe verse en
--    la tabla del panel. guests.role_id se mantiene como rol de la invitación
--    (gobierna la exención de RSVP); el sobre dorado se decide con el rol del
--    grupo O con que alguna persona del grupo sea padrino (ver openerFor).
--    NULL = hereda el rol del grupo.
ALTER TABLE guest_members
  ADD COLUMN role_id TINYINT UNSIGNED NULL AFTER type,
  ADD KEY idx_members_role (role_id),
  ADD CONSTRAINT fk_members_role FOREIGN KEY (role_id) REFERENCES roles(id);

-- Backfill: cada persona hereda el rol que hoy tiene su grupo.
UPDATE guest_members m
  JOIN guests g ON g.id = m.guest_id
   SET m.role_id = g.role_id;
