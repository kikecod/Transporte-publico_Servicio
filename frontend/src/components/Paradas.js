import React, { useState, useEffect } from 'react';
import { Plus, Search, MapPin, Edit, Trash2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { paradasService } from '../services/transporteService';

// Configurar icono de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const Paradas = () => {
  const [paradas, setParadas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingParada, setEditingParada] = useState(null);
  const [selectedPosition, setSelectedPosition] = useState([-16.499067, -68.101152]); // [lat, lng]
  const [formData, setFormData] = useState({
    nombreParada: '',
    codigoParada: '',
    longitud: '',
    latitud: ''
  });

  useEffect(() => {
    fetchParadas();
  }, []);

  // Componente para manejar clicks en el mapa
  const MapClickHandler = () => {
    useMapEvents({
      click: (e) => {
        const { lat, lng } = e.latlng;
        setSelectedPosition([lat, lng]);
        setFormData({
          ...formData,
          latitud: lng.toFixed(6),
          longitud: lat.toFixed(6)
        });
      },
    });
    return null;
  };

  const fetchParadas = async () => {
    try {
      setLoading(true);
      const response = await paradasService.getAll();
      setParadas(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar paradas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const paradaData = {
        nombreParada: formData.nombreParada,
        codigoParada: formData.codigoParada,
        ubicacion: {
          type: 'Point',
          coordinates: [parseFloat(formData.longitud), parseFloat(formData.latitud)] // [lng, lat] para MongoDB
        }
      };

      if (editingParada) {
        await paradasService.update(editingParada._id, paradaData);
      } else {
        await paradasService.create(paradaData);
      }

      await fetchParadas();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error al guardar parada:', error);
    }
  };

  const handleEdit = (parada) => {
    setEditingParada(parada);
    const lng = parada.ubicacion.coordinates[0]; // longitud
    const lat = parada.ubicacion.coordinates[1]; // latitud
    setFormData({
      nombreParada: parada.nombreParada,
      codigoParada: parada.codigoParada,
      longitud: lng.toString(),
      latitud: lat.toString()
    });
    setSelectedPosition([lng, lat]); // [lat, lng] para el mapa
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta parada?')) {
      try {
        await paradasService.delete(id);
        await fetchParadas();
      } catch (error) {
        console.error('Error al eliminar parada:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      nombreParada: '',
      codigoParada: '',
      longitud: '',
      latitud: ''
    });
    setSelectedPosition([-16.499067, -68.101152]); // Posición por defecto
    setEditingParada(null);
  };

  const handleCoordinateChange = (field, value) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
    
    // Actualizar posición del mapa si ambas coordenadas están disponibles
    if (newFormData.latitud && newFormData.longitud) {
      const lat = parseFloat(newFormData.latitud);
      const lng = parseFloat(newFormData.longitud);
      if (!isNaN(lat) && !isNaN(lng)) {
        setSelectedPosition([lat, lng]);
      }
    }
  };

  const filteredParadas = paradas.filter(parada =>
    parada.nombreParada.toLowerCase().includes(searchTerm.toLowerCase()) ||
    parada.codigoParada.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Paradas</h1>
          <p className="mt-1 text-sm text-gray-600">
            Administra las paradas del sistema de transporte público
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
            Nueva Parada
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
            placeholder="Buscar paradas por nombre o código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Tabla de paradas */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:p-6">
          {loading ? (
            <div className="text-center">Cargando paradas...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Parada
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Código
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ubicación
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha Creación
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredParadas.map((parada) => (
                    <tr key={parada._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                          <div className="text-sm font-medium text-gray-900">
                            {parada.nombreParada}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {parada.codigoParada}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {parada.ubicacion.coordinates[0]}, {parada.ubicacion.coordinates[1]}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(parada.fechaCreacion).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleEdit(parada)}
                          className="text-primary-600 hover:text-primary-900 mr-3"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(parada._id)}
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

      {/* Modal para crear/editar parada */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-4/5 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingParada ? 'Editar Parada' : 'Nueva Parada'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Formulario */}
                  <div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre de la Parada
                      </label>
                      <input
                        type="text"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                        value={formData.nombreParada}
                        onChange={(e) => setFormData({ ...formData, nombreParada: e.target.value })}
                      />
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Código de la Parada
                      </label>
                      <input
                        type="text"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                        value={formData.codigoParada}
                        onChange={(e) => setFormData({ ...formData, codigoParada: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Longitud
                        </label>
                        <input
                          type="number"
                          step="any"
                          required
                          placeholder="-68.101152"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                          value={formData.longitud}
                          onChange={(e) => handleCoordinateChange('longitud', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Latitud
                        </label>
                        <input
                          type="number"
                          step="any"
                          required
                          placeholder="-16.499067"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                          value={formData.latitud}
                          onChange={(e) => handleCoordinateChange('latitud', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <p className="text-sm text-gray-600">
                        Haz clic en el mapa para seleccionar la ubicación de la parada
                      </p>
                    </div>
                  </div>
                  
                  {/* Mapa */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Seleccionar Ubicación en el Mapa
                    </label>
                    <div className="h-80 border border-gray-300 rounded-md overflow-hidden">
                      <MapContainer
                        center={selectedPosition}
                        zoom={13}
                        style={{ height: '100%', width: '100%' }}
                        key={`${selectedPosition[0]}-${selectedPosition[1]}`}
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        <MapClickHandler />
                        <Marker position={selectedPosition} />
                      </MapContainer>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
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
                    {editingParada ? 'Actualizar' : 'Crear'}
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

export default Paradas;