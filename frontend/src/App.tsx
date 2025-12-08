import { useState, useEffect } from 'react'
import ChatInterface from './components/ChatInterface'
import AgentGrid from './components/AgentGrid'
import AgentConfig from './components/AgentConfig'

const API_URL = 'http://localhost:8000';

function App() {
    const [messages, setMessages] = useState<any[]>([]);
    const [agents, setAgents] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showConfig, setShowConfig] = useState(false);

    const fetchState = async () => {
        try {
            // Fetch logs to derive agent state
            const logsRes = await fetch(`${API_URL}/logs`);
            const logs = await logsRes.json();

            // Fetch active guardians
            const guardiansRes = await fetch(`${API_URL}/guardians`);
            const guardians = await guardiansRes.json();

            // Process logs to get latest status and logs per agent
            const agentMap = new Map();

            // Initialize with config
            guardians.forEach((g: any) => {
                agentMap.set(g.name, {
                    name: g.name,
                    logs: [],
                    status: 'idle'
                });
            });

            // Also add UserFacing agent if logs exist for it
            logs.forEach((log: any) => {
                if (!agentMap.has(log.agent_name)) {
                    agentMap.set(log.agent_name, {
                        name: log.agent_name,
                        logs: [],
                        status: 'idle'
                    });
                }
                const agent = agentMap.get(log.agent_name);
                agent.logs.push(log);

                // Simple status derivation
                if (log.log_type === 'status_change') {
                    if (log.content.includes('RISK')) agent.status = 'risk';
                    else if (log.content.includes('VETO')) agent.status = 'risk';
                    else agent.status = 'scanning';
                }
            });

            setAgents(Array.from(agentMap.values()));
        } catch (e) {
            console.error("Failed to fetch state", e);
        }
    };

    useEffect(() => {
        fetchState();
        const interval = setInterval(fetchState, 1000); // Poll every second
        return () => clearInterval(interval);
    }, []);

    const handleSendMessage = async (text: string) => {
        setIsLoading(true);
        const userMsg = { role: 'user', content: text, sender: 'User' };
        setMessages(prev => [...prev, userMsg]);

        try {
            const res = await fetch(`${API_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            const data = await res.json();
            setMessages(prev => [...prev, data]);
        } catch (e) {
            console.error(e);
            setMessages(prev => [...prev, { role: 'system', content: 'Error connecting to backend.', sender: 'System' }]);
        } finally {
            setIsLoading(false);
            fetchState(); // Immediate update
        }
    };

    const handleSaveTrace = async () => {
        try {
            const res = await fetch(`${API_URL}/trace`);
            const data = await res.json();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `safechat-trace-${Date.now()}.json`;
            a.click();
        } catch (e) {
            console.error("Failed to save trace", e);
        }
    };

    return (
        <div className="h-screen bg-gray-800 p-8 flex flex-col gap-6 overflow-hidden">
            <header className="flex justify-between items-center text-white flex-none">
                <h1 className="text-3xl font-bold tracking-tighter text-blue-400">SAFE<span className="text-white">CHAT</span> // ZERO TRUST</h1>
                <div className="flex gap-4 items-center">
                    <div className="text-xs font-mono text-gray-400">SYSTEM STATUS: ONLINE</div>
                    <button onClick={() => setShowConfig(true)} className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm font-mono">CONFIG</button>
                    <button onClick={handleSaveTrace} className="px-3 py-1 bg-green-700 hover:bg-green-600 rounded text-sm font-mono">SAVE TRACE</button>
                </div>
            </header>

            <main className="flex-1 flex flex-row gap-6 w-full overflow-hidden p-6 pt-0">
                <div className="w-1/2 h-full min-h-0 flex flex-col">
                    <ChatInterface
                        messages={messages}
                        onSendMessage={handleSendMessage}
                        isLoading={isLoading}
                    />
                </div>

                <div className="w-1/2 h-full min-h-0 flex flex-col">
                    <h2 className="text-white font-mono text-sm mb-2 uppercase tracking-widest flex-none">Guardian Swarm Activity</h2>
                    <div className="flex-1 min-h-0">
                        <AgentGrid agents={agents} />
                    </div>
                </div>
            </main>

            {showConfig && (
                <AgentConfig
                    onSave={() => {
                        setShowConfig(false);
                        fetchState();
                    }}
                    onClose={() => setShowConfig(false)}
                />
            )}
        </div>
    )
}

export default App
