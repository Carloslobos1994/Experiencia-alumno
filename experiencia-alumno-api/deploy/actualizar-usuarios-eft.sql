-- Ejecutar UNA vez en la base PostgreSQL de AWS (los datos iniciales ya estaban cargados con los correos antiguos).
-- sudo -u postgres psql -d experiencia_alumno -f deploy/actualizar-usuarios-eft.sql
BEGIN;
UPDATE usuario SET email = 'maria@adminduocuc.cl',     rut = '09.999.999-3' WHERE email = 'mariafinanzas@adminduocuc.cl';
UPDATE usuario SET email = 'mario@profesorduocuc.cl'                         WHERE email = 'mari.huertas@profesorduocuc.cl';
UPDATE usuario SET email = 'dusty@profesorduocuc.cl',  rut = '13.456.789-9' WHERE email = 'du.tessini@profesor.duocuc.cl';
UPDATE usuario SET email = 'carlos@duocuc.cl'                                WHERE email = 'carlos.lobos@duocuc.cl';
SELECT nombre, rut, email, rol FROM usuario ORDER BY rol, nombre;
COMMIT;
