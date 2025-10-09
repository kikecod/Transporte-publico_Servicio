from flask import Blueprint, request, jsonify
from app.contexts.buses.service import BusService

buses_bp = Blueprint('buses', __name__, url_prefix='/api/buses')
service = BusService()

@buses_bp.route('/', methods=['POST'])
def crear_bus():
    """
    Crea un nuevo bus
    ---
    POST /api/buses/
    Body: {
        "placa": "PK-5678",
        "codigoBus": "PUMA-088",
        "modelo": "King Long XMQ6900",
        "capacidad": 60,
        "idRutaAsignada": "673abc...",
        "estado": "operativo"
    }
    """
    try:
        data = request.get_json()
        bus = service.crear_bus(data)
        return jsonify(bus), 201
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/<bus_id>', methods=['GET'])
def obtener_bus(bus_id):
    """
    Obtiene un bus específico por ID
    ---
    GET /api/buses/<bus_id>
    """
    try:
        bus = service.obtener_bus(bus_id)
        
        if not bus:
            return jsonify({"error": "Bus no encontrado"}), 404
        
        return jsonify(bus), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/codigo/<codigo_bus>', methods=['GET'])
def obtener_por_codigo(codigo_bus):
    """
    Obtiene un bus por su código
    ---
    GET /api/buses/codigo/<codigo_bus>
    """
    try:
        bus = service.obtener_por_codigo(codigo_bus)
        
        if not bus:
            return jsonify({"error": "Bus no encontrado"}), 404
        
        return jsonify(bus), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/placa/<placa>', methods=['GET'])
def obtener_por_placa(placa):
    """
    Obtiene un bus por su placa
    ---
    GET /api/buses/placa/<placa>
    """
    try:
        bus = service.obtener_por_placa(placa)
        
        if not bus:
            return jsonify({"error": "Bus no encontrado"}), 404
        
        return jsonify(bus), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/', methods=['GET'])
def listar_buses():
    """
    Lista todos los buses con paginación
    ---
    GET /api/buses/?limit=100&skip=0
    """
    try:
        limit = int(request.args.get('limit', 100))
        skip = int(request.args.get('skip', 0))
        
        buses = service.listar_buses(limit=limit, skip=skip)
        return jsonify(buses), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/estado/<estado>', methods=['GET'])
def listar_por_estado(estado):
    """
    Lista buses por estado
    ---
    GET /api/buses/estado/<estado>
    """
    try:
        buses = service.listar_por_estado(estado)
        return jsonify(buses), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/ruta/<id_ruta>', methods=['GET'])
def listar_por_ruta(id_ruta):
    """
    Lista buses asignados a una ruta
    ---
    GET /api/buses/ruta/<id_ruta>
    """
    try:
        buses = service.listar_por_ruta(id_ruta)
        return jsonify(buses), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/<bus_id>', methods=['PUT'])
def actualizar_bus(bus_id):
    """
    Actualiza un bus existente
    ---
    PUT /api/buses/<bus_id>
    Body: {
        "modelo": "Nuevo Modelo",
        "capacidad": 70
    }
    """
    try:
        data = request.get_json()
        bus = service.actualizar_bus(bus_id, data)
        
        if not bus:
            return jsonify({"error": "Bus no encontrado"}), 404
        
        return jsonify(bus), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/<bus_id>', methods=['DELETE'])
def eliminar_bus(bus_id):
    """
    Elimina un bus
    ---
    DELETE /api/buses/<bus_id>
    """
    try:
        eliminado = service.eliminar_bus(bus_id)
        
        if not eliminado:
            return jsonify({"error": "Bus no encontrado"}), 404
        
        return jsonify({"mensaje": "Bus eliminado exitosamente"}), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/<bus_id>/asignar-ruta', methods=['PUT'])
def asignar_ruta(bus_id):
    """
    Asigna un bus a una ruta
    ---
    PUT /api/buses/<bus_id>/asignar-ruta
    Body: {
        "idRuta": "673abc..."
    }
    """
    try:
        data = request.get_json()
        id_ruta = data.get('idRuta')
        
        if not id_ruta:
            return jsonify({"error": "idRuta es requerido"}), 400
        
        bus = service.asignar_ruta(bus_id, id_ruta)
        
        if not bus:
            return jsonify({"error": "Bus no encontrado"}), 404
        
        return jsonify(bus), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/<bus_id>/cambiar-estado', methods=['PUT'])
def cambiar_estado(bus_id):
    """
    Cambia el estado de un bus
    ---
    PUT /api/buses/<bus_id>/cambiar-estado
    Body: {
        "estado": "en_mantenimiento"
    }
    """
    try:
        data = request.get_json()
        nuevo_estado = data.get('estado')
        
        if not nuevo_estado:
            return jsonify({"error": "estado es requerido"}), 400
        
        bus = service.cambiar_estado(bus_id, nuevo_estado)
        
        if not bus:
            return jsonify({"error": "Bus no encontrado"}), 404
        
        return jsonify(bus), 200
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@buses_bp.route('/estadisticas', methods=['GET'])
def obtener_estadisticas():
    """
    Obtiene estadísticas de la flota
    ---
    GET /api/buses/estadisticas
    """
    try:
        stats = service.obtener_estadisticas()
        return jsonify(stats), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500
