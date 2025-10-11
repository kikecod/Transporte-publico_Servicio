import React, { useState, useEffect } from 'react';
import { Plus, Search, Bus, Edit, Trash2, Settings } from 'lucide-react';
import { busesService, rutasService } from '../services/transporteService';

const Buses = () => {
  const [buses, setBuses] = useState([]);
  const [rutas, setRutas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBus, setEditingBus] = useState(null);
  const [formData, setFormData] = useState({
    placa: '',
    codigoBus: '',
    modelo: '',
    capacidad: '',
    estado: 'operativo',
    idRutaAsignada: ''
  });

  const estadosBus = ['operativo', 'en_mantenimiento', 'fuera_de_servicio'];

  useEffect(() => {
    fetchBuses();
    fetchRutas();
  }, []);

  const fetchBuses = async () => {
    try {
      setLoading(true);
      const response = await busesService.getAll();
      setBuses(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar buses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRutas = async () => {
    try {
      const response = await rutasService.getActivas();
      setRutas(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar rutas:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const busData = {
        placa: formData.placa,
        codigoBus: formData.codigoBus,
        modelo: formData.modelo,
        capacidad: parseInt(formData.capacidad),
        estado: formData.estado,
        idRutaAsignada: formData.idRutaAsignada || null
      };

      if (editingBus) {
        await busesService.update(editingBus._id, busData);
      } else {
        await busesService.create(busData);
      }

      await fetchBuses();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error al guardar bus:', error);
    }
  };

  const handleEdit = (bus) => {
    setEditingBus(bus);
    setFormData({
      placa: bus.placa,
      codigoBus: bus.codigoBus,
      modelo: bus.modelo,
      capacidad: bus.capacidad.toString(),
      estado: bus.estado,
      idRutaAsignada: bus.idRutaAsignada || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este bus?')) {
      try {
        await busesService.delete(id);
        await fetchBuses();
      } catch (error) {
        console.error('Error al eliminar bus:', error);
      }
    }
  };

  const handleChangeEstado = async (bus, nuevoEstado) => {
    try {
      await busesService.cambiarEstado(bus._id, nuevoEstado);
      await fetchBuses();
    } catch (error) {
      console.error('Error al cambiar estado del bus:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      placa: '',
      codigoBus: '',
      modelo: '',
      capacidad: '',
      estado: 'operativo',
      idRutaAsignada: ''
    });
    setEditingBus(null);
  };

  const getRutaNombre = (idRuta) => {
    const ruta = rutas.find(r => r._id === idRuta);
    return ruta ? `${ruta.nombreRuta} (${ruta.codigoRuta})` : 'Sin asignar';
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'operativo':
        return 'bg-green-100 text-green-800';
      case 'en_mantenimiento':
        return 'bg-yellow-100 text-yellow-800';
      case 'fuera_de_servicio':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredBuses = buses.filter(bus =>
    bus.placa.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bus.codigoBus.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bus.modelo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Buses</h1>
          <p className="mt-1 text-sm text-gray-600">
            Administra la flota de buses del sistema de transporte público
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
            Nuevo Bus
          </button>
        </div>
      </div>

      {/* Barra de búsqueda */}
      <div className="mb-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Buscar buses por placa, código o modelo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Tabla de buses */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:p-6">
          {loading ? (
            <div className="text-center">Cargando buses...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bus
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Placa
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Modelo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Capacidad
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ruta Asignada
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredBuses.map((bus) => (
                    <tr key={bus._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Bus className="h-5 w-5 text-gray-400 mr-3" />
                          <div className="text-sm font-medium text-gray-900">
                            {bus.codigoBus}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {bus.placa}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {bus.modelo}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {bus.capacidad} personas
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(bus.estado)}`}>
                          {bus.estado.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getRutaNombre(bus.idRutaAsignada)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <div className="relative">
                            <select
                              className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500"
                              value={bus.estado}
                              onChange={(e) => handleChangeEstado(bus, e.target.value)}
                            >
                              {estadosBus.map(estado => (
                                <option key={estado} value={estado}>
                                  {estado.replace('_', ' ')}
                                </option>
                              ))}
                            </select>
                          </div>
                          <button
                            onClick={() => handleEdit(bus)}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(bus._id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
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

      {/* Modal para crear/editar bus */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingBus ? 'Editar Bus' : 'Nuevo Bus'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Código del Bus
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.codigoBus}
                    onChange={(e) => setFormData({ ...formData, codigoBus: e.target.value })}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Placa
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.placa}
                    onChange={(e) => setFormData({ ...formData, placa: e.target.value })}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Modelo
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.modelo}
                    onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Capacidad (personas)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.capacidad}
                    onChange={(e) => setFormData({ ...formData, capacidad: e.target.value })}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  >
                    {estadosBus.map(estado => (
                      <option key={estado} value={estado}>
                        {estado.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ruta Asignada
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.idRutaAsignada}
                    onChange={(e) => setFormData({ ...formData, idRutaAsignada: e.target.value })}
                  >
                    <option value="">Sin asignar</option>
                    {rutas.map((ruta) => (
                      <option key={ruta._id} value={ruta._id}>
                        {ruta.nombreRuta} ({ruta.codigoRuta})
                      </option>
                    ))}
                  </select>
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
                    {editingBus ? 'Actualizar' : 'Crear'}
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

export default Buses;