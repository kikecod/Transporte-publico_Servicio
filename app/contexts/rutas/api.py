from flask import Blueprint, request, jsonify
from app.contexts.rutas.service import RutaService

rutas_bp = Blueprint('rutas', __name__, url_prefix='/api/rutas')
service = RutaService()

@rutas_bp.route('/', methods=['POST'])
def crear_ruta():
    try:
        data = request.get_json()
        print(f"📥 Datos recibidos para crear ruta: {data}")  # Debug
        ruta = service.crear_ruta(data)
        return jsonify(ruta), 201
    except Exception as e:
        print(f"❌ Error al crear ruta: {str(e)}")  # Debug
        import traceback
        traceback.print_exc()  # Muestra el stack trace completo
        return jsonify({"error": str(e), "message": "Error al crear la ruta"}), 500

@rutas_bp.route('/<ruta_id>', methods=['GET'])
def obtener_ruta(ruta_id):
    try:
        ruta = service.obtener_ruta(ruta_id)
        if not ruta:
            return jsonify({"error": "Ruta no encontrada"}), 404
        return jsonify(ruta), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@rutas_bp.route('/codigo/<codigo_ruta>', methods=['GET'])
def obtener_por_codigo(codigo_ruta):
    try:
        ruta = service.obtener_por_codigo(codigo_ruta)
        if not ruta:
            return jsonify({"error": "Ruta no encontrada"}), 404
        return jsonify(ruta), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@rutas_bp.route('/codigo/<codigo_ruta>/activa', methods=['GET'])
def obtener_version_activa(codigo_ruta):
    try:
        ruta = service.obtener_version_activa(codigo_ruta)
        if not ruta:
            return jsonify({"error": "No hay versión activa"}), 404
        return jsonify(ruta), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@rutas_bp.route('/', methods=['GET'])
def listar_rutas():
    try:
        limit = int(request.args.get('limit', 100))
        skip = int(request.args.get('skip', 0))
        rutas = service.listar_rutas(limit=limit, skip=skip)
        return jsonify(rutas), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@rutas_bp.route('/activas', methods=['GET'])
def listar_activas():
    try:
        rutas = service.listar_activas()
        return jsonify(rutas), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@rutas_bp.route('/<ruta_id>', methods=['PUT'])
def actualizar_ruta(ruta_id):
    try:
        data = request.get_json()
        ruta = service.actualizar_ruta(ruta_id, data)
        if not ruta:
            return jsonify({"error": "Ruta no encontrada"}), 404
        return jsonify(ruta), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@rutas_bp.route('/<ruta_id>', methods=['DELETE'])
def eliminar_ruta(ruta_id):
    try:
        eliminado = service.eliminar_ruta(ruta_id)
        if not eliminado:
            return jsonify({"error": "Ruta no encontrada"}), 404
        return jsonify({"mensaje": "Ruta eliminada"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@rutas_bp.route('/codigo/<codigo_ruta>/nueva-version', methods=['POST'])
def crear_nueva_version(codigo_ruta):
    try:
        data = request.get_json()
        nueva_ruta = service.crear_nueva_version(codigo_ruta, data)
        return jsonify(nueva_ruta), 201
    except ValueError as e:
        return jsonify({"error": str(e)}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@rutas_bp.route('/codigo/<codigo_ruta>/historial', methods=['GET'])
def obtener_historial(codigo_ruta):
    try:
        historial = service.obtener_historial(codigo_ruta)
        return jsonify(historial), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@rutas_bp.route('/<ruta_id>/marcar-desviada', methods=['PUT'])
def marcar_desviada(ruta_id):
    try:
        ruta = service.marcar_desviada(ruta_id)
        if not ruta:
            return jsonify({"error": "Ruta no encontrada"}), 404
        return jsonify(ruta), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
