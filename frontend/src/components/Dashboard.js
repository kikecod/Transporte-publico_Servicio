import React, { useState, useEffect } from 'react';
import { Bus, MapPin, Route, Users, Activity, AlertTriangle } from 'lucide-react';
import { busesService, paradasService, rutasService, viajesService, monitoreoService } from '../services/transporteService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBuses: 0,
    busesOperativos: 0,
    totalParadas: 0,
    totalRutas: 0,
    viajesActivos: 0,
    eventosActivos: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Obtener estadísticas en paralelo
        const [
          busesResponse,
          paradasResponse,
          rutasResponse,
          viajesActivosResponse,
          eventosResponse
        ] = await Promise.all([
          busesService.getAll(),
          paradasService.getAll(),
          rutasService.getActivas(),
          viajesService.getActivos(),
          monitoreoService.getPendientes()
        ]);

        const buses = busesResponse.data.data || [];
        const busesOperativos = buses.filter(bus => bus.estado === 'operativo').length;

        setStats({
          totalBuses: buses.length,
          busesOperativos,
          totalParadas: paradasResponse.data.data?.length || 0,
          totalRutas: rutasResponse.data.data?.length || 0,
          viajesActivos: viajesActivosResponse.data.data?.length || 0,
          eventosActivos: eventosResponse.data.data?.length || 0
        });
      } catch (error) {
        console.error('Error al cargar datos del dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, description }) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Icon className={`h-6 w-6 ${color}`} />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="text-lg font-medium text-gray-900">{loading ? '...' : value}</dd>
            </dl>
          </div>
        </div>
        {description && (
          <div className="mt-3">
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard - Sistema Puma Katari</h1>
        <p className="mt-1 text-sm text-gray-600">
          Panel de control del sistema de transporte público
        </p>
      </div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-8">
        <StatCard
          title="Total de Buses"
          value={stats.totalBuses}
          icon={Bus}
          color="text-blue-600"
          description={`${stats.busesOperativos} operativos`}
        />
        <StatCard
          title="Paradas Registradas"
          value={stats.totalParadas}
          icon={MapPin}
          color="text-green-600"
          description="Paradas activas en el sistema"
        />
        <StatCard
          title="Rutas Activas"
          value={stats.totalRutas}
          icon={Route}
          color="text-purple-600"
          description="Rutas en funcionamiento"
        />
        <StatCard
          title="Viajes en Curso"
          value={stats.viajesActivos}
          icon={Activity}
          color="text-indigo-600"
          description="Viajes activos en tiempo real"
        />
        <StatCard
          title="Pasajeros Registrados"
          value="..."
          icon={Users}
          color="text-yellow-600"
          description="Total de usuarios"
        />
        <StatCard
          title="Eventos Pendientes"
          value={stats.eventosActivos}
          icon={AlertTriangle}
          color="text-red-600"
          description="Requieren atención"
        />
      </div>

      {/* Secciones adicionales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Estado de la flota */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Estado de la Flota</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Buses Operativos</span>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium">{stats.busesOperativos}</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">En Mantenimiento</span>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium">{stats.totalBuses - stats.busesOperativos}</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Fuera de Servicio</span>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium">0</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actividad reciente */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Actividad Reciente</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Sistema iniciado correctamente</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">API backend conectada</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Frontend funcionando correctamente</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;