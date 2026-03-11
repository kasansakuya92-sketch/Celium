import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

export default function Gantt() {
    const { state } = useApp();
    const { projects } = state;
    const [filterProject, setFilterProject] = useState('all');
    const [timeLevel, setTimeLevel] = useState('weeks'); // 'days', 'weeks', 'months'

    // Collect all tasks with dates
    const allTasks = useMemo(() => {
        const tasks = [];
        projects.forEach(p => {
            if (filterProject !== 'all' && p.shortId !== filterProject) return;
            (p.tasks || []).forEach(t => {
                if (t.start && t.end) {
                    tasks.push({
                        ...t,
                        projectShortId: p.shortId,
                        projectName: p.name,
                        isCritical: t.slack === 0 || t.slack === undefined
                    });
                }
            });
        });
        return tasks;
    }, [projects, filterProject]);

    // Calculate date range based on tasks and timeLevel
    const dateRange = useMemo(() => {
        if (allTasks.length === 0) return { start: new Date(), end: new Date(), days: 30 };
        const starts = allTasks.map(t => new Date(t.start));
        const ends = allTasks.map(t => new Date(t.end));
        let minDate = new Date(Math.min(...starts));
        let maxDate = new Date(Math.max(...ends));

        minDate.setHours(0, 0, 0, 0);
        maxDate.setHours(23, 59, 59, 999);

        if (timeLevel === 'days') {
            minDate.setDate(minDate.getDate() - 2);
            maxDate.setDate(maxDate.getDate() + 2);
        } else if (timeLevel === 'weeks') {
            const day = minDate.getDay();
            const diff = minDate.getDate() - day + (day === 0 ? -6 : 1);
            minDate = new Date(minDate.setDate(diff - 7));
            maxDate.setDate(maxDate.getDate() + 7);
        } else if (timeLevel === 'months') {
            minDate = new Date(minDate.getFullYear(), minDate.getMonth() - 1, 1);
            maxDate = new Date(maxDate.getFullYear(), maxDate.getMonth() + 2, 0);
        }

        const days = Math.ceil((maxDate - minDate) / (1000 * 60 * 60 * 24));
        return { start: minDate, end: maxDate, days: Math.max(days, 7) };
    }, [allTasks, timeLevel]);

    function getBarStyle(task) {
        const taskStart = new Date(task.start);
        const taskEnd = new Date(task.end);
        const totalMs = dateRange.end - dateRange.start;
        const left = ((taskStart - dateRange.start) / totalMs) * 100;
        const width = Math.max(((taskEnd - taskStart) / totalMs) * 100, 1);
        return { left: `${left}%`, width: `${width}%` };
    }

    // Group tasks by project
    const grouped = useMemo(() => {
        const g = {};
        allTasks.forEach(t => {
            if (!g[t.projectShortId]) g[t.projectShortId] = { name: t.projectName, tasks: [] };
            g[t.projectShortId].tasks.push(t);
        });
        return Object.entries(g);
    }, [allTasks]);

    // Generate time headers
    const timeHeaders = useMemo(() => {
        const headers = [];
        const d = new Date(dateRange.start);
        const end = new Date(dateRange.end);

        while (d <= end) {
            const totalMs = end - dateRange.start;
            const left = ((d - dateRange.start) / totalMs) * 100;

            let label = '';
            let nextD = new Date(d);

            if (timeLevel === 'days') {
                label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                nextD.setDate(d.getDate() + 1);
            } else if (timeLevel === 'weeks') {
                label = `Week of ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
                nextD.setDate(d.getDate() + 7);
            } else if (timeLevel === 'months') {
                label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                nextD.setMonth(d.getMonth() + 1);
                nextD.setDate(1);
            }

            headers.push({ label, left: `${left}%` });
            d.setTime(nextD.getTime());
        }
        return headers;
    }, [dateRange, timeLevel]);

    const minWidthPerUnit = timeLevel === 'days' ? 60 : timeLevel === 'weeks' ? 120 : 200;
    const containerMinWidth = Math.max(800, timeHeaders.length * minWidthPerUnit);

    return (
        <div className="fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 className="page-title">Gantt Chart</h1>
                    <p className="page-subtitle">{allTasks.length} tasks across {grouped.length} projects</p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                    <select
                        value={timeLevel}
                        onChange={e => setTimeLevel(e.target.value)}
                        style={{ width: 120 }}
                    >
                        <option value="days">Daily</option>
                        <option value="weeks">Weekly</option>
                        <option value="months">Monthly</option>
                    </select>
                    <select
                        value={filterProject}
                        onChange={e => setFilterProject(e.target.value)}
                        style={{ width: 200 }}
                    >
                        <option value="all">All Projects</option>
                        {projects.filter(p => (p.tasks || []).length > 0).map(p => (
                            <option key={p.shortId} value={p.shortId}>{p.shortId} - {p.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 'var(--space-lg)', marginBottom: 'var(--space-md)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <span><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 2, background: 'rgba(100,116,139,0.4)', verticalAlign: 'middle', marginRight: 4 }}></span>Todo</span>
                <span><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 2, background: 'rgba(59,130,246,0.5)', verticalAlign: 'middle', marginRight: 4 }}></span>Doing</span>
                <span><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 2, background: 'rgba(255,71,87,0.5)', verticalAlign: 'middle', marginRight: 4 }}></span>Blocked</span>
                <span><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 2, background: 'rgba(0,200,83,0.4)', verticalAlign: 'middle', marginRight: 4 }}></span>Done</span>
                <span><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 2, border: '2px solid var(--accent-red)', verticalAlign: 'middle', marginRight: 4 }}></span>Critical Path</span>
            </div>

            <div className="glass-card" style={{ padding: 0, overflowX: 'auto', overflowY: 'hidden' }}>
                <div style={{ minWidth: containerMinWidth, position: 'relative' }}>
                    {/* Time axis */}
                    <div style={{ position: 'relative', height: 30, borderBottom: '1px solid var(--border-glass)', marginLeft: 200 }}>
                        {timeHeaders.map((h, i) => (
                            <div key={i} style={{
                                position: 'absolute',
                                left: h.left,
                                top: 0,
                                fontSize: '0.65rem',
                                color: 'var(--text-muted)',
                                padding: '8px 4px',
                                borderLeft: '1px solid var(--border-glass)',
                                whiteSpace: 'nowrap'
                            }}>{h.label}</div>
                        ))}
                    </div>

                    {/* Rows */}
                    {grouped.map(([shortId, group]) => (
                        <React.Fragment key={shortId}>
                            {/* Project header row */}
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                background: 'var(--bg-glass)',
                                padding: '4px 12px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                color: 'var(--accent-cyan)',
                                borderBottom: '1px solid var(--border-glass)',
                                position: 'sticky',
                                left: 0,
                                zIndex: 10
                            }}>
                                {shortId} — {group.name}
                            </div>
                            {group.tasks.map(task => {
                                const barStyle = getBarStyle(task);
                                return (
                                    <div key={task.id} className="gantt-row">
                                        <div className="gantt-label" title={task.name} style={{ position: 'sticky', left: 0, background: 'var(--bg-primary)', zIndex: 5, borderRight: '1px solid var(--border-glass)' }}>
                                            <span style={{ color: 'var(--text-muted)', marginRight: 6 }}>{task.id}</span>
                                            {task.name}
                                        </div>
                                        <div className="gantt-bars" style={{ position: 'relative' }}>
                                            {/* Gridlines */}
                                            {timeHeaders.map((h, i) => (
                                                <div key={i} style={{ position: 'absolute', left: h.left, top: 0, bottom: 0, width: 1, background: 'var(--border-glass)' }} />
                                            ))}
                                            <div
                                                className={`gantt-bar status-${task.status}${task.isCritical ? ' critical-path' : ''}`}
                                                style={barStyle}
                                                title={`${task.name} (${task.start} → ${task.end})`}
                                            >
                                                {task.name.substring(0, 20)}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </React.Fragment>
                    ))}

                    {allTasks.length === 0 && (
                        <div style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-muted)' }}>
                            No tasks with date ranges found. Add tasks with start/end dates to see them here.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
