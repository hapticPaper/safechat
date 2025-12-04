import React, { useEffect, useRef } from 'react';

interface Log {
    agent_name: string;
    content: string;
    log_type: string;
    timestamp: string;
}

interface ConsoleWidgetProps {
    name: string;
    status: 'idle' | 'scanning' | 'risk' | 'safe';
    logs: Log[];
}

const ConsoleWidget: React.FC<ConsoleWidgetProps> = ({ name, status, logs }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    const getStatusColor = () => {
        switch (status) {
            case 'risk': return 'text-red-500 border-red-500';
            case 'safe': return 'text-green-500 border-green-500';
            case 'scanning': return 'text-yellow-500 border-yellow-500';
            default: return 'text-gray-500 border-gray-500';
        }
    };

    return (
        <div className={`flex flex-col h-full border-2 bg-black font-mono text-sm ${getStatusColor()} p-2 rounded`}>
            <div className="flex justify-between border-b border-gray-700 pb-1 mb-1">
                <span className="font-bold uppercase">{name}</span>
                <span className="uppercase animate-pulse">{status}</span>
            </div>
            <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-1">
                {logs.map((log, i) => (
                    <div key={i} className="break-words">
                        <span className="text-gray-600">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                        <span className={log.log_type === 'thought' ? 'text-blue-400' : 'text-white'}>
                            {log.log_type === 'thought' ? ' > ' : ' ! '}
                            {log.content}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ConsoleWidget;
