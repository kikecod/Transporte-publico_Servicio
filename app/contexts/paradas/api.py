from flask import Blueprint, request, jsonify
from app.contexts.paradas.service import ParadaService
from pydantic import ValidationError

paradas_bp = Blueprint('paradas', __name__, url_prefix='/api/paradas')
service = ParadaService()

@paradas_bp.route('/', methods=['POST'])
def crear_parada():
    """
    Crea una nueva parada
    ---
    POST /api/paradas/
    Body: {
        "nombreParada": "Plaza del Estudiante",
        "codigoParada": "PE-01",
        "ubicacion": {
            "type": "Point",
            "coordinates": [-68.1353, -16.5020]
        }
    }
    """
    try:
        data = request.get_json()
        parada = service.crear_parada(data)
        return jsonify(parada), 201
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@paradas_bp.route('/<parada_id>', methods=['GET'])
def obtener_parada(parada_id):
    """
    Obtiene una parada específica por ID
    ---
    GET /api/paradas/<parada_id>
    """
    try:
        parada = service.obtener_parada(parada_id)
        
        if not parada:
            return jsonify({"error": "Parada no encontrada"}), 404
        
        return jsonify(parada), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@paradas_bp.route('/codigo/<codigo_parada>', methods=['GET'])
def obtener_parada_por_codigo(codigo_parada):
    """
    Obtiene una parada por su código
    ---
    GET /api/paradas/codigo/<codigo_parada>
    """
    try:
        parada = service.obtener_por_codigo(codigo_parada)
        
        if not parada:
            return jsonify({"error": "Parada no encontrada"}), 404
        
        return jsonify(parada), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@paradas_bp.route('/', methods=['GET'])
def listar_paradas():
    """
    Lista todas las paradas con paginación
    ---
    GET /api/paradas/?limit=100&skip=0
    """
    try:
        limit = int(request.args.get('limit', 100))
        skip = int(request.args.get('skip', 0))
        
        paradas = service.listar_paradas(limit=limit, skip=skip)
        return jsonify(paradas), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@paradas_bp.route('/<parada_id>', methods=['PUT'])
def actualizar_parada(parada_id):
    """
    Actualiza una parada existente
    ---
    PUT /api/paradas/<parada_id>
    Body: {
        "nombreParada": "Plaza del Estudiante - Actualizada"
    }
    """
    try:
        data = request.get_json()
        parada = service.actualizar_parada(parada_id, data)
        
        if not parada:
            return jsonify({"error": "Parada no encontrada"}), 404
        
        return jsonify(parada), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@paradas_bp.route('/<parada_id>', methods=['DELETE'])
def eliminar_parada(parada_id):
    """
    Elimina una parada
    ---
    DELETE /api/paradas/<parada_id>
    """
    try:
        eliminado = service.eliminar_parada(parada_id)
        
        if not eliminado:
            return jsonify({"error": "Parada no encontrada"}), 404
        
        return jsonify({"mensaje": "Parada eliminada exitosamente"}), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@paradas_bp.route('/cercanas', methods=['GET'])
def buscar_paradas_cercanas():
    """
    Busca paradas cercanas a una ubicación
    ---
    GET /api/paradas/cercanas?longitud=-68.1353&latitud=-16.5020&radio=500
    """
    try:
        longitud = float(request.args.get('longitud'))
        latitud = float(request.args.get('latitud'))
        radio = int(request.args.get('radio', 500))
        
        paradas = service.buscar_paradas_cercanas(longitud, latitud, radio)
        return jsonify(paradas), 200
    
    except (TypeError, ValueError) as e:
        return jsonify({"error": "Parámetros inválidos"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500
