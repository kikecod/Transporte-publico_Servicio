import React, { useState, useEffect } from 'react';
import { Plus, Search, Users, Edit, Trash2, Phone, Mail, Map, MapPin, Car, Activity, Clock, Bus, Eye } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { pasajerosService, rutasService, vehiculosService, paradasService } from '../services/transporteService';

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

const Pasajeros = () => {
  const [pasajeros, setPasajeros] = useState([]);
  const [rutas, setRutas] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [paradas, setParadas] = useState([]);
  const [rutasConCoordenadas, setRutasConCoordenadas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [selectedRuta, setSelectedRuta] = useState(null);
  const [editingPasajero, setEditingPasajero] = useState(null);
  const [mapCenter, setMapCenter] = useState([-16.5000, -68.1193]); // La Paz por defecto
  const [eventSource, setEventSource] = useState(null);
  const [activeTab, setActiveTab] = useState('rutas'); // 'pasajeros' o 'rutas'
  const [connectionStatus, setConnectionStatus] = useState('connecting'); // 'connected', 'disconnected', 'connecting'
  const [mapKey, setMapKey] = useState(0); // Key para forzar re-render del mapa
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    fechaNacimiento: '',
    tipoDocumento: 'CI',
    numeroDocumento: ''
  });

  const tiposDocumento = ['CI', 'Pasaporte', 'Licencia'];

  useEffect(() => {
    console.log('🔌 Iniciando componente Pasajeros...');
    fetchAllData();
    setupSSE();

    return () => {
      console.log('🔌 Limpiando conexiones...');
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);

  // Debug: Monitorear cambios en vehículos
  useEffect(() => {
    console.log('🚌 Vehículos actualizados:', vehiculos.length, vehiculos.map(v => ({
      id: v._id,
      codigo: v.codigoBus,
      ruta: v.rutaAsignada?.nombreRuta,
      coordenadas: v.ubicacionActual?.coordinates,
      velocidad: v.velocidad,
      timestamp: v.ultimaActualizacion
    })));
    
    // Forzar re-render del mapa si está abierto
    if (showMapModal && selectedRuta) {
      console.log('🗺️ Forzando actualización del mapa modal');
    }
  }, [vehiculos, showMapModal, selectedRuta]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      await Promise.all([fetchPasajeros(), fetchRutasData()]);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPasajeros = async () => {
    try {
      const response = await pasajerosService.getAll();
      setPasajeros(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar pasajeros:', error);
    }
  };

  const fetchRutasData = async () => {
    try {
      console.log('🔄 Cargando datos de rutas, vehículos y paradas...');
      
      // Cargar rutas, vehículos y paradas en paralelo
      const [rutasResponse, vehiculosResponse, paradasResponse] = await Promise.all([
        rutasService.getActivas(),
        vehiculosService.getAllLive(),
        paradasService.getAll()
      ]);

      const rutasData = rutasResponse.data.data || [];
      const vehiculosData = vehiculosResponse.data || [];
      const paradasData = paradasResponse.data.data || [];

      console.log('📊 Datos cargados:', {
        rutas: rutasData.length,
        vehiculos: vehiculosData.length,
        paradas: paradasData.length
      });

      setConnectionStatus('connected');

      // Filtrar y transformar vehículos activos
      const vehiculosTransformados = vehiculosData
        .filter(v => {
          const esSimulacion = v.id?.startsWith('SIM_') || v._id?.startsWith('SIM_');
          const tieneUbicacion = v.ubicacion?.coordinates &&
            Array.isArray(v.ubicacion.coordinates) &&
            v.ubicacion.coordinates.length >= 2;

          const ultimaActualizacion = new Date(v.ultima_actualizacion || v.ultimaActualizacion);
          const ahora = new Date();
          const diferenciaMinutos = (ahora - ultimaActualizacion) / (1000 * 60);

          return esSimulacion && tieneUbicacion && diferenciaMinutos < 10;
        })
        .map(v => {
          // Si el vehículo no tiene ruta asignada, asignar una aleatoriamente para testing
          let rutaAsignada = v.rutaAsignada;
          if (!rutaAsignada && rutasData.length > 0) {
            const rutaAleatoria = rutasData[Math.floor(Math.random() * rutasData.length)];
            rutaAsignada = {
              _id: rutaAleatoria._id,
              nombreRuta: rutaAleatoria.nombreRuta,
              codigoRuta: rutaAleatoria.codigoRuta,
              color: rutaAleatoria.color
            };
            console.log(`🎲 Asignando ruta aleatoria ${rutaAleatoria.nombreRuta} al vehículo ${v.codigoBus || v.placa}`);
          }

          return {
            _id: v.id || v._id,
            codigoBus: v.codigoBus || `BUS-${v.placa}`,
            placa: v.placa,
            modelo: v.modelo || 'Modelo Genérico',
            ubicacionActual: v.ubicacion || v.ubicacionActual,
            rutaAsignada: rutaAsignada,
            paradaCercana: v.paradaCercana || 'En tránsito',
            velocidad: v.velocidad || 0,
            pasajeros: v.pasajeros || 0,
            capacidad: v.capacidad || 40,
            ultimaActualizacion: new Date(v.ultima_actualizacion || v.ultimaActualizacion),
            estado: v.estado || 'operativo',
            combustible: v.combustible || 100,
            temperatura: v.temperatura || 85,
            puntoEnRuta: v.puntoEnRuta || 0
          };
        });

      console.log('🚌 Vehículos filtrados y transformados:', vehiculosTransformados.length);

      setRutas(rutasData);
      setVehiculos(vehiculosTransformados);
      setParadas(paradasData);

      // Procesar rutas con coordenadas
      await processRutasConCoordenadas(rutasData, paradasData);

    } catch (error) {
      console.error('❌ Error cargando datos de rutas:', error);
      setConnectionStatus('disconnected');
      
      // En caso de error de timeout, mantener los datos actuales
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        console.log('⚠️ Timeout detectado - manteniendo datos actuales');
        // No limpiar los datos, solo avisar del problema de conexión
        console.log('🔄 Datos actuales mantenidos:', {
          rutas: rutas.length,
          vehiculos: vehiculos.length, 
          paradas: paradas.length
        });
      } else {
        // Solo para otros tipos de errores, limpiar datos
        setRutas([]);
        setVehiculos([]);
        setParadas([]);
      }
    }
  };

  const setupSSE = () => {
    try {
      console.log('🔗 Configurando conexión SSE...');
      setConnectionStatus('connecting');
      const es = vehiculosService.stream();

      es.onopen = () => {
        console.log('✅ Conexión SSE establecida');
        setConnectionStatus('connected');
      };

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('📡 Datos recibidos por SSE:', data);
          
          if (data.vehiculos) {
            const vehiculosNuevos = data.vehiculos
              .filter(v => {
                const esSimulacion = v.id?.startsWith('SIM_') || v._id?.startsWith('SIM_');
                const tieneUbicacion = v.ubicacion?.coordinates &&
                  Array.isArray(v.ubicacion.coordinates) &&
                  v.ubicacion.coordinates.length >= 2;
                return esSimulacion && tieneUbicacion;
              })
              .map(v => {
                // Si el vehículo no tiene ruta asignada, asignar una aleatoriamente para testing
                let rutaAsignada = v.rutaAsignada;
                if (!rutaAsignada && rutas.length > 0) {
                  const rutaAleatoria = rutas[Math.floor(Math.random() * rutas.length)];
                  rutaAsignada = {
                    _id: rutaAleatoria._id,
                    nombreRuta: rutaAleatoria.nombreRuta,
                    codigoRuta: rutaAleatoria.codigoRuta,
                    color: rutaAleatoria.color
                  };
                }

                return {
                  _id: v.id || v._id,
                  codigoBus: v.codigoBus || `BUS-${v.placa}`,
                  placa: v.placa,
                  modelo: v.modelo || 'Modelo Genérico',
                  ubicacionActual: v.ubicacion || v.ubicacionActual,
                  rutaAsignada: rutaAsignada,
                  paradaCercana: v.paradaCercana || 'En tránsito',
                  velocidad: v.velocidad || 0,
                  pasajeros: v.pasajeros || 0,
                  capacidad: v.capacidad || 40,
                  ultimaActualizacion: new Date(v.ultima_actualizacion || v.ultimaActualizacion || Date.now()),
                  estado: v.estado || 'operativo',
                  combustible: v.combustible || 100,
                  temperatura: v.temperatura || 85,
                  puntoEnRuta: v.puntoEnRuta || 0
                };
              });

            console.log('🚌 SSE - Procesando vehículos:', vehiculosNuevos.length);

            // Hacer merge de vehículos actuales con nuevos datos SSE
            setVehiculos(prevVehiculos => {
              const vehiculosActualizados = [...prevVehiculos];
              
              vehiculosNuevos.forEach(vehiculoNuevo => {
                const indiceExistente = vehiculosActualizados.findIndex(v => v._id === vehiculoNuevo._id);
                if (indiceExistente >= 0) {
                  // Actualizar vehículo existente
                  vehiculosActualizados[indiceExistente] = vehiculoNuevo;
                  console.log(`🔄 Vehículo actualizado: ${vehiculoNuevo.codigoBus}`, vehiculoNuevo.ubicacionActual?.coordinates);
                } else {
                  // Agregar nuevo vehículo
                  vehiculosActualizados.push(vehiculoNuevo);
                  console.log(`➕ Nuevo vehículo: ${vehiculoNuevo.codigoBus}`, vehiculoNuevo.ubicacionActual?.coordinates);
                }
              });

              // Filtrar vehículos que no se han actualizado en los últimos 2 minutos
              const vehiculosFiltrados = vehiculosActualizados.filter(v => {
                const tiempoDiferencia = Date.now() - v.ultimaActualizacion.getTime();
                return tiempoDiferencia < 120000; // 2 minutos
              });

              console.log('📡 SSE - Vehículos finales:', vehiculosFiltrados.length);
              
              // Forzar re-render del mapa si está abierto
              if (showMapModal) {
                setMapKey(prev => prev + 1);
              }
              
              return vehiculosFiltrados;
            });
            
            // Marcar conexión como activa
            setConnectionStatus('connected');
          }
        } catch (error) {
          console.error('Error procesando SSE:', error);
        }
      };

      es.onerror = (error) => {
        console.error('❌ Error en SSE:', error);
        setConnectionStatus('disconnected');
        es.close();
        setTimeout(() => {
          console.log('🔄 Reintentando conexión SSE...');
          setConnectionStatus('connecting');
          setupSSE();
        }, 5000); // Reducido a 5 segundos para reconexión más rápida
      };

      setEventSource(es);
    } catch (error) {
      console.error('Error configurando SSE:', error);
      setConnectionStatus('disconnected');
      // Reintentar en 5 segundos
      setTimeout(() => {
        console.log('🔄 Reintentando configuración SSE...');
        setupSSE();
      }, 5000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const pasajeroData = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        email: formData.email,
        telefono: formData.telefono,
        fechaNacimiento: formData.fechaNacimiento,
        tipoDocumento: formData.tipoDocumento,
        numeroDocumento: formData.numeroDocumento
      };

      if (editingPasajero) {
        await pasajerosService.update(editingPasajero._id, pasajeroData);
      } else {
        await pasajerosService.create(pasajeroData);
      }

      await fetchPasajeros();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error al guardar pasajero:', error);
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
            color: ruta.color || ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'][i % 5]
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
      const coordinates = paradas
        .map(p => `${p.ubicacion.coordinates[1]},${p.ubicacion.coordinates[0]}`)
        .join(';');

      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`;

      const response = await fetch(osrmUrl);

      if (!response.ok) {
        throw new Error('Error al obtener la ruta');
      }

      const data = await response.json();

      if (data.routes && data.routes.length > 0) {
        return data.routes[0].geometry.coordinates.map(coord => [coord[1], coord[0]]);
      } else {
        return paradas.map(p => [p.ubicacion.coordinates[1], p.ubicacion.coordinates[0]]);
      }
    } catch (error) {
      console.error('Error al obtener la ruta real:', error);
      return paradas.map(p => [p.ubicacion.coordinates[1], p.ubicacion.coordinates[0]]);
    }
  };

  const handleVerMapa = (ruta) => {
    // Buscar la ruta procesada con coordenadas
    const rutaProcesada = rutasConCoordenadas.find(r => r._id === ruta._id);
    
    if (rutaProcesada) {
      setSelectedRuta(rutaProcesada);
      
      // Calcular centro del mapa basado en la ruta seleccionada
      if (rutaProcesada.paradas && rutaProcesada.paradas.length > 0) {
        const latSum = rutaProcesada.paradas.reduce((sum, p) => sum + p.ubicacion.coordinates[0], 0);
        const lngSum = rutaProcesada.paradas.reduce((sum, p) => sum + p.ubicacion.coordinates[1], 0);
        setMapCenter([latSum / rutaProcesada.paradas.length, lngSum / rutaProcesada.paradas.length]);
      }
    } else {
      // Fallback si no se encuentra la ruta procesada
      setSelectedRuta(ruta);
    }
    
    setShowMapModal(true);
  };

  const getVehiculosDeRuta = (rutaId) => {
    const vehiculosEncontrados = vehiculos.filter(vehiculo =>
      vehiculo.rutaAsignada && vehiculo.rutaAsignada._id === rutaId
    );
    
    return vehiculosEncontrados;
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

  const formatearTiempo = (fecha) => {
    const now = new Date();
    const diff = Math.floor((now - fecha) / 1000);

    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    return `${Math.floor(diff / 3600)}h`;
  };

  const handleEdit = (pasajero) => {
    setEditingPasajero(pasajero);
    setFormData({
      nombre: pasajero.nombre,
      apellido: pasajero.apellido,
      email: pasajero.email || '',
      telefono: pasajero.telefono || '',
      fechaNacimiento: pasajero.fechaNacimiento ? pasajero.fechaNacimiento.split('T')[0] : '',
      tipoDocumento: pasajero.tipoDocumento || 'CI',
      numeroDocumento: pasajero.numeroDocumento || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este pasajero?')) {
      try {
        await pasajerosService.delete(id);
        await fetchPasajeros();
      } catch (error) {
        console.error('Error al eliminar pasajero:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      fechaNacimiento: '',
      tipoDocumento: 'CI',
      numeroDocumento: ''
    });
    setEditingPasajero(null);
  };

  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return '--';
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const diferenciaMes = hoy.getMonth() - nacimiento.getMonth();
    if (diferenciaMes < 0 || (diferenciaMes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }
    return edad;
  };

  const filteredPasajeros = pasajeros.filter(pasajero =>
    pasajero.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pasajero.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pasajero.email && pasajero.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (pasajero.numeroDocumento && pasajero.numeroDocumento.includes(searchTerm))
  );

  return (
    <div>
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-gray-900">Portal del Pasajero</h1>
            {connectionStatus === 'connected' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                🟢 Conectado
              </span>
            )}
            {connectionStatus === 'disconnected' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                🔴 Sin conexión
              </span>
            )}
            {connectionStatus === 'connecting' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                🟡 Conectando...
              </span>
            )}
            
          </div>
          <p className="mt-1 text-sm text-gray-600">
             Consulta rutas y ubicación de buses en tiempo real
          </p>
        </div>
      </div>

      {/* Pestañas */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            
            <button
              onClick={() => setActiveTab('rutas')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'rutas'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              <Bus className="h-5 w-5 inline mr-2" />
              Rutas y Buses
            </button>
          </nav>
        </div>
      </div>

      {/* Contenido de Rutas */}
      {activeTab === 'rutas' && (
        <div>
          {/* Estadísticas de rutas */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Bus className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Rutas Activas</dt>
                      <dd className="text-lg font-medium text-gray-900">{rutas.length}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Car className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Buses en Servicio</dt>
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
                    <MapPin className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Paradas Totales</dt>
                      <dd className="text-lg font-medium text-gray-900">{paradas.length}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Activity className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Buses Activos</dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {vehiculos.filter(v => v.velocidad > 0).length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cards de rutas */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-6">
            {rutas.map((ruta) => {
              const vehiculosEnRuta = getVehiculosDeRuta(ruta._id);
              const totalPasajeros = vehiculosEnRuta.reduce((sum, v) => sum + v.pasajeros, 0);
              const capacidadTotal = vehiculosEnRuta.reduce((sum, v) => sum + v.capacidad, 0);
              const ocupacionPromedio = capacidadTotal > 0 ? Math.round((totalPasajeros / capacidadTotal) * 100) : 0;

              return (
                <div key={ruta._id} className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">{ruta.nombreRuta}</h3>
                        <p className="text-sm text-gray-500">Código: {ruta.codigoRuta}</p>
                      </div>
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: ruta.color || '#3B82F6' }}
                      ></div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Buses operando:</span>
                        <span className="font-medium">{vehiculosEnRuta.length}</span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Paradas:</span>
                        <span className="font-medium">{ruta.paradasOrdenadas?.length || 0}</span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Ocupación promedio:</span>
                        <span className={`font-medium ${ocupacionPromedio > 80 ? 'text-red-600' : ocupacionPromedio > 60 ? 'text-yellow-600' : 'text-green-600'}`}>
                          {ocupacionPromedio}%
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Pasajeros actuales:</span>
                        <span className="font-medium">{totalPasajeros}/{capacidadTotal}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => handleVerMapa(ruta)}
                        className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Ver Buses en Mapa
                      </button>
                    </div>

                    {vehiculosEnRuta.length > 0 && (
                      <div className="mt-4">
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Buses activos:</h4>
                        <div className="space-y-2">
                          {vehiculosEnRuta.slice(0, 3).map((vehiculo) => (
                            <div key={vehiculo._id} className="flex items-center justify-between text-xs">
                              <span className="text-gray-600">{vehiculo.codigoBus}</span>
                              <div className="flex items-center space-x-2">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(vehiculo.estado)}`}>
                                  {vehiculo.estado}
                                </span>
                                <span className="text-gray-500">{vehiculo.velocidad} km/h</span>
                              </div>
                            </div>
                          ))}
                          {vehiculosEnRuta.length > 3 && (
                            <div className="text-xs text-gray-500 text-center">
                              +{vehiculosEnRuta.length - 3} buses más
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {rutas.length === 0 && !loading && (
            <div className="bg-white shadow rounded-lg p-6">
              <div className="text-center">
                <Bus className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No hay rutas disponibles</h3>
                <p className="mt-1 text-sm text-gray-500">
                  No se encontraron rutas activas en este momento.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Contenido de Pasajeros */}
      {activeTab === 'pasajeros' && (
        <div>
          {/* Barra de búsqueda */}
          <div className="mb-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Buscar pasajeros por nombre, email o documento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Tabla de pasajeros */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:p-6">
              {loading ? (
                <div className="text-center">Cargando pasajeros...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Pasajero
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Documento
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Contacto
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Edad
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Registro
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredPasajeros.map((pasajero) => (
                        <tr key={pasajero._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Users className="h-5 w-5 text-gray-400 mr-3" />
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {pasajero.nombre} {pasajero.apellido}
                                </div>
                                {pasajero.email && (
                                  <div className="flex items-center text-sm text-gray-500">
                                    <Mail className="h-4 w-4 mr-1" />
                                    {pasajero.email}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div>
                              <div>{pasajero.tipoDocumento}: {pasajero.numeroDocumento}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {pasajero.telefono && (
                              <div className="flex items-center">
                                <Phone className="h-4 w-4 mr-1" />
                                {pasajero.telefono}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {calcularEdad(pasajero.fechaNacimiento)} años
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {pasajero.fechaRegistro ? new Date(pasajero.fechaRegistro).toLocaleDateString() : '--'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleEdit(pasajero)}
                              className="text-primary-600 hover:text-primary-900 mr-3"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(pasajero._id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal del Mapa */}
      {showMapModal && selectedRuta && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-4 mx-auto p-5 border w-full max-w-6xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    Buses en la Ruta: {selectedRuta.nombreRuta}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Vehículos activos: {vehiculos.length} | Última actualización: {new Date().toLocaleTimeString()}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      console.log('🔄 Actualizando mapa...');
                      fetchAllData();
                      setMapKey(prev => prev + 1);
                    }}
                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    🔄 Actualizar
                  </button>
                  <button
                    onClick={() => setShowMapModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="h-96 w-full rounded-lg overflow-hidden mb-4">
                <MapContainer
                  key={`map-${mapKey}`}
                  center={mapCenter}
                  zoom={13}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />

                  {/* Línea de la ruta */}
                  {selectedRuta.coordinates && selectedRuta.coordinates.length > 1 && (
                    <Polyline
                      positions={selectedRuta.coordinates}
                      color={selectedRuta.color || '#3B82F6'}
                      weight={5}
                      opacity={0.8}
                    />
                  )}

                  {/* Marcadores para paradas de la ruta */}
                  {selectedRuta.paradas && selectedRuta.paradas.map((parada) => (
                    <Marker
                      key={`parada-${parada._id}`}
                      position={[parada.ubicacion.coordinates[0], parada.ubicacion.coordinates[1]]}
                      icon={paradaIcon}
                    >
                      <Popup>
                        <div className="text-sm">
                          <div className="font-semibold text-purple-800">📍 {parada.nombreParada}</div>
                          <div className="text-gray-600">Código: {parada.codigoParada}</div>
                          <div className="text-gray-600 text-xs mt-1">
                            Orden: {parada.orden}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                  {/* Marcadores para TODOS los vehículos (como en Vehiculos.js) */}
                  {vehiculos.map((vehiculo) => {
                    // Validar que el vehículo tenga coordenadas válidas
                    if (!vehiculo.ubicacionActual?.coordinates || 
                        !Array.isArray(vehiculo.ubicacionActual.coordinates) || 
                        vehiculo.ubicacionActual.coordinates.length < 2 ||
                        typeof vehiculo.ubicacionActual.coordinates[0] !== 'number' ||
                        typeof vehiculo.ubicacionActual.coordinates[1] !== 'number') {
                      return null;
                    }

                    const ocupacionPorcentaje = Math.round((vehiculo.pasajeros / vehiculo.capacidad) * 100);

                    return (
                      <Marker
                        key={`vehiculo-${vehiculo._id}`}
                        position={[vehiculo.ubicacionActual.coordinates[0], vehiculo.ubicacionActual.coordinates[1]]}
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
                                Lat: {vehiculo.ubicacionActual.coordinates[0]}<br/>
                                Lng: {vehiculo.ubicacionActual.coordinates[1]}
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

          
            </div>
          </div>
        </div>
      )}

      {/* Modal para crear/editar pasajero */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingPasajero ? 'Editar Pasajero' : 'Nuevo Pasajero'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Apellido
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      value={formData.apellido}
                      onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha de Nacimiento
                  </label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.fechaNacimiento}
                    onChange={(e) => setFormData({ ...formData, fechaNacimiento: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Documento
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      value={formData.tipoDocumento}
                      onChange={(e) => setFormData({ ...formData, tipoDocumento: e.target.value })}
                    >
                      {tiposDocumento.map(tipo => (
                        <option key={tipo} value={tipo}>{tipo}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Número de Documento
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      value={formData.numeroDocumento}
                      onChange={(e) => setFormData({ ...formData, numeroDocumento: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    {editingPasajero ? 'Actualizar' : 'Crear'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pasajeros;