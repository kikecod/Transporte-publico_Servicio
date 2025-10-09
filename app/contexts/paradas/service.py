from app.contexts.paradas.repository import ParadaRepository
from app.contexts.paradas.domain import Parada

class ParadaService:
    """Servicio que contiene la lógica de negocio de Paradas"""
    
    def __init__(self):
        self.repo = ParadaRepository()
    
    def crear_parada(self, data):
        """Crea una nueva parada"""
        # Verificar que no exista el código
        parada_existente = self.repo.obtener_por_codigo(data.get('codigoParada'))
        if parada_existente:
            raise ValueError(f"Ya existe una parada con el código {data.get('codigoParada')}")
        
        parada = Parada(
            nombre_parada=data.get('nombreParada'),
            codigo_parada=data.get('codigoParada'),
            ubicacion=data.get('ubicacion')
        )
        
        parada_dict = parada.to_dict()
        parada_dict.pop('_id', None)
        
        return self.repo.crear(parada_dict)
    
    def obtener_parada(self, parada_id):
        """Obtiene una parada por ID"""
        return self.repo.obtener_por_id(parada_id)
    
    def obtener_por_codigo(self, codigo_parada):
        """Obtiene una parada por código"""
        return self.repo.obtener_por_codigo(codigo_parada)
    
    def listar_paradas(self, filtros=None, limit=100, skip=0):
        """Lista todas las paradas con filtros opcionales"""
        return self.repo.listar(filtros, limit, skip)
    
    def actualizar_parada(self, parada_id, data):
        """Actualiza una parada existente"""
        return self.repo.actualizar(parada_id, data)
    
    def eliminar_parada(self, parada_id):
        """Elimina una parada"""
        return self.repo.eliminar(parada_id)
    
    def buscar_paradas_cercanas(self, longitud, latitud, radio_metros=500):
        """Busca paradas cercanas a una ubicación"""
        return self.repo.buscar_cercanas(longitud, latitud, radio_metros)
