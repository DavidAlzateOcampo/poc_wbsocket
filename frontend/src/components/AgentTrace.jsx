import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Activity } from 'lucide-react';

/**
 * Displays a collapsible list of system/agent thought processes.
 * It is embedded within a system `MessageBubble` and streams updates as they arrive.
 */
const AgentTrace = ({ trace, status }) => {
    // Collapsed by default
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="w-full mt-1">
            <button 
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors font-medium select-none cursor-pointer p-1 rounded hover:bg-gray-200"
            >
                {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <Activity size={12} className={status === 'thinking' ? 'text-blue-500 animate-pulse' : 'text-gray-400'} />
                <span>Agent Reasoning ({trace.length} events)</span>
                {status === 'thinking' && <span className="text-[10px] ml-1 text-blue-500 font-normal">Active...</span>}
            </button>
            
            {expanded && (
                <div className="mt-1 bg-gray-900 border border-gray-700 rounded-lg p-3 w-full shadow-inner break-words">
                    <div className="flex flex-col gap-1.5 font-mono text-xs text-gray-300">
                        {trace.map((item, idx) => (
                            <div key={idx} className="flex gap-2 text-wrap">
                                <span className="text-gray-500 shrink-0">{'>'}</span>
                                <span className={item.includes('[Router]') ? 'text-blue-300' : item.includes('mock') || item.includes('delay') ? 'text-yellow-300' : 'text-emerald-300'}>
                                    {item}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
export default AgentTrace;
