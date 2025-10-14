import api from './api';

// Servicio para gestionar Paradas
export const paradasService = {
  // Obtener todas las paradas
  getAll: () => api.get('/paradas/').then(response => ({ data: { data: response.data } })),
  
  // Obtener parada por ID
  getById: (id) => api.get(`/paradas/${id}`),
  
  // Obtener parada por código
  getByCodigo: (codigo) => api.get(`/paradas/codigo/${codigo}`),
  
  // Crear nueva parada
  create: (parada) => api.post('/paradas/', parada),
  
  // Actualizar parada
  update: (id, parada) => api.put(`/paradas/${id}`, parada),
  
  // Eliminar parada
  delete: (id) => api.delete(`/paradas/${id}`),
  
  // Buscar paradas cercanas
  getCercanas: (longitud, latitud, radio = 500) => 
    api.get(`/paradas/cercanas?longitud=${longitud}&latitud=${latitud}&radio=${radio}`)
};

// Servicio para gestionar Rutas
export const rutasService = {
  // Obtener todas las rutas
  getAll: () => api.get('/rutas/').then(response => ({ data: { data: response.data } })),
  
  // Obtener rutas activas
  getActivas: () => api.get('/rutas/activas').then(response => ({ data: { data: response.data } })),
  
  // Obtener ruta por ID
  getById: (id) => api.get(`/rutas/${id}`),
  
  // Obtener ruta por código
  getByCodigo: (codigo) => api.get(`/rutas/codigo/${codigo}`),
  
  // Obtener versión activa de ruta
  getActivaByCodigo: (codigo) => api.get(`/rutas/codigo/${codigo}/activa`),
  
  // Crear nueva ruta
  create: (ruta) => api.post('/rutas/', ruta),
  
  // Actualizar ruta
  update: (id, ruta) => api.put(`/rutas/${id}`, ruta),
  
  // Eliminar ruta
  delete: (id) => api.delete(`/rutas/${id}`),
  
  // Crear nueva versión de ruta
  createNuevaVersion: (codigo, ruta) => api.post(`/rutas/codigo/${codigo}/nueva-version`, ruta),
  
  // Obtener historial de versiones
  getHistorial: (codigo) => api.get(`/rutas/codigo/${codigo}/historial`),
  
  // Marcar ruta como desviada
  marcarDesviada: (id) => api.put(`/rutas/${id}/marcar-desviada`)
};

// Servicio para gestionar Buses
export const busesService = {
  // Obtener todos los buses
  getAll: () => api.get('/buses/').then(response => ({ data: { data: response.data } })),
  
  // Obtener bus por ID
  getById: (id) => api.get(`/buses/${id}`),
  
  // Obtener bus por código
  getByCodigo: (codigo) => api.get(`/buses/codigo/${codigo}`),
  
  // Obtener bus por placa
  getByPlaca: (placa) => api.get(`/buses/placa/${placa}`),
  
  // Obtener buses por estado
  getByEstado: (estado) => api.get(`/buses/estado/${estado}`),
  
  // Obtener buses de una ruta
  getByRuta: (idRuta) => api.get(`/buses/ruta/${idRuta}`),
  
  // Crear nuevo bus
  create: (bus) => api.post('/buses/', bus),
  
  // Actualizar bus
  update: (id, bus) => api.put(`/buses/${id}`, bus),
  
  // Eliminar bus
  delete: (id) => api.delete(`/buses/${id}`),
  
  // Asignar bus a ruta
  asignarRuta: (id, idRuta) => api.put(`/buses/${id}/asignar-ruta`, { idRutaAsignada: idRuta }),
  
  // Cambiar estado del bus
  cambiarEstado: (id, estado) => api.put(`/buses/${id}/cambiar-estado`, { estado }),
  
  // Obtener estadísticas de la flota
  getEstadisticas: () => api.get('/buses/estadisticas')
};

// Servicio para gestionar Vehículos en tiempo real
export const vehiculosService = {
  // Obtener todos los vehículos activos
  getAllLive: () => api.get('/vehiculos/live').then(response => ({ data: response.data })),
  
  // Obtener estado en tiempo real
  getLive: (id) => api.get(`/vehiculos/${id}/live`),
  
  // Obtener datos históricos
  getHistorico: (id) => api.get(`/vehiculos/${id}/historico`),
  
  // Crear nuevo vehículo
  create: (vehiculo) => api.post('/vehiculos/', vehiculo),
  
  // Actualizar ubicación/estado
  update: (id, vehiculo) => api.put(`/vehiculos/${id}`, vehiculo),
  
  // Eliminar vehículo
  delete: (id) => api.delete(`/vehiculos/${id}`),
  
  // Stream de actualizaciones en vivo (SSE)
  stream: () => {
    const baseURL = api.defaults.baseURL || 'http://localhost:5001/api';
    return new EventSource(`${baseURL}/vehiculos/stream`);
  }
};

// Servicio para gestionar Pasajeros
export const pasajerosService = {
  // Obtener todos los pasajeros
  getAll: () => api.get('/pasajeros/').then(response => ({ data: { data: response.data } })),
  
  // Obtener pasajero por ID
  getById: (id) => api.get(`/pasajeros/${id}`),
  
  // Crear nuevo pasajero
  create: (pasajero) => api.post('/pasajeros/', pasajero),
  
  // Actualizar pasajero
  update: (id, pasajero) => api.put(`/pasajeros/${id}`, pasajero),
  
  // Eliminar pasajero
  delete: (id) => api.delete(`/pasajeros/${id}`)
};

// Servicio para gestionar Viajes
export const viajesService = {
  // Obtener todos los viajes
  getAll: () => api.get('/viajes/').then(response => ({ data: { data: response.data } })),
  
  // Obtener viajes activos
  getActivos: () => api.get('/viajes/activos').then(response => ({ data: { data: response.data } })),
  
  // Obtener viaje por ID
  getById: (id) => api.get(`/viajes/${id}`),
  
  // Iniciar nuevo viaje
  create: (viaje) => api.post('/viajes/', viaje),
  
  // Finalizar viaje
  finalizar: (id) => api.put(`/viajes/${id}/finalizar`),
  
  // Cancelar viaje
  delete: (id) => api.delete(`/viajes/${id}`),
  
  // Obtener historial de pasajero
  getByPasajero: (pasajeroId) => api.get(`/viajes/pasajero/${pasajeroId}`),
  
  // Obtener historial de vehículo
  getByVehiculo: (vehiculoId) => api.get(`/viajes/vehiculo/${vehiculoId}`),
  
  // Obtener estadísticas por ruta
  getEstadisticas: (rutaId) => api.get(`/viajes/estadisticas/${rutaId}`)
};

// Servicio para Monitoreo
export const monitoreoService = {
  // Obtener todos los eventos
  getAll: (filtros = {}) => {
    const params = new URLSearchParams(filtros);
    return api.get(`/monitoreo/?${params}`).then(response => ({ data: { data: response.data } }));
  },
  
  // Obtener eventos pendientes
  getPendientes: () => api.get('/monitoreo/pendientes').then(response => ({ data: { data: response.data } })),
  
  // Obtener eventos críticos
  getCriticos: () => api.get('/monitoreo/criticos').then(response => ({ data: { data: response.data } })),
  
  // Obtener evento por ID
  getById: (id) => api.get(`/monitoreo/${id}`),
  
  // Crear nuevo evento
  create: (evento) => api.post('/monitoreo/', evento),
  
  // Actualizar evento
  update: (id, evento) => api.put(`/monitoreo/${id}`, evento),
  
  // Eliminar evento
  delete: (id) => api.delete(`/monitoreo/${id}`),
  
  // Obtener eventos de vehículo
  getByVehiculo: (vehiculoId) => api.get(`/monitoreo/vehiculo/${vehiculoId}`),
  
  // Marcar evento como resuelto
  resolver: (id) => api.put(`/monitoreo/${id}/resolver`)
};

// Servicio general para health check
export const healthService = {
  check: () => api.get('/health')
};