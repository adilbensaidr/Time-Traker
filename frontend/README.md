# Frontend (React + Vite)

Este frontend mínimo está pensado para trabajar con tu backend existente en `http://localhost:7001`.

Rutas creadas (plantillas mínimas con H1):

- `/auth/register` -> muestra `/auth/register` (para usar con backend `/api/auth/register`)
- `/auth/login` -> muestra `/auth/login` (para usar con backend `/api/auth/login`)
- `/users/admin` -> muestra `/users/admin` (backend `/api/users/admin`)
- `/users/manager` -> muestra `/users/manager` (backend `/api/users/manager`)
- `/users/user` -> muestra `/users/user` (backend `/api/users/user`)

Cómo usar:

1. Desde la carpeta `frontend` instala dependencias:

```powershell
npm install
```

2. Levanta el servidor de desarrollo (usa el proxy configurado para `/api`):

```powershell
npm run dev
```

3. Abre `http://localhost:3000` y usa los links para navegar.

Notas:
- El proxy de Vite redirige `/api/*` al backend en `http://localhost:7001` por defecto. Asegúrate de que tu backend esté corriendo en ese puerto.
- No he modificado ningún archivo del backend.

Prueba rápida del flujo:

1. Abre `http://localhost:3000/auth/register` y crea un usuario (por ejemplo `user1` / `password`).
2. Abre `http://localhost:3000/auth/login` e inicia sesión con ese usuario. Deberías ver un mensaje de éxito y el token se almacenará en `localStorage`.
3. Ve a `http://localhost:3000/users/user` y pulsa el botón para llamar a `/api/users/user`. Si el token es válido verás la respuesta del backend; si no, verás el error (401/403).

Notas de seguridad y pruebas:
- Este frontend es mínimo y sólo para pruebas locales. No use este almacenamiento de token para producción sin medidas adicionales (HttpOnly cookies, refresh tokens, CSRF, etc.).
- Si el backend no está en `http://localhost:7002`, actualiza `vite.config.js` o el valor del `target` en la sección `server.proxy`.
