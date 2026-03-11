import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { saveAttachment, getAttachments, deleteAttachment, formatFileSize, isImage, isVideo } from '../data/mediaStore';
import { Wrench, FilePlus, Link as LinkIcon, BookOpen, X, File, Image as ImageIcon, Video, Music, Book, FileSpreadsheet, MonitorPlay, FileText, Archive } from 'lucide-react';

function getFileIcon(type, size = 32) {
    if (!type) return <File size={size} />;
    if (type.startsWith('image/')) return <ImageIcon size={size} />;
    if (type.startsWith('video/')) return <Video size={size} />;
    if (type.startsWith('audio/')) return <Music size={size} />;
    if (type.includes('pdf')) return <Book size={size} />;
    if (type.includes('spreadsheet') || type.includes('excel') || type.includes('csv')) return <FileSpreadsheet size={size} />;
    if (type.includes('presentation') || type.includes('powerpoint')) return <MonitorPlay size={size} />;
    if (type.includes('word') || type.includes('document')) return <FileText size={size} />;
    if (type.includes('zip') || type.includes('compressed')) return <Archive size={size} />;
    if (type.includes('text/') || type.includes('json') || type.includes('javascript') || type.includes('html')) return <FileText size={size} />;
    return <File size={size} />;
}

export default function Tools() {
    const { state, dispatch } = useApp();
    const tools = state.tools || [];
    const projects = state.projects || [];

    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState({ type: 'global', id: 'All' }); // type: 'global' | 'project'
    const [isUploading, setIsUploading] = useState(false);

    // Add Link Modal
    const [showLinkModal, setShowLinkModal] = useState(false);
    const [linkUrl, setLinkUrl] = useState('');
    const [linkLabel, setLinkLabel] = useState('');

    const fileInputRef = useRef(null);

    // Derived global categories
    const globalCategories = useMemo(() => {
        const cats = new Set(['All']);
        tools.forEach(t => { if (t.category && !t.projectId) cats.add(t.category); });
        return Array.from(cats).sort();
    }, [tools]);

    // Derived project categories (projects that have tools assigned)
    const projectCategories = useMemo(() => {
        const pIds = new Set();
        tools.forEach(t => { if (t.projectId) pIds.add(t.projectId); });
        return projects.filter(p => pIds.has(p.id));
    }, [tools, projects]);

    // Filter tools
    const filteredTools = tools.filter(t => {
        // Category filter
        if (activeCategory.type === 'global') {
            if (activeCategory.id !== 'All' && (t.projectId || t.category !== activeCategory.id)) return false;
            // 'All' shows everything, including project tools
        } else if (activeCategory.type === 'project') {
            if (t.projectId !== activeCategory.id) return false;
        }

        // Search filter
        if (search) {
            const term = search.toLowerCase();
            return t.title.toLowerCase().includes(term) || (t.url && t.url.toLowerCase().includes(term));
        }
        return true;
    });

    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;

        setIsUploading(true);
        for (const file of files) {
            const id = `tool-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
            try {
                // Save to IndexedDB
                await saveAttachment(id, file);

                // Add to AppContext
                dispatch({
                    type: 'ADD_TOOL',
                    payload: {
                        id,
                        title: file.name,
                        type: 'file',
                        fileType: file.type || 'application/octet-stream',
                        size: file.size,
                        category: getCategoryForFile(file),
                        createdAt: new Date().toISOString()
                    }
                });
            } catch (err) {
                console.error('Failed to upload tool:', err);
                alert(`Failed to upload ${file.name}`);
            }
        }
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const getCategoryForFile = (file) => {
        if (file.type.startsWith('image/')) return 'Images';
        if (file.type === 'application/pdf') return 'Datasheets';
        if (file.name.endsWith('.xlsx') || file.name.endsWith('.csv')) return 'Calculators';
        return 'Documents';
    };

    const handleAddLink = () => {
        if (!linkUrl.trim()) return;
        const url = linkUrl.match(/^https?:\/\//) ? linkUrl : `https://${linkUrl}`;
        const title = linkLabel.trim() || url;

        dispatch({
            type: 'ADD_TOOL',
            payload: {
                id: `tool-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                title,
                url,
                type: 'link',
                category: 'Links',
                createdAt: new Date().toISOString()
            }
        });

        setShowLinkModal(false);
        setLinkUrl('');
        setLinkLabel('');
    };

    const handleDeleteTool = async (tool) => {
        if (!confirm(`Remove ${tool.title}?`)) return;

        if (tool.type === 'file') {
            await deleteAttachment(tool.id);
        }
        dispatch({ type: 'DELETE_TOOL', payload: tool.id });
    };

    const handleOpenTool = async (tool) => {
        if (tool.type === 'link') {
            window.open(tool.url, '_blank');
        } else if (tool.type === 'file') {
            try {
                const attachments = await getAttachments([tool.id]);
                if (attachments && attachments.length > 0) {
                    const dataUrl = attachments[0].dataUrl;
                    if (isImage(tool.fileType) || tool.fileType === 'application/pdf') {
                        window.open(dataUrl, '_blank');
                    } else {
                        // Download
                        const a = document.createElement('a');
                        a.href = dataUrl;
                        a.download = tool.title;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                    }
                } else {
                    alert('File not found in storage.');
                }
            } catch (err) {
                console.error('Failed to open tool:', err);
            }
        }
    };

    const handleAssignProject = (toolId, projectId) => {
        dispatch({
            type: 'UPDATE_TOOL',
            payload: { id: toolId, updates: { projectId: projectId || null } }
        });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Header */}
            <div className="header-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                <div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Wrench size={20} style={{ color: 'var(--accent-cyan)' }} /> Engineering Tools
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>Knowledge base, datasheets, and references</p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                    <input
                        type="search"
                        placeholder="Search resources..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{ minWidth: 250 }}
                    />

                    {/* Add Buttons */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                    />
                    <button className="primary-btn" onClick={() => fileInputRef.current?.click()} disabled={isUploading} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {isUploading ? 'Uploading...' : <><FilePlus size={16} /> Add File</>}
                    </button>
                    <button className="secondary-btn" onClick={() => setShowLinkModal(true)} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <LinkIcon size={16} /> Add Link
                    </button>
                </div>
            </div>

            {/* Layout */}
            <div style={{ display: 'flex', gap: 'var(--space-xl)', flex: 1, minHeight: 0 }}>
                {/* Sidebar */}
                <div style={{ width: 220, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>

                    {/* Global Categories */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px', marginBottom: 4 }}>Resource Types</h4>
                        {globalCategories.map(cat => {
                            const isActive = activeCategory.type === 'global' && activeCategory.id === cat;
                            return (
                                <button
                                    key={`global-${cat}`}
                                    onClick={() => setActiveCategory({ type: 'global', id: cat })}
                                    style={{
                                        textAlign: 'left',
                                        padding: '6px 10px',
                                        borderRadius: 'var(--radius-sm)',
                                        background: isActive ? 'var(--accent-cyan-dim)' : 'transparent',
                                        color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                                        fontSize: '0.85rem',
                                        border: '1px solid transparent',
                                        borderColor: isActive ? 'rgba(93, 110, 78, 0.2)' : 'transparent',
                                        transition: 'all var(--transition-fast)'
                                    }}
                                >
                                    {cat}
                                </button>
                            );
                        })}
                    </div>

                    {/* Project Categories */}
                    {projectCategories.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px', marginBottom: 4 }}>By Project</h4>
                            {projectCategories.map(p => {
                                const isActive = activeCategory.type === 'project' && activeCategory.id === p.id;
                                return (
                                    <button
                                        key={`proj-${p.id}`}
                                        onClick={() => setActiveCategory({ type: 'project', id: p.id })}
                                        style={{
                                            textAlign: 'left',
                                            padding: '6px 10px',
                                            borderRadius: 'var(--radius-sm)',
                                            background: isActive ? 'var(--accent-cyan-dim)' : 'transparent',
                                            color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                                            fontSize: '0.85rem',
                                            border: '1px solid transparent',
                                            borderColor: isActive ? 'rgba(93, 110, 78, 0.2)' : 'transparent',
                                            transition: 'all var(--transition-fast)',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}
                                        title={p.name}
                                    >
                                        <span style={{ marginRight: 6 }}>{p.shortId}</span>
                                        {p.name}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Main Grid */}
                <div style={{ flex: 1, overflowY: 'auto', paddingRight: 'var(--space-sm)' }}>
                    {filteredTools.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: 'var(--space-2xl)', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <BookOpen size={48} style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }} />
                            <h3 style={{ marginBottom: 'var(--space-sm)' }}>No resources found</h3>
                            <p>Upload PDFs, images, or save useful links for future reference.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 'var(--space-md)' }}>
                            {filteredTools.map(tool => {
                                const matchedProject = tool.projectId ? projects.find(p => p.id === tool.projectId) : null;

                                return (
                                    <div key={tool.id} className="tool-card glass-card" style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', position: 'relative' }}>

                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDeleteTool(tool); }}
                                            style={{ position: 'absolute', top: 8, right: 8, zIndex: 10, background: 'var(--bg-card)', border: '1px solid var(--border-glass)', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: 'var(--text-muted)', cursor: 'pointer' }}
                                            title="Delete tool"
                                        >
                                            <X size={14} />
                                        </button>

                                        <div onClick={() => handleOpenTool(tool)} style={{ fontSize: '2rem', textAlign: 'center', padding: 'var(--space-md) 0', cursor: 'pointer', display: 'flex', justifyContent: 'center' }}>
                                            {tool.type === 'link' ? <LinkIcon size={32} /> : getFileIcon(tool.fileType)}
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                            <div onClick={() => handleOpenTool(tool)} style={{ cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={tool.title}>
                                                {tool.title}
                                            </div>

                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span>{tool.category || 'Resource'}</span>
                                                {tool.type === 'file' && <span>{formatFileSize(tool.size)}</span>}
                                                {tool.type === 'link' && <span style={{ maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tool.url}</span>}
                                            </div>

                                            {/* Project Assignment Dropdown */}
                                            <div style={{ marginTop: 'var(--space-xs)', paddingTop: 'var(--space-xs)', borderTop: '1px solid var(--border-glass)' }}>
                                                <select
                                                    className="settings-input"
                                                    style={{ fontSize: '0.7rem', padding: '4px 6px', height: 'auto', background: 'transparent', width: '100%', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}
                                                    value={tool.projectId || ''}
                                                    onChange={e => handleAssignProject(tool.id, e.target.value)}
                                                >
                                                    <option value="">No Project Assigned</option>
                                                    {projects.map(p => (
                                                        <option key={p.id} value={p.id}>{p.shortId} - {p.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Link Modal */}
            {showLinkModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <div className="glass-card" style={{ width: 400, padding: 'var(--space-xl)' }}>
                        <h3 style={{ marginBottom: 'var(--space-lg)' }}>Add Reference Link</h3>

                        <div style={{ marginBottom: 'var(--space-md)' }}>
                            <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: 4, color: 'var(--text-secondary)' }}>URL</label>
                            <input
                                type="url"
                                value={linkUrl}
                                onChange={e => setLinkUrl(e.target.value)}
                                placeholder="https://..."
                                style={{ width: '100%' }}
                                autoFocus
                            />
                        </div>

                        <div style={{ marginBottom: 'var(--space-xl)' }}>
                            <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: 4, color: 'var(--text-secondary)' }}>Title (Optional)</label>
                            <input
                                type="text"
                                value={linkLabel}
                                onChange={e => setLinkLabel(e.target.value)}
                                placeholder="Datasheet for XYZ"
                                style={{ width: '100%' }}
                                onKeyDown={e => e.key === 'Enter' && handleAddLink()}
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-sm)' }}>
                            <button className="secondary-btn" onClick={() => setShowLinkModal(false)}>Cancel</button>
                            <button className="primary-btn" onClick={handleAddLink} disabled={!linkUrl.trim()}>Save Link</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
