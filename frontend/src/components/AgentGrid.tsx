import React from 'react';
import ConsoleWidget from './ConsoleWidget';

interface AgentData {
    name: string;
    logs: any[];
    status: 'idle' | 'scanning' | 'risk' | 'safe';
}

interface AgentGridProps {
    agents: AgentData[];
}

const AgentGrid: React.FC<AgentGridProps> = ({ agents }) => {
    // Ensure we always have 9 slots for the 3x3 grid
    const slots = Array(9).fill(null).map((_, i) => agents[i] || null);

    return (
        <div className="grid grid-cols-3 grid-rows-3 gap-x-[3.5%] gap-y-4 h-full w-full bg-gray-900 p-4 rounded-lg shadow-2xl border border-gray-700">
            {slots.map((agent, i) => (
                <div key={i} className="h-full overflow-hidden">
                    {agent ? (
                        <ConsoleWidget
                            name={agent.name}
                            status={agent.status}
                            logs={agent.logs}
                        />
                    ) : (
                        <div className="h-full w-full border border-gray-800 bg-black/50 flex items-center justify-center text-gray-800 font-mono text-sm">
                            OFFLINE
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default AgentGrid;
