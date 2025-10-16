from datetime import datetime

class Ruta:
    def __init__(self, nombre_ruta, codigo_ruta, descripcion, paradas_ordenadas, trayecto=None, version=1, estado="activa", valido_desde=None, valido_hasta=None, ruta_id=None, color=None):
        self.ruta_id = ruta_id
        self.nombre_ruta = nombre_ruta
        self.codigo_ruta = codigo_ruta
        self.descripcion = descripcion
        self.version = version
        self.estado = estado
        self.paradas_ordenadas = paradas_ordenadas
        self.trayecto = trayecto
        self.valido_desde = valido_desde or datetime.utcnow().isoformat()
        self.valido_hasta = valido_hasta
        self.color = color or '#4ECDC4'  # Color por defecto
    
    def to_dict(self):
        return {
            '_id': self.ruta_id,
            'nombreRuta': self.nombre_ruta,
            'codigoRuta': self.codigo_ruta,
            'descripcion': self.descripcion,
            'version': self.version,
            'estado': self.estado,
            'paradasOrdenadas': self.paradas_ordenadas,
            'trayecto': self.trayecto,
            'validoDesde': self.valido_desde,
            'validoHasta': self.valido_hasta,
            'color': self.color
        }
