import os
import asyncio
from flask import Flask, request
from flask_socketio import SocketIO
from dotenv import load_dotenv

from agents import RouterAgent

# Load environment variables
load_dotenv()

app = Flask(__name__)
# Enable CORS for React frontend defaults
socketio = SocketIO(app, cors_allowed_origins="*")

def emit_to_client(event_name: str, data: dict, to: str):
    """
    Callback function used by agents to emit WebSocket events directly to the requesting user.
    
    Args:
        event_name (str): The name of the SocketIO event to emit (e.g., 'agent_start').
        data (dict): The payload to send with the event.
        to (str): The unique session ID (sid) of the client to emit to.
    """
    socketio.emit(event_name, data, to=to)

@socketio.on('connect')
def handle_connect():
    """
    Triggered when a new client establishes a WebSocket connection.
    Logs the unique session ID assigned to the client.
    """
    print(f"Client connected: {request.sid}")

@socketio.on('disconnect')
def handle_disconnect():
    """
    Triggered when a client drops their WebSocket connection.
    Logs the session ID of the disconnected client.
    """
    print(f"Client disconnected: {request.sid}")

@socketio.on('chat_message')
def handle_chat_message(data):
    """
    Triggered when a client sends a text message via the 'chat_message' event.
    Extracts the message and the client's session ID (sid).
    Spawns a background task to process the message asynchronously so the main
    event loop isn't blocked.
    """
    message = data.get('message', '')
    sid = request.sid
    print(f"Received message: '{message}' from sid: {sid}")
    
    # Process agent router loop in a background task so it doesn't block other connections
    def background_task(sid, msg):
        """
        Runs the async multi-agent execution pipeline in a separate thread.
        Instantiates the RouterAgent, passing the emit callback and processes the query.
        """
        # We need an asyncio event loop to run async agent operations
        router = RouterAgent(emit_to_client)
        asyncio.run(router.process_request(msg, sid))
        
    socketio.start_background_task(background_task, sid, message)

if __name__ == '__main__':
    # Using eventlet or standard threading. SocketIO handles it transparently.
    socketio.run(app, debug=True, port=5000)
