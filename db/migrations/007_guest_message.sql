-- Mensaje personalizado por grupo.
--
-- Texto libre y opcional que los novios escriben al crear el grupo en el panel.
-- Se muestra en el sitio, en el bloque de "confirmado" (.confirmed), justo
-- después de "¡Ahí estaremos!", y SOLO cuando alguien del grupo confirma que
-- sí asiste. Pensado para 2-3 líneas (el panel lo limita a 240 caracteres); la
-- columna deja holgura para no truncar acentos ni emojis en utf8mb4.
ALTER TABLE guests
  ADD COLUMN custom_message VARCHAR(400) NULL AFTER family;
