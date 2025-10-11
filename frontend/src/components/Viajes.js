import React, { useState, useEffect } from 'react';
import { Plus, Search, Navigation, Clock, CheckCircle, XCircle } from 'lucide-react';
import { viajesService, busesService, pasajerosService } from '../services/transporteService';

const Viajes = () => {
  const [viajes, setViajes] = useState([]);
  const [buses, setBuses] = useState([]);
  const [pasajeros, setPasajeros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [formData, setFormData] = useState({
    idBus: '',
    idPasajero: '',
    origen: '',
    destino: '',
    fechaHoraInicio: ''
  });

  const estadosViaje = ['iniciado', 'en_curso', 'finalizado', 'cancelado'];

  useEffect(() => {
    fetchViajes();
    fetchBuses();
    fetchPasajeros();
  }, []);

  const fetchViajes = async () => {
    try {
      setLoading(true);
      const response = await viajesService.getAll();
      setViajes(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar viajes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBuses = async () => {
    try {
      const response = await busesService.getAll();
      setBuses(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar buses:', error);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const viajeData = {
        idBus: formData.idBus,
        idPasajero: formData.idPasajero,
        origen: formData.origen,
        destino: formData.destino,
        fechaHoraInicio: new Date(formData.fechaHoraInicio).toISOString()
      };

      await viajesService.create(viajeData);
      await fetchViajes();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error al crear viaje:', error);
    }
  };

  const handleFinalizarViaje = async (viajeId) => {
    try {
      await viajesService.finalizar(viajeId);
      await fetchViajes();
    } catch (error) {
      console.error('Error al finalizar viaje:', error);
    }
  };

  const handleCancelarViaje = async (viajeId) => {
    if (window.confirm('¿Estás seguro de que quieres cancelar este viaje?')) {
      try {
        await viajesService.delete(viajeId);
        await fetchViajes();
      } catch (error) {
        console.error('Error al cancelar viaje:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      idBus: '',
      idPasajero: '',
      origen: '',
      destino: '',
      fechaHoraInicio: ''
    });
  };

  const getBusInfo = (idBus) => {
    const bus = buses.find(b => b._id === idBus);
    return bus ? `${bus.codigoBus} (${bus.placa})` : 'Bus no encontrado';
  };

  const getPasajeroInfo = (idPasajero) => {
    const pasajero = pasajeros.find(p => p._id === idPasajero);
    return pasajero ? `${pasajero.nombre} ${pasajero.apellido}` : 'Pasajero no encontrado';
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'iniciado':
        return 'bg-blue-100 text-blue-800';
      case 'en_curso':
        return 'bg-yellow-100 text-yellow-800';
      case 'finalizado':
        return 'bg-green-100 text-green-800';
      case 'cancelado':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calcularDuracion = (inicio, fin) => {
    if (!fin) return '--';
    const diff = new Date(fin) - new Date(inicio);
    const horas = Math.floor(diff / (1000 * 60 * 60));
    const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${horas}h ${minutos}m`;
  };

  const filteredViajes = viajes.filter(viaje => {
    const matchesSearch = 
      getBusInfo(viaje.idBus).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getPasajeroInfo(viaje.idPasajero).toLowerCase().includes(searchTerm.toLowerCase()) ||
      viaje.origen.toLowerCase().includes(searchTerm.toLowerCase()) ||
      viaje.destino.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesEstado = filtroEstado === 'todos' || viaje.estado === filtroEstado;
    
    return matchesSearch && matchesEstado;
  });

  return (
    <div>
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Viajes</h1>
          <p className="mt-1 text-sm text-gray-600">
            Administra los viajes del sistema de transporte público
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Viaje
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Buscar viajes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <select
            className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option value="todos">Todos los estados</option>
            {estadosViaje.map(estado => (
              <option key={estado} value={estado}>{estado.replace('_', ' ')}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Navigation className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Viajes</dt>
                  <dd className="text-lg font-medium text-gray-900">{viajes.length}</dd>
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
                  <dt className="text-sm font-medium text-gray-500 truncate">En Curso</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {viajes.filter(v => v.estado === 'en_curso' || v.estado === 'iniciado').length}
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
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Finalizados</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {viajes.filter(v => v.estado === 'finalizado').length}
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
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Cancelados</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {viajes.filter(v => v.estado === 'cancelado').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de viajes */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:p-6">
          {loading ? (
            <div className="text-center">Cargando viajes...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Viaje
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bus
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pasajero
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha/Hora
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Duración
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredViajes.map((viaje) => (
                    <tr key={viaje._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Navigation className="h-5 w-5 text-gray-400 mr-3" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {viaje.origen} → {viaje.destino}
                            </div>
                            <div className="text-sm text-gray-500">
                              ID: {viaje._id.slice(-6)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {getBusInfo(viaje.idBus)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getPasajeroInfo(viaje.idPasajero)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>
                          <div>{new Date(viaje.fechaHoraInicio).toLocaleDateString()}</div>
                          <div>{new Date(viaje.fechaHoraInicio).toLocaleTimeString()}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(viaje.estado)}`}>
                          {viaje.estado.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {calcularDuracion(viaje.fechaHoraInicio, viaje.fechaHoraFin)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          {(viaje.estado === 'iniciado' || viaje.estado === 'en_curso') && (
                            <button
                              onClick={() => handleFinalizarViaje(viaje._id)}
                              className="text-green-600 hover:text-green-900"
                              title="Finalizar viaje"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                          )}
                          {viaje.estado !== 'finalizado' && viaje.estado !== 'cancelado' && (
                            <button
                              onClick={() => handleCancelarViaje(viaje._id)}
                              className="text-red-600 hover:text-red-900"
                              title="Cancelar viaje"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal para crear viaje */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Nuevo Viaje</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bus
                  </label>
                  <select
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.idBus}
                    onChange={(e) => setFormData({ ...formData, idBus: e.target.value })}
                  >
                    <option value="">Seleccionar bus...</option>
                    {buses.filter(bus => bus.estado === 'operativo').map((bus) => (
                      <option key={bus._id} value={bus._id}>
                        {bus.codigoBus} ({bus.placa}) - {bus.modelo}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pasajero
                  </label>
                  <select
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.idPasajero}
                    onChange={(e) => setFormData({ ...formData, idPasajero: e.target.value })}
                  >
                    <option value="">Seleccionar pasajero...</option>
                    {pasajeros.map((pasajero) => (
                      <option key={pasajero._id} value={pasajero._id}>
                        {pasajero.nombre} {pasajero.apellido}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Origen
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.origen}
                    onChange={(e) => setFormData({ ...formData, origen: e.target.value })}
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Destino
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.destino}
                    onChange={(e) => setFormData({ ...formData, destino: e.target.value })}
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha y Hora de Inicio
                  </label>
                  <input
                    type="datetime-local"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.fechaHoraInicio}
                    onChange={(e) => setFormData({ ...formData, fechaHoraInicio: e.target.value })}
                  />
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
                    Crear Viaje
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

export default Viajes;