import React, { useMemo, useState, useEffect } from 'react';
import { useApp, computePriority, getPriorityLabel } from '../context/AppContext';
import ProgressDonut from '../components/ProgressDonut';
import * as LucideIcons from 'lucide-react';

export default function Dashboard() {
    const { state, dispatch } = useApp();
    const { projects, contacts, settings } = state;
    const [isGeneratingQuote, setIsGeneratingQuote] = useState(false);
    const [isGeneratingGreeting, setIsGeneratingGreeting] = useState(false);

    // --- Time-Aware Greeting ---
    function getTimeContext() {
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const [startH, startM] = (settings?.workStart || '08:00').split(':').map(Number);
        const [endH, endM] = (settings?.workEnd || '17:00').split(':').map(Number);
        const workStartMin = startH * 60 + startM;
        const workEndMin = endH * 60 + endM;
        const isWeekend = now.getDay() === 0 || now.getDay() === 6;
        const name = settings?.displayName || 'there';

        if (isWeekend) return { period: 'weekend', name, fallback: `It's the weekend, ${name}! 🎉` };
        if (currentMinutes < workStartMin) return { period: 'before', name, fallback: `Early start, ${name}! ☕` };
        if (currentMinutes > workEndMin) return { period: 'after', name, fallback: `Nice work today, ${name}! 🌙` };
        return { period: 'during', name, fallback: `Let's build something great, ${name}! 💪` };
    }

    const timeCtx = getTimeContext();
    const displayGreeting = settings?.dailyGreeting || timeCtx.fallback;

    // --- AI Greeting on mount (once per session) ---
    useEffect(() => {
        if (settings?.dailyGreeting) return; // already cached
        generateGreeting();
    }, []);

    async function generateGreeting() {
        if (isGeneratingGreeting) return;
        setIsGeneratingGreeting(true);
        const endpoint = settings?.aiEndpoint || '/api/ai/chat/completions';
        const profession = settings?.profession || 'professional';
        const name = settings?.displayName || 'friend';

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer lm-studio' },
                body: JSON.stringify({
                    model: settings?.aiModel || '',
                    messages: [
                        { role: "system", content: "You are a warm and witty personal assistant. Generate a short greeting (1 sentence max) for the user. Be creative and relevant to their time of day and profession. No quotes around it." },
                        { role: "user", content: `Greet ${name}, a ${profession}. It is currently ${timeCtx.period === 'weekend' ? 'the weekend' : timeCtx.period === 'before' ? 'early morning, before work' : timeCtx.period === 'after' ? 'evening, after work hours' : 'during work hours'}.` }
                    ],
                    temperature: 0.9,
                    max_tokens: 80,
                    stream: false
                })
            });
            if (response.ok) {
                const data = await response.json();
                const text = data.choices?.[0]?.message?.content?.replace(/["']/g, '')?.trim();
                if (text) dispatch({ type: 'UPDATE_SETTINGS', payload: { dailyGreeting: text } });
            }
        } catch { /* fallback greeting is fine */ }
        finally { setIsGeneratingGreeting(false); }
    }


    async function generateQuote() {
        if (isGeneratingQuote) return;
        setIsGeneratingQuote(true);
        const endpoint = settings?.aiEndpoint || '/api/ai/chat/completions';
        const profession = settings?.profession ? settings.profession : 'knowledge worker';

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer lm-studio'
                },
                body: JSON.stringify({
                    model: settings?.aiModel || '',
                    messages: [
                        { role: "system", content: "You are an inspiring mentor. Provide a short, inspiring quote, 1-2 sentences max. Do not wrap in quotes or add conversational filler. Be profound." },
                        { role: "user", content: `Give me an inspiring quote relevant to a ${profession}.` }
                    ],
                    temperature: 0.8,
                    max_tokens: 100,
                    stream: false
                })
            });

            if (response.ok) {
                const data = await response.json();
                const text = data.choices?.[0]?.message?.content?.replace(/["']/g, '')?.trim();
                if (text) {
                    dispatch({ type: 'UPDATE_SETTINGS', payload: { dailyQuote: text } });
                }
            }
        } catch (err) {
            console.error("Failed to fetch quote:", err);
        } finally {
            setIsGeneratingQuote(false);
        }
    }

    const stats = useMemo(() => {
        const totalTasks = projects.reduce((sum, p) => sum + (p.tasks?.length || 0), 0);
        const doneTasks = projects.reduce((sum, p) => sum + (p.tasks || []).filter(t => t.status === 'done').length, 0);
        const blockedProjects = projects.filter(p => {
            if (Array.isArray(p.blockers)) return p.blockers.length > 0;
            return p.blockers && p.blockers !== 'None for you unless issues are escalated.' && p.blockers !== null;
        }).length;
        const activeProjects = projects.filter(p => p.category !== 'Handed Over').length;
        return { totalProjects: projects.length, activeProjects, blockedProjects, totalTasks, doneTasks };
    }, [projects]);

    // Get 5 most recent updates across all projects
    const recentUpdates = useMemo(() => {
        const all = [];
        projects.forEach(p => {
            (p.history || []).forEach(h => {
                all.push({ ...h, projectName: p.name, shortId: p.shortId });
            });
        });
        all.sort((a, b) => new Date(b.date) - new Date(a.date));
        return all.slice(0, 5);
    }, [projects]);

    // Projects sorted by reactive priority
    const prioritizedProjects = useMemo(() => {
        return projects
            .filter(p => p.category !== 'Handed Over')
            .map(p => ({
                ...p,
                priorityScore: computePriority(p, state.lastVisited),
            }))
            .sort((a, b) => b.priorityScore - a.priorityScore);
    }, [projects, state.lastVisited]);

    function relativeTime(dateStr) {
        const now = new Date();
        const d = new Date(dateStr);
        const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays}d ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
        return `${Math.floor(diffDays / 30)}mo ago`;
    }

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    {displayGreeting}
                    <button
                        onClick={() => { dispatch({ type: 'UPDATE_SETTINGS', payload: { dailyGreeting: '' } }); generateGreeting(); }}
                        disabled={isGeneratingGreeting}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
                        title="Refresh greeting"
                    >
                        <LucideIcons.RefreshCw size={16} style={isGeneratingGreeting ? { animation: 'rotate 2s linear infinite' } : {}} />
                    </button>
                </h1>
                <p className="page-subtitle">Portfolio overview — {new Date().toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            {/* AI Quote Banner */}
            <div className="glass-card" style={{ marginBottom: 'var(--space-xl)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-md) var(--space-lg)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                <div style={{ flex: 1, minWidth: 250, fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                    "{settings?.dailyQuote || "Focus on the step in front of you, not the whole staircase. Set your profession in Settings for personalized quotes."}"
                </div>
                <button
                    onClick={generateQuote}
                    disabled={isGeneratingQuote}
                    className="command-btn"
                    style={{ background: 'var(--accent-cyan-dim)', color: 'var(--accent-cyan)', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}
                >
                    <LucideIcons.RefreshCw size={14} style={isGeneratingQuote ? { animation: 'rotate 2s linear infinite' } : {}} />
                    {isGeneratingQuote ? 'Thinking...' : 'Inspire Me'}
                </button>
            </div>

            {/* Stats Row */}
            <div className="grid-4 stagger-children" style={{ marginBottom: 'var(--space-xl)' }}>
                <div className="glass-card stat-card">
                    <div className="stat-value" style={{ color: 'var(--accent-cyan)' }}>{stats.totalProjects}</div>
                    <div className="stat-label">Total Projects</div>
                </div>
                <div className="glass-card stat-card">
                    <div className="stat-value" style={{ color: 'var(--accent-emerald)' }}>{stats.activeProjects}</div>
                    <div className="stat-label">Active Projects</div>
                </div>
                <div className="glass-card stat-card">
                    <div className="stat-value" style={{ color: 'var(--accent-red)' }}>{stats.blockedProjects}</div>
                    <div className="stat-label">Blocked</div>
                </div>
                <div className="glass-card stat-card">
                    <div className="stat-value" style={{ color: 'var(--accent-amber)' }}>
                        {stats.totalTasks > 0 ? Math.round((stats.doneTasks / stats.totalTasks) * 100) : 0}%
                    </div>
                    <div className="stat-label">Tasks Complete</div>
                </div>
            </div>

            <div className="grid-2" style={{ gap: 'var(--space-xl)' }}>
                {/* Project Health */}
                <div>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>Project Health</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }} className="stagger-children">
                        {prioritizedProjects.slice(0, 8).map(p => {
                            const { label, color, icon } = getPriorityLabel(p.priorityScore);
                            const IconComponent = LucideIcons[icon] || LucideIcons.Circle;
                            const totalTasks = (p.tasks || []).length;
                            const doneTasks = (p.tasks || []).filter(t => t.status === 'done').length;
                            const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
                            return (
                                <div key={p.id} className="glass-card glass-card-sm" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                    <ProgressDonut percentage={pct} color={color} size={48} />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            <span style={{ color: 'var(--text-muted)', marginRight: 6 }}>{p.shortId}</span>
                                            {p.name}
                                        </div>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{p.status}</div>
                                    </div>
                                    <span className="badge" style={{ background: `${color}22`, color, display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <IconComponent size={12} /> {label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Recent Activity */}
                <div>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>Recent Activity</h2>
                    <div className="glass-card">
                        <div className="timeline">
                            {recentUpdates.map((u, i) => (
                                <div key={i} className="timeline-item">
                                    <div className="timeline-dot" />
                                    <div className="timeline-date">
                                        {relativeTime(u.date)} · <span style={{ color: 'var(--accent-cyan)' }}>{u.shortId}</span>
                                    </div>
                                    <div className="timeline-event">{u.event}</div>
                                </div>
                            ))}
                            {recentUpdates.length === 0 && (
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No updates yet</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
