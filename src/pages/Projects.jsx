import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useApp, computePriority, getPriorityLabel } from '../context/AppContext';
import ProgressDonut from '../components/ProgressDonut';
import { saveAttachment, getAttachments, formatFileSize, isImage, isVideo, deleteAttachment } from '../data/mediaStore';
import * as LucideIcons from 'lucide-react';
import { Ban, Pencil, Plus, Paperclip, Link as LinkIcon, Image as ImageIcon, Video, FileText, File, FileSpreadsheet, Archive, Play, Download, Check, X, ChevronDown, Sparkles } from 'lucide-react';

const CATEGORIES = ['High-Hanging', 'Low-Hanging', 'Monitoring', 'Handed Over'];

export default function Projects() {
    const { state, dispatch } = useApp();
    const { projects, contacts } = state;
    const [expandedId, setExpandedId] = useState(null);
    // Blocker state
    const [editingBlockerId, setEditingBlockerId] = useState(null);
    const [editBlockerText, setEditBlockerText] = useState('');
    const [newBlockerText, setNewBlockerText] = useState('');
    const [addingBlockerForProject, setAddingBlockerForProject] = useState(null);
    // Update form state
    const [showUpdateForm, setShowUpdateForm] = useState(null); // projectId
    const [updateText, setUpdateText] = useState('');
    const [updateDate, setUpdateDate] = useState('');
    const [pendingFiles, setPendingFiles] = useState([]); // [{file, preview}]
    const [pendingUrls, setPendingUrls] = useState([]); // [{url, label}]
    const [urlInput, setUrlInput] = useState('');
    const [urlLabelInput, setUrlLabelInput] = useState('');
    const fileInputRef = useRef(null);
    // Inline edit state
    const [editingField, setEditingField] = useState(null); // {projectId, field}
    const [editFieldValue, setEditFieldValue] = useState('');
    // Media viewer
    const [loadedMedia, setLoadedMedia] = useState({}); // updateIndex -> attachments[]
    // Update editing
    const [editingUpdate, setEditingUpdate] = useState(null); // {projectId, index}
    const [editUpdateText, setEditUpdateText] = useState('');
    const [editUpdateDate, setEditUpdateDate] = useState('');
    // Media modal
    const [modalMedia, setModalMedia] = useState(null); // { type, dataUrl, name }

    // Close modal on Escape key
    useEffect(() => {
        if (!modalMedia) return;
        const handler = e => { if (e.key === 'Escape') setModalMedia(null); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [modalMedia]);

    const prioritizedProjects = useMemo(() => {
        return projects.map(p => ({
            ...p,
            priorityScore: computePriority(p, state.lastVisited),
            priorityInfo: getPriorityLabel(computePriority(p, state.lastVisited))
        })).sort((a, b) => b.priorityScore - a.priorityScore);
    }, [projects, state.lastVisited]);

    const grouped = useMemo(() => {
        const groups = {
            'CircleAlert Critical': [],
            'CircleDot Needs Attention': [],
            'Circle Active': [],
            'CheckCircle2 On Track': [],
            'MinusCircle Dormant': []
        };
        prioritizedProjects.forEach(p => {
            const key = `${p.priorityInfo.icon} ${p.priorityInfo.label}`;
            if (groups[key]) groups[key].push(p);
            else groups[key] = [p];
        });
        return Object.entries(groups).filter(([, arr]) => arr.length > 0);
    }, [prioritizedProjects]);

    function toggleExpand(id) {
        if (expandedId === id) {
            setExpandedId(null);
        } else {
            setExpandedId(id);
            dispatch({ type: 'VISIT_PROJECT', payload: { projectId: id } });
        }
        setShowUpdateForm(null);
        setLoadedMedia({});
    }

    function getContactName(id) {
        const c = contacts.find(c => c.id === id);
        return c ? c.name : id;
    }

    function getStatusBadgeClass(status) {
        const s = (status || '').toLowerCase();
        if (s.includes('done') || s.includes('complete')) return 'badge-done';
        if (s.includes('block') || s.includes('hold') || s.includes('paus')) return 'badge-blocked';
        if (s.includes('progress') || s.includes('design') || s.includes('prototyp')) return 'badge-doing';
        if (s.includes('review')) return 'badge-review';
        return 'badge-todo';
    }

    function getBlockers(project) {
        if (Array.isArray(project.blockers)) return project.blockers;
        if (project.blockers && project.blockers !== 'None for you unless issues are escalated.') {
            return [{ id: 'blk-legacy', text: project.blockers, createdAt: null }];
        }
        return [];
    }

    // Blocker CRUD
    function startEditBlocker(blocker) {
        setEditingBlockerId(blocker.id);
        setEditBlockerText(blocker.text);
    }
    function saveBlockerEdit(projectId) {
        if (editBlockerText.trim()) {
            dispatch({ type: 'UPDATE_BLOCKER', payload: { projectId, blockerId: editingBlockerId, text: editBlockerText.trim() } });
        }
        setEditingBlockerId(null);
    }
    function deleteBlocker(projectId, blockerId) {
        dispatch({ type: 'DELETE_BLOCKER', payload: { projectId, blockerId } });
    }
    function addBlocker(projectId) {
        if (newBlockerText.trim()) {
            dispatch({ type: 'ADD_BLOCKER', payload: { projectId, text: newBlockerText.trim() } });
            setNewBlockerText('');
            setAddingBlockerForProject(null);
        }
    }

    // Inline field editing
    function startFieldEdit(projectId, field, currentValue) {
        setEditingField({ projectId, field });
        setEditFieldValue(currentValue || '');
    }
    function saveFieldEdit() {
        if (editingField) {
            dispatch({ type: 'UPDATE_PROJECT', payload: { projectId: editingField.projectId, fields: { [editingField.field]: editFieldValue } } });
            setEditingField(null);
        }
    }

    // Category change (dropdown, no inline text edit)
    function changeCategory(projectId, newCategory) {
        dispatch({ type: 'UPDATE_PROJECT', payload: { projectId, fields: { category: newCategory } } });
    }

    // File handling for updates
    function handleFileSelect(e) {
        const files = Array.from(e.target.files);
        const newPending = files.map(file => ({
            file,
            preview: isImage(file.type) ? URL.createObjectURL(file) : null,
            name: file.name,
            type: file.type,
            size: file.size
        }));
        setPendingFiles(prev => [...prev, ...newPending]);
        e.target.value = ''; // reset input
    }

    function removePendingFile(index) {
        setPendingFiles(prev => {
            const removed = prev[index];
            if (removed.preview) URL.revokeObjectURL(removed.preview);
            return prev.filter((_, i) => i !== index);
        });
    }

    function addUrl() {
        const url = urlInput.trim();
        if (!url) return;
        // Auto-prepend https if no protocol
        const fullUrl = url.match(/^https?:\/\//) ? url : `https://${url}`;
        const label = urlLabelInput.trim() || fullUrl;
        setPendingUrls(prev => [...prev, { url: fullUrl, label }]);
        setUrlInput('');
        setUrlLabelInput('');
    }

    function removeUrl(index) {
        setPendingUrls(prev => prev.filter((_, i) => i !== index));
    }

    async function submitUpdate(projectId) {
        if (!updateText.trim() && pendingFiles.length === 0 && pendingUrls.length === 0) return;

        // Save files to IndexedDB
        const attachmentIds = [];
        for (const pf of pendingFiles) {
            const id = `att-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
            await saveAttachment(id, pf.file);
            attachmentIds.push(id);
            if (pf.preview) URL.revokeObjectURL(pf.preview);
        }

        dispatch({
            type: 'ADD_UPDATE',
            payload: {
                targetId: projectId,
                event: updateText.trim() || (pendingUrls.length > 0 ? '(Links added)' : '(Media attachment)'),
                media: attachmentIds.length > 0 ? attachmentIds : undefined,
                urls: pendingUrls.length > 0 ? pendingUrls : undefined,
                date: updateDate || undefined
            }
        });

        setUpdateText('');
        setUpdateDate('');
        setPendingFiles([]);
        setPendingUrls([]);
        setShowUpdateForm(null);
    }

    // Load media for a specific update
    async function loadMediaForUpdate(key, mediaIds) {
        if (loadedMedia[key]) return; // already loaded
        const attachments = await getAttachments(mediaIds);
        setLoadedMedia(prev => ({ ...prev, [key]: attachments }));
    }

    // File icon based on type
    function getFileIcon(type) {
        if (isImage(type)) return <ImageIcon size={32} />;
        if (isVideo(type)) return <Video size={32} />;
        if (type?.includes('pdf')) return <FileText size={32} />;
        if (type?.includes('word') || type?.includes('document')) return <File size={32} />;
        if (type?.includes('sheet') || type?.includes('excel')) return <FileSpreadsheet size={32} />;
        if (type?.includes('zip') || type?.includes('rar') || type?.includes('7z')) return <Archive size={32} />;
        return <Paperclip size={32} />;
    }

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1 className="page-title">Projects</h1>
                <p className="page-subtitle">{projects.length} projects · grouped by reactive priority</p>
            </div>

            {grouped.map(([category, projs]) => {
                const IconComponent = LucideIcons[category.split(' ')[0]] || LucideIcons.Circle;
                const labelText = category.split(' ').slice(1).join(' ');
                return (
                    <div key={category} style={{ marginBottom: 'var(--space-xl)' }}>
                        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 'var(--space-md)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <IconComponent size={18} /> {labelText} <span style={{ fontSize: '0.78rem', fontWeight: 400, color: 'var(--text-muted)' }}>({projs.length})</span>
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                            {projs.map(p => {
                                const totalTasks = (p.tasks || []).length;
                                const doneTasks = (p.tasks || []).filter(t => t.status === 'done').length;
                                const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
                                const isExpanded = expandedId === p.id;
                                const blockers = getBlockers(p);

                                return (
                                    <div key={p.id} className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                                        {/* Header */}
                                        <div className="accordion-header" onClick={() => toggleExpand(p.id)}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', flex: 1, minWidth: 0 }}>
                                                <ProgressDonut percentage={pct} color={p.priorityInfo.color} size={48} />
                                                <div style={{ minWidth: 0, flex: 1 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                                        <span style={{ color: 'var(--accent-cyan)', fontWeight: 700, fontSize: '0.78rem' }}>{p.shortId}</span>
                                                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</span>
                                                        <span className={`badge ${getStatusBadgeClass(p.status)}`}>{p.status.length > 30 ? p.status.slice(0, 30) + '...' : p.status}</span>
                                                        {blockers.length > 0 && (
                                                            <span className="badge badge-blocked" style={{ fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: 4 }}><Ban size={10} /> {blockers.length}</span>
                                                        )}
                                                    </div>
                                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                                                        {totalTasks} tasks · {(p.peopleIds || []).length} people · {(p.history || []).length} updates · {p.category}
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                                <div style={{ display: 'flex', marginLeft: -4 }}>
                                                    {(p.peopleIds || []).slice(0, 3).map((pid, i) => (
                                                        <div key={pid} className="contact-avatar" style={{ width: 28, height: 28, fontSize: '0.65rem', marginLeft: i > 0 ? -8 : 0, border: '2px solid var(--bg-primary)', zIndex: 3 - i }}>
                                                            {getContactName(pid).charAt(0)}
                                                        </div>
                                                    ))}
                                                </div>
                                                <span className={`accordion-chevron ${isExpanded ? 'open' : ''}`}>▼</span>
                                            </div>
                                        </div>

                                        {/* Expanded Body */}
                                        <div className={`accordion-body ${isExpanded ? 'open' : ''}`}>
                                            <div style={{ padding: 'var(--space-lg)', borderTop: '1px solid var(--border-glass)' }}>

                                                {/* ====== Project Controls Bar ====== */}
                                                <div className="project-controls-bar">
                                                    {/* Category */}
                                                    <div className="control-group">
                                                        <label className="control-label">Category</label>
                                                        <select
                                                            className="control-select"
                                                            value={p.category}
                                                            onChange={e => { e.stopPropagation(); changeCategory(p.id, e.target.value); }}
                                                            onClick={e => e.stopPropagation()}
                                                        >
                                                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                                        </select>
                                                    </div>

                                                    {/* Status */}
                                                    <div className="control-group">
                                                        <label className="control-label">Status</label>
                                                        {editingField?.projectId === p.id && editingField?.field === 'status' ? (
                                                            <div style={{ display: 'flex', gap: 4 }}>
                                                                <input
                                                                    className="control-input"
                                                                    value={editFieldValue}
                                                                    onChange={e => setEditFieldValue(e.target.value)}
                                                                    onKeyDown={e => { if (e.key === 'Enter') saveFieldEdit(); if (e.key === 'Escape') setEditingField(null); }}
                                                                    autoFocus
                                                                    onClick={e => e.stopPropagation()}
                                                                />
                                                                <button className="control-btn save" onClick={e => { e.stopPropagation(); saveFieldEdit(); }}>✓</button>
                                                                <button className="control-btn" onClick={e => { e.stopPropagation(); setEditingField(null); }}>✕</button>
                                                            </div>
                                                        ) : (
                                                            <button className="control-value-btn" onClick={e => { e.stopPropagation(); startFieldEdit(p.id, 'status', p.status); }}>
                                                                {p.status} <span className="edit-hint">✎</span>
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Next Steps */}
                                                    <div className="control-group">
                                                        <label className="control-label">Next Steps</label>
                                                        {editingField?.projectId === p.id && editingField?.field === 'nextSteps' ? (
                                                            <div style={{ display: 'flex', gap: 4 }}>
                                                                <input
                                                                    className="control-input"
                                                                    value={editFieldValue}
                                                                    onChange={e => setEditFieldValue(e.target.value)}
                                                                    onKeyDown={e => { if (e.key === 'Enter') saveFieldEdit(); if (e.key === 'Escape') setEditingField(null); }}
                                                                    autoFocus
                                                                    onClick={e => e.stopPropagation()}
                                                                />
                                                                <button className="control-btn save" onClick={e => { e.stopPropagation(); saveFieldEdit(); }}>✓</button>
                                                                <button className="control-btn" onClick={e => { e.stopPropagation(); setEditingField(null); }}>✕</button>
                                                            </div>
                                                        ) : (
                                                            <button className="control-value-btn" onClick={e => { e.stopPropagation(); startFieldEdit(p.id, 'nextSteps', p.nextSteps); }}>
                                                                {p.nextSteps || 'Not set'} <span className="edit-hint">✎</span>
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Add Update Button */}
                                                    <button
                                                        className="add-update-btn"
                                                        style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                                                        onClick={e => { e.stopPropagation(); setShowUpdateForm(showUpdateForm === p.id ? null : p.id); }}
                                                    >
                                                        <Plus size={14} /> Add Update
                                                    </button>
                                                </div>

                                                {/* ====== Add Update Form ====== */}
                                                {showUpdateForm === p.id && (
                                                    <div className="update-form" onClick={e => e.stopPropagation()}>
                                                        <textarea
                                                            className="update-textarea"
                                                            placeholder="What's the update? Describe progress, issues, decisions..."
                                                            value={updateText}
                                                            onChange={e => setUpdateText(e.target.value)}
                                                            rows={3}
                                                        />

                                                        {/* File Attachments */}
                                                        <div className="update-attachments-bar">
                                                            <input
                                                                ref={fileInputRef}
                                                                type="file"
                                                                multiple
                                                                accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip,.rar"
                                                                onChange={handleFileSelect}
                                                                style={{ display: 'none' }}
                                                            />
                                                            <button className="attach-btn" onClick={() => fileInputRef.current?.click()}>
                                                                📎 Attach Files
                                                            </button>
                                                            <span className="attach-hint">Images, videos, PDFs, documents</span>
                                                        </div>

                                                        {/* URL section */}
                                                        <div className="url-input-section">
                                                            <div className="url-input-row">
                                                                <input
                                                                    className="url-input"
                                                                    type="url"
                                                                    placeholder="https://example.com"
                                                                    value={urlInput}
                                                                    onChange={e => setUrlInput(e.target.value)}
                                                                    onKeyDown={e => e.key === 'Enter' && addUrl()}
                                                                />
                                                                <input
                                                                    className="url-label-input"
                                                                    type="text"
                                                                    placeholder="Label (optional)"
                                                                    value={urlLabelInput}
                                                                    onChange={e => setUrlLabelInput(e.target.value)}
                                                                    onKeyDown={e => e.key === 'Enter' && addUrl()}
                                                                />
                                                                <button className="control-btn" onClick={addUrl} disabled={!urlInput.trim()}>+ Link</button>
                                                            </div>
                                                            {pendingUrls.length > 0 && (
                                                                <div className="url-chips">
                                                                    {pendingUrls.map((u, i) => (
                                                                        <div key={i} className="url-chip">
                                                                            <span className="url-chip-icon">🔗</span>
                                                                            <span className="url-chip-label">{u.label}</span>
                                                                            <button className="url-chip-remove" onClick={() => removeUrl(i)}>✕</button>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Pending file previews */}
                                                        {pendingFiles.length > 0 && (
                                                            <div className="pending-files">
                                                                {pendingFiles.map((pf, i) => (
                                                                    <div key={i} className="pending-file">
                                                                        {pf.preview ? (
                                                                            <img src={pf.preview} alt={pf.name} className="pending-file-preview" />
                                                                        ) : (
                                                                            <span className="pending-file-icon" style={{ display: 'flex', alignItems: 'center' }}>{getFileIcon(pf.type)}</span>
                                                                        )}
                                                                        <div className="pending-file-info">
                                                                            <span className="pending-file-name">{pf.name}</span>
                                                                            <span className="pending-file-size">{formatFileSize(pf.size)}</span>
                                                                        </div>
                                                                        <button className="pending-file-remove" onClick={() => removePendingFile(i)}><X size={12} /></button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}

                                                        <div className="update-form-actions" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                                                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Date:</label>
                                                                <input
                                                                    type="date"
                                                                    value={updateDate}
                                                                    onChange={e => setUpdateDate(e.target.value)}
                                                                    style={{ padding: '4px 8px', fontSize: '0.75rem', background: 'transparent', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)' }}
                                                                    title="Leave blank for today's date"
                                                                />
                                                            </div>
                                                            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                                                <button className="control-btn" onClick={() => { setShowUpdateForm(null); setUpdateText(''); setUpdateDate(''); setPendingFiles([]); setPendingUrls([]); }}>Cancel</button>
                                                                <button className="control-btn save" onClick={() => submitUpdate(p.id)} disabled={!updateText.trim() && pendingFiles.length === 0 && pendingUrls.length === 0}>
                                                                    Save Update {(pendingFiles.length + pendingUrls.length) > 0 && `(${pendingFiles.length + pendingUrls.length} item${(pendingFiles.length + pendingUrls.length) > 1 ? 's' : ''})`}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="grid-2" style={{ gap: 'var(--space-xl)', marginTop: 'var(--space-md)' }}>
                                                    {/* Left: Blockers, Tasks, People */}
                                                    <div>
                                                        {/* Blockers */}
                                                        <div style={{ marginBottom: 'var(--space-md)' }}>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-sm)' }}>
                                                                <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: blockers.length > 0 ? 'var(--accent-red)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                                    <Ban size={14} /> Blockers ({blockers.length})
                                                                </h4>
                                                                <button className="blocker-action-btn" style={{ display: 'flex', alignItems: 'center', gap: 4 }} onClick={e => { e.stopPropagation(); setAddingBlockerForProject(addingBlockerForProject === p.id ? null : p.id); setNewBlockerText(''); }}><Plus size={12} /> Add</button>
                                                            </div>
                                                            {addingBlockerForProject === p.id && (
                                                                <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                                                                    <input className="blocker-input" value={newBlockerText} onChange={e => setNewBlockerText(e.target.value)} onKeyDown={e => e.key === 'Enter' && addBlocker(p.id)} placeholder="Describe the blocker..." autoFocus onClick={e => e.stopPropagation()} />
                                                                    <button className="blocker-action-btn save" onClick={e => { e.stopPropagation(); addBlocker(p.id); }}>Save</button>
                                                                    <button className="blocker-action-btn" onClick={e => { e.stopPropagation(); setAddingBlockerForProject(null); }}>✕</button>
                                                                </div>
                                                            )}
                                                            {blockers.length > 0 ? (
                                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                                    {blockers.map(b => (
                                                                        <div key={b.id} className="blocker-item">
                                                                            {editingBlockerId === b.id ? (
                                                                                <div style={{ display: 'flex', gap: 'var(--space-sm)', flex: 1, alignItems: 'center' }}>
                                                                                    <input className="blocker-input" value={editBlockerText} onChange={e => setEditBlockerText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') saveBlockerEdit(p.id); if (e.key === 'Escape') setEditingBlockerId(null); }} autoFocus onClick={e => e.stopPropagation()} />
                                                                                    <button className="blocker-action-btn save" onClick={e => { e.stopPropagation(); saveBlockerEdit(p.id); }}>✓</button>
                                                                                    <button className="blocker-action-btn" onClick={e => { e.stopPropagation(); setEditingBlockerId(null); }}>✕</button>
                                                                                </div>
                                                                            ) : (
                                                                                <>
                                                                                    <span className="blocker-text">{b.text}</span>
                                                                                    <div className="blocker-actions">
                                                                                        <button className="blocker-action-btn" onClick={e => { e.stopPropagation(); startEditBlocker(b); }}>✎</button>
                                                                                        <button className="blocker-action-btn delete" onClick={e => { e.stopPropagation(); deleteBlocker(p.id, b.id); }}>✕</button>
                                                                                    </div>
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No active blockers</div>
                                                            )}
                                                        </div>

                                                        {/* Tasks */}
                                                        {totalTasks > 0 && (
                                                            <div style={{ marginBottom: 'var(--space-md)' }}>
                                                                <h4 style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 'var(--space-sm)' }}>Tasks ({totalTasks})</h4>
                                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                                    {(p.tasks || []).map(t => (
                                                                        <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', padding: '4px 8px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem' }}>
                                                                            <span className={`badge badge-${t.status}`} style={{ fontSize: '0.6rem' }}>{t.status}</span>
                                                                            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</span>
                                                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{t.id}</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* People */}
                                                        {(p.peopleIds || []).length > 0 && (
                                                            <div>
                                                                <h4 style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 'var(--space-sm)' }}>People</h4>
                                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                                                                    {(p.peopleIds || []).map(pid => {
                                                                        const cont = contacts.find(c => c.id === pid);
                                                                        return cont ? (
                                                                            <div key={pid} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-glass)', padding: '3px 10px', borderRadius: 99, fontSize: '0.75rem' }}>
                                                                                <div className="contact-avatar" style={{ width: 20, height: 20, fontSize: '0.55rem' }}>{cont.name.charAt(0)}</div>
                                                                                {cont.name}
                                                                            </div>
                                                                        ) : null;
                                                                    })}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Right: Timeline with media */}
                                                    <div>
                                                        <h4 style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 'var(--space-sm)' }}>History ({(p.history || []).length} updates)</h4>
                                                        <div className="timeline" style={{ maxHeight: 400, overflowY: 'auto' }}>
                                                            {(p.history || []).slice(0, 15).map((h, i) => {
                                                                const hasMedia = h.media && h.media.length > 0;
                                                                const mediaKey = `${p.id}-${i}`;
                                                                return (
                                                                    <div key={i} className="timeline-item">
                                                                        <div className="timeline-dot" />
                                                                        <div className="timeline-date">{h.date}</div>
                                                                        {editingUpdate?.projectId === p.id && editingUpdate?.index === i ? (
                                                                            <div className="timeline-edit-form" onClick={e => e.stopPropagation()}>
                                                                                <textarea
                                                                                    className="timeline-edit-textarea"
                                                                                    value={editUpdateText}
                                                                                    onChange={e => setEditUpdateText(e.target.value)}
                                                                                    onKeyDown={e => {
                                                                                        if (e.key === 'Escape') setEditingUpdate(null);
                                                                                        if (e.key === 'Enter' && !e.shiftKey) {
                                                                                            e.preventDefault();
                                                                                            dispatch({ type: 'EDIT_UPDATE', payload: { projectId: p.id, updateIndex: i, fields: { event: editUpdateText.trim(), date: editUpdateDate } } });
                                                                                            setEditingUpdate(null);
                                                                                        }
                                                                                    }}
                                                                                    rows={3}
                                                                                    autoFocus
                                                                                />
                                                                                <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 4, alignItems: 'center' }}>
                                                                                    <input
                                                                                        type="date"
                                                                                        value={editUpdateDate}
                                                                                        onChange={e => setEditUpdateDate(e.target.value)}
                                                                                        style={{ padding: '4px 8px', fontSize: '0.75rem', background: 'transparent', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)' }}
                                                                                    />
                                                                                    <div style={{ display: 'flex', gap: 4 }}>
                                                                                        <button className="control-btn save" onClick={e => { e.stopPropagation(); dispatch({ type: 'EDIT_UPDATE', payload: { projectId: p.id, updateIndex: i, fields: { event: editUpdateText.trim(), date: editUpdateDate } } }); setEditingUpdate(null); }}>✓ Save</button>
                                                                                        <button className="control-btn" onClick={e => { e.stopPropagation(); setEditingUpdate(null); }}>✕ Cancel</button>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="timeline-event-row">
                                                                                <div className="timeline-event">{h.event}</div>
                                                                                <button
                                                                                    className="timeline-edit-btn"
                                                                                    onClick={e => { e.stopPropagation(); setEditingUpdate({ projectId: p.id, index: i }); setEditUpdateText(h.event); setEditUpdateDate(h.date); }}
                                                                                    title="Edit this update"
                                                                                >✎</button>
                                                                            </div>
                                                                        )}
                                                                        {h.urls && h.urls.length > 0 && (
                                                                            <div className="timeline-urls">
                                                                                {h.urls.map((u, ui) => (
                                                                                    <a key={ui} href={u.url} target="_blank" rel="noopener noreferrer" className="timeline-url-chip">
                                                                                        🔗 {u.label}
                                                                                    </a>
                                                                                ))}
                                                                            </div>
                                                                        )}
                                                                        {hasMedia && (
                                                                            <div style={{ marginTop: 4 }}>
                                                                                {loadedMedia[mediaKey] ? (
                                                                                    <div className="media-gallery">
                                                                                        {loadedMedia[mediaKey].map((att, attIdx) => (
                                                                                            <div key={att.id || attIdx} className="media-thumb" style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '160px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-glass)', background: 'var(--bg-glass)', padding: '4px' }}>
                                                                                                {isImage(att.type) ? (
                                                                                                    <img src={att.dataUrl} alt={att.name} className="media-thumb-img" onClick={() => setModalMedia(att)} style={{ width: '100%', height: '80px', objectFit: 'cover', cursor: 'pointer', borderRadius: 'var(--radius-sm)' }} />
                                                                                                ) : isVideo(att.type) ? (
                                                                                                    <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setModalMedia(att)}>
                                                                                                        <video src={att.dataUrl} className="media-thumb-img" style={{ width: '100%', maxHeight: '80px', borderRadius: 'var(--radius-sm)' }} />
                                                                                                        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '1.5rem', background: 'rgba(0,0,0,0.5)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>▶</div>
                                                                                                    </div>
                                                                                                ) : (
                                                                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }} onClick={() => setModalMedia(att)}>
                                                                                                        <div style={{ fontSize: '1.5rem' }}>{getFileIcon(att.type)}</div>
                                                                                                    </div>
                                                                                                )}
                                                                                                <div style={{ fontSize: '0.65rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'center', color: 'var(--text-secondary)' }} title={att.name}>
                                                                                                    {att.name}
                                                                                                </div>
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                ) : (
                                                                                    <button
                                                                                        className="secondary-btn"
                                                                                        style={{ marginTop: 4, fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 8px' }}
                                                                                        onClick={e => { e.stopPropagation(); loadMediaForUpdate(mediaKey, h.media); }}
                                                                                    >
                                                                                        📎 Load {h.media.length} Attachment{h.media.length > 1 ? 's' : ''}
                                                                                    </button>
                                                                                )}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })}
                                                            {(p.history || []).length > 15 && (
                                                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', paddingTop: 'var(--space-sm)' }}>
                                                                    + {p.history.length - 15} more updates
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Summary */}
                                                <div style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-md)', background: 'var(--accent-purple-dim)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--accent-purple)' }}>
                                                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-purple)', textTransform: 'uppercase', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}><Sparkles size={12} /> Auto Summary</div>
                                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                                        {generateSummary(p)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}

            {/* Media Preview Modal */}
            {modalMedia && (
                <div className="media-modal-overlay" onClick={() => setModalMedia(null)} onKeyDown={e => { if (e.key === 'Escape') setModalMedia(null); }}>
                    <div className="media-modal-content" onClick={e => e.stopPropagation()}>
                        <button className="media-modal-close" onClick={() => setModalMedia(null)}>✕</button>
                        <div className="media-modal-title">{modalMedia.name}</div>
                        <div className="media-modal-body">
                            {isImage(modalMedia.type) ? (
                                <img src={modalMedia.dataUrl} alt={modalMedia.name} style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain', borderRadius: 'var(--radius-md)' }} />
                            ) : isVideo(modalMedia.type) ? (
                                <video src={modalMedia.dataUrl} controls autoPlay style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: 'var(--radius-md)' }} />
                            ) : modalMedia.type === 'application/pdf' ? (
                                <iframe src={modalMedia.dataUrl} title={modalMedia.name} style={{ width: '80vw', height: '80vh', border: 'none', borderRadius: 'var(--radius-md)' }} />
                            ) : (
                                <div style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                                    <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>{getFileIcon(modalMedia.type)}</div>
                                    <div style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>{modalMedia.name}</div>
                                    <button className="control-btn save" onClick={() => { const a = document.createElement('a'); a.href = modalMedia.dataUrl; a.download = modalMedia.name; a.click(); }}>
                                        📥 Download File
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function generateSummary(project) {
    const history = project.history || [];
    if (history.length === 0) return 'No activity recorded yet.';

    const totalUpdates = history.length;
    const firstDate = history[history.length - 1].date;
    const lastDate = history[0].date;
    const totalTasks = (project.tasks || []).length;
    const doneTasks = (project.tasks || []).filter(t => t.status === 'done').length;

    let summary = `Project has ${totalUpdates} updates spanning from ${firstDate} to ${lastDate}. `;
    if (totalTasks > 0) {
        summary += `${doneTasks}/${totalTasks} tasks completed (${Math.round((doneTasks / totalTasks) * 100)}%). `;
    }

    const blockers = Array.isArray(project.blockers) ? project.blockers
        : (project.blockers && project.blockers !== 'None for you unless issues are escalated.') ? [project.blockers] : [];
    if (blockers.length > 0) summary += `${blockers.length} active blocker${blockers.length > 1 ? 's' : ''}. `;

    const recentUpdates = history.filter(h => {
        const d = new Date(h.date);
        const ago = new Date();
        ago.setDate(ago.getDate() - 30);
        return d >= ago;
    });
    summary += recentUpdates.length > 0 ? `${recentUpdates.length} updates in the last 30 days.` : `No updates in the last 30 days — may need attention.`;

    return summary;
}
