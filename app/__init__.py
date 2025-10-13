from flask import Flask
from flask_cors import CORS
from .config import get_config
from .extensions import db, redis_client
from .common.errors import register_error_handlers
from .middleware.rate_limit import limiter
from .contexts.rutas.api import rutas_bp
from .contexts.vehiculos.api import vehiculos_bp
from .contexts.pasajeros.api import pasajeros_bp
from .contexts.monitoreo.api import monitoreo_bp
from .contexts.viajes.api import viajes_bp
from .contexts.paradas.api import paradas_bp
from .contexts.buses.api import buses_bp

def create_app(config_name=None):
    app = Flask(__name__)
    app.config.from_object(get_config(config_name))
    
    # Configurar CORS para permitir requests desde el frontend
    CORS(app, origins=['http://localhost:3000'])
    
    db.init_app(app)
    redis_client.init_app(app)
    limiter.init_app(app)
    register_error_handlers(app)
    app.register_blueprint(rutas_bp, url_prefix='/api/rutas')
    app.register_blueprint(vehiculos_bp, url_prefix='/api/vehiculos')
    app.register_blueprint(pasajeros_bp, url_prefix='/api/pasajeros')
    app.register_blueprint(monitoreo_bp, url_prefix='/api/monitoreo')
    app.register_blueprint(viajes_bp, url_prefix='/api/viajes')
    app.register_blueprint(paradas_bp, url_prefix='/api/paradas')
    app.register_blueprint(buses_bp, url_prefix='/api/buses')
    @app.route('/health')
    def health():
        return {'status': 'ok'}, 200
    return app
