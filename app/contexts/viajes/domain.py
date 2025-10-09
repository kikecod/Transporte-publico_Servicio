from datetime import datetime

class Viaje:
    """Entidad de dominio: Viaje"""
    
    def __init__(
        self,
        vehiculo_id: str,
        pasajero_id: str,
        ruta_id: str,
        parada_subida: str,
        costo: float,
        metodo_pago: str = "tarjeta",
        parada_bajada: str = None,
        fecha_hora_inicio: str = None,
        fecha_hora_fin: str = None,
        viaje_id: str = None
    ):
        self.viaje_id = viaje_id
        self.vehiculo_id = vehiculo_id
        self.pasajero_id = pasajero_id
        self.ruta_id = ruta_id
        self.parada_subida = parada_subida
        self.parada_bajada = parada_bajada
        self.fecha_hora_inicio = fecha_hora_inicio or datetime.utcnow().isoformat()
        self.fecha_hora_fin = fecha_hora_fin
        self.costo = costo
        self.metodo_pago = metodo_pago
    
    def finalizar_viaje(self, parada_bajada: str):
        """Marca el viaje como finalizado"""
        self.parada_bajada = parada_bajada
        self.fecha_hora_fin = datetime.utcnow().isoformat()
    
    def to_dict(self):
        return {
            '_id': self.viaje_id,
            'vehiculo_id': self.vehiculo_id,
            'pasajero_id': self.pasajero_id,
            'ruta_id': self.ruta_id,
            'parada_subida': self.parada_subida,
            'parada_bajada': self.parada_bajada,
            'fecha_hora_inicio': self.fecha_hora_inicio,
            'fecha_hora_fin': self.fecha_hora_fin,
            'costo': self.costo,
            'metodo_pago': self.metodo_pago
        }
