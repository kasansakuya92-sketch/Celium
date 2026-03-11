import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Calendar from './pages/Calendar';
import Gantt from './pages/Gantt';
import Tasks from './pages/Tasks';
import Contacts from './pages/Contacts';
import Settings from './pages/Settings';
import Tools from './pages/Tools';
import CommandBar from './components/CommandBar';
import {
    LayoutDashboard,
    Folder,
    Calendar as CalendarIcon,
    BarChartHorizontal,
    CheckSquare,
    Users,
    Wrench,
    Settings as SettingsIcon,
    ChevronLeft,
    ChevronRight,
    Camera,
    RefreshCw
} from 'lucide-react';
import { useApp } from './context/AppContext';
import { THEMES } from './utils/themes';
import { fetchRandomPhoto } from './utils/unsplash';

export default function App() {
    const { state, dispatch } = useApp();
    const [collapsed, setCollapsed] = useState(false);
    const [isLoadingImage, setIsLoadingImage] = useState(false);

    // Compute dynamic theme variables
    const activeTheme = state.settings?.theme || 'dark';
    const isCustom = activeTheme === 'custom';
    const palette = isCustom
        ? (state.settings?.customPalette || THEMES.dark)
        : (THEMES[activeTheme] || THEMES.dark);

    useEffect(() => {
        const root = document.documentElement;
        Object.entries(palette).forEach(([key, value]) => {
            root.style.setProperty(key, value);
        });

        // Also apply the global font size
        root.style.fontSize = `${state.settings?.fontSize || 14}px`;
    }, [palette, state.settings?.fontSize]);

    // --- Unsplash wallpaper fetch ---
    useEffect(() => {
        const today = new Date().toISOString().split('T')[0];
        if (state.settings?.dailyImage?.fetchedDate === today) return;
        loadImage();
    }, [state.settings?.photoCategory]);

    async function loadImage() {
        if (isLoadingImage) return;
        setIsLoadingImage(true);
        try {
            const photo = await fetchRandomPhoto(state.settings?.photoCategory || 'nature');
            dispatch({ type: 'UPDATE_SETTINGS', payload: { dailyImage: photo } });
        } catch (err) { console.error('Failed to fetch image:', err); }
        finally { setIsLoadingImage(false); }
    }

    const hasWallpaper = !!state.settings?.dailyImage?.url;

    return (
        <>
            {/* Fixed full-viewport wallpaper background */}
            {hasWallpaper && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 0,
                    backgroundImage: `url(${state.settings.dailyImage.url})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                }} />
            )}
            {hasWallpaper && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 0,
                    background: 'rgba(0,0,0,0.55)',
                    pointerEvents: 'none'
                }} />
            )}
            {/* Unsplash credit badge */}
            {hasWallpaper && (
                <div style={{
                    position: 'fixed', bottom: 52, right: 12, zIndex: 9999,
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(6px)',
                    borderRadius: 'var(--radius-sm)', padding: '4px 10px'
                }}>
                    <Camera size={12} style={{ color: 'rgba(255,255,255,0.6)' }} />
                    <a
                        href={state.settings.dailyImage.photographerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}
                    >
                        {state.settings.dailyImage.photographer} · Unsplash
                    </a>
                    <button
                        onClick={loadImage}
                        disabled={isLoadingImage}
                        style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', padding: 0, display: 'flex' }}
                        title="New photo"
                    >
                        <RefreshCw size={12} style={isLoadingImage ? { animation: 'rotate 2s linear infinite' } : {}} />
                    </button>
                </div>
            )}

            <div className={`app-layout ${collapsed ? 'sidebar-collapsed' : ''}`} style={{ position: 'relative', zIndex: 1 }}>
                <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
                    <div className="sidebar-header">
                        <div className="sidebar-logo">
                            {collapsed ? 'C' : <img src="/celium_logo.png" alt="Celium Logo" style={{ height: 28, width: 'auto' }} />}
                        </div>
                        {!collapsed && <div className="sidebar-subtitle">Project Diary v2</div>}
                    </div>
                    <nav className="sidebar-nav">
                        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Dashboard">
                            <span className="nav-icon"><LayoutDashboard size={18} /></span>
                            <span className="nav-label">Dashboard</span>
                        </NavLink>
                        <NavLink to="/projects" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Projects">
                            <span className="nav-icon"><Folder size={18} /></span>
                            <span className="nav-label">Projects</span>
                        </NavLink>
                        <NavLink to="/calendar" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Calendar">
                            <span className="nav-icon"><CalendarIcon size={18} /></span>
                            <span className="nav-label">Calendar</span>
                        </NavLink>
                        <NavLink to="/gantt" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Gantt Chart">
                            <span className="nav-icon"><BarChartHorizontal size={18} /></span>
                            <span className="nav-label">Gantt Chart</span>
                        </NavLink>
                        <NavLink to="/tasks" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Tasks">
                            <span className="nav-icon"><CheckSquare size={18} /></span>
                            <span className="nav-label">Tasks</span>
                        </NavLink>
                        <NavLink to="/contacts" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Contacts">
                            <span className="nav-icon"><Users size={18} /></span>
                            <span className="nav-label">Contacts</span>
                        </NavLink>
                        <NavLink to="/tools" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Tools">
                            <span className="nav-icon"><Wrench size={18} /></span>
                            <span className="nav-label">Tools</span>
                        </NavLink>
                        <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Settings">
                            <span className="nav-icon"><SettingsIcon size={18} /></span>
                            <span className="nav-label">Settings</span>
                        </NavLink>
                    </nav>
                    <button
                        className="sidebar-toggle"
                        onClick={() => setCollapsed(!collapsed)}
                        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                    </button>
                </aside>
                <main className="main-content">
                    <div className="page-container">
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/projects" element={<Projects />} />
                            <Route path="/calendar" element={<Calendar />} />
                            <Route path="/gantt" element={<Gantt />} />
                            <Route path="/tasks" element={<Tasks />} />
                            <Route path="/contacts" element={<Contacts />} />
                            <Route path="/tools" element={<Tools />} />
                            <Route path="/settings" element={<Settings />} />
                        </Routes>
                    </div>
                    <CommandBar />
                </main>
            </div>
        </>
    );
}
