from pydantic import BaseModel

class RutaSchema(BaseModel):
    nombre: str
    origen: str
    destino: str

class VehiculoSchema(BaseModel):
    id: str
    ruta_id: str
    estado: str
    ubicacion: dict

class PasajeroSchema(BaseModel):
    id: str
    nombre: str
    tarjeta: str
