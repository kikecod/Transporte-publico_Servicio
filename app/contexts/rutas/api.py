from flask import Blueprint, request, jsonify
from .service import RutaService
from app.common.schemas import RutaSchema

rutas_bp = Blueprint('rutas', __name__)
service = RutaService()

@rutas_bp.route('/', methods=['GET'])
def get_rutas():
    rutas = service.get_rutas()
    return jsonify([r for r in rutas]), 200

@rutas_bp.route('/', methods=['POST'])
def create_ruta():
    data = request.json
    schema = RutaSchema(**data)
    result = service.create_ruta(schema.dict())
    return jsonify({'inserted_id': str(result.inserted_id)}), 201

@rutas_bp.route('/<ruta_id>', methods=['GET'])
def get_ruta(ruta_id):
    ruta = service.get_ruta(ruta_id)
    if not ruta:
        return jsonify({'error': 'Not found'}), 404
    return jsonify(ruta), 200

@rutas_bp.route('/<ruta_id>', methods=['PUT'])
def update_ruta(ruta_id):
    data = request.json
    result = service.update_ruta(ruta_id, data)
    return jsonify({'modified_count': result.modified_count}), 200

@rutas_bp.route('/<ruta_id>', methods=['DELETE'])
def delete_ruta(ruta_id):
    result = service.delete_ruta(ruta_id)
    return jsonify({'deleted_count': result.deleted_count}), 200
