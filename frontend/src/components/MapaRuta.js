import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { X } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Configuración de iconos para Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const MapaRuta = ({ ruta, paradas, isOpen, onClose, color }) => {
  const [rutaParadas, setRutaParadas] = useState([]);
  const [center, setCenter] = useState([-16.5000, -68.1193]); // La Paz por defecto
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);

  // Función para obtener la ruta real entre paradas usando OSRM
  const obtenerRutaReal = async (paradas) => {
    if (paradas.length < 2) return [];
    
    setIsLoadingRoute(true);
    try {
      const coordenadasValidas = paradas.filter(p => 
        p.ubicacion?.coordinates && 
        Array.isArray(p.ubicacion.coordinates) && 
        p.ubicacion.coordinates.length >= 2 &&
        typeof p.ubicacion.coordinates[0] === 'number' &&
        typeof p.ubicacion.coordinates[1] === 'number'
      );

      if (coordenadasValidas.length < 2) {
        setIsLoadingRoute(false);
        return [];
      }

      // Construir la URL para OSRM
      const coordinates = coordenadasValidas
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
        const routeCoords = data.routes[0].geometry.coordinates.map(coord => [coord[1], coord[0]]);
        setRouteCoordinates(routeCoords);
      } else {
        setRouteCoordinates([]);
      }
    } catch (error) {
      console.error('Error al obtener la ruta real:', error);
      // Si hay error, usar la línea recta como fallback
      const coordenadasFallback = paradas
        .filter(p => 
          p.ubicacion?.coordinates && 
          Array.isArray(p.ubicacion.coordinates) && 
          p.ubicacion.coordinates.length >= 2 &&
          typeof p.ubicacion.coordinates[0] === 'number' &&
          typeof p.ubicacion.coordinates[1] === 'number'
        )
        .map(p => [p.ubicacion.coordinates[0], p.ubicacion.coordinates[1]]);
      setRouteCoordinates(coordenadasFallback);
    } finally {
      setIsLoadingRoute(false);
    }
  };

  useEffect(() => {
    if (ruta?.paradasOrdenadas && paradas.length > 0) {
      // Obtener las paradas de la ruta en orden
      const paradasDeLaRuta = ruta.paradasOrdenadas
        .map(pOrdenada => {
          const parada = paradas.find(p => p._id === pOrdenada.idParada);
          return parada ? {
            ...parada,
            orden: pOrdenada.orden
          } : null;
        })
        .filter(p => p !== null)
        .sort((a, b) => a.orden - b.orden);

      setRutaParadas(paradasDeLaRuta);

      // Calcular el centro del mapa basado en las paradas
      if (paradasDeLaRuta.length > 0) {
        const validCoords = paradasDeLaRuta.filter(p => 
          p.ubicacion?.coordinates && 
          Array.isArray(p.ubicacion.coordinates) && 
          p.ubicacion.coordinates.length >= 2 &&
          typeof p.ubicacion.coordinates[0] === 'number' &&
          typeof p.ubicacion.coordinates[1] === 'number'
        );
        
        if (validCoords.length > 0) {
          const avgLat = validCoords.reduce((sum, p) => sum + p.ubicacion.coordinates[1], 0) / validCoords.length;
          const avgLng = validCoords.reduce((sum, p) => sum + p.ubicacion.coordinates[0], 0) / validCoords.length;
          setCenter([avgLng, avgLat]);
        }
      }

      // Obtener la ruta real si hay paradas válidas
      if (paradasDeLaRuta.length >= 2) {
        obtenerRutaReal(paradasDeLaRuta);
      } else {
        setRouteCoordinates([]);
      }
    }
  }, [ruta, paradas]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-4 mx-auto p-5 border w-full max-w-6xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              Mapa de Ruta: {ruta?.nombreRuta}
            </h3>
            <p className="text-sm text-gray-600">
              Código: {ruta?.codigoRuta} | {rutaParadas.length} paradas
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {isLoadingRoute && (
          <div className="text-center py-4 mb-4">
            <div className="inline-flex items-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-gray-600">Calculando ruta real...</span>
            </div>
          </div>
        )}

        {rutaParadas.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No hay paradas configuradas para esta ruta</p>
          </div>
        ) : rutaParadas.filter(p => 
            p.ubicacion?.coordinates && 
            Array.isArray(p.ubicacion.coordinates) && 
            p.ubicacion.coordinates.length >= 2 &&
            typeof p.ubicacion.coordinates[0] === 'number' &&
            typeof p.ubicacion.coordinates[1] === 'number'
          ).length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Las paradas no tienen coordenadas válidas</p>
          </div>
        ) : (
          <div className="h-96 w-full rounded-lg overflow-hidden">
            <MapContainer
              center={center}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              
              {/* Marcadores para cada parada */}
              {rutaParadas.map((parada, index) => {
                if (!parada.ubicacion?.coordinates || 
                    !Array.isArray(parada.ubicacion.coordinates) || 
                    parada.ubicacion.coordinates.length < 2 ||
                    typeof parada.ubicacion.coordinates[0] !== 'number' ||
                    typeof parada.ubicacion.coordinates[1] !== 'number') {
                  return null;
                }
                
                return (
                  <Marker
                    key={parada._id}
                    position={[parada.ubicacion.coordinates[0], parada.ubicacion.coordinates[1]]} // [lng, lat]
                  >
                    <Popup>
                      <div className="text-sm">
                        <div className="font-semibold">{parada.nombreParada}</div>
                        <div className="text-gray-600">Código: {parada.codigoParada}</div>
                        <div className="text-gray-600">Orden: {parada.orden}</div>
                        <div className="text-gray-600 mt-1">
                          Lng: {parada.ubicacion.coordinates[0]},
                          Lat: {parada.ubicacion.coordinates[1]} 
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

              {/* Línea siguiendo las calles */}
              {routeCoordinates.length > 1 && (
                <Polyline
                  positions={routeCoordinates}
                  color={color}
                  weight={4}
                  opacity={0.8}
                />
              )}
            </MapContainer>
          </div>
        )}

        {/* Lista de paradas */}
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            Paradas de la ruta (en orden):
          </h4>
          <div className="max-h-32 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {rutaParadas.map((parada, index) => (
                <div key={parada._id} className="flex items-center text-sm bg-gray-50 p-2 rounded">
                  <span className="bg-primary-100 text-primary-800 px-2 py-1 rounded-full text-xs mr-2 font-medium">
                    {parada.orden}
                  </span>
                  <div className="flex-1">
                    <div className="font-medium">{parada.nombreParada}</div>
                    <div className="text-gray-500 text-xs">{parada.codigoParada}</div>
                  </div>
                  {(!parada.ubicacion?.coordinates || 
                    !Array.isArray(parada.ubicacion.coordinates) || 
                    parada.ubicacion.coordinates.length < 2) && (
                    <span className="text-red-500 text-xs">Sin coordenadas</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapaRuta;