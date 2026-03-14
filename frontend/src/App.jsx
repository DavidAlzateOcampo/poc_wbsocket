import React, { useEffect } from 'react';
import ChatWindow from './components/ChatWindow';
import { socket } from './socket';

/**
 * The root component of the React application.
 * Responsible for initializing the global WebSocket connection on mount
 * and cleaning it up on unmount. Displays the primary ChatWindow.
 */
function App() {
  useEffect(() => {
    socket.connect();
    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-200 font-sans">
      <ChatWindow />
    </div>
  );
}

export default App;
