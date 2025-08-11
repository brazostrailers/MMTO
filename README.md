# Sistema de Asistencia TPMS (Tire Pressure Monitoring System) 🚛

Sistema de control de asistencia para soldadores con funcionalidad de rechazo y razones de ausencia.

## 🚀 Características

- **PWA (Progressive Web App)**: Funciona sin conexión
- **Sistema de Modal**: Para capturar razones de rechazo
- **Base de datos persistente**: SQLite con Docker volumes
- **Interfaz responsiva**: Optimizada para tablets y móviles
- **Docker containerizado**: Fácil despliegue
- **API REST**: Backend con Node.js y Express

## 🛠️ Tecnologías

### Frontend
- **HTML5**: Estructura semántica
- **CSS3**: Diseño responsivo con animaciones
- **JavaScript**: Funcionalidad interactiva y PWA
- **Service Worker**: Cache y funcionamiento offline

### Backend
- **Node.js 18-alpine**: Runtime de JavaScript
- **Express 4.18.2**: Framework web
- **SQLite 5.1.6**: Base de datos embebida
- **Docker**: Containerización
- **Nginx**: Servidor web para archivos estáticos

## 📦 Instalación

### Prerequisitos
- Docker y Docker Compose
- Git

### Pasos de instalación

1. **Clonar el repositorio**
   ```bash
   git clone <url-del-repo>
   cd MMTO
   ```

2. **Construir y ejecutar con Docker**
   ```bash
   docker-compose up --build
   ```

3. **Acceder a la aplicación**
   - Aplicación: http://localhost:3000
   - API: http://localhost:3001

## 🏗️ Estructura del proyecto

```
MMTO/
├── index.html          # Página principal
├── script.js           # Lógica de la aplicación
├── styles.css          # Estilos CSS
├── server.js           # Servidor backend
├── package.json        # Dependencias Node.js
├── Dockerfile          # Configuración Docker
├── docker-compose.yml  # Orquestación de contenedores
├── nginx.conf          # Configuración Nginx
├── supervisord.conf    # Supervisor para procesos
├── manifest.json       # Configuración PWA
├── sw.js               # Service Worker
└── assets/
    ├── logo-tpms.png   # Logo principal
    ├── logo-192.png    # Icono PWA 192x192
    └── logo-512.png    # Icono PWA 512x512
```

## 📊 Base de datos

### Tabla `employees`
- `id`: ID único del empleado
- `name`: Nombre completo
- `position`: Puesto de trabajo
- `department`: Departamento
- `created_at`: Fecha de creación

### Tabla `attendance_records`
- `id`: ID autoincremental
- `employee_id`: Referencia al empleado
- `date`: Fecha de la asistencia
- `status`: 'present' o 'absent'
- `rejection_reason`: Razón de rechazo (opcional)
- `timestamp`: Timestamp del registro

## 🔧 API Endpoints

### Empleados
- `GET /api/employees` - Obtener todos los empleados

### Asistencia
- `POST /api/attendance` - Marcar asistencia
- `GET /api/attendance/:date` - Obtener asistencias por fecha
- `GET /api/attendance/:startDate/:endDate` - Obtener asistencias por rango
- `DELETE /api/attendance/:employee_id/:date` - Eliminar registro

## ✨ Funcionalidades principales

### ✅ Marcar Presente
- Click en el botón ✓ verde
- Actualización inmediata en la interfaz
- Almacenamiento en base de datos

### ❌ Marcar Ausente con Razón
- Click en el botón ✗ rojo
- Se abre modal para ingresar razón de rechazo
- Validación: mínimo 10 caracteres
- Almacenamiento de la razón en base de datos

### 👁️ Ver Razones de Rechazo
- Click en el nombre del empleado ausente
- Se despliega collapse con la razón de rechazo
- Formato legible y estilizado

## 🐳 Docker

### Construcción
```bash
# Construir imagen
docker-compose build

# Ejecutar en background
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar contenedores
docker-compose down
```

### Volúmenes
- `mmto-database`: Almacena la base de datos SQLite de forma persistente

## 🔄 PWA (Progressive Web App)

### Características
- **Instalable**: Se puede instalar en dispositivos móviles
- **Offline**: Cache de recursos para funcionamiento sin conexión
- **Responsive**: Diseño adaptado a diferentes tamaños de pantalla
- **Fast**: Carga rápida con service worker

### Instalación en móvil
1. Abrir la aplicación en el navegador
2. Seleccionar "Agregar a pantalla de inicio"
3. La app aparecerá como una app nativa

## 🎨 Diseño

### Colores principales
- **Azul primario**: #007bff
- **Verde éxito**: #28a745  
- **Rojo peligro**: #dc3545
- **Gris texto**: #6c757d

### Responsive breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🔐 Seguridad

- Validación de datos en frontend y backend
- Sanitización de inputs
- Headers de seguridad configurados
- Base de datos con constraints

## 📝 Logs y debugging

### Logs del servidor
```bash
docker-compose logs mmto-attendance-system
```

### Debugging frontend
- Abrir DevTools (F12)
- Pestaña Console para logs JavaScript
- Pestaña Network para peticiones HTTP

## 🚀 Despliegue en producción

### Variables de entorno recomendadas
```bash
NODE_ENV=production
PORT=3001
```

### Consideraciones
- Usar HTTPS en producción
- Configurar proxy reverso (nginx/Apache)
- Backup regular de base de datos
- Monitoreo de recursos

## 🤝 Contribución

1. Fork del proyecto
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abrir Pull Request

## 📄 Licencia

Este proyecto es de uso interno para Brazos Trailers.

## 👥 Créditos

- **Desarrollado por**: GitHub Copilot
- **Para**: Brazos Trailers - Departamento de Producción
- **Fecha**: Agosto 2025

---

**Nota**: Este sistema está diseñado específicamente para el control de soldadores y sus procesos TPMS (Tire Pressure Monitoring System).
