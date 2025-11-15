# TimeTracker Pro

Una aplicación completa de seguimiento de horas de trabajo con frontend React y backend Node.js.

## 🚀 Características

- **Autenticación segura** con JWT
- **Gestión de roles** (Admin, Manager, User)
- **Seguimiento de horas de trabajo** por zonas
- **Dashboard para managers** con totales y estadísticas
- **Panel de administrador** para gestión de usuarios
- **Interfaz moderna** con React y Vite

## 📋 Requisitos previos

- Node.js (versión 14 o superior)
- MongoDB
- npm o yarn

## 🔧 Instalación

### Backend

1. Navega al directorio raíz del proyecto:
```bash
cd TimeTracker
```

2. Instala las dependencias:
```bash
npm install
```

3. Configura las variables de entorno:
```bash
cp .env.example .env
```
Edita el archivo `.env` con tus configuraciones:
```
PORT=7001
JWT_SECRET=tu_clave_secreta_jwt
CONNECTION_STRING=tu_cadena_conexion_mongodb
```

4. Inicia el servidor backend:
```bash
npm run dev
```

### Frontend

1. Navega al directorio frontend:
```bash
cd frontend
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia el servidor de desarrollo:
```bash
npm run dev
```

## 🌐 Uso

1. Abre tu navegador y ve a `http://localhost:3000`
2. Regístrate como nuevo usuario o inicia sesión
3. Dependiendo de tu rol, tendrás acceso a diferentes funcionalidades:
   - **User**: Registrar horas de trabajo
   - **Manager**: Ver totales y gestionar horas de trabajo
   - **Admin**: Gestión completa de usuarios y sistema

## 📁 Estructura del proyecto

```
TimeTracker/
├── src/                    # Backend (Node.js/Express)
│   ├── config/            # Configuración de base de datos
│   ├── controllers/       # Controladores de la API
│   ├── middlewares/       # Middlewares de autenticación
│   ├── models/           # Modelos de MongoDB
│   └── routes/           # Rutas de la API
├── frontend/             # Frontend (React/Vite)
│   ├── src/
│   │   ├── components/   # Componentes React
│   │   ├── pages/       # Páginas de la aplicación
│   │   └── api.js       # Funciones de API
│   └── public/          # Archivos estáticos
└── README.md
```

## 🛠️ Tecnologías utilizadas

### Backend
- Node.js
- Express.js
- MongoDB con Mongoose
- JWT para autenticación
- bcryptjs para hash de contraseñas

### Frontend
- React 18
- Vite
- React Router DOM
- CSS moderno

## 📝 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesión

### Usuarios
- `GET /api/users/list` - Listar usuarios (Manager/Admin)
- `GET /api/users/zones` - Listar zonas disponibles

### Horas de trabajo
- `POST /api/workhours` - Crear registro de horas
- `GET /api/workhours` - Listar registros de horas
- `GET /api/workhours/totals` - Obtener totales agregados
- `PATCH /api/workhours/:id` - Actualizar registro
- `DELETE /api/workhours/:id` - Eliminar registro

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia ISC.

## 👨‍💻 Autor

- **Adil Bensaidr** - [GitHub](https://github.com/adilbensaidr)

## 🐛 Reporte de bugs

Si encuentras algún bug, por favor abre un issue en [GitHub Issues](https://github.com/adilbensaidr/Time-Traker/issues).