from datetime import datetime

class Parada:
    """Entidad de dominio: Parada - Repositorio central de paradas del sistema"""
    
    def __init__(
        self,
        nombre_parada: str,
        codigo_parada: str,
        ubicacion: dict,
        fecha_creacion: str = None,
        parada_id: str = None
    ):
        self.parada_id = parada_id
        self.nombre_parada = nombre_parada
        self.codigo_parada = codigo_parada
        self.ubicacion = ubicacion
        self.fecha_creacion = fecha_creacion or datetime.utcnow().isoformat()
    
    def to_dict(self):
        return {
            '_id': self.parada_id,
            'nombreParada': self.nombre_parada,
            'codigoParada': self.codigo_parada,
            'ubicacion': self.ubicacion,
            'fechaCreacion': self.fecha_creacion
        }
