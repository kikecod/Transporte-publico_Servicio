from flask import Blueprint, request, jsonify
from .service import PasajeroService
from app.common.schemas import PasajeroSchema

pasajeros_bp = Blueprint('pasajeros', __name__)
service = PasajeroService()

@pasajeros_bp.route('/', methods=['GET'])
def get_pasajeros():
    pasajeros = service.get_pasajeros()
    return jsonify([p for p in pasajeros]), 200

@pasajeros_bp.route('/', methods=['POST'])
def create_pasajero():
    data = request.json
    schema = PasajeroSchema(**data)
    result = service.create_pasajero(schema.dict())
    return jsonify({'inserted_id': str(result.inserted_id)}), 201

@pasajeros_bp.route('/<pasajero_id>', methods=['GET'])
def get_pasajero(pasajero_id):
    pasajero = service.get_pasajero(pasajero_id)
    if not pasajero:
        return jsonify({'error': 'Not found'}), 404
    return jsonify(pasajero), 200

@pasajeros_bp.route('/<pasajero_id>', methods=['PUT'])
def update_pasajero(pasajero_id):
    data = request.json
    result = service.update_pasajero(pasajero_id, data)
    return jsonify({'modified_count': result.modified_count}), 200

@pasajeros_bp.route('/<pasajero_id>', methods=['DELETE'])
def delete_pasajero(pasajero_id):
    result = service.delete_pasajero(pasajero_id)
    return jsonify({'deleted_count': result.deleted_count}), 200
