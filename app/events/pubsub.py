# Redis Pub/Sub helper
from app.extensions.redis import redis_client
import json

def publish(channel, message):
    client = redis_client.get_client()
    client.publish(channel, json.dumps(message))

def subscribe(channel):
    client = redis_client.get_client()
    pubsub = client.pubsub()
    pubsub.subscribe(channel)
    return pubsub
