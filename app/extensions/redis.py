import redis
from flask import current_app

class RedisClient:
    def __init__(self):
        self.client = None
    def init_app(self, app):
        self.client = redis.Redis.from_url(app.config['REDIS_URL'])
    def get_client(self):
        if self.client is None:
            self.client = redis.Redis.from_url(current_app.config['REDIS_URL'])
        return self.client

redis_client = RedisClient()
