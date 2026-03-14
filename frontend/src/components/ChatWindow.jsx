import React, { useState, useEffect, useRef } from 'react';
import { socket } from '../socket';
import MessageBubble from './MessageBubble';
import { SendHorizontal } from 'lucide-react';

/**
 * Main chat interface component. Handles the state of all messages, the 
 * user's input form, and registers listeners for all incoming WebSocket events
 * associated with a single reasoning session.
 */
const ChatWindow = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isConnected, setIsConnected] = useState(socket.connected);
    const messagesEndRef = useRef(null);

    /**
     * Ref attached to the bottom of the message list.
     * Helper to auto-scroll when new messages or traces arrive.
     */
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    useEffect(() => {
        const onConnect = () => setIsConnected(true);
        const onDisconnect = () => setIsConnected(false);

        const handleAgentStart = (data) => {
            setIsTyping(true);
            setMessages(prev => [
                ...prev, 
                { id: Date.now(), sender: 'system', text: '', trace: [data.message], status: 'thinking' }
            ]);
        };

        const handleReasoningStep = (data) => {
            setMessages(prev => {
                const newMessages = [...prev];
                const lastMsg = newMessages[newMessages.length - 1];
                if (lastMsg && lastMsg.sender === 'system' && lastMsg.status === 'thinking') {
                    lastMsg.trace = [...lastMsg.trace, `[${data.agent}] ${data.thought}`];
                }
                return newMessages;
            });
        };
        
        const handleQueryRunning = (data) => {
            setMessages(prev => {
                const newMessages = [...prev];
                const lastMsg = newMessages[newMessages.length - 1];
                if (lastMsg && lastMsg.sender === 'system' && lastMsg.status === 'thinking') {
                    lastMsg.trace = [...lastMsg.trace, `[${data.agent}] ${data.message}`];
                }
                return newMessages;
            });
        };

        const handleFinalAnswer = (data) => {
            setIsTyping(false);
            setMessages(prev => {
                const newMessages = [...prev];
                const lastMsg = newMessages[newMessages.length - 1];
                if (lastMsg && lastMsg.sender === 'system' && lastMsg.status === 'thinking') {
                    lastMsg.status = 'done';
                    lastMsg.text = 'Query complete.';
                    lastMsg.result = data.result;
                    lastMsg.kql = data.kql;
                    lastMsg.agent = data.agent;
                }
                return newMessages;
            });
        };

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        socket.on('agent_start', handleAgentStart);
        socket.on('reasoning_step', handleReasoningStep);
        socket.on('query_running', handleQueryRunning);
        socket.on('final_answer', handleFinalAnswer);

        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
            socket.off('agent_start', handleAgentStart);
            socket.off('reasoning_step', handleReasoningStep);
            socket.off('query_running', handleQueryRunning);
            socket.off('final_answer', handleFinalAnswer);
        };
    }, []);

    /**
     * Prevent default form submission.
     * Appends the user's message locally and emits it to the backend.
     */
    const sendMessage = (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        
        setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: input }]);
        socket.emit('chat_message', { message: input });
        setInput('');
    };

    return (
        <div className="w-full max-w-4xl bg-white shadow-xl rounded-xl overflow-hidden flex flex-col h-[85vh]">
            <div className="bg-blue-600 text-white p-4 font-bold text-lg flex items-center justify-between">
                <span>Multi-Agent KQL PoC</span>
                <span className="text-sm font-normal opacity-75">
                    {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
                </span>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-4">
                {messages.length === 0 && (
                    <div className="text-center text-gray-400 mt-10">
                        Type a message to begin the agent routing process.
                    </div>
                )}
                {messages.map((msg, idx) => (
                    <MessageBubble key={msg.id || idx} message={msg} />
                ))}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendMessage} className="p-4 bg-white border-t flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="E.g., Check IICS logs..."
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isTyping}
                />
                <button 
                    type="submit" 
                    disabled={isTyping || !isConnected}
                    className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center w-14 cursor-pointer"
                >
                    <SendHorizontal size={20} />
                </button>
            </form>
        </div>
    );
};
export default ChatWindow;
