import React, { useState, useEffect } from 'react';
import { Car, MapPin, Activity, Clock, Map } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { vehiculosService, busesService, paradasService, rutasService } from '../services/transporteService';

// Configuración de iconos para Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Icono personalizado para buses
const busIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24">
      <path d="M8 6v6"/>
      <path d="M15 6v6"/>
      <path d="M2 12h19.6"/>
      <path d="M18 18h2s2 0 2-2V9s0-2-2-2H4s-2 0-2 2v7s0 2 2 2h2"/>
      <circle cx="7" cy="18" r="2"/>
      <path d="M9 18h5"/>
      <circle cx="16" cy="18" r="2"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

// Icono para paradas
const paradaIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
      <circle cx="12" cy="9" r="2.5"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [12, 24],
  popupAnchor: [0, -24]
});

const Vehiculos = () => {
  const [vehiculos, setVehiculos] = useState([]);
  const [buses, setBuses] = useState([]);
  const [paradas, setParadas] = useState([]);
  const [rutas, setRutas] = useState([]);
  const [rutasConCoordenadas, setRutasConCoordenadas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehiculo, setSelectedVehiculo] = useState(null);
  const [liveData, setLiveData] = useState({});
  const [showMap, setShowMap] = useState(false);
  const [mapCenter, setMapCenter] = useState([-16.5000, -68.1193]); // La Paz por defecto

  useEffect(() => {
    fetchData();
    // Simular datos de vehículos en tiempo real
    const interval = setInterval(() => {
      updateLiveData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Cargar buses, paradas y rutas en paralelo
      const [busesResponse, paradasResponse, rutasResponse] = await Promise.all([
        busesService.getAll(),
        paradasService.getAll(),
        rutasService.getActivas()
      ]);
      
      const busesData = busesResponse.data.data || [];
      const paradasData = paradasResponse.data.data || [];
      const rutasData = rutasResponse.data.data || [];
      
      setBuses(busesData);
      setParadas(paradasData);
      setRutas(rutasData);
      
      // Procesar rutas con sus coordenadas
      await processRutasConCoordenadas(rutasData, paradasData);
      
      // Simular datos de vehículos activos usando las rutas
      generateVehiculosFromRutas(busesData, rutasData, paradasData);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  // Función para procesar rutas y obtener coordenadas reales de calles
  const processRutasConCoordenadas = async (rutasData, paradasData) => {
    const rutasProcessed = [];
    
    for (let i = 0; i < rutasData.length; i++) {
      const ruta = rutasData[i];
      
      if (!ruta.paradasOrdenadas || ruta.paradasOrdenadas.length < 2) continue;
      
      // Obtener las paradas de la ruta en orden
      const paradasDeLaRuta = ruta.paradasOrdenadas
        .map(pOrdenada => {
          const parada = paradasData.find(p => p._id === pOrdenada.idParada);
          return parada ? {
            ...parada,
            orden: pOrdenada.orden
          } : null;
        })
        .filter(p => p !== null)
        .sort((a, b) => a.orden - b.orden);

      // Filtrar paradas con coordenadas válidas
      const paradasConCoordenadas = paradasDeLaRuta.filter(parada => 
        parada.ubicacion?.coordinates && 
        Array.isArray(parada.ubicacion.coordinates) && 
        parada.ubicacion.coordinates.length >= 2 &&
        typeof parada.ubicacion.coordinates[0] === 'number' &&
        typeof parada.ubicacion.coordinates[1] === 'number'
      );

      if (paradasConCoordenadas.length >= 2) {
        try {
          // Obtener la ruta real usando OSRM
          const routeCoordinates = await obtenerRutaReal(paradasConCoordenadas);
          
          rutasProcessed.push({
            ...ruta,
            paradas: paradasConCoordenadas,
            coordinates: routeCoordinates,
            color: ruta.color
          });
        } catch (error) {
          console.error(`Error procesando ruta ${ruta.nombreRuta}:`, error);
        }
      }
    }
    
    setRutasConCoordenadas(rutasProcessed);
  };

  // Función para obtener la ruta real entre paradas usando OSRM
  const obtenerRutaReal = async (paradas) => {
    if (paradas.length < 2) return [];
    
    try {
      // Construir la URL para OSRM
      const coordinates = paradas
        .map(p => `${p.ubicacion.coordinates[1]},${p.ubicacion.coordinates[0]}`) // OSRM usa lat,lng
        .join(';');
      
      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`;
      
      const response = await fetch(osrmUrl);
      
      if (!response.ok) {
        throw new Error('Error al obtener la ruta');
      }
      
      const data = await response.json();
      
      if (data.routes && data.routes.length > 0) {
        // Convertir las coordenadas de la ruta de [lng, lat] a [lat, lng] para Leaflet
        return data.routes[0].geometry.coordinates.map(coord => [coord[1], coord[0]]);
      } else {
        // Fallback: línea recta entre paradas
        return paradas.map(p => [p.ubicacion.coordinates[1], p.ubicacion.coordinates[0]]);
      }
    } catch (error) {
      console.error('Error al obtener la ruta real:', error);
      // Fallback: línea recta entre paradas
      return paradas.map(p => [p.ubicacion.coordinates[1], p.ubicacion.coordinates[0]]);
    }
  };

  const generateVehiculosFromRutas = (busesData, rutasData, paradasData) => {
    if (rutasConCoordenadas.length === 0) {
      // Fallback al método anterior si no hay rutas procesadas
      generateVehiculosFromParadas(busesData, paradasData);
      return;
    }

    const vehiculosActivos = busesData
      .filter(bus => bus.estado === 'operativo')
      .map(bus => {
        // Asignar una ruta aleatoria al bus
        const rutaAsignada = rutasConCoordenadas[Math.floor(Math.random() * rutasConCoordenadas.length)];
        
        if (!rutaAsignada || !rutaAsignada.coordinates || rutaAsignada.coordinates.length === 0) {
          return null;
        }

        // Seleccionar un punto aleatorio en la ruta
        const puntoEnRuta = Math.floor(Math.random() * rutaAsignada.coordinates.length);
        const coordenadaEnRuta = rutaAsignada.coordinates[puntoEnRuta];
        
        // Encontrar la parada más cercana
        let paradaCercana = null;
        if (rutaAsignada.paradas && rutaAsignada.paradas.length > 0) {
          paradaCercana = rutaAsignada.paradas[Math.floor(Math.random() * rutaAsignada.paradas.length)];
        }
        
        return {
          _id: bus._id,
          codigoBus: bus.codigoBus,
          placa: bus.placa,
          modelo: bus.modelo,
          ubicacionActual: {
            type: 'Point',
            coordinates: [
              coordenadaEnRuta[0], // lng (Leaflet usa [lat, lng], nosotros guardamos [lng, lat])
              coordenadaEnRuta[1]  // lat
            ]
          },
          rutaAsignada: rutaAsignada,
          paradaCercana: paradaCercana?.nombreParada || 'En tránsito',
          puntoEnRuta: puntoEnRuta,
          velocidad: Math.floor(Math.random() * 60) + 10, // 10-70 km/h
          pasajeros: Math.floor(Math.random() * bus.capacidad),
          capacidad: bus.capacidad,
          ultimaActualizacion: new Date(),
          estado: Math.random() > 0.8 ? 'parado' : 'en_ruta',
          combustible: Math.floor(Math.random() * 100),
          temperatura: Math.floor(Math.random() * 30) + 15 // 15-45°C
        };
      })
      .filter(v => v !== null);
    
    setVehiculos(vehiculosActivos);

    // Calcular centro del mapa basado en las ubicaciones de los vehículos
    if (vehiculosActivos.length > 0) {
      const avgLng = vehiculosActivos.reduce((sum, v) => sum + v.ubicacionActual.coordinates[0], 0) / vehiculosActivos.length;
      const avgLat = vehiculosActivos.reduce((sum, v) => sum + v.ubicacionActual.coordinates[1], 0) / vehiculosActivos.length;
      setMapCenter([avgLng, avgLat]);
    }
  };

  const generateVehiculosFromParadas = (busesData, paradasData) => {
    const paradasConCoordenadas = paradasData.filter(parada => 
      parada.ubicacion?.coordinates && 
      Array.isArray(parada.ubicacion.coordinates) && 
      parada.ubicacion.coordinates.length >= 2 &&
      typeof parada.ubicacion.coordinates[0] === 'number' &&
      typeof parada.ubicacion.coordinates[1] === 'number'
    );

    if (paradasConCoordenadas.length === 0) return;

    const vehiculosActivos = busesData
      .filter(bus => bus.estado === 'operativo')
      .map(bus => {
        // Seleccionar una parada aleatoria para ubicar el bus
        const paradaAleatoria = paradasConCoordenadas[Math.floor(Math.random() * paradasConCoordenadas.length)];
        
        // Agregar un pequeño offset aleatorio para simular movimiento cerca de la parada
        const offsetLng = (Math.random() - 0.5) * 0.002; // ±0.001 grados
        const offsetLat = (Math.random() - 0.5) * 0.002; // ±0.001 grados
        
        return {
          _id: bus._id,
          codigoBus: bus.codigoBus,
          placa: bus.placa,
          modelo: bus.modelo,
          ubicacionActual: {
            type: 'Point',
            coordinates: [
              paradaAleatoria.ubicacion.coordinates[0] + offsetLng, // lng
              paradaAleatoria.ubicacion.coordinates[1] + offsetLat  // lat
            ]
          },
          paradaCercana: paradaAleatoria.nombreParada,
          velocidad: Math.floor(Math.random() * 60) + 10, // 10-70 km/h
          pasajeros: Math.floor(Math.random() * bus.capacidad),
          capacidad: bus.capacidad,
          ultimaActualizacion: new Date(),
          estado: Math.random() > 0.8 ? 'parado' : 'en_ruta',
          combustible: Math.floor(Math.random() * 100),
          temperatura: Math.floor(Math.random() * 30) + 15 // 15-45°C
        };
      });
    
    setVehiculos(vehiculosActivos);

    // Calcular centro del mapa basado en las ubicaciones de los vehículos
    if (vehiculosActivos.length > 0) {
      const avgLng = vehiculosActivos.reduce((sum, v) => sum + v.ubicacionActual.coordinates[0], 0) / vehiculosActivos.length;
      const avgLat = vehiculosActivos.reduce((sum, v) => sum + v.ubicacionActual.coordinates[1], 0) / vehiculosActivos.length;
      setMapCenter([avgLng, avgLat]);
    }
  };



  const updateLiveData = () => {
    setVehiculos(prev => prev.map(vehiculo => {
      let nuevaUbicacion = vehiculo.ubicacionActual;
      let nuevoPuntoEnRuta = vehiculo.puntoEnRuta;
      let nuevaParadaCercana = vehiculo.paradaCercana;

      // Si el vehículo tiene una ruta asignada, moverlo a lo largo de la ruta
      if (vehiculo.rutaAsignada && vehiculo.rutaAsignada.coordinates && vehiculo.rutaAsignada.coordinates.length > 0) {
        const rutaCoords = vehiculo.rutaAsignada.coordinates;
        const velocidadNormalizada = vehiculo.velocidad / 100; // Factor de velocidad
        
        // Avanzar en la ruta basado en la velocidad (más rápido = más avance)
        const avance = Math.floor(velocidadNormalizada * 3) + 1; // 1-3 puntos de avance
        nuevoPuntoEnRuta = (vehiculo.puntoEnRuta + avance) % rutaCoords.length;
        
        const nuevaCoordenada = rutaCoords[nuevoPuntoEnRuta];
        nuevaUbicacion = {
          type: 'Point',
          coordinates: [
            nuevaCoordenada[0], // lng
            nuevaCoordenada[1]  // lat
          ]
        };

        // Actualizar parada cercana basada en la posición en la ruta
        if (vehiculo.rutaAsignada.paradas && vehiculo.rutaAsignada.paradas.length > 0) {
          const progreso = nuevoPuntoEnRuta / rutaCoords.length;
          const indiceParada = Math.floor(progreso * vehiculo.rutaAsignada.paradas.length);
          const paradaIndex = Math.min(indiceParada, vehiculo.rutaAsignada.paradas.length - 1);
          nuevaParadaCercana = vehiculo.rutaAsignada.paradas[paradaIndex]?.nombreParada || 'En tránsito';
        }
      } else {
        // Fallback: movimiento aleatorio sutil
        nuevaUbicacion = {
          type: 'Point',
          coordinates: [
            vehiculo.ubicacionActual.coordinates[0] + (Math.random() - 0.5) * 0.0005,
            vehiculo.ubicacionActual.coordinates[1] + (Math.random() - 0.5) * 0.0005
          ]
        };
      }

      return {
        ...vehiculo,
        ubicacionActual: nuevaUbicacion,
        puntoEnRuta: nuevoPuntoEnRuta,
        paradaCercana: nuevaParadaCercana,
        velocidad: Math.max(5, vehiculo.velocidad + (Math.random() - 0.5) * 10),
        pasajeros: Math.max(0, Math.min(vehiculo.capacidad, vehiculo.pasajeros + Math.floor((Math.random() - 0.5) * 3))),
        ultimaActualizacion: new Date(),
        combustible: Math.max(0, vehiculo.combustible - Math.random() * 1),
        estado: vehiculo.velocidad < 10 ? 'parado' : 'en_ruta'
      };
    }));
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'en_ruta':
        return 'bg-green-100 text-green-800';
      case 'parado':
        return 'bg-yellow-100 text-yellow-800';
      case 'mantenimiento':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getOcupacionColor = (porcentaje) => {
    if (porcentaje >= 90) return 'bg-red-500';
    if (porcentaje >= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const formatearTiempo = (fecha) => {
    const now = new Date();
    const diff = Math.floor((now - fecha) / 1000);
    
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    return `${Math.floor(diff / 3600)}h`;
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Monitoreo de Vehículos en Tiempo Real</h1>
          <p className="mt-1 text-sm text-gray-600">
            Seguimiento en vivo de la flota activa
          </p>
        </div>
        <button
          onClick={() => setShowMap(!showMap)}
          className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
            showMap ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
          } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
        >
          <Map className="w-4 h-4 mr-2" />
          {showMap ? 'Ocultar Mapa' : 'Ver en Mapa'}
        </button>
      </div>

      {/* Estadísticas generales */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Car className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Vehículos Activos</dt>
                  <dd className="text-lg font-medium text-gray-900">{vehiculos.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Velocidad Promedio</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {vehiculos.length > 0 
                      ? Math.round(vehiculos.reduce((acc, v) => acc + v.velocidad, 0) / vehiculos.length) 
                      : 0} km/h
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <MapPin className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">En Movimiento</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {vehiculos.filter(v => v.velocidad > 5).length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Última Act.</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {vehiculos.length > 0 ? 'Ahora' : '--'}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mapa de vehículos */}
      {showMap && vehiculos.length > 0 && (
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Ubicación de Vehículos en Tiempo Real</h3>
            <div className="h-96 w-full rounded-lg overflow-hidden">
              <MapContainer
                center={mapCenter}
                zoom={12}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                
                {/* Líneas de rutas */}
                {rutasConCoordenadas.map((ruta, index) => (
                  ruta.coordinates && ruta.coordinates.length > 1 && (
                    <Polyline
                      key={`ruta-${ruta._id}`}
                      positions={ruta.coordinates}
                      color={ruta.color}
                      weight={4}
                      opacity={0.7}
                    />
                  )
                ))}
                
                {/* Marcadores para paradas */}
                {paradas.map((parada) => {
                  if (!parada.ubicacion?.coordinates || 
                      !Array.isArray(parada.ubicacion.coordinates) || 
                      parada.ubicacion.coordinates.length < 2 ||
                      typeof parada.ubicacion.coordinates[0] !== 'number' ||
                      typeof parada.ubicacion.coordinates[1] !== 'number') {
                    return null;
                  }
                  
                  return (
                    <Marker
                      key={`parada-${parada._id}`}
                      position={[parada.ubicacion.coordinates[0], parada.ubicacion.coordinates[1]]} // [lng, lat] para Leaflet
                      icon={paradaIcon}
                    >
                      <Popup>
                        <div className="text-sm">
                          <div className="font-semibold text-purple-800">📍 {parada.nombreParada}</div>
                          <div className="text-gray-600">Código: {parada.codigoParada}</div>
                          <div className="text-gray-600 text-xs mt-1">
                            Lng: {parada.ubicacion.coordinates[0]}, 
                            Lat: {parada.ubicacion.coordinates[1]}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}

                {/* Marcadores para vehículos */}
                {vehiculos.map((vehiculo) => {
                  const ocupacionPorcentaje = Math.round((vehiculo.pasajeros / vehiculo.capacidad) * 100);
                  
                  return (
                    <Marker
                      key={`vehiculo-${vehiculo._id}`}
                      position={[vehiculo.ubicacionActual.coordinates[0], vehiculo.ubicacionActual.coordinates[1]]} // [lng, lat]
                      icon={busIcon}
                    >
                      <Popup>
                        <div className="text-sm min-w-48">
                          <div className="font-semibold text-green-800 mb-2">🚌 {vehiculo.codigoBus}</div>
                          <div className="space-y-1">
                            <div><strong>Placa:</strong> {vehiculo.placa}</div>
                            <div><strong>Modelo:</strong> {vehiculo.modelo}</div>
                            {vehiculo.rutaAsignada && (
                              <div><strong>Ruta:</strong> 
                                <span className="ml-1 px-2 py-1 text-xs rounded" style={{ backgroundColor: vehiculo.rutaAsignada.color + '20', color: vehiculo.rutaAsignada.color }}>
                                  {vehiculo.rutaAsignada.nombreRuta}
                                </span>
                              </div>
                            )}
                            <div><strong>Estado:</strong> 
                              <span className={`ml-1 px-2 py-1 text-xs rounded-full ${getEstadoColor(vehiculo.estado)}`}>
                                {vehiculo.estado.replace('_', ' ')}
                              </span>
                            </div>
                            <div><strong>Velocidad:</strong> {Math.round(vehiculo.velocidad)} km/h</div>
                            <div><strong>Pasajeros:</strong> {vehiculo.pasajeros}/{vehiculo.capacidad} ({ocupacionPorcentaje}%)</div>
                            <div><strong>Combustible:</strong> {Math.round(vehiculo.combustible)}%</div>
                            <div><strong>Temperatura:</strong> {vehiculo.temperatura}°C</div>
                            {vehiculo.paradaCercana && (
                              <div><strong>Cerca de:</strong> {vehiculo.paradaCercana}</div>
                            )}
                            <div className="text-xs text-gray-500 mt-2">
                              <strong>Coordenadas:</strong><br/>
                              Lng: {vehiculo.ubicacionActual.coordinates[0]}<br/>
                              Lat: {vehiculo.ubicacionActual.coordinates[1]}
                            </div>
                            <div className="text-xs text-gray-500">
                              Actualizado: {formatearTiempo(vehiculo.ultimaActualizacion)} ago
                            </div>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </div>
            
            {/* Leyenda del mapa */}
            <div className="mt-4">
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-600 mb-3">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-600 rounded-full mr-2"></div>
                  <span>Vehículos en operación</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-purple-600 rounded-full mr-2"></div>
                  <span>Paradas del sistema</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-1 bg-blue-600 mr-2"></div>
                  <span>Rutas de transporte</span>
                </div>
              </div>
              
              {/* Lista de rutas activas */}
              {rutasConCoordenadas.length > 0 && (
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-2">Rutas activas:</div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {rutasConCoordenadas.map((ruta) => (
                      <div key={ruta._id} className="flex items-center text-xs">
                        <div 
                          className="w-3 h-1 mr-1"
                          style={{ backgroundColor: ruta.color }}
                        ></div>
                        <span className="text-gray-600">{ruta.nombreRuta}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mensaje cuando el mapa está activado pero no hay datos */}
      {showMap && vehiculos.length === 0 && !loading && (
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-4 py-5 sm:p-6">
            <div className="text-center">
              <MapPin className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Mapa no disponible</h3>
              <p className="mt-1 text-sm text-gray-500">
                No hay vehículos activos para mostrar en el mapa.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Lista de vehículos */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Vehículos en Tiempo Real</h3>
          {loading ? (
            <div className="text-center">Cargando vehículos...</div>
          ) : (
            <div className="space-y-4">
              {vehiculos.map((vehiculo) => {
                const ocupacionPorcentaje = Math.round((vehiculo.pasajeros / vehiculo.capacidad) * 100);
                
                return (
                  <div key={vehiculo._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <Car className={`h-8 w-8 ${vehiculo.velocidad > 5 ? 'text-green-600' : 'text-gray-400'}`} />
                        </div>
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">{vehiculo.codigoBus}</h4>
                          <p className="text-sm text-gray-500">{vehiculo.placa} - {vehiculo.modelo}</p>
                          {vehiculo.rutaAsignada && (
                            <div className="flex items-center mt-1">
                              <div className="w-3 h-1 mr-2" style={{ backgroundColor: vehiculo.rutaAsignada.color }}></div>
                              <span className="text-xs text-gray-600">{vehiculo.rutaAsignada.nombreRuta}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6">
                        {/* Estado */}
                        <div className="text-center">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(vehiculo.estado)}`}>
                            {vehiculo.estado.replace('_', ' ')}
                          </span>
                          <p className="text-xs text-gray-500 mt-1">Estado</p>
                        </div>

                        {/* Velocidad */}
                        <div className="text-center">
                          <p className="text-lg font-semibold text-gray-900">{Math.round(vehiculo.velocidad)} km/h</p>
                          <p className="text-xs text-gray-500">Velocidad</p>
                        </div>

                        {/* Ocupación */}
                        <div className="text-center">
                          <div className="flex items-center space-x-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${getOcupacionColor(ocupacionPorcentaje)}`}
                                style={{ width: `${ocupacionPorcentaje}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{ocupacionPorcentaje}%</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">{vehiculo.pasajeros}/{vehiculo.capacidad} pasajeros</p>
                        </div>

                        {/* Combustible */}
                        <div className="text-center">
                          <p className="text-lg font-semibold text-gray-900">{Math.round(vehiculo.combustible)}%</p>
                          <p className="text-xs text-gray-500">Combustible</p>
                        </div>

                        {/* Ubicación */}
                        <div className="text-center">
                          {vehiculo.paradaCercana ? (
                            <div>
                              <p className="text-sm font-medium text-gray-900">Cerca de:</p>
                              <p className="text-xs text-purple-600 font-medium">{vehiculo.paradaCercana}</p>
                            </div>
                          ) : (
                            <p className="text-sm font-medium text-gray-900">
                              {vehiculo.ubicacionActual.coordinates[1].toFixed(4)}, 
                              {vehiculo.ubicacionActual.coordinates[0].toFixed(4)}
                            </p>
                          )}
                          <p className="text-xs text-gray-500">
                            Act. hace {formatearTiempo(vehiculo.ultimaActualizacion)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Información adicional */}
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-500">Temperatura Motor</span>
                          <span className={`text-sm font-semibold ${vehiculo.temperatura > 85 ? 'text-red-600' : 'text-green-600'}`}>
                            {vehiculo.temperatura}°C
                          </span>
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-500">Última Parada</span>
                          <span className="text-sm text-gray-900">
                            {formatearTiempo(new Date(Date.now() - Math.random() * 300000))} ago
                          </span>
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-500">Próxima Parada</span>
                          <span className="text-sm text-gray-900">
                            {Math.floor(Math.random() * 5) + 1} min
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {vehiculos.length === 0 && !loading && (
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-center">
            <Car className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No hay vehículos activos</h3>
            <p className="mt-1 text-sm text-gray-500">
              No se encontraron vehículos en operación en este momento.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vehiculos;