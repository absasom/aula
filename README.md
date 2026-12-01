# Plataforma de Curso — GitHub Pages + Supabase

## 1. Crear proyecto Supabase
1. Entra en https://supabase.com y crea un proyecto nuevo.
2. Copia Project URL y Publishable key (antes anon key) desde Settings → API.

## 2. Crear la base de datos
1. En Supabase, abre SQL Editor.
2. Pega TODO el contenido de supabase/schema.sql y pulsa Run.
3. Esto crea todas las tablas, políticas RLS y la contraseña inicial del profesor (cambia-esta-clave-profesor).

## 3. Crear bucket de Storage
1. Ve a Storage → New bucket.
2. Nombre: archivos.
3. Marca Public bucket.
4. Dentro crea las carpetas avatars, contents y proctoring.

## 4. Configurar el frontend
1. Abre js/config.js.
2. Sustituye TU-PROYECTO.supabase.co por tu Project URL.
3. Sustituye TU_ANON_KEY_AQUI por tu Publishable key.

## 5. Subir a GitHub
1. Crea un repositorio nuevo en GitHub.
2. Sube TODOS los archivos de este ZIP (index.html, css/, js/, supabase/).
3. Ve a Settings → Pages → Source: main branch, carpeta / (root).
4. Espera 1-2 minutos y abre la URL que te da GitHub Pages.

## 6. Primer uso
1. Entra como profesor con la contraseña cambia-esta-clave-profesor (cámbiala en la tabla app_config).
2. Crea un curso.
3. Crea alumnos (nombre, código, curso, foto opcional). El alumno se registra él mismo con su código y elige su contraseña en REGISTRO.
4. Crea contenidos, artículos, tests, olimpiadas y exámenes.
5. Crea canjes (skins y beneficios) desde la pestaña Canjes.
6. Para exámenes, copia el enlace y compártelo solo con quien quieras.

## 7. Tests vs Olimpiadas
- Tests normales: a tiempo libre, sin puntos extra.
- Olimpiadas: solo los 5 primeros en completar obtienen puntos.

## 8. Preguntas libres
- El profesor pone una "Respuesta válida" oculta para el alumno.
- La corrección automática compara la respuesta del alumno con esa respuesta válida (normalizando espacios y mayúsculas).

## 9. Seguridad
- Este MVP usa políticas RLS permisivas para funcionar sin backend propio.
- Para producción real, protege las operaciones de profesor con Edge Functions + service role key.
- No compartas la service_role key en el frontend.
