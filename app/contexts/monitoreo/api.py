from flask import Blueprint, request, jsonify
from app.contexts.monitoreo.service import MonitoreoService
from app.common.schemas import MonitoreoSchema
from pydantic import ValidationError

monitoreo_bp = Blueprint('monitoreo', __name__, url_prefix='/api/monitoreo')
service = MonitoreoService()

@monitoreo_bp.route('/', methods=['GET'])
def listar_eventos():
    """
    Lista todos los eventos de monitoreo con filtros opcionales
    ---
    GET /api/monitoreo/?severidad=warning&resuelto=false&limit=100
    """
    try:
        severidad = request.args.get('severidad')
        resuelto = request.args.get('resuelto')
        limit = int(request.args.get('limit', 100))
        skip = int(request.args.get('skip', 0))
        
        filtros = {}
        if severidad:
            filtros['severidad'] = severidad
        if resuelto is not None:
            filtros['resuelto'] = resuelto.lower() == 'true'
        
        eventos = service.listar_eventos(filtros, limit, skip)
        return jsonify(eventos), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@monitoreo_bp.route('/', methods=['POST'])
def crear_evento():
    """
    Crea un nuevo evento de monitoreo
    ---
    POST /api/monitoreo/
    Body: {
        "tipo": "alerta",
        "vehiculo_id": "ABC123",
        "descripcion": "Vehículo detenido",
        "severidad": "warning",
        "ubicacion": {"type": "Point", "coordinates": [-99.13, 19.43]},
        "resuelto": false
    }
    """
    try:
        data = request.get_json()
        
        # Validar con Pydantic
        monitoreo_schema = MonitoreoSchema(**data)
        
        evento = service.crear_evento(monitoreo_schema.model_dump())
        return jsonify(evento), 201
    
    except ValidationError as e:
        return jsonify({"error": "Datos inválidos", "detalles": e.errors()}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@monitoreo_bp.route('/<evento_id>', methods=['GET'])
def obtener_evento(evento_id):
    """
    Obtiene un evento específico por ID
    ---
    GET /api/monitoreo/<evento_id>
    """
    try:
        evento = service.obtener_evento(evento_id)
        
        if not evento:
            return jsonify({"error": "Evento no encontrado"}), 404
        
        return jsonify(evento), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@monitoreo_bp.route('/<evento_id>', methods=['PUT'])
def actualizar_evento(evento_id):
    """
    Actualiza un evento de monitoreo
    ---
    PUT /api/monitoreo/<evento_id>
    Body: {
        "resuelto": true,
        "descripcion": "Problema resuelto"
    }
    """
    try:
        data = request.get_json()
        evento = service.actualizar_evento(evento_id, data)
        
        if not evento:
            return jsonify({"error": "Evento no encontrado"}), 404
        
        return jsonify(evento), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@monitoreo_bp.route('/<evento_id>', methods=['DELETE'])
def eliminar_evento(evento_id):
    """
    Elimina un evento de monitoreo
    ---
    DELETE /api/monitoreo/<evento_id>
    """
    try:
        eliminado = service.eliminar_evento(evento_id)
        
        if not eliminado:
            return jsonify({"error": "Evento no encontrado"}), 404
        
        return jsonify({"mensaje": "Evento eliminado exitosamente"}), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@monitoreo_bp.route('/vehiculo/<vehiculo_id>', methods=['GET'])
def obtener_eventos_vehiculo(vehiculo_id):
    """
    Obtiene todos los eventos de un vehículo específico
    ---
    GET /api/monitoreo/vehiculo/<vehiculo_id>
    """
    try:
        eventos = service.obtener_eventos_por_vehiculo(vehiculo_id)
        return jsonify(eventos), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@monitoreo_bp.route('/pendientes', methods=['GET'])
def obtener_pendientes():
    """
    Obtiene todos los eventos no resueltos
    ---
    GET /api/monitoreo/pendientes
    """
    try:
        eventos = service.obtener_eventos_pendientes()
        return jsonify(eventos), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@monitoreo_bp.route('/criticos', methods=['GET'])
def obtener_criticos():
    """
    Obtiene todos los eventos con severidad crítica
    ---
    GET /api/monitoreo/criticos
    """
    try:
        eventos = service.obtener_eventos_criticos()
        return jsonify(eventos), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@monitoreo_bp.route('/<evento_id>/resolver', methods=['PUT'])
def resolver_evento(evento_id):
    """
    Marca un evento como resuelto
    ---
    PUT /api/monitoreo/<evento_id>/resolver
    """
    try:
        evento = service.resolver_evento(evento_id)
        
        if not evento:
            return jsonify({"error": "Evento no encontrado"}), 404
        
        return jsonify(evento), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500
