import React, { useState, useEffect } from 'react';
import { Plus, Search, Monitor, AlertTriangle, CheckCircle, Clock, Filter } from 'lucide-react';
import { monitoreoService, vehiculosService, busesService } from '../services/transporteService';

const Monitoreo = () => {
  const [eventos, setEventos] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [formData, setFormData] = useState({
    tipoEvento: 'alerta',
    descripcion: '',
    severidad: 'media',
    idVehiculo: '',
    ubicacion: ''
  });

  const tiposEvento = ['alerta', 'mantenimiento', 'incidente', 'emergencia', 'informativo'];
  const severidades = ['baja', 'media', 'alta', 'critica'];
  const estadosEvento = ['activo', 'en_proceso', 'resuelto', 'cerrado'];

  useEffect(() => {
    fetchEventos();
    fetchBuses();
  }, []);

  const fetchEventos = async () => {
    try {
      setLoading(true);
      const response = await monitoreoService.getAll();
      setEventos(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar eventos:', error);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const eventoData = {
        tipoEvento: formData.tipoEvento,
        descripcion: formData.descripcion,
        severidad: formData.severidad,
        idVehiculo: formData.idVehiculo || null,
        ubicacion: formData.ubicacion,
        fechaHora: new Date().toISOString(),
        estado: 'activo'
      };

      await monitoreoService.create(eventoData);
      await fetchEventos();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error al crear evento:', error);
    }
  };

  const handleResolverEvento = async (eventoId) => {
    try {
      await monitoreoService.resolver(eventoId);
      await fetchEventos();
    } catch (error) {
      console.error('Error al resolver evento:', error);
    }
  };

  const handleEliminarEvento = async (eventoId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este evento?')) {
      try {
        await monitoreoService.delete(eventoId);
        await fetchEventos();
      } catch (error) {
        console.error('Error al eliminar evento:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      tipoEvento: 'alerta',
      descripcion: '',
      severidad: 'media',
      idVehiculo: '',
      ubicacion: ''
    });
  };

  const getBusInfo = (idVehiculo) => {
    if (!idVehiculo) return 'Sistema General';
    const bus = buses.find(b => b._id === idVehiculo);
    return bus ? `${bus.codigoBus} (${bus.placa})` : 'Vehículo no encontrado';
  };

  const getSeveridadColor = (severidad) => {
    switch (severidad) {
      case 'baja':
        return 'bg-green-100 text-green-800';
      case 'media':
        return 'bg-yellow-100 text-yellow-800';
      case 'alta':
        return 'bg-orange-100 text-orange-800';
      case 'critica':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'activo':
        return 'bg-red-100 text-red-800';
      case 'en_proceso':
        return 'bg-yellow-100 text-yellow-800';
      case 'resuelto':
        return 'bg-green-100 text-green-800';
      case 'cerrado':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTipoIcon = (tipo) => {
    switch (tipo) {
      case 'alerta':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'mantenimiento':
        return <Monitor className="h-5 w-5 text-blue-500" />;
      case 'incidente':
        return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      case 'emergencia':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'informativo':
        return <Monitor className="h-5 w-5 text-gray-500" />;
      default:
        return <Monitor className="h-5 w-5 text-gray-500" />;
    }
  };

  const formatearTiempo = (fecha) => {
    const now = new Date();
    const evento = new Date(fecha);
    const diff = Math.floor((now - evento) / 1000);
    
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  };

  const filteredEventos = eventos.filter(evento => {
    const matchesSearch = 
      evento.descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getBusInfo(evento.idVehiculo).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (evento.ubicacion && evento.ubicacion.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesTipo = filtroTipo === 'todos' || evento.tipoEvento === filtroTipo;
    const matchesEstado = filtroEstado === 'todos' || evento.estado === filtroEstado;
    
    return matchesSearch && matchesTipo && matchesEstado;
  });

  return (
    <div>
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Centro de Monitoreo</h1>
          <p className="mt-1 text-sm text-gray-600">
            Seguimiento de eventos y alertas del sistema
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
            Nuevo Evento
          </button>
        </div>
      </div>

      {/* Estadísticas de eventos */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Eventos Activos</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {eventos.filter(e => e.estado === 'activo').length}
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
                  <dt className="text-sm font-medium text-gray-500 truncate">En Proceso</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {eventos.filter(e => e.estado === 'en_proceso').length}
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
                  <dt className="text-sm font-medium text-gray-500 truncate">Resueltos Hoy</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {eventos.filter(e => 
                      e.estado === 'resuelto' && 
                      new Date(e.fechaHora).toDateString() === new Date().toDateString()
                    ).length}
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
                <Monitor className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Eventos</dt>
                  <dd className="text-lg font-medium text-gray-900">{eventos.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Buscar eventos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <select
            className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
          >
            <option value="todos">Todos los tipos</option>
            {tiposEvento.map(tipo => (
              <option key={tipo} value={tipo}>{tipo}</option>
            ))}
          </select>
        </div>
        <div>
          <select
            className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option value="todos">Todos los estados</option>
            {estadosEvento.map(estado => (
              <option key={estado} value={estado}>{estado.replace('_', ' ')}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Lista de eventos */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:p-6">
          {loading ? (
            <div className="text-center">Cargando eventos...</div>
          ) : (
            <div className="space-y-4">
              {filteredEventos.map((evento) => (
                <div key={evento._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0 mt-1">
                        {getTipoIcon(evento.tipoEvento)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="text-lg font-medium text-gray-900 truncate">
                            {evento.tipoEvento.charAt(0).toUpperCase() + evento.tipoEvento.slice(1)}
                          </h4>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeveridadColor(evento.severidad)}`}>
                            {evento.severidad}
                          </span>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(evento.estado)}`}>
                            {evento.estado.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{evento.descripcion}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>🚌 {getBusInfo(evento.idVehiculo)}</span>
                          {evento.ubicacion && <span>📍 {evento.ubicacion}</span>}
                          <span>🕒 Hace {formatearTiempo(evento.fechaHora)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      {evento.estado === 'activo' && (
                        <button
                          onClick={() => handleResolverEvento(evento._id)}
                          className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Resolver
                        </button>
                      )}
                      <button
                        onClick={() => handleEliminarEvento(evento._id)}
                        className="inline-flex items-center px-3 py-1 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                  
                  {/* Información adicional para eventos críticos */}
                  {evento.severidad === 'critica' && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                      <div className="flex items-center">
                        <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
                        <span className="text-sm font-medium text-red-800">
                          Evento Crítico - Requiere atención inmediata
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal para crear evento */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Nuevo Evento</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Evento
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.tipoEvento}
                    onChange={(e) => setFormData({ ...formData, tipoEvento: e.target.value })}
                  >
                    {tiposEvento.map(tipo => (
                      <option key={tipo} value={tipo}>{tipo}</option>
                    ))}
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descripción
                  </label>
                  <textarea
                    required
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Severidad
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.severidad}
                    onChange={(e) => setFormData({ ...formData, severidad: e.target.value })}
                  >
                    {severidades.map(severidad => (
                      <option key={severidad} value={severidad}>{severidad}</option>
                    ))}
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vehículo (Opcional)
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.idVehiculo}
                    onChange={(e) => setFormData({ ...formData, idVehiculo: e.target.value })}
                  >
                    <option value="">Sistema General</option>
                    {buses.map((bus) => (
                      <option key={bus._id} value={bus._id}>
                        {bus.codigoBus} ({bus.placa})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ubicación (Opcional)
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.ubicacion}
                    onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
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
                    Crear Evento
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {filteredEventos.length === 0 && !loading && (
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-center">
            <Monitor className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No hay eventos</h3>
            <p className="mt-1 text-sm text-gray-500">
              No se encontraron eventos que coincidan con los filtros seleccionados.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Monitoreo;