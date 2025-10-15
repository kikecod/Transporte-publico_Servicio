from flask import Blueprint, request, jsonify, Response
from .service import VehiculoService
from app.common.schemas import VehiculoSchema
import json
import time

vehiculos_bp = Blueprint('vehiculos', __name__)
service = VehiculoService()

@vehiculos_bp.route('/live', methods=['GET'])
def get_all_vehiculos_live():
    """Obtiene el estado en tiempo real de todos los vehículos"""
    try:
        vehiculos = service.get_all_vehiculos_live()
        return jsonify(vehiculos), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@vehiculos_bp.route('/stream', methods=['GET'])
def stream_vehiculos():
    """Stream de actualizaciones en tiempo real usando Server-Sent Events"""
    def generate():
        while True:
            try:
                # Obtener actualizaciones de vehículos
                vehiculos = service.get_all_vehiculos_live()
                data = {
                    'type': 'vehiculos_update',
                    'data': vehiculos,
                    'timestamp': time.time()
                }
                yield f"data: {json.dumps(data)}\n\n"
                time.sleep(5)  # Actualizar cada 5 segundos
            except Exception as e:
                yield f"data: {json.dumps({'error': str(e)})}\n\n"
                break
    
    return Response(generate(), mimetype='text/event-stream',
                   headers={'Cache-Control': 'no-cache',
                           'Connection': 'keep-alive',
                           'Access-Control-Allow-Origin': '*'})

@vehiculos_bp.route('/<vehiculo_id>/live', methods=['GET'])
def get_vehiculo_live(vehiculo_id):
    v = service.get_vehiculo_live(vehiculo_id)
    if not v:
        return jsonify({'error': 'Not found'}), 404
    return jsonify(v), 200

@vehiculos_bp.route('/<vehiculo_id>/historico', methods=['GET'])
def get_vehiculo_historico(vehiculo_id):
    v = service.get_vehiculo_historico(vehiculo_id)
    if not v:
        return jsonify({'error': 'Not found'}), 404
    return jsonify(v), 200

@vehiculos_bp.route('/', methods=['POST'])
def create_vehiculo():
    data = request.json
    schema = VehiculoSchema(**data)
    service.create_vehiculo(schema.dict())
    return jsonify({'status': 'created'}), 201

@vehiculos_bp.route('/<vehiculo_id>', methods=['PUT'])
def update_vehiculo(vehiculo_id):
    data = request.json
    service.update_vehiculo(vehiculo_id, data)
    return jsonify({'status': 'updated'}), 200

@vehiculos_bp.route('/<vehiculo_id>', methods=['DELETE'])
def delete_vehiculo(vehiculo_id):
    service.delete_vehiculo(vehiculo_id)
    return jsonify({'status': 'deleted'}), 200

@vehiculos_bp.route('/simulation/clear', methods=['DELETE'])
def clear_simulation():
    """Limpia todos los datos de simulación de Redis"""
    count = service.clear_simulation_data()
    return jsonify({'status': 'cleared', 'count': count}), 200
