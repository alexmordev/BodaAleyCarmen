-- Foto e historia de cada mesa. Son material del panel de novios (para acomodar
-- y recordar quién es quién en cada mesa); el sitio de los invitados no las usa.
--
-- photo_path guarda SOLO la ruta pública del archivo (p. ej.
-- /images/mesas/<id>.jpg), no el binario: la imagen vive en el disco del
-- servidor. Un redespliegue que reconstruya el árbol de trabajo puede borrarla,
-- así que el panel tolera una ruta que apunte a un archivo ausente.
ALTER TABLE tables
  ADD COLUMN photo_path VARCHAR(255) NULL AFTER seats,
  ADD COLUMN story      TEXT         NULL AFTER photo_path;
