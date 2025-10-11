import React, { useState, useEffect } from 'react';
import { Car, MapPin, Activity, Clock } from 'lucide-react';
import { vehiculosService, busesService } from '../services/transporteService';

const Vehiculos = () => {
  const [vehiculos, setVehiculos] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehiculo, setSelectedVehiculo] = useState(null);
  const [liveData, setLiveData] = useState({});

  useEffect(() => {
    fetchBuses();
    // Simular datos de vehículos en tiempo real
    const interval = setInterval(() => {
      updateLiveData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchBuses = async () => {
    try {
      setLoading(true);
      const response = await busesService.getAll();
      const busesData = response.data.data || [];
      setBuses(busesData);
      
      // Simular datos de vehículos activos
      const vehiculosActivos = busesData
        .filter(bus => bus.estado === 'operativo')
        .map(bus => ({
          _id: bus._id,
          codigoBus: bus.codigoBus,
          placa: bus.placa,
          modelo: bus.modelo,
          ubicacionActual: {
            type: 'Point',
            coordinates: [
              -68.1353 + (Math.random() - 0.5) * 0.1, // Longitud aleatoria cerca de La Paz
              -16.5020 + (Math.random() - 0.5) * 0.1  // Latitud aleatoria cerca de La Paz
            ]
          },
          velocidad: Math.floor(Math.random() * 60) + 10, // 10-70 km/h
          pasajeros: Math.floor(Math.random() * bus.capacidad),
          capacidad: bus.capacidad,
          ultimaActualizacion: new Date(),
          estado: 'en_ruta',
          combustible: Math.floor(Math.random() * 100),
          temperatura: Math.floor(Math.random() * 30) + 15 // 15-45°C
        }));
      
      setVehiculos(vehiculosActivos);
    } catch (error) {
      console.error('Error al cargar vehículos:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateLiveData = () => {
    setVehiculos(prev => prev.map(vehiculo => ({
      ...vehiculo,
      ubicacionActual: {
        type: 'Point',
        coordinates: [
          vehiculo.ubicacionActual.coordinates[0] + (Math.random() - 0.5) * 0.001,
          vehiculo.ubicacionActual.coordinates[1] + (Math.random() - 0.5) * 0.001
        ]
      },
      velocidad: Math.max(5, vehiculo.velocidad + (Math.random() - 0.5) * 10),
      pasajeros: Math.max(0, Math.min(vehiculo.capacidad, vehiculo.pasajeros + Math.floor((Math.random() - 0.5) * 5))),
      ultimaActualizacion: new Date(),
      combustible: Math.max(0, vehiculo.combustible - Math.random() * 2)
    })));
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Monitoreo de Vehículos en Tiempo Real</h1>
        <p className="mt-1 text-sm text-gray-600">
          Seguimiento en vivo de la flota activa
        </p>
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
                          <p className="text-sm font-medium text-gray-900">
                            {vehiculo.ubicacionActual.coordinates[1].toFixed(4)}, 
                            {vehiculo.ubicacionActual.coordinates[0].toFixed(4)}
                          </p>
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