import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp, computePriority } from '../context/AppContext';
import { parseCommand, executeCommand } from '../parser/parser';
import { Bot, ChevronRight, ArrowUpRight, ArrowDownLeft, CheckCircle2, XCircle, AlertTriangle, Calendar as CalendarIcon, BarChartHorizontal, CheckSquare, FileText, Sparkles } from 'lucide-react';

export default function CommandBar() {
    const { state, dispatch } = useApp();
    const location = useLocation();
    const [input, setInput] = useState('');
    const [expanded, setExpanded] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'system', content: 'Welcome to Celium AI. Type a command or ask a question. Use the CLI syntax (t, u, c, x, s) for quick actions.' }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const [commandHistory, setCommandHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const inputRef = useRef(null);
    const messagesEndRef = useRef(null);

    // Context Sprites Data
    const contextData = useMemo(() => {
        const { pathname } = location;
        const now = new Date();
        const nextWeek = new Date(now);
        nextWeek.setDate(now.getDate() + 7);

        if (pathname === '/calendar') {
            const upcomingTasks = state.projects.flatMap(p => p.tasks ? p.tasks.map(t => ({ ...t, projectName: p.name, projectShortId: p.shortId })) : []).filter(t => t.start && new Date(t.start) >= now && new Date(t.start) <= nextWeek && t.status !== 'done').slice(0, 3);
            return {
                type: 'calendar',
                title: 'Upcoming Week',
                icon: <CalendarIcon size={16} />,
                items: upcomingTasks.map(t => ({ id: t.id, title: t.name, sub: t.projectShortId, right: t.start })),
                dataText: `${upcomingTasks.length > 0 ? 'Next up:' : 'No tasks scheduled in the next 7 days.'}`,
                actionPrefix: 'Summarize my upcoming week based on ',
                contextPrompt: `Context: User is viewing Calendar. Upcoming tasks: ${JSON.stringify(upcomingTasks.map(t => t.name))}`
            };
        }
        if (pathname === '/gantt') {
            const activeProjects = state.projects.filter(p => !['done', 'complete'].includes((p.status || '').toLowerCase())).slice(0, 3);
            return {
                type: 'gantt',
                title: 'Project Timelines',
                icon: <BarChartHorizontal size={16} />,
                items: activeProjects.map(p => ({ id: p.shortId, title: p.name, sub: p.status, right: `${(p.tasks || []).length} tasks` })),
                dataText: `${activeProjects.length} active projects in timeline view.`,
                actionPrefix: 'Help me sequence my next project phase for ',
                contextPrompt: `Context: User is viewing Gantt chart. Active projects: ${JSON.stringify(activeProjects.map(p => p.name))}`
            };
        }
        if (pathname === '/tasks') {
            const allTasks = state.projects.flatMap(p => (p.tasks || []).map(t => ({ ...t, projectName: p.name, projectShortId: p.shortId })));
            const doing = allTasks.filter(t => t.status === 'doing' || t.status === 'in-progress');
            const blocked = allTasks.filter(t => t.status === 'blocked');
            const focusTasks = blocked.length > 0 ? blocked.slice(0, 3) : doing.slice(0, 3);
            return {
                type: 'tasks',
                title: blocked.length > 0 ? 'Blocked Work' : 'Active Work',
                icon: <CheckSquare size={16} />,
                items: focusTasks.map(t => ({ id: t.id, title: t.name, sub: t.projectShortId, right: t.priority })),
                dataText: `${doing.length} in progress, ${blocked.length} blocked.`,
                actionPrefix: blocked.length > 0 ? 'Brainstorm solutions for blocked tasks: ' : 'Help me map out steps to finish my doing tasks: ',
                contextPrompt: `Context: User is viewing Tasks board. Doing: ${doing.map(t => t.name).join(', ')}. Blocked: ${blocked.map(t => t.name).join(', ')}.`
            };
        }
        if (pathname === '/tools') {
            return {
                type: 'tools',
                title: 'Workspace Resources',
                icon: <FileText size={16} />,
                items: state.tools?.slice(0, 3).map(t => ({ id: t.id, title: t.name, sub: t.type, right: '' })) || [],
                dataText: 'Engineering tools and reference materials.',
                actionPrefix: 'Suggest some standard engineering frameworks or tools for ',
                contextPrompt: `Context: User is reviewing their Tools/Knowledge Base.`
            };
        }
        return null;
    }, [location.pathname, state.projects, state.tools]);

    function handleSpriteAction() {
        if (!contextData) return;
        const prompt = contextData.actionPrefix;
        setInput(prompt);
        inputRef.current?.focus();
    }

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    function addMessage(role, content, iconType = null) {
        setMessages(prev => [...prev, { role, content, iconType, timestamp: new Date().toISOString() }]);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!input.trim()) return;

        const trimmed = input.trim();
        setCommandHistory(prev => [...prev, trimmed]);
        setHistoryIndex(-1);

        // Check if it's a CLI command (starts with a known verb)
        const firstWord = trimmed.split(/\s/)[0].toLowerCase();
        const isCommand = ['h', 'help', 't', 'u', 'c', 'x', 's', 'update'].includes(firstWord);

        if (isCommand) {
            addMessage('user', trimmed);
            const parsed = parseCommand(trimmed);
            const result = executeCommand(parsed, dispatch, state);
            addMessage('system', result.message, result.success ? 'success' : 'error');
        } else if (expanded) {
            // AI chat mode
            addMessage('user', trimmed);
            await handleAIChat(trimmed);
        } else {
            // Try as command first, if fails, show help
            addMessage('user', trimmed);
            addMessage('system', `Unknown command. Expand chat (↗) to talk to AI, or use CLI:\n• t #P1 - "task name" — add task\n• u #P1 - "update text" — add update\n• x t:P1-1 — mark done\n• s #P1 !status "On Hold" — set status\n• c - "Name" !role "Role" — add contact`);
        }

        setInput('');
    }

    async function handleAIChat(userMessage) {
        const { settings } = state;
        if (!settings.aiEndpoint) {
            addMessage('assistant', 'AI endpoint not configured. Go to Settings → AI Assistant to set up your local LLM.');
            return;
        }

        setIsLoading(true);
        try {
            const projectContext = state.projects.map(p =>
                `${p.shortId}: ${p.name} (${p.status}) — ${(p.tasks || []).length} tasks, blockers: ${p.blockers || 'none'}`
            ).join('\n');

            let systemPrompt = `You are an AI assistant for Celium, a project diary app. You help manage engineering projects. Current projects:\n${projectContext}\n\nYou can suggest CLI commands for the user. Available commands: t (add task), u (add update), c (add contact), x (mark done), s (set status).`;

            if (contextData) {
                systemPrompt += `\n\n${contextData.contextPrompt}`;
            }

            const historyMsgs = messages
                .filter(m => m.role === 'user' || m.role === 'assistant')
                .slice(-10)
                .map(m => ({ role: m.role, content: m.content }));

            const requestBody = {
                model: settings.aiModel || 'lmstudio-community/Meta-Llama-3.1-8B-Instruct-GGUF',
                messages: [
                    { role: 'system', content: systemPrompt },
                    ...historyMsgs,
                    { role: 'user', content: userMessage }
                ],
                temperature: settings.aiTemperature || 0.7,
                max_tokens: 500,
                stream: false
            };

            console.log('[Organizit AI] Request body:', JSON.stringify(requestBody, null, 2));

            const response = await fetch(settings.aiEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer lm-studio'
                },
                body: JSON.stringify(requestBody)
            });

            const rawText = await response.text();
            console.log('[Organizit AI] Raw response:', rawText);

            if (!response.ok) throw new Error(`HTTP ${response.status}: ${rawText}`);

            const data = JSON.parse(rawText);
            const reply = data.choices?.[0]?.message?.content || 'No response from AI.';
            addMessage('assistant', reply);
        } catch (err) {
            console.error('[Organizit AI] Error:', err);
            addMessage('assistant', `AI error: ${err.message}. Use the Test Connection button in Settings to debug.`, 'warning');
        } finally {
            setIsLoading(false);
        }
    }

    function handleKeyDown(e) {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (commandHistory.length > 0) {
                const newIdx = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
                setHistoryIndex(newIdx);
                setInput(commandHistory[commandHistory.length - 1 - newIdx] || '');
            }
        }
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex > 0) {
                const newIdx = historyIndex - 1;
                setHistoryIndex(newIdx);
                setInput(commandHistory[commandHistory.length - 1 - newIdx] || '');
            } else {
                setHistoryIndex(-1);
                setInput('');
            }
        }
        if (e.key === 'Escape' && expanded) {
            setExpanded(false);
        }
    }

    return (
        <div className={`command-bar ${expanded ? 'expanded' : ''}`}>
            {expanded && (
                <div className="chat-panel">
                    {/* Chat header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 var(--space-md)', marginBottom: 'var(--space-md)' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ color: 'var(--accent-cyan)', display: 'flex' }}><Bot size={18} /></span> AI Assistant
                        </h3>
                        <button
                            onClick={() => setExpanded(false)}
                            style={{ fontSize: '1.2rem', color: 'var(--text-muted)', padding: 'var(--space-sm)' }}
                        >
                            ✕
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="chat-messages" style={{ position: 'relative' }}>
                        {contextData && (
                            <div className="context-sprite" style={{
                                position: 'sticky',
                                top: 0,
                                zIndex: 10,
                                margin: '0 0 var(--space-md) 0',
                                padding: 'var(--space-md)',
                                background: 'rgba(20, 24, 33, 0.8)',
                                border: '1px solid var(--border-glass)',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 'var(--space-sm)',
                                backdropFilter: 'blur(10px)',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, color: 'var(--accent-cyan)', fontSize: '0.85rem', fontWeight: 600 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                        {contextData.icon} {contextData.title}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 400 }}>{contextData.dataText}</div>
                                </div>

                                {contextData.items && contextData.items.length > 0 && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                                        {contextData.items.map((item, idx) => (
                                            <div key={idx} style={{
                                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)',
                                                padding: '4px 8px', borderRadius: 4
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden' }}>
                                                    <span style={{ color: 'var(--accent-cyan)', fontFamily: 'monospace' }}>{item.sub}</span>
                                                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 150 }}>{item.title}</span>
                                                </div>
                                                <span style={{ color: 'var(--text-muted)' }}>{item.right}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <button
                                    onClick={handleSpriteAction}
                                    style={{
                                        alignSelf: 'flex-start',
                                        background: 'var(--accent-cyan-dim)',
                                        color: 'var(--accent-cyan)',
                                        border: '1px solid var(--accent-cyan)',
                                        padding: '4px 10px',
                                        borderRadius: '99px',
                                        fontSize: '0.75rem',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 4,
                                        marginTop: 4
                                    }}
                                >
                                    <Sparkles size={12} /> Context Action
                                </button>
                            </div>
                        )}

                        {messages.map((m, i) => (
                            <div key={i} className={`chat-message ${m.role}`} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                                {m.iconType === 'success' && <CheckCircle2 size={14} color="var(--accent-emerald)" style={{ flexShrink: 0, marginTop: 2 }} />}
                                {m.iconType === 'error' && <XCircle size={14} color="var(--accent-red)" style={{ flexShrink: 0, marginTop: 2 }} />}
                                {m.iconType === 'warning' && <AlertTriangle size={14} color="var(--accent-amber)" style={{ flexShrink: 0, marginTop: 2 }} />}
                                <div style={{ flex: 1 }}>{m.content}</div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="chat-message assistant" style={{ animation: 'pulse 1.5s infinite' }}>
                                Thinking...
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                </div>
            )}

            {/* Input bar */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', width: '100%', gap: 'var(--space-sm)', alignItems: 'center' }}>
                <div className="command-input-wrapper">
                    <span className="command-prefix"><ChevronRight size={14} /></span>
                    <input
                        ref={inputRef}
                        className="command-input"
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={expanded ? 'Ask AI or type a command...' : 'Type a command... (h, t, u, c, x, s)'}
                    />
                </div>
                <button type="submit" className="command-btn" disabled={isLoading}>
                    {isLoading ? '...' : 'Run'}
                </button>
                <button
                    type="button"
                    className="command-btn"
                    onClick={() => setExpanded(!expanded)}
                    title={expanded ? 'Collapse' : 'Expand AI Chat'}
                    style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                    {expanded ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                </button>
            </form>
        </div>
    );
}
