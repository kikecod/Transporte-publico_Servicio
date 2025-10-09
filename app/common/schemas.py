from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# Esquema de Ubicación (GeoJSON)
class UbicacionSchema(BaseModel):
    type: str = Field(default="Point", description="Tipo GeoJSON")
    coordinates: List[float] = Field(description="[longitud, latitud]")

# Esquema de Parada
class ParadaSchema(BaseModel):
    nombre: str
    ubicacion: UbicacionSchema
    orden: int

# Esquema de Ruta
class RutaSchema(BaseModel):
    nombre: str
    codigo: str
    origen: str
    destino: str
    paradas: List[ParadaSchema] = []
    horarios: Optional[List[str]] = []
    frecuencia_minutos: Optional[int] = 15
    activa: bool = True

# Esquema de Vehículo
class VehiculoSchema(BaseModel):
    placa: str
    ruta_id: str
    capacidad: int = 40
    tipo: str = Field(default="bus", description="bus, microbus, etc")
    estado: str = Field(default="activo", description="activo, inactivo, mantenimiento")
    ubicacion: Optional[UbicacionSchema] = None
    velocidad: Optional[float] = 0.0
    ocupacion: Optional[int] = 0
    ultima_actualizacion: Optional[str] = None

# Esquema de Pasajero
class PasajeroSchema(BaseModel):
    documento: str
    nombre: str
    apellido: str
    email: Optional[str] = None
    telefono: Optional[str] = None
    tarjeta_id: str
    saldo: float = 0.0
    tipo_tarjeta: str = Field(default="regular", description="regular, estudiante, tercera_edad")

# Esquema de Viaje
class ViajeSchema(BaseModel):
    vehiculo_id: str
    pasajero_id: str
    ruta_id: str
    parada_subida: str
    parada_bajada: Optional[str] = None
    fecha_hora_inicio: str
    fecha_hora_fin: Optional[str] = None
    costo: float
    metodo_pago: str = Field(default="tarjeta", description="tarjeta, efectivo")

# Esquema de Monitoreo
class MonitoreoSchema(BaseModel):
    tipo: str = Field(description="alerta, evento, incidente")
    vehiculo_id: Optional[str] = None
    descripcion: str
    ubicacion: Optional[UbicacionSchema] = None
    severidad: str = Field(default="info", description="info, warning, error, critical")
    fecha_hora: str
    resuelto: bool = False
