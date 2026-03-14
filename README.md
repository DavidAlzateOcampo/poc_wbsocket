# Multi-Agent KQL PoC

This is a proof-of-concept for a multi-agent AI chat application with a React frontend and Flask-SocketIO backend.

## Architecture
- **Backend**: Python Flask, Flask-SocketIO, `asyncio` for simulating long-running mock DB calls without blocking.
- **Frontend**: React (Vite), Tailwind CSS v4, Socket.IO client.
- **Real-time Routing**: User messages are sent via WebSocket to the backend, where a mock Router Agent selects the appropriate expert (IICS, ADF, or Doctor).
- **Session Isolation**: We use `request.sid` so that multiple concurrent users have completely independent sessions and do not see each other's agent traces.

## How to Run the Backend
1. Open a terminal in the `backend` directory.
2. Create and activate a virtual environment (optional but recommended).
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy `.env.template` to `.env` (optional, no real Azure OAI key is required for the stub).
5. Start the Flask server:
   ```bash
   python app.py
   ```
   *The server will run on `http://127.0.0.1:5000`*.

## How to Run the Frontend
1. Open a new terminal in the `frontend` directory.
2. Install Node dependencies (if not already done):
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The client will usually run on `http://localhost:5173`*.

## How to Test Session Isolation
1. Launch both the backend and frontend servers as described above.
2. Open **two separate browser tabs** (or incognito windows) pointing to the frontend URL (`http://localhost:5173`).
3. In Tab A, type a test message: `Check IICS logs`.
4. Observe the trace unfolding in Tab A (`[Router] Analyzing intent...` and waiting ~20-120 seconds).
5. While Tab A is still waiting, switch to Tab B and type another message, like `Check ADF logs`.
6. Observe that Tab B starts its own independent trace without interfering with Tab A.
