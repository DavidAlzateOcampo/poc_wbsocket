import React from 'react';
import AgentTrace from './AgentTrace';
import { Bot, User, Loader2 } from 'lucide-react';

/**
 * Renders a single message in the chat timeline, which can either be a user message
 * (right-aligned) or a system/agent message (left-aligned).
 * Contains logic for parsing and rendering trace items and mock DB results.
 */
const MessageBubble = ({ message }) => {
    const isUser = message.sender === 'user';

    return (
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-full`}>
            <div className={`flex items-start max-w-[85%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isUser ? 'bg-blue-600 text-white' : 'bg-emerald-500 text-white'}`}>
                    {isUser ? <User size={16} /> : <Bot size={16} />}
                </div>

                {/* Content */}
                <div className={`flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'} w-full`}>
                    
                    {/* Main Bubble Area */}
                    <div className={`p-4 rounded-2xl shadow-sm ${
                        isUser 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none w-full'
                    }`}>
                        
                        {/* Status / Text */}
                        {message.status === 'thinking' && !isUser ? (
                            <div className="flex items-center gap-2 text-blue-600 font-medium">
                                <Loader2 className="animate-spin" size={16} />
                                <span>Agent Network Thinking...</span>
                            </div>
                        ) : (
                            <div className="whitespace-pre-wrap">{message.text}</div>
                        )}

                        {/* Agent Results (if done) */}
                        {message.status === 'done' && message.result && (
                            <div className="mt-3 text-sm">
                                <div className="font-medium mb-1 text-gray-600 border-b pb-1">Generated KQL ({message.agent}):</div>
                                <pre className="bg-gray-100 p-2 rounded text-xs text-gray-800 overflow-x-auto border border-gray-200">
                                    {message.kql}
                                </pre>
                                
                                <div className="font-medium mt-3 mb-1 text-gray-600 border-b pb-1">Mock Results:</div>
                                <pre className="bg-gray-800 p-2 rounded text-xs text-emerald-400 overflow-x-auto">
                                    {message.result}
                                </pre>
                            </div>
                        )}
                    </div>
                    
                    {/* Agent Trace */}
                    {!isUser && message.trace && message.trace.length > 0 && (
                        <AgentTrace trace={message.trace} status={message.status} />
                    )}
                </div>
            </div>
        </div>
    );
};
export default MessageBubble;
