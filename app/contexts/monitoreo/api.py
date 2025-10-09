from flask import Blueprint, jsonify
from .repository import MonitoreoRepository

monitoreo_bp = Blueprint('monitoreo', __name__)
repo = MonitoreoRepository()

@monitoreo_bp.route('/', methods=['GET'])
def get_monitoreo():
    data = repo.get_all()
    return jsonify([d for d in data]), 200
