from flask import Blueprint, request, jsonify
from app.contexts.viajes.service import ViajeService
from app.common.schemas import ViajeSchema
from pydantic import ValidationError

viajes_bp = Blueprint('viajes', __name__, url_prefix='/api/viajes')
service = ViajeService()

@viajes_bp.route('/', methods=['POST'])
def crear_viaje():
    """
    Inicia un nuevo viaje
    ---
    POST /api/viajes/
    Body: {
        "vehiculo_id": "ABC123",
        "pasajero_id": "673abc...",
        "ruta_id": "673def...",
        "parada_subida": "Parada Central",
        "costo": 10.50,
        "metodo_pago": "tarjeta"
    }
    """
    try:
        data = request.get_json()
        
        # Validar con Pydantic
        viaje_schema = ViajeSchema(**data)
        
        viaje = service.iniciar_viaje(viaje_schema.model_dump())
        return jsonify(viaje), 201
    
    except ValidationError as e:
        return jsonify({"error": "Datos inválidos", "detalles": e.errors()}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@viajes_bp.route('/<viaje_id>', methods=['GET'])
def obtener_viaje(viaje_id):
    """
    Obtiene un viaje específico por ID
    ---
    GET /api/viajes/<viaje_id>
    """
    try:
        viaje = service.obtener_viaje(viaje_id)
        
        if not viaje:
            return jsonify({"error": "Viaje no encontrado"}), 404
        
        return jsonify(viaje), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@viajes_bp.route('/', methods=['GET'])
def listar_viajes():
    """
    Lista todos los viajes con paginación
    ---
    GET /api/viajes/?limit=50&skip=0
    """
    try:
        limit = int(request.args.get('limit', 100))
        skip = int(request.args.get('skip', 0))
        
        viajes = service.listar_viajes(limit=limit, skip=skip)
        return jsonify(viajes), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@viajes_bp.route('/<viaje_id>/finalizar', methods=['PUT'])
def finalizar_viaje(viaje_id):
    """
    Finaliza un viaje en curso
    ---
    PUT /api/viajes/<viaje_id>/finalizar
    Body: {
        "parada_bajada": "Parada Terminal"
    }
    """
    try:
        data = request.get_json()
        parada_bajada = data.get('parada_bajada')
        
        if not parada_bajada:
            return jsonify({"error": "parada_bajada es requerida"}), 400
        
        viaje = service.finalizar_viaje(viaje_id, parada_bajada)
        
        if not viaje:
            return jsonify({"error": "Viaje no encontrado"}), 404
        
        return jsonify(viaje), 200
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@viajes_bp.route('/pasajero/<pasajero_id>', methods=['GET'])
def obtener_historial_pasajero(pasajero_id):
    """
    Obtiene el historial de viajes de un pasajero
    ---
    GET /api/viajes/pasajero/<pasajero_id>?limit=50
    """
    try:
        limit = int(request.args.get('limit', 50))
        viajes = service.obtener_historial_pasajero(pasajero_id, limit)
        return jsonify(viajes), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@viajes_bp.route('/vehiculo/<vehiculo_id>', methods=['GET'])
def obtener_historial_vehiculo(vehiculo_id):
    """
    Obtiene el historial de viajes de un vehículo
    ---
    GET /api/viajes/vehiculo/<vehiculo_id>?limit=50
    """
    try:
        limit = int(request.args.get('limit', 50))
        viajes = service.obtener_historial_vehiculo(vehiculo_id, limit)
        return jsonify(viajes), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@viajes_bp.route('/activos', methods=['GET'])
def obtener_viajes_activos():
    """
    Obtiene todos los viajes en curso (no finalizados)
    ---
    GET /api/viajes/activos
    """
    try:
        viajes = service.obtener_viajes_en_curso()
        return jsonify(viajes), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@viajes_bp.route('/estadisticas/<ruta_id>', methods=['GET'])
def obtener_estadisticas_ruta(ruta_id):
    """
    Obtiene estadísticas de viajes por ruta
    ---
    GET /api/viajes/estadisticas/<ruta_id>
    """
    try:
        stats = service.obtener_estadisticas(ruta_id)
        
        if not stats:
            return jsonify({"error": "No hay estadísticas disponibles para esta ruta"}), 404
        
        return jsonify(stats), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@viajes_bp.route('/<viaje_id>', methods=['DELETE'])
def cancelar_viaje(viaje_id):
    """
    Cancela (elimina) un viaje
    ---
    DELETE /api/viajes/<viaje_id>
    """
    try:
        eliminado = service.cancelar_viaje(viaje_id)
        
        if not eliminado:
            return jsonify({"error": "Viaje no encontrado"}), 404
        
        return jsonify({"mensaje": "Viaje cancelado exitosamente"}), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500
