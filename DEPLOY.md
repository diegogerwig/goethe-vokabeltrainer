# Despliegue web y sincronización (Supabase + Vercel / GitHub Pages)

Para visitar la web desde cualquier PC, tablet o móvil sin tener que iniciar nada ni reconectar archivos:

## 1. Crear las tablas en Supabase (1 minuto)
1. Abre tu proyecto en [Supabase](https://supabase.com/dashboard).
2. Ve a **SQL Editor → New query**.
3. Copia y pega el contenido completo de `supabase_schema.sql` y pulsa **Run**.
4. *(Opcional recomendado para uso personal rápido)*: en **Authentication → Providers → Email**, puedes desactivar **Confirm email** si quieres entrar inmediatamente al crear tu usuario sin esperar correo de confirmación.

## 2. Configurar tus claves en `config.js`
1. En Supabase, ve a **Project Settings → API Keys** (o **Data API**).
2. Copia:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **Publishable key** (`sb_publishable_...`) o **anon public key** *(nunca la `service_role` / secret key)*.
3. Pégalas en `goethe_vokabeltrainer/config.js`:
   ```js
   window.GOETHE_CONFIG = {
     SUPABASE_URL: 'https://tu-proyecto.supabase.co',
     SUPABASE_PUBLISHABLE_KEY: 'tu-publishable-key',
     WEB_APP_URL: '' // opcional: pega aquí tu URL de Vercel/GitHub Pages cuando la tengas
   };
   ```

## 3. Publicar la carpeta `goethe_vokabeltrainer/` como web permanente
Elige la opción que prefieras (ambas gratis):

- **Opción A — Vercel (30 segundos desde terminal):**
  ```powershell
  cd "c:\Users\Diego Gerwig\OneDrive - UTE Hirualde 2016\Diego Gerwig López\_idiomas\DEUTSCH\goethe_vokabeltrainer"
  npx vercel --prod
  ```
  Te dará una URL fija tipo `https://goethe-vokabeltrainer.vercel.app`.

- **Opción B — GitHub Pages:**
  Sube el contenido de `goethe_vokabeltrainer/` a un repositorio de GitHub y activa **Settings → Pages → Branch: main**.

## 4. Usar en cualquier equipo
1. Abre tu URL fija (o `DEUTSCH/goethe_vokabeltrainer.html` si prefieres abrirlo en local).
2. Pulsa **☁️ Iniciar sesión** una sola vez en cada dispositivo (crea tu usuario con email + contraseña).
3. A partir de ahí, todas las respuestas, palabras falladas, tiempos de estudio y el **Historial de sesiones anteriores** se sincronizan automáticamente en tiempo real entre todos tus equipos.
