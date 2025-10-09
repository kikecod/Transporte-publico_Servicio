import os
class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev')
    MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/transporte')
    REDIS_URL = os.getenv('REDIS_URL', 'redis://localhost:6379/0')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'jwt-secret')
    RATE_LIMIT = os.getenv('RATE_LIMIT', '100/minute')
class ProductionConfig(Config):
    FLASK_ENV = 'production'
class DevelopmentConfig(Config):
    FLASK_ENV = 'development'
    DEBUG = True
class TestingConfig(Config):
    TESTING = True
    FLASK_ENV = 'testing'

def get_config(name=None):
    if name == 'production':
        return ProductionConfig
    elif name == 'testing':
        return TestingConfig
    return DevelopmentConfig
