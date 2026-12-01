# Plataforma de Curso — GitHub Pages + Supabase

## 1. Crear proyecto Supabase
1. Entra en https://supabase.com y crea un proyecto nuevo.
2. Copia Project URL y Publishable key (antes anon key) desde Settings → API.

## 2. Crear la base de datos
1. En Supabase, abre SQL Editor.
2. Pega TODO el contenido de supabase/schema.sql y pulsa Run.
3. Esto crea todas las tablas, políticas RLS, políticas de Storage y la contraseña inicial del profesor.

## 3. Crear bucket de Storage
1. Ve a Storage → New bucket.
2. Nombre: archivos.
3. Marca Public bucket.
4. Dentro crea las carpetas avatars, contents, proctoring y skins.

## 4. Configurar el frontend
1. Abre js/config.js.
2. Sustituye TU-PROYECTO.supabase.co por tu Project URL.
3. Sustituye TU_ANON_KEY_AQUI por tu Publishable key.

## 5. Subir a GitHub
1. Crea un repositorio nuevo en GitHub.
2. Sube TODOS los archivos de este ZIP.
3. Ve a Settings → Pages → Source: main branch, carpeta / (root).
4. Espera 1-2 minutos y abre la URL que te da GitHub Pages.

## 6. Primer uso
1. Entra como profesor con la contraseña cambia-esta-clave-profesor (cámbiala en la tabla app_config).
2. Crea un curso.
3. Crea alumnos (nombre, código, curso, foto opcional).
4. Crea contenidos, artículos, tests, olimpiadas y exámenes.
5. Crea canjes: si es una skin, sube una foto; al aprobarse el canje, esa foto se pone como foto de perfil del alumno.
6. En la pestaña Puntos puedes dar o quitar puntos a mano con un motivo.

## 7. Notas
- En la pestaña Notas selecciona curso y alumno.
- Verás los criterios como columnas con su peso en % y la nota editable.
- Puedes añadir criterios nuevos y guardar cambios.

## 8. Seguridad
- Este MVP usa políticas RLS permisivas para funcionar sin backend propio.
- Para producción real, protege las operaciones de profesor con Edge Functions + service role key.
- No compartas la service_role key en el frontend.
