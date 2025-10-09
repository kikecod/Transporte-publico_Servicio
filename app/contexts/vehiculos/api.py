from flask import Blueprint, request, jsonify
from .service import VehiculoService
from app.common.schemas import VehiculoSchema

vehiculos_bp = Blueprint('vehiculos', __name__)
service = VehiculoService()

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
