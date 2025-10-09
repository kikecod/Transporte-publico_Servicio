from datetime import datetime

class Bus:
    """Entidad de dominio: Bus - Información maestra de vehículos de la flota"""
    
    def __init__(
        self,
        placa: str,
        codigo_bus: str,
        modelo: str,
        capacidad: int,
        id_ruta_asignada: str = None,
        estado: str = "operativo",
        fecha_registro: str = None,
        bus_id: str = None
    ):
        self.bus_id = bus_id
        self.placa = placa
        self.codigo_bus = codigo_bus
        self.modelo = modelo
        self.capacidad = capacidad
        self.estado = estado
        self.id_ruta_asignada = id_ruta_asignada
        self.fecha_registro = fecha_registro or datetime.utcnow().isoformat()
    
    def asignar_ruta(self, id_ruta: str):
        """Asigna el bus a una ruta"""
        self.id_ruta_asignada = id_ruta
    
    def cambiar_estado(self, nuevo_estado: str):
        """Cambia el estado del bus"""
        estados_validos = ["operativo", "en_mantenimiento", "fuera_de_servicio"]
        if nuevo_estado not in estados_validos:
            raise ValueError(f"Estado inválido. Debe ser uno de: {estados_validos}")
        self.estado = nuevo_estado
    
    def to_dict(self):
        return {
            '_id': self.bus_id,
            'placa': self.placa,
            'codigoBus': self.codigo_bus,
            'modelo': self.modelo,
            'capacidad': self.capacidad,
            'estado': self.estado,
            'idRutaAsignada': self.id_ruta_asignada,
            'fechaRegistro': self.fecha_registro
        }
