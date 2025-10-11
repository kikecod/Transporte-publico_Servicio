# 🚀 Frontend del Sistema Puma Katari - Guía de Inicio Rápido

## ¿Qué es esto?

Este es el **frontend completo y funcional** para tu sistema de transporte público Puma Katari. Incluye todas las funcionalidades necesarias para administrar:

- 📊 **Dashboard** con estadísticas en tiempo real
- 🚏 **Paradas** - Gestión completa de paradas
- 🛣️ **Rutas** - Creación y administración de rutas con versionado
- 🚌 **Buses** - Control de la flota completa
- 🚗 **Vehículos** - Monitoreo en tiempo real
- 👥 **Pasajeros** - Registro y gestión de usuarios
- 🎫 **Viajes** - Seguimiento de viajes activos
- 📊 **Monitoreo** - Centro de alertas y eventos

## 🚀 Inicio Rápido

### Opción 1: Script Automático (Windows)
```bash
cd frontend
setup.bat
```

### Opción 2: Script Automático (Linux/Mac)
```bash
cd frontend
chmod +x setup.sh
./setup.sh
```

### Opción 3: Manual
```bash
cd frontend
npm install
npm start
```

## 📋 Requisitos

- ✅ **Node.js** (versión 16+)
- ✅ **Backend ejecutándose** en `http://localhost:5001`

## 🌐 Acceso

Una vez iniciado, el frontend estará disponible en:
**http://localhost:3000**

## 🎯 Funcionalidades Implementadas

### Dashboard Interactivo
- Estadísticas de buses operativos
- Contadores de paradas y rutas
- Viajes activos en tiempo real
- Estado de la flota

### Gestión Completa de Paradas
- ➕ Crear nuevas paradas con coordenadas GPS
- 📝 Editar información existente
- 🔍 Búsqueda por nombre o código
- 🗑️ Eliminar paradas

### Sistema de Rutas Avanzado
- 🛣️ Crear rutas con paradas ordenadas
- 📋 Selección visual de paradas
- 🔄 Sistema de versionado
- 📊 Estados de ruta (activa, desviada, inactiva)

### Control de Flota
- 🚌 Registro completo de buses
- 🔧 Estados (operativo, mantenimiento, fuera de servicio)
- 🛣️ Asignación automática a rutas
- 📊 Estadísticas de capacidad

### Monitoreo en Tiempo Real
- 📍 Ubicación GPS de vehículos
- ⚡ Velocidad y estado del motor
- 👥 Ocupación de pasajeros
- ⛽ Nivel de combustible
- 🌡️ Temperatura del motor

### Gestión de Pasajeros
- 👤 Registro completo de usuarios
- 📞 Información de contacto
- 🆔 Documentos de identidad
- 📅 Fecha de nacimiento y edad automática

### Sistema de Viajes
- 🎫 Creación de viajes con origen/destino
- ⏱️ Seguimiento de duración
- 📊 Estados (iniciado, en curso, finalizado, cancelado)
- 📈 Estadísticas por ruta

### Centro de Monitoreo
- 🚨 Alertas y eventos del sistema
- 🔥 Clasificación por severidad (baja, media, alta, crítica)
- 📋 Seguimiento de resolución
- 🔍 Filtros avanzados

## 🎨 Características del Diseño

- **Responsive Design** - Funciona en móvil, tablet y desktop
- **Navegación Intuitiva** - Menú lateral con iconos claros
- **Tema Moderno** - Diseño limpio con Tailwind CSS
- **Iconografía Consistente** - Lucide React icons
- **Estados de Carga** - Indicadores visuales para todas las operaciones
- **Modales Elegantes** - Formularios emergentes para crear/editar

## 🔧 Integración con Backend

El frontend está **completamente integrado** con tu backend:

- ✅ **Todos los endpoints** del API implementados
- ✅ **Manejo de errores** automático
- ✅ **Estados de carga** en todas las operaciones
- ✅ **Validación de datos** en formularios
- ✅ **Actualizaciones automáticas** de datos

## 📱 Compatibilidad

- **Navegadores:** Chrome, Firefox, Safari, Edge
- **Dispositivos:** Desktop, Tablet, Móvil
- **Resoluciones:** Desde 320px hasta 4K

## 🛠️ Tecnologías Utilizadas

- **React 18** - Framework principal
- **React Router** - Navegación SPA
- **Tailwind CSS** - Estilos modernos
- **Axios** - Cliente HTTP
- **Lucide React** - Iconos
- **Responsive Design** - Mobile-first

## 📊 Estructura de Carpetas

```
frontend/
├── src/
│   ├── components/     # Componentes principales
│   ├── services/       # Servicios de API
│   ├── App.js         # Aplicación principal
│   └── index.js       # Punto de entrada
├── public/            # Archivos estáticos
├── package.json       # Dependencias
└── README.md         # Documentación completa
```

## 🚀 Para Producción

```bash
npm run build    # Crear build optimizado
serve -s build   # Servir archivos estáticos
```

## 🆘 Solución de Problemas

### El frontend no carga
1. Verificar que Node.js esté instalado: `node --version`
2. Instalar dependencias: `npm install`
3. Verificar puerto 3000 disponible

### No se conecta al backend
1. Verificar backend en `http://localhost:5001`
2. Revisar consola del navegador para errores CORS
3. Verificar configuración del proxy

### Errores de estilos
1. Ejecutar `npm run build` para verificar compilación
2. Limpiar caché: `rm -rf node_modules && npm install`

## 🎯 Próximas Mejoras

- 🗺️ **Integración con mapas** (Google Maps/OpenStreetMap)
- 📊 **Gráficos avanzados** con Chart.js
- 🔔 **Notificaciones push** para alertas
- 📱 **PWA** para instalación móvil
- 🌙 **Modo oscuro**

## 📞 Soporte

¿Necesitas ayuda? El frontend está completamente funcional y documentado. Revisa el `README.md` completo en la carpeta frontend para más detalles.

---

**¡Tu sistema de transporte público está listo para usar! 🚌✨**