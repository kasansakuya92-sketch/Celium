import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, X, Check, Clock, CircleAlert, Circle, Trash2 } from 'lucide-react';

const COLUMNS = [
    { key: 'todo', label: 'Todo', color: 'var(--status-todo)' },
    { key: 'doing', label: 'Doing', color: 'var(--status-doing)' },
    { key: 'blocked', label: 'Blocked', color: 'var(--status-blocked)' },
    { key: 'review', label: 'Review', color: 'var(--status-review)' },
    { key: 'done', label: 'Done', color: 'var(--status-done)' }
];

export default function Tasks() {
    const { state, dispatch } = useApp();
    const { projects } = state;
    const [filterProject, setFilterProject] = useState('all');
    const [dragItem, setDragItem] = useState(null);
    const [showNewTask, setShowNewTask] = useState(false);
    const [newTask, setNewTask] = useState({ name: '', projectId: '', priority: 'M', status: 'todo', estimate: '', dueDate: '' });

    const allTasks = useMemo(() => {
        const tasks = [];
        projects.forEach(p => {
            if (filterProject !== 'all' && p.shortId !== filterProject) return;
            (p.tasks || []).forEach(t => {
                tasks.push({ ...t, projectShortId: p.shortId, projectName: p.name, projectId: p.id });
            });
        });
        return tasks;
    }, [projects, filterProject]);

    const columnTasks = useMemo(() => {
        const cols = {};
        COLUMNS.forEach(c => { cols[c.key] = []; });
        allTasks.forEach(t => {
            const status = (t.status || 'todo').toLowerCase();
            if (cols[status]) cols[status].push(t);
            else cols['todo'].push(t);
        });
        return cols;
    }, [allTasks]);

    function onDragStart(e, task) {
        setDragItem(task);
        e.dataTransfer.effectAllowed = 'move';
    }

    function onDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }

    function onDrop(e, newStatus) {
        e.preventDefault();
        if (dragItem && dragItem.status !== newStatus) {
            dispatch({
                type: 'SET_STATUS',
                payload: { targetId: dragItem.id, fields: { status: newStatus } }
            });
        }
        setDragItem(null);
    }

    function handleCreateTask() {
        if (!newTask.name.trim() || !newTask.projectId) return;
        dispatch({
            type: 'ADD_TASK',
            payload: {
                projectId: newTask.projectId,
                task: {
                    name: newTask.name.trim(),
                    priority: newTask.priority,
                    status: newTask.status,
                    estimate: newTask.estimate,
                    dueDate: newTask.dueDate,
                    start: new Date().toISOString().split('T')[0],
                    end: newTask.dueDate || new Date().toISOString().split('T')[0]
                }
            }
        });
        setNewTask({ name: '', projectId: '', priority: 'M', status: 'todo', estimate: '', dueDate: '' });
        setShowNewTask(false);
    }

    const priorityColors = { H: 'var(--priority-high)', M: 'var(--priority-medium)', L: 'var(--priority-low)' };

    return (
        <div className="fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                <div>
                    <h1 className="page-title">Task Planner</h1>
                    <p className="page-subtitle">{allTasks.length} tasks · drag-and-drop to change status</p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
                    <button
                        className="control-btn save"
                        style={{ padding: '6px 16px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 6 }}
                        onClick={() => setShowNewTask(!showNewTask)}
                    >
                        {showNewTask ? <><X size={14} /> Cancel</> : <><Plus size={14} /> New Task</>}
                    </button>
                    <select
                        value={filterProject}
                        onChange={e => setFilterProject(e.target.value)}
                        style={{ width: 200 }}
                    >
                        <option value="all">All Projects</option>
                        {projects.map(p => (
                            <option key={p.shortId || p.id} value={p.shortId}>{p.shortId} - {p.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* New Task Form */}
            {showNewTask && (
                <div className="new-task-form" style={{
                    display: 'flex', gap: 'var(--space-md)', padding: 'var(--space-lg)',
                    background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-glass)', marginBottom: 'var(--space-lg)',
                    flexWrap: 'wrap', alignItems: 'flex-end',
                    backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)'
                }}>
                    <div style={{ flex: '2 1 200px', minWidth: 180 }}>
                        <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Task Name *</label>
                        <input
                            value={newTask.name}
                            onChange={e => setNewTask({ ...newTask, name: e.target.value })}
                            placeholder="Describe the task..."
                            onKeyDown={e => { if (e.key === 'Enter') handleCreateTask(); if (e.key === 'Escape') setShowNewTask(false); }}
                            autoFocus
                            style={{ width: '100%' }}
                        />
                    </div>
                    <div style={{ flex: '1 1 150px', minWidth: 130 }}>
                        <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Project *</label>
                        <select
                            value={newTask.projectId}
                            onChange={e => setNewTask({ ...newTask, projectId: e.target.value })}
                            style={{ width: '100%' }}
                        >
                            <option value="">Select project...</option>
                            {projects.map(p => (
                                <option key={p.id} value={p.id}>{p.shortId} - {p.name}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ flex: '0 1 90px', minWidth: 80 }}>
                        <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Priority</label>
                        <select
                            value={newTask.priority}
                            onChange={e => setNewTask({ ...newTask, priority: e.target.value })}
                            style={{ width: '100%' }}
                        >
                            <option value="H">High</option>
                            <option value="M">Medium</option>
                            <option value="L">Low</option>
                        </select>
                    </div>
                    <div style={{ flex: '0 1 110px', minWidth: 90 }}>
                        <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Status</label>
                        <select
                            value={newTask.status}
                            onChange={e => setNewTask({ ...newTask, status: e.target.value })}
                            style={{ width: '100%' }}
                        >
                            {COLUMNS.map(c => (
                                <option key={c.key} value={c.key}>{c.label}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ flex: '0 1 90px', minWidth: 80 }}>
                        <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Estimate</label>
                        <input
                            value={newTask.estimate}
                            onChange={e => setNewTask({ ...newTask, estimate: e.target.value })}
                            placeholder="e.g. 2h"
                            style={{ width: '100%' }}
                        />
                    </div>
                    <div style={{ flex: '0 1 130px', minWidth: 110 }}>
                        <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Due Date</label>
                        <input
                            type="date"
                            value={newTask.dueDate}
                            onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })}
                            style={{ width: '100%' }}
                        />
                    </div>
                    <button
                        className="control-btn save"
                        style={{ padding: '8px 20px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 6 }}
                        onClick={handleCreateTask}
                        disabled={!newTask.name.trim() || !newTask.projectId}
                    >
                        <Check size={14} /> Create Task
                    </button>
                </div>
            )}

            <div className="kanban-board">
                {COLUMNS.map(col => (
                    <div key={col.key} className="kanban-column"
                        onDragOver={onDragOver}
                        onDrop={e => onDrop(e, col.key)}
                    >
                        <div className="kanban-column-header" style={{ borderBottomColor: col.color }}>
                            <span style={{ color: col.color }}>{col.label}</span>
                            <span className="kanban-column-count">{(columnTasks[col.key] || []).length}</span>
                        </div>
                        <div className="kanban-cards">
                            {(columnTasks[col.key] || []).map(task => (
                                <div
                                    key={task.id}
                                    className="kanban-card"
                                    style={{ position: 'relative' }}
                                    draggable
                                    onDragStart={e => onDragStart(e, task)}
                                >
                                    <button
                                        onClick={(e) => { e.stopPropagation(); dispatch({ type: 'DELETE_TASK', payload: { taskId: task.id } }); }}
                                        style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
                                        title="Delete Task"
                                    >
                                        <Trash2 size={14} strokeWidth={2} />
                                    </button>
                                    <div className="kanban-card-title">{task.name}</div>
                                    <div className="kanban-card-meta">
                                        <span style={{ color: 'var(--accent-cyan)' }}>{task.projectShortId}</span>
                                        <span>{task.id}</span>
                                        {task.priority && (
                                            <span style={{ color: priorityColors[task.priority] || 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                                                {task.priority === 'H' ? <CircleAlert size={12} strokeWidth={3} /> : task.priority === 'M' ? <Circle size={12} /> : <Circle size={12} fill="currentColor" />}
                                            </span>
                                        )}
                                        {task.estimate && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12} /> {task.estimate}</span>}
                                        {task.end && <span style={{ marginLeft: 'auto' }}>{task.end}</span>}
                                    </div>
                                    {(task.assignees || []).length > 0 && (
                                        <div style={{ display: 'flex', gap: 4, marginTop: 'var(--space-xs)' }}>
                                            {task.assignees.map((a, i) => (
                                                <span key={i} style={{ fontSize: '0.65rem', background: 'var(--accent-purple-dim)', color: 'var(--accent-purple)', padding: '1px 6px', borderRadius: 99 }}>@{a}</span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                            {(columnTasks[col.key] || []).length === 0 && (
                                <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem', padding: 'var(--space-lg)' }}>
                                    No tasks
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
