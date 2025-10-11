# Frontend - Sistema Puma Katari

Este es el frontend para el Sistema de Transporte Público Puma Katari, desarrollado con React y Tailwind CSS.

## 🚀 Características

- **Dashboard interactivo** con estadísticas en tiempo real
- **Gestión completa** de paradas, rutas, buses, vehículos, pasajeros y viajes
- **Monitoreo en tiempo real** de la flota
- **Centro de monitoreo** para eventos y alertas
- **Interfaz responsive** optimizada para dispositivos móviles
- **Navegación intuitiva** con menú lateral

## 📋 Requisitos Previos

- Node.js (versión 16 o superior)
- npm o yarn
- Backend del sistema ejecutándose en `http://localhost:5001`

## 🛠️ Instalación

1. **Navegar al directorio del frontend:**
```bash
cd frontend
```

2. **Instalar dependencias:**
```bash
npm install
```

3. **Iniciar el servidor de desarrollo:**
```bash
npm start
```

La aplicación se abrirá automáticamente en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Layout.js          # Layout principal con navegación
│   │   ├── Dashboard.js       # Panel principal con estadísticas
│   │   ├── Paradas.js         # Gestión de paradas
│   │   ├── Rutas.js          # Gestión de rutas
│   │   ├── Buses.js          # Gestión de buses
│   │   ├── Vehiculos.js      # Monitoreo de vehículos en tiempo real
│   │   ├── Pasajeros.js      # Gestión de pasajeros
│   │   ├── Viajes.js         # Gestión de viajes
│   │   └── Monitoreo.js      # Centro de monitoreo y alertas
│   ├── services/
│   │   ├── api.js            # Configuración base de Axios
│   │   └── transporteService.js # Servicios de la API
│   ├── App.js                # Componente principal con rutas
│   ├── index.js              # Punto de entrada
│   └── index.css             # Estilos globales y Tailwind
├── package.json
├── tailwind.config.js
└── postcss.config.js
```

## 🎯 Funcionalidades Principales

### 1. Dashboard
- Estadísticas generales del sistema
- Estado de la flota en tiempo real
- Indicadores de actividad

### 2. Gestión de Paradas
- Crear, editar y eliminar paradas
- Búsqueda por nombre o código
- Visualización de coordenadas geográficas

### 3. Gestión de Rutas
- Crear rutas con paradas ordenadas
- Sistema de versionado de rutas
- Estados de ruta (activa, inactiva, desviada)

### 4. Gestión de Buses
- Registro completo de la flota
- Asignación de buses a rutas
- Control de estados (operativo, mantenimiento, fuera de servicio)

### 5. Monitoreo de Vehículos
- Seguimiento en tiempo real
- Datos de velocidad, ocupación y combustible
- Indicadores de temperatura y estado

### 6. Gestión de Pasajeros
- Registro de usuarios del sistema
- Información de contacto y documentos
- Historial de viajes

### 7. Gestión de Viajes
- Creación y seguimiento de viajes
- Estados de viaje (iniciado, en curso, finalizado, cancelado)
- Estadísticas por ruta

### 8. Centro de Monitoreo
- Eventos y alertas del sistema
- Clasificación por severidad
- Seguimiento de resolución

## 🔧 Configuración

### Variables de Entorno

El frontend se conecta al backend en `http://localhost:5001` por defecto. Esto se puede cambiar en `src/services/api.js`:

```javascript
const API_BASE_URL = 'http://localhost:5001/api';
```

### Proxy para Desarrollo

El `package.json` incluye una configuración de proxy para evitar problemas de CORS durante el desarrollo:

```json
"proxy": "http://localhost:5001"
```

## 🎨 Estilos y Diseño

El proyecto utiliza Tailwind CSS para el diseño con:

- **Colores principales:** Azul (#3b82f6) para elementos primarios
- **Diseño responsive:** Optimizado para escritorio, tablet y móvil
- **Iconos:** Lucide React para iconografía consistente
- **Componentes:** Diseño modular y reutilizable

## 📱 Responsive Design

La aplicación es completamente responsive e incluye:

- **Navegación móvil:** Menú hamburguesa para dispositivos pequeños
- **Tablas adaptables:** Scroll horizontal en pantallas pequeñas
- **Modales responsive:** Ajustados para diferentes tamaños de pantalla
- **Grid layouts:** Adaptación automática de columnas

## 🔄 Integración con Backend

El frontend se integra completamente con el backend a través de:

- **API REST:** Todos los endpoints documentados en `API_ENDPOINTS.md`
- **Manejo de errores:** Interceptores para errores globales
- **Loading states:** Indicadores de carga en todas las operaciones
- **Timeouts:** Configuración de 10 segundos para requests

## 🧪 Scripts Disponibles

```bash
# Desarrollo
npm start          # Inicia servidor de desarrollo

# Producción
npm run build      # Construye la aplicación para producción
npm test           # Ejecuta tests
npm run eject      # Expone configuración de Webpack (no recomendado)
```

## 🚀 Despliegue

Para desplegar en producción:

1. **Construir la aplicación:**
```bash
npm run build
```

2. **Servir archivos estáticos:**
```bash
# Con serve (recomendado)
npm install -g serve
serve -s build -l 3000

# O con cualquier servidor web estático
```

## 🔧 Personalización

### Agregar Nuevos Módulos

1. Crear el componente en `src/components/`
2. Agregar el servicio en `src/services/transporteService.js`
3. Incluir la ruta en `src/App.js`
4. Agregar al menú de navegación en `src/components/Layout.js`

### Modificar Estilos

Los estilos se pueden personalizar en:
- `tailwind.config.js` para colores y temas
- `src/index.css` para estilos globales
- Componentes individuales para estilos específicos

## 🐛 Solución de Problemas

### El frontend no se conecta al backend
- Verificar que el backend esté ejecutándose en `http://localhost:5001`
- Comprobar la configuración del proxy en `package.json`
- Revisar la consola del navegador para errores de CORS

### Problemas de estilos
- Verificar que Tailwind CSS esté correctamente configurado
- Ejecutar `npm run build` para ver si hay errores de compilación
- Comprobar que PostCSS esté procesando los estilos

### Errores de dependencias
```bash
# Limpiar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install
```

## 📚 Tecnologías Utilizadas

- **React 18** - Framework principal
- **React Router DOM** - Navegación
- **Axios** - Cliente HTTP
- **Tailwind CSS** - Framework de estilos
- **Lucide React** - Librería de iconos
- **Create React App** - Herramientas de desarrollo

## 📄 Licencia

Este proyecto forma parte del Sistema de Transporte Público Puma Katari.

## 🤝 Contribución

Para contribuir al proyecto:

1. Fork del repositorio
2. Crear una rama para la nueva funcionalidad
3. Implementar los cambios
4. Crear un Pull Request

## 📞 Soporte

Para soporte técnico o consultas sobre el frontend, contactar al equipo de desarrollo.