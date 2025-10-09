from app.contexts.buses.repository import BusRepository
from app.contexts.buses.domain import Bus

class BusService:
    """Servicio que contiene la lógica de negocio de Buses"""
    
    def __init__(self):
        self.repo = BusRepository()
    
    def crear_bus(self, data):
        """Crea un nuevo bus"""
        # Verificar que no exista el código ni la placa
        bus_por_codigo = self.repo.obtener_por_codigo(data.get('codigoBus'))
        if bus_por_codigo:
            raise ValueError(f"Ya existe un bus con el código {data.get('codigoBus')}")
        
        bus_por_placa = self.repo.obtener_por_placa(data.get('placa'))
        if bus_por_placa:
            raise ValueError(f"Ya existe un bus con la placa {data.get('placa')}")
        
        bus = Bus(
            placa=data.get('placa'),
            codigo_bus=data.get('codigoBus'),
            modelo=data.get('modelo'),
            capacidad=data.get('capacidad'),
            id_ruta_asignada=data.get('idRutaAsignada'),
            estado=data.get('estado', 'operativo')
        )
        
        bus_dict = bus.to_dict()
        bus_dict.pop('_id', None)
        
        return self.repo.crear(bus_dict)
    
    def obtener_bus(self, bus_id):
        """Obtiene un bus por ID"""
        return self.repo.obtener_por_id(bus_id)
    
    def obtener_por_codigo(self, codigo_bus):
        """Obtiene un bus por código"""
        return self.repo.obtener_por_codigo(codigo_bus)
    
    def obtener_por_placa(self, placa):
        """Obtiene un bus por placa"""
        return self.repo.obtener_por_placa(placa)
    
    def listar_buses(self, filtros=None, limit=100, skip=0):
        """Lista todos los buses con filtros opcionales"""
        return self.repo.listar(filtros, limit, skip)
    
    def listar_por_estado(self, estado):
        """Lista buses por estado"""
        return self.repo.listar_por_estado(estado)
    
    def listar_por_ruta(self, id_ruta):
        """Lista buses asignados a una ruta"""
        return self.repo.listar_por_ruta(id_ruta)
    
    def actualizar_bus(self, bus_id, data):
        """Actualiza un bus existente"""
        return self.repo.actualizar(bus_id, data)
    
    def eliminar_bus(self, bus_id):
        """Elimina un bus"""
        return self.repo.eliminar(bus_id)
    
    def asignar_ruta(self, bus_id, id_ruta):
        """Asigna un bus a una ruta"""
        return self.repo.actualizar(bus_id, {'idRutaAsignada': id_ruta})
    
    def cambiar_estado(self, bus_id, nuevo_estado):
        """Cambia el estado de un bus"""
        estados_validos = ["operativo", "en_mantenimiento", "fuera_de_servicio"]
        if nuevo_estado not in estados_validos:
            raise ValueError(f"Estado inválido. Debe ser uno de: {estados_validos}")
        
        return self.repo.actualizar(bus_id, {'estado': nuevo_estado})
    
    def obtener_estadisticas(self):
        """Obtiene estadísticas de la flota"""
        return self.repo.contar_por_estado()
