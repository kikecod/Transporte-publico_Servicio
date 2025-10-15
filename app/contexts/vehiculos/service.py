from .repository import VehiculoRepository

class VehiculoService:
    def __init__(self):
        self.repo = VehiculoRepository()
    
    def get_all_vehiculos_live(self):
        """Obtiene todos los vehículos en tiempo real desde Redis"""
        return self.repo.get_all_live()
    
    def create_vehiculo(self, data):
        return self.repo.create(data)
    
    def get_vehiculo_live(self, vehiculo_id):
        return self.repo.get_live(vehiculo_id)
    
    def get_vehiculo_historico(self, vehiculo_id):
        return self.repo.get_historico(vehiculo_id)
    
    def update_vehiculo(self, vehiculo_id, data):
        return self.repo.update(vehiculo_id, data)
    
    def delete_vehiculo(self, vehiculo_id):
        return self.repo.delete(vehiculo_id)
    
    def clear_simulation_data(self):
        return self.repo.clear_simulation_data()
