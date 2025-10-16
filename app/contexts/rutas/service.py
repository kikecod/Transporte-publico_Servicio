from app.contexts.rutas.repository import RutaRepository
from app.contexts.rutas.domain import Ruta
from datetime import datetime

class RutaService:
    def __init__(self):
        self.repo = RutaRepository()
    
    def crear_ruta(self, data):
        ruta = Ruta(
            nombre_ruta=data.get('nombreRuta'),
            codigo_ruta=data.get('codigoRuta'),
            descripcion=data.get('descripcion'),
            paradas_ordenadas=data.get('paradasOrdenadas', []),
            trayecto=data.get('trayecto'),
            version=data.get('version', 1),
            estado=data.get('estado', 'activa'),
            color=data.get('color', '#4ECDC4')
        )
        ruta_dict = ruta.to_dict()
        ruta_dict.pop('_id', None)
        return self.repo.crear(ruta_dict)
    
    def obtener_ruta(self, ruta_id):
        return self.repo.obtener_por_id(ruta_id)
    
    def obtener_por_codigo(self, codigo_ruta):
        return self.repo.obtener_por_codigo(codigo_ruta)
    
    def obtener_version_activa(self, codigo_ruta):
        return self.repo.obtener_version_activa(codigo_ruta)
    
    def listar_rutas(self, filtros=None, limit=100, skip=0):
        return self.repo.listar(filtros, limit, skip)
    
    def listar_activas(self):
        return self.repo.listar_activas()
    
    def actualizar_ruta(self, ruta_id, data):
        return self.repo.actualizar(ruta_id, data)
    
    def eliminar_ruta(self, ruta_id):
        return self.repo.eliminar(ruta_id)
    
    def crear_nueva_version(self, codigo_ruta, data):
        ruta_actual = self.repo.obtener_version_activa(codigo_ruta)
        if not ruta_actual:
            raise ValueError(f"No se encontró una versión activa de la ruta {codigo_ruta}")
        self.repo.actualizar(ruta_actual['_id'], {'estado': 'inactiva', 'validoHasta': datetime.utcnow().isoformat()})
        nueva_version = ruta_actual.get('version', 1) + 1
        data['version'] = nueva_version
        data['codigoRuta'] = codigo_ruta
        data['validoDesde'] = datetime.utcnow().isoformat()
        data['validoHasta'] = None
        data['estado'] = 'activa'
        return self.crear_ruta(data)
    
    def obtener_historial(self, codigo_ruta):
        return self.repo.obtener_historial_versiones(codigo_ruta)
    
    def marcar_desviada(self, ruta_id):
        return self.repo.actualizar(ruta_id, {'estado': 'desviada'})
