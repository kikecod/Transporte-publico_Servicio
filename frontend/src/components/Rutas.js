import React, { useState, useEffect } from 'react';
import { Plus, Search, Route, Edit, Trash2, MapPin, Map } from 'lucide-react';
import { rutasService, paradasService } from '../services/transporteService';
import MapaRuta from './MapaRuta';

const Rutas = () => {
  const [rutas, setRutas] = useState([]);
  const [paradas, setParadas] = useState([]);
  
  // Paleta de colores predefinidos para las rutas
  const colorPalette = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57',
    '#FF9FF3', '#54A0FF', '#5F27CD', '#00D2D3', '#FF9F43',
    '#10AC84', '#EE5A24', '#0984E3', '#6C5CE7', '#A29BFE',
    '#FD79A8', '#E17055', '#00B894', '#00CEC9', '#81C784'
  ];
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingRuta, setEditingRuta] = useState(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [selectedRutaForMap, setSelectedRutaForMap] = useState(null);
  const [rutaColors, setRutaColors] = useState({});
  const [formData, setFormData] = useState({
    nombreRuta: '',
    codigoRuta: '',
    descripcion: '',
    paradasSeleccionadas: [],
    color: '#4ECDC4'
  });

  useEffect(() => {
    fetchRutas();
    fetchParadas();
  }, []);

  // Función para generar un color aleatorio
  const generateRandomColor = () => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57',
      '#FF9FF3', '#54A0FF', '#5F27CD', '#00D2D3', '#FF9F43',
      '#10AC84', '#EE5A24', '#0984E3', '#6C5CE7', '#A29BFE',
      '#FD79A8', '#E17055', '#00B894', '#00CEC9', '#6C5CE7'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  // Función para obtener el color de una ruta
  const getRutaColor = (ruta) => {
    // Si la ruta tiene color guardado, usarlo
    if (ruta.color) {
      return ruta.color;
    }
    
    // Fallback: si no tiene color, usar uno de los colores predefinidos o generar uno
    if (!rutaColors[ruta._id]) {
      const newColor = generateRandomColor();
      setRutaColors(prev => ({
        ...prev,
        [ruta._id]: newColor
      }));
      return newColor;
    }
    return rutaColors[ruta._id];
  };

  // Función para abrir el mapa de una ruta
  const handleViewMap = (ruta) => {
    setSelectedRutaForMap(ruta);
    setShowMapModal(true);
  };

  const fetchRutas = async () => {
    try {
      setLoading(true);
      const response = await rutasService.getAll();
      setRutas(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar rutas:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchParadas = async () => {
    try {
      const response = await paradasService.getAll();
      setParadas(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar paradas:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const rutaData = {
        nombreRuta: formData.nombreRuta,
        codigoRuta: formData.codigoRuta,
        descripcion: formData.descripcion,
        color: formData.color,
        paradasOrdenadas: formData.paradasSeleccionadas.map((paradaId, index) => ({
          idParada: paradaId,
          orden: index + 1
        }))
      };

      if (editingRuta) {
        await rutasService.update(editingRuta._id, rutaData);
      } else {
        await rutasService.create(rutaData);
      }

      await fetchRutas();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('❌ Error al guardar ruta:', error);
      console.error('Detalles del error:', error.response?.data);
      
      // Mostrar mensaje de error al usuario
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Error desconocido';
      alert(`Error al guardar la ruta: ${errorMessage}`);
    }
  };

  const handleEdit = (ruta) => {
    setEditingRuta(ruta);
    setFormData({
      nombreRuta: ruta.nombreRuta,
      codigoRuta: ruta.codigoRuta,
      descripcion: ruta.descripcion || '',
      paradasSeleccionadas: ruta.paradasOrdenadas?.map(p => p.idParada) || [],
      color: ruta.color || '#4ECDC4'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta ruta?')) {
      try {
        await rutasService.delete(id);
        await fetchRutas();
      } catch (error) {
        console.error('Error al eliminar ruta:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      nombreRuta: '',
      codigoRuta: '',
      descripcion: '',
      paradasSeleccionadas: [],
      color: '#4ECDC4'
    });
    setEditingRuta(null);
  };

  const addParadaToRoute = (paradaId) => {
    if (!formData.paradasSeleccionadas.includes(paradaId)) {
      setFormData({
        ...formData,
        paradasSeleccionadas: [...formData.paradasSeleccionadas, paradaId]
      });
    }
  };

  const removeParadaFromRoute = (index) => {
    const newParadas = formData.paradasSeleccionadas.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      paradasSeleccionadas: newParadas
    });
  };

  const filteredRutas = rutas.filter(ruta =>
    (ruta.nombreRuta?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (ruta.codigoRuta?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Rutas</h1>
          <p className="mt-1 text-sm text-gray-600">
            Administra las rutas del sistema de transporte público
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
            Nueva Ruta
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
            placeholder="Buscar rutas por nombre o código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Tabla de rutas */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:p-6">
          {loading ? (
            <div className="text-center">Cargando rutas...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ruta
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Código
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Paradas
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Versión
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRutas.map((ruta) => (
                    <tr key={ruta._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex items-center mr-3">
                            <div 
                              className="w-3 h-3 rounded-full mr-2"
                              style={{ backgroundColor: getRutaColor(ruta) }}
                            ></div>
                            <Route className="h-5 w-5 text-gray-400" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {ruta.nombreRuta}
                            </div>
                            <div className="text-sm text-gray-500">
                              {ruta.descripcion}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {ruta.codigoRuta}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          ruta.estado === 'activa' 
                            ? 'bg-green-100 text-green-800' 
                            : ruta.estado === 'desviada'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {ruta.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {ruta.paradasOrdenadas?.length || 0} paradas
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        v{ruta.version || 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleViewMap(ruta)}
                            className="inline-flex items-center px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100 hover:text-blue-700"
                            title="Ver en mapa"
                          >
                            <Map className="h-3 w-3 mr-1" />
                            Ver en mapa
                          </button>
                          <button
                            onClick={() => handleEdit(ruta)}
                            className="text-primary-600 hover:text-primary-900"
                            title="Editar ruta"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(ruta._id)}
                            className="text-red-600 hover:text-red-900"
                            title="Eliminar ruta"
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

      {/* Modal para crear/editar ruta */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingRuta ? 'Editar Ruta' : 'Nueva Ruta'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de la Ruta
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.nombreRuta}
                    onChange={(e) => setFormData({ ...formData, nombreRuta: e.target.value })}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Código de la Ruta
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.codigoRuta}
                    onChange={(e) => setFormData({ ...formData, codigoRuta: e.target.value })}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descripción
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    rows="3"
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Color de la Ruta
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {colorPalette.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`w-8 h-8 rounded-full border-2 hover:scale-110 transition-transform ${
                          formData.color === color 
                            ? 'border-gray-800 ring-2 ring-gray-300' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setFormData({ ...formData, color })}
                        title={`Seleccionar color ${color}`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
                      title="Selector de color personalizado"
                    />
                    <span className="text-sm text-gray-600">
                      Color actual: {formData.color}
                    </span>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Paradas de la Ruta
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    onChange={(e) => {
                      if (e.target.value) {
                        addParadaToRoute(e.target.value);
                        e.target.value = '';
                      }
                    }}
                  >
                    <option value="">Seleccionar parada...</option>
                    {paradas.map((parada) => (
                      <option key={parada._id} value={parada._id}>
                        {parada.nombreParada} ({parada.codigoParada})
                      </option>
                    ))}
                  </select>
                  
                  {/* Lista de paradas seleccionadas */}
                  {formData.paradasSeleccionadas.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Paradas seleccionadas (orden):</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {formData.paradasSeleccionadas.map((paradaId, index) => {
                          const parada = paradas.find(p => p._id === paradaId);
                          return (
                            <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                              <div className="flex items-center">
                                <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded mr-2">
                                  {index + 1}
                                </span>
                                <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                                <span className="text-sm">
                                  {parada?.nombreParada} ({parada?.codigoParada})
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeParadaFromRoute(index)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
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
                    {editingRuta ? 'Actualizar' : 'Crear'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal del mapa */}
      {showMapModal && selectedRutaForMap && (
        <MapaRuta
          ruta={selectedRutaForMap}
          paradas={paradas}
          isOpen={showMapModal}
          onClose={() => {
            setShowMapModal(false);
            setSelectedRutaForMap(null);
          }}
          color={getRutaColor(selectedRutaForMap)}
        />
      )}
    </div>
  );
};

export default Rutas;