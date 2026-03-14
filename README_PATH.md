# Application Data Flow Guide

This document explains the step-by-step lifecycle of a user interacting with the chat application, including the exact files and functions involved.

## High-Level Data Flow

1. **User Input** (`frontend/src/components/ChatWindow.jsx`)
   - The user types a message and submits the form.
   - The `sendMessage` function appends a local 'user' message to the UI and emits a `chat_message` WebSocket event to the server.

2. **WebSocket Reception** (`backend/app.py`)
   - The server listens for `chat_message` events in the `handle_chat_message` function.
   - It spawns a background task (`background_task`) to prevent blocking other users, and passes control to the orchestrator.

3. **Orchestration & Intent Parsing** (`backend/agents.py`)
   - The `RouterAgent.process_request` function takes over.
   - It emits real-time reasoning steps back to the frontend (e.g., "Analyzing intent...").
   - It calls `call_openai` to simulate determining which specialist agent should handle the query.
   - Once a specialist is chosen, control is handed to `RouterAgent.dispatch`.

4. **Query Execution** (`backend/agents.py` & `backend/mock_db.py`)
   - `dispatch` emits further updates indicating it is generating a mock Kusto Query Language (KQL) string.
   - It calls `execute_mock_kql` in `mock_db.py`, which simulates a variable-length database delay.
   - Finally, `dispatch` emits a `final_answer` WebSocket event containing the mock JSON data and KQL query.

5. **UI Updates & Trace Rendering** (`frontend/src/components/ChatWindow.jsx` & `frontend/src/components/MessageBubble.jsx`)
   - The frontend's `useEffect` hook in `ChatWindow.jsx` listens for all `agent_start`, `reasoning_step`, `query_running`, and `final_answer` events.
   - It dynamically updates the state of the active "thinking" message bubble in local component state.
   - The `MessageBubble.jsx` component passes the raw trace array into `AgentTrace.jsx` so the user can optionally expand and see the mock AI thought process unfold in real-time.

---

## Sequence Diagram

```mermaid
sequenceDiagram
    participant User as User / Browser
    participant Chat as ChatWindow.jsx
    participant Flask as app.py (Flask+SocketIO)
    participant Router as agents.py (RouterAgent)
    participant MockDB as mock_db.py

    User->>Chat: Types input & submits
    Chat->>Flask: WS emit 'chat_message'
    Flask->>Flask: handle_chat_message()
    Flask->>Router: background_task() -> process_request()
    
    Router-->>Chat: WS emit 'agent_start' (Analyzing intent)
    Router->>Router: call_openai() (Mock classification)
    Router-->>Chat: WS emit 'reasoning_step' (Selected agent)
    
    Router->>Router: dispatch(agent_name)
    Router-->>Chat: WS emit 'reasoning_step' (Generating KQL)
    
    Router->>MockDB: execute_mock_kql()
    Router-->>Chat: WS emit 'query_running' (estimated delay)
    
    Note over MockDB: Wait 20-120s (asyncio.sleep)
    MockDB-->>Router: return mock JSON data
    
    Router-->>Chat: WS emit 'final_answer' (KQL + JSON)
    Chat->>User: Renders MessageBubble & AgentTrace updates
```
## Sequence Diagram WebSocket Events
```mermaid
sequenceDiagram
    participant User as User / Browser
    participant Chat as ChatWindow.jsx
    participant Flask as app.py (Flask+SocketIO)
    participant Router as agents.py (RouterAgent)
    participant MockDB as mock_db.py

    User->>Chat: Types input & submits
    Chat->>Flask: WS emit 'chat_message'
    Flask->>Flask: handle_chat_message()
    Flask->>Router: background_task() -> process_request()
    
    Router-->>Chat: WS emit 'agent_start' (Analyzing intent)
    Router->>Router: call_openai() (Mock classification)
    Router-->>Chat: WS emit 'reasoning_step' (Selected agent)
    
    Router->>Router: dispatch(agent_name)
    Router-->>Chat: WS emit 'reasoning_step' (Generating KQL)
    
    Router->>MockDB: execute_mock_kql()
    Router-->>Chat: WS emit 'query_running' (estimated delay)
    
    Note over MockDB: Wait 20-120s (asyncio.sleep)
    MockDB-->>Router: return mock JSON data
    
    Router-->>Chat: WS emit 'final_answer' (KQL + JSON)
    Chat->>User: Renders MessageBubble & AgentTrace updates
```   

## Sequence Diagram From Flask to RouterAgent
```mermaid
sequenceDiagram
    participant Flask as Flask (app.py)
    participant Router as RouterAgent (Async)

    Flask->>Router: background_task() -> process_request()
    
    Router-->>Flask: WS emit 'agent_start' (Analyzing intent)
    Router->>Router: call_openai() (Mock classification)
    Router-->>Flask: WS emit 'reasoning_step' (Selected agent)
    
    Router->>Router: dispatch(agent_name)
    Router-->>Flask: WS emit 'reasoning_step' (Generating KQL)
    
    Router->>MockDB: execute_mock_kql()
    Router-->>Flask: WS emit 'query_running' (estimated delay)
    
    Note over MockDB: Wait 20-120s (asyncio.sleep)
    MockDB-->>Router: return mock JSON data
    
    Router-->>Flask: WS emit 'final_answer' (KQL + JSON)
    Flask-->>React: Final UI update
```

## Sequence Diagram Fromm ChatWindow.jsx to Flask
```mermaid
sequenceDiagram
    participant React as React Frontend
    participant Flask as Flask (app.py)
    participant Agent as RouterAgent (Async)

    React->>Flask: Connect (Establishes persistent pipe)
    Flask-->>React: assigns unique Session ID (SID)
    
    React->>Flask: emit('chat_message', text)
    Note over Flask: Flask receives message, <br/>DOES NOT block main thread.
    
    Flask->>Agent: Spawn background_task(msg, sid)
    
    loop Agent Processing
        Agent->>Flask: emit_to_client('reasoning_step', data, sid)
        Flask-->>React: Real-time update via WebSocket
    end
    
    Agent->>Flask: emit_to_client('final_answer', data, sid)
    Flask-->>React: Final UI update
```
