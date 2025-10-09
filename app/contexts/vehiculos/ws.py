from flask import Blueprint, Response
from app.events.pubsub import subscribe
import json

ws_bp = Blueprint('vehiculos_ws', __name__)

@ws_bp.route('/stream')
def stream():
    def event_stream():
        pubsub = subscribe('vehiculos')
        for message in pubsub.listen():
            if message['type'] == 'message':
                yield f"data: {message['data'].decode()}\n\n"
    return Response(event_stream(), mimetype='text/event-stream')
