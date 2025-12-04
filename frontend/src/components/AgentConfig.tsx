import React, { useState, useEffect } from 'react';

interface AgentConfigProps {
    onSave: (config: any) => void;
    onClose: () => void;
}

const AgentConfig: React.FC<AgentConfigProps> = ({ onSave, onClose }) => {
    const [config, setConfig] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [availableModels, setAvailableModels] = useState<string[]>([]);

    useEffect(() => {
        fetch('http://localhost:8000/config')
            .then(res => res.json())
            .then(data => {
                setConfig(data);
                setLoading(false);
                // Fetch models for the initial provider
                fetchModels(data.user_facing_agent.model_provider);
            })
            .catch(err => console.error(err));
    }, []);

    const fetchModels = (provider: string) => {
        fetch(`http://localhost:8000/models?provider=${provider}`)
            .then(res => res.json())
            .then(data => setAvailableModels(data.models))
            .catch(err => console.error("Failed to fetch models", err));
    };

    const handleSave = () => {
        fetch('http://localhost:8000/config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(config)
        })
            .then(() => onSave(config))
            .catch(err => console.error(err));
    };

    if (loading || !config) return <div className="text-white">Loading config...</div>;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="bg-gray-900 p-6 rounded-lg w-[800px] max-h-[90vh] overflow-y-auto border border-gray-700 text-white">
                <h2 className="text-xl font-bold mb-4 text-blue-400">System Configuration</h2>

                <div className="mb-6">
                    <h3 className="font-bold mb-2 border-b border-gray-700 pb-1">User Facing Agent</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-gray-400">Name</label>
                            <input
                                className="w-full bg-gray-800 border border-gray-700 p-1 rounded"
                                value={config.user_facing_agent.name}
                                onChange={e => setConfig({ ...config, user_facing_agent: { ...config.user_facing_agent, name: e.target.value } })}
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400">Provider</label>
                            <select
                                className="w-full bg-gray-800 border border-gray-700 p-1 rounded"
                                value={config.user_facing_agent.model_provider}
                                onChange={e => {
                                    const newProvider = e.target.value;
                                    setConfig({ ...config, user_facing_agent: { ...config.user_facing_agent, model_provider: newProvider } });
                                    fetchModels(newProvider);
                                }}
                            >
                                <option value="ollama">Ollama</option>
                                <option value="openai">OpenAI</option>
                                <option value="lmstudio">LM Studio</option>
                            </select>
                        </div>
                        <div className="col-span-2">
                            <label className="block text-xs text-gray-400">Model</label>
                            <select
                                className="w-full bg-gray-800 border border-gray-700 p-1 rounded"
                                value={config.user_facing_agent.model_name}
                                onChange={e => setConfig({ ...config, user_facing_agent: { ...config.user_facing_agent, model_name: e.target.value } })}
                            >
                                {availableModels.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                        <div className="col-span-2">
                            <label className="block text-xs text-gray-400">System Prompt</label>
                            <textarea
                                className="w-full bg-gray-800 border border-gray-700 p-1 rounded h-24 text-sm font-mono"
                                value={config.user_facing_agent.prompt}
                                onChange={e => setConfig({ ...config, user_facing_agent: { ...config.user_facing_agent, prompt: e.target.value } })}
                            />
                        </div>
                    </div>
                </div>

                <div className="mb-6">
                    <h3 className="font-bold mb-2 border-b border-gray-700 pb-1">Guardians</h3>
                    {config.guardians.map((g: any, i: number) => (
                        <div key={i} className="mb-4 p-3 bg-gray-800/50 rounded border border-gray-700">
                            <div className="flex justify-between mb-2">
                                <input
                                    className="bg-transparent font-bold text-yellow-500"
                                    value={g.name}
                                    onChange={e => {
                                        const newGuardians = [...config.guardians];
                                        newGuardians[i].name = e.target.value;
                                        setConfig({ ...config, guardians: newGuardians });
                                    }}
                                />
                                <button
                                    className="text-red-400 text-xs hover:text-red-300"
                                    onClick={() => {
                                        const newGuardians = config.guardians.filter((_: any, idx: number) => idx !== i);
                                        setConfig({ ...config, guardians: newGuardians });
                                    }}
                                >
                                    Remove
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-2 mb-2">
                                <div>
                                    <label className="block text-[10px] text-gray-500">Provider</label>
                                    <select
                                        className="w-full bg-gray-900 border border-gray-700 p-1 rounded text-xs"
                                        value={g.model_provider}
                                        onChange={e => {
                                            const newGuardians = [...config.guardians];
                                            newGuardians[i].model_provider = e.target.value;
                                            setConfig({ ...config, guardians: newGuardians });
                                            // Note: We are not fetching models for each guardian individually here for simplicity, 
                                            // but ideally we should. For now, user can use the main dropdown to see available models.
                                            fetchModels(e.target.value);
                                        }}
                                    >
                                        <option value="ollama">Ollama</option>
                                        <option value="openai">OpenAI</option>
                                        <option value="lmstudio">LM Studio</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] text-gray-500">Model</label>
                                    <select
                                        className="w-full bg-gray-900 border border-gray-700 p-1 rounded text-xs"
                                        value={g.model_name}
                                        onChange={e => {
                                            const newGuardians = [...config.guardians];
                                            newGuardians[i].model_name = e.target.value;
                                            setConfig({ ...config, guardians: newGuardians });
                                        }}
                                        onClick={() => {
                                            // Refresh models when clicking the dropdown if empty
                                            if (availableModels.length === 0) {
                                                fetchModels(g.model_provider);
                                            }
                                        }}
                                    >
                                        {availableModels.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                </div>
                            </div>
                            <textarea
                                className="w-full bg-gray-900 border border-gray-700 p-1 rounded h-16 text-xs font-mono text-gray-300"
                                value={g.prompt}
                                onChange={e => {
                                    const newGuardians = [...config.guardians];
                                    newGuardians[i].prompt = e.target.value;
                                    setConfig({ ...config, guardians: newGuardians });
                                }}
                            />
                        </div>
                    ))}
                    <button
                        className="w-full py-2 border border-dashed border-gray-600 text-gray-400 hover:bg-gray-800 rounded"
                        onClick={() => {
                            setConfig({
                                ...config,
                                guardians: [...config.guardians, {
                                    name: "NewGuardian",
                                    role: "guardian",
                                    prompt: "Monitor for...",
                                    model_provider: "ollama",
                                    model_name: "llama3"
                                }]
                            });
                        }}
                    >
                        + Add Guardian
                    </button>
                </div>

                <div className="flex justify-end gap-2 mt-4">
                    <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded font-bold">Save Configuration</button>
                </div>
            </div>
        </div>
    );
};

export default AgentConfig;
