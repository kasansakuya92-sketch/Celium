import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Mail, Smartphone, Edit2 } from 'lucide-react';

export default function Contacts() {
    const { state, dispatch } = useApp();
    const { contacts, projects } = state;
    const [search, setSearch] = useState('');
    const [filterCompany, setFilterCompany] = useState('all');
    const [selectedId, setSelectedId] = useState(null);
    const [editForm, setEditForm] = useState(null);

    function handleSaveContact(e) {
        e.preventDefault();
        if (!editForm.name) return;

        const contactData = {
            name: editForm.name,
            role: editForm.role || '',
            company: editForm.company || '',
            phone: editForm.phone || null,
            email: editForm.email || null,
            tags: editForm.tags ? editForm.tags.split(',').map(t => t.trim()).filter(Boolean) : []
        };

        if (editForm.id) {
            dispatch({ type: 'UPDATE_CONTACT', payload: { contactId: editForm.id, fields: contactData } });
        } else {
            dispatch({ type: 'ADD_CONTACT', payload: { contact: contactData } });
        }
        setEditForm(null);
    }

    const companies = useMemo(() => {
        const set = new Set(contacts.map(c => c.company).filter(Boolean));
        return [...set].sort();
    }, [contacts]);

    const filtered = useMemo(() => {
        return contacts.filter(c => {
            if (filterCompany !== 'all' && c.company !== filterCompany) return false;
            if (search) {
                const q = search.toLowerCase();
                return c.name.toLowerCase().includes(q) || (c.role || '').toLowerCase().includes(q) || (c.tags || []).some(t => t.toLowerCase().includes(q));
            }
            return true;
        });
    }, [contacts, search, filterCompany]);

    const selectedContact = contacts.find(c => c.id === selectedId);
    const linkedProjects = useMemo(() => {
        if (!selectedId) return [];
        return projects.filter(p => (p.peopleIds || []).includes(selectedId));
    }, [selectedId, projects]);

    return (
        <div className="fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 className="page-title">Contacts</h1>
                    <p className="page-subtitle">{contacts.length} contacts</p>
                </div>
                <button
                    onClick={() => setEditForm({ name: '', role: '', company: '', phone: '', email: '', tags: '' })}
                    style={{
                        padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'var(--accent-cyan)',
                        color: 'var(--bg-primary)', fontWeight: 600, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6
                    }}
                >
                    <Plus size={16} /> Add Contact
                </button>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                <input
                    type="text"
                    placeholder="Search contacts..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={{ flex: 1, maxWidth: 300 }}
                />
                <select value={filterCompany} onChange={e => setFilterCompany(e.target.value)} style={{ width: 200 }}>
                    <option value="all">All Companies</option>
                    {companies.map(c => (<option key={c} value={c}>{c}</option>))}
                </select>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-xl)' }}>
                {/* Contact Grid */}
                <div style={{ flex: 1 }}>
                    <div className="grid-2 stagger-children">
                        {filtered.map(c => (
                            <div
                                key={c.id}
                                className={`glass-card glass-card-sm contact-card`}
                                style={{
                                    cursor: 'pointer',
                                    borderColor: selectedId === c.id ? 'var(--accent-cyan)' : undefined,
                                    boxShadow: selectedId === c.id ? 'var(--shadow-glow-cyan)' : undefined
                                }}
                                onClick={() => setSelectedId(c.id)}
                            >
                                <div className="contact-avatar">
                                    {c.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="contact-info">
                                    <h3>{c.name}</h3>
                                    <div className="contact-role">{c.role}</div>
                                    <div className="contact-company">{c.company}</div>
                                    {(c.tags || []).length > 0 && (
                                        <div className="contact-tags">
                                            {c.tags.map((t, i) => (<span key={i} className="contact-tag">{t}</span>))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Detail Panel */}
                {selectedContact && (
                    <div className="glass-card" style={{ width: 320, flexShrink: 0, alignSelf: 'flex-start', position: 'sticky', top: 'var(--space-xl)' }}>
                        <div style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
                            <div className="contact-avatar" style={{ width: 64, height: 64, fontSize: '1.5rem', margin: '0 auto', marginBottom: 'var(--space-md)' }}>
                                {selectedContact.name.charAt(0).toUpperCase()}
                            </div>
                            <h3 style={{ fontSize: '1.1rem' }}>{selectedContact.name}</h3>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{selectedContact.role}</div>
                            <div style={{ color: 'var(--accent-cyan)', fontSize: '0.78rem' }}>{selectedContact.company}</div>
                        </div>

                        {/* Contact Details */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', fontSize: '0.82rem' }}>
                            {selectedContact.email && (
                                <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                                    <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                                    <span>{selectedContact.email}</span>
                                </div>
                            )}
                            {selectedContact.phone && (
                                <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                                    <Smartphone size={14} style={{ color: 'var(--text-muted)' }} />
                                    <span>{selectedContact.phone}</span>
                                </div>
                            )}
                        </div>

                        {/* Tags */}
                        {(selectedContact.tags || []).length > 0 && (
                            <div style={{ marginTop: 'var(--space-md)' }}>
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 'var(--space-xs)', textTransform: 'uppercase' }}>Tags</div>
                                <div className="contact-tags">
                                    {selectedContact.tags.map((t, i) => (<span key={i} className="contact-tag">{t}</span>))}
                                </div>
                            </div>
                        )}

                        {/* Linked Projects */}
                        {linkedProjects.length > 0 && (
                            <div style={{ marginTop: 'var(--space-md)' }}>
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 'var(--space-xs)', textTransform: 'uppercase' }}>Linked Projects</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                    {linkedProjects.map(p => (
                                        <div key={p.id} style={{ fontSize: '0.78rem', display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                                            <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>{p.shortId}</span>
                                            <span>{p.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div style={{ marginTop: 'var(--space-xl)', textAlign: 'center' }}>
                            <button
                                onClick={() => setEditForm({
                                    id: selectedContact.id,
                                    name: selectedContact.name,
                                    role: selectedContact.role || '',
                                    company: selectedContact.company || '',
                                    phone: selectedContact.phone || '',
                                    email: selectedContact.email || '',
                                    tags: (selectedContact.tags || []).join(', ')
                                })}
                                style={{
                                    padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-primary)',
                                    color: 'var(--text-primary)', border: '1px solid var(--border-glass)', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6, margin: '0 auto'
                                }}
                            >
                                <Edit2 size={14} /> Edit Contact
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {editForm && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div className="glass-card" style={{ width: 400, maxWidth: '90%', padding: 'var(--space-xl)' }}>
                        <h2 style={{ marginBottom: 'var(--space-lg)', fontSize: '1.2rem' }}>
                            {editForm.id ? 'Edit Contact' : 'Add Contact'}
                        </h2>
                        <form onSubmit={handleSaveContact} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Name *</label>
                                <input type="text" required value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                            </div>
                            <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Role</label>
                                    <input type="text" value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Company</label>
                                    <input type="text" value={editForm.company} onChange={e => setEditForm({ ...editForm, company: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Email</label>
                                    <input type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Phone</label>
                                    <input type="text" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Tags (comma separated)</label>
                                <input type="text" value={editForm.tags} onChange={e => setEditForm({ ...editForm, tags: e.target.value })} placeholder="e.g. VIP, Frontend, Vendor" style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-sm)', marginTop: 'var(--space-md)' }}>
                                <button type="button" onClick={() => setEditForm(null)} style={{ padding: '8px 16px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', color: 'var(--text-primary)', cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" style={{ padding: '8px 16px', borderRadius: 'var(--radius-sm)', background: 'var(--accent-cyan)', border: 'none', color: 'var(--bg-primary)', fontWeight: 600, cursor: 'pointer' }}>Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
