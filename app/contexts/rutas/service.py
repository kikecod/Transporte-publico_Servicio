from .repository import RutaRepository

class RutaService:
    def __init__(self):
        self.repo = RutaRepository()
    def create_ruta(self, data):
        return self.repo.create(data)
    def get_rutas(self):
        return self.repo.get_all()
    def get_ruta(self, _id):
        return self.repo.get_by_id(_id)
    def update_ruta(self, _id, data):
        return self.repo.update(_id, data)
    def delete_ruta(self, _id):
        return self.repo.delete(_id)
