import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { seedData } from '../data/seedData';

const STORAGE_KEY = 'organizit_v2_state';

// Compute reactive priority for a project
export function computePriority(project, lastVisited) {
    const now = new Date();
    let score = 0;

    // Base category weight
    const catWeights = { 'High-Hanging': 30, 'Low-Hanging': 20, 'Monitoring': 5, 'Handed Over': 0 };
    score += catWeights[project.category] || 10;

    // Staleness: days since last visit
    const lastVisit = lastVisited[project.id];
    if (lastVisit) {
        const daysSinceVisit = Math.floor((now - new Date(lastVisit)) / (1000 * 60 * 60 * 24));
        score += Math.min(daysSinceVisit * 2, 40); // Max 40 points from staleness
    } else {
        score += 25; // Never visited
    }

    // Active blockers (supports both old string format and new array format)
    const blockers = project.blockers;
    if (Array.isArray(blockers)) {
        score += blockers.length * 10;
    } else if (blockers && blockers !== 'None for you unless issues are escalated.') {
        score += 15;
    }

    // Overdue tasks
    const overdueTasks = (project.tasks || []).filter(t => {
        if (t.status === 'done') return false;
        return t.end && new Date(t.end) < now;
    });
    score += overdueTasks.length * 10;

    // Days since last update
    if (project.history && project.history.length > 0) {
        const lastUpdate = new Date(project.history[0].date);
        const daysSinceUpdate = Math.floor((now - lastUpdate) / (1000 * 60 * 60 * 24));
        if (daysSinceUpdate > 30) score += 15;
        else if (daysSinceUpdate > 14) score += 8;
    }

    // Completion nearness (nudge to wrap up)
    const totalTasks = (project.tasks || []).length;
    const doneTasks = (project.tasks || []).filter(t => t.status === 'done').length;
    if (totalTasks > 0) {
        const pct = doneTasks / totalTasks;
        if (pct >= 0.8 && pct < 1) score += 10; // Almost done, wrap it up
    }

    return score;
}

export function getPriorityLabel(score) {
    if (score >= 70) return { label: 'Critical', color: '#ff4757', icon: 'CircleAlert' };
    if (score >= 50) return { label: 'Needs Attention', color: '#ff8c42', icon: 'CircleDot' };
    if (score >= 35) return { label: 'Active', color: '#ffd43b', icon: 'Circle' };
    if (score >= 15) return { label: 'On Track', color: '#00c853', icon: 'CheckCircle2' };
    return { label: 'Dormant', color: '#636e72', icon: 'MinusCircle' };
}

import { defaultCustomPalette } from '../utils/themes';

const defaultSettings = {
    aiEndpoint: '/api/ai/chat/completions',
    aiModel: '',
    aiTemperature: 0.7,
    holidayCountry: 'ZA',
    theme: 'dark',
    customPalette: defaultCustomPalette,
    dateFormat: 'YYYY-MM-DD',
    profession: '',
    dailyQuote: '',
    displayName: '',
    workStart: '08:00',
    workEnd: '17:00',
    photoCategory: 'nature',
    dailyImage: null,
    dailyGreeting: ''
};

function getInitialState() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            // Ensure settings exist
            if (!parsed.settings) parsed.settings = defaultSettings;
            if (!parsed.lastVisited) parsed.lastVisited = {};
            return parsed;
        }
    } catch (e) {
        console.warn('Failed to load state from localStorage:', e);
    }

    return {
        projects: seedData.projects,
        contacts: seedData.contacts,
        tools: [],
        activeProjectId: null,
        lastVisited: {},
        settings: defaultSettings,
        chatHistory: []
    };
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function getNextTaskId(project) {
    const existing = (project.tasks || []).map(t => {
        const parts = t.id.split('-');
        return parseInt(parts[parts.length - 1]) || 0;
    });
    const max = existing.length > 0 ? Math.max(...existing) : 0;
    return `${project.shortId}-${max + 1}`;
}

function reducer(state, action) {
    let newState;

    switch (action.type) {
        case 'ADD_TASK': {
            const { projectId, task } = action.payload;
            newState = {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id === projectId || p.shortId === projectId) {
                        const newTask = {
                            id: getNextTaskId(p),
                            name: task.name,
                            start: task.start || new Date().toISOString().split('T')[0],
                            end: task.end || new Date().toISOString().split('T')[0],
                            status: task.status || 'todo',
                            priority: task.priority || 'M',
                            assignees: task.assignees || [],
                            dependencies: task.dependencies || '',
                            estimate: task.estimate || '',
                            dueDate: task.dueDate || '',
                            subtasks: []
                        };
                        return { ...p, tasks: [...(p.tasks || []), newTask] };
                    }
                    return p;
                })
            };
            break;
        }

        case 'ADD_UPDATE': {
            const { targetId, event, media, urls, date } = action.payload;
            const today = new Date().toISOString().split('T')[0];
            const entry = { date: date || today, event };
            if (media && media.length > 0) entry.media = media;
            if (urls && urls.length > 0) entry.urls = urls;
            newState = {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id === targetId || p.shortId === targetId) {
                        return { ...p, history: [entry, ...(p.history || [])] };
                    }
                    const taskMatch = (p.tasks || []).find(t => t.id === targetId);
                    if (taskMatch) {
                        return { ...p, history: [entry, ...(p.history || [])] };
                    }
                    return p;
                })
            };
            break;
        }

        case 'EDIT_UPDATE': {
            const { projectId, updateIndex, fields } = action.payload;
            newState = {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id === projectId || p.shortId === projectId) {
                        const history = [...(p.history || [])];
                        if (history[updateIndex]) {
                            history[updateIndex] = { ...history[updateIndex], ...fields };
                        }
                        return { ...p, history };
                    }
                    return p;
                })
            };
            break;
        }

        case 'SET_STATUS': {
            const { targetId, fields } = action.payload;
            newState = {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id === targetId || p.shortId === targetId) {
                        return { ...p, ...fields };
                    }
                    // Check tasks
                    return {
                        ...p,
                        tasks: (p.tasks || []).map(t => {
                            if (t.id === targetId) {
                                return { ...t, ...fields };
                            }
                            return t;
                        })
                    };
                })
            };
            break;
        }

        case 'MARK_DONE': {
            const { taskId } = action.payload;
            newState = {
                ...state,
                projects: state.projects.map(p => ({
                    ...p,
                    tasks: (p.tasks || []).map(t =>
                        t.id === taskId ? { ...t, status: 'done' } : t
                    )
                }))
            };
            break;
        }

        case 'ADD_CONTACT': {
            const { contact } = action.payload;
            const existing = state.contacts.find(c => c.name.toLowerCase() === contact.name.toLowerCase());
            if (existing) {
                newState = {
                    ...state,
                    contacts: state.contacts.map(c =>
                        c.id === existing.id ? { ...c, ...contact } : c
                    )
                };
            } else {
                newState = {
                    ...state,
                    contacts: [...state.contacts, { ...contact, id: `contact-${generateId()}` }]
                };
            }
            break;
        }

        case 'UPDATE_CONTACT': {
            const { contactId, fields } = action.payload;
            newState = {
                ...state,
                contacts: state.contacts.map(c =>
                    c.id === contactId ? { ...c, ...fields } : c
                )
            };
            break;
        }

        case 'ADD_PROJECT': {
            const { name, category } = action.payload;
            const shortIds = state.projects.map(p => parseInt(p.shortId.replace('P', '')) || 0);
            const nextNum = Math.max(...shortIds) + 1;
            const newProject = {
                id: `proj-${generateId()}`,
                shortId: `P${nextNum}`,
                name,
                category: category || 'Low-Hanging',
                status: 'Newly created.',
                nextSteps: 'Define initial tasks and milestones.',
                blockers: [],
                peopleIds: [],
                history: [{ date: new Date().toISOString().split('T')[0], event: 'Project created.' }],
                deadline: null,
                tasks: []
            };
            newState = {
                ...state,
                projects: [...state.projects, newProject]
            };
            break;
        }

        case 'DELETE_TASK': {
            const { taskId } = action.payload;
            newState = {
                ...state,
                projects: state.projects.map(p => ({
                    ...p,
                    tasks: (p.tasks || []).filter(t => t.id !== taskId)
                }))
            };
            break;
        }

        case 'VISIT_PROJECT': {
            newState = {
                ...state,
                activeProjectId: action.payload.projectId,
                lastVisited: {
                    ...state.lastVisited,
                    [action.payload.projectId]: new Date().toISOString()
                }
            };
            break;
        }

        case 'SET_ACTIVE_PROJECT': {
            newState = {
                ...state,
                activeProjectId: action.payload.projectId
            };
            break;
        }

        case 'UPDATE_PROJECT': {
            const { projectId, fields } = action.payload;
            newState = {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id === projectId || p.shortId === projectId) {
                        return { ...p, ...fields };
                    }
                    return p;
                })
            };
            break;
        }

        case 'UPDATE_SETTINGS': {
            newState = {
                ...state,
                settings: { ...state.settings, ...action.payload }
            };
            break;
        }

        case 'ADD_BLOCKER': {
            const { projectId, text } = action.payload;
            newState = {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id === projectId || p.shortId === projectId) {
                        const currentBlockers = Array.isArray(p.blockers) ? p.blockers
                            : (p.blockers && p.blockers !== 'None for you unless issues are escalated.') ? [{ id: `blk-legacy`, text: p.blockers, createdAt: new Date().toISOString() }]
                                : [];
                        return {
                            ...p,
                            blockers: [...currentBlockers, { id: `blk-${Date.now()}`, text, createdAt: new Date().toISOString() }]
                        };
                    }
                    return p;
                })
            };
            break;
        }

        case 'UPDATE_BLOCKER': {
            const { projectId, blockerId, text } = action.payload;
            newState = {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id === projectId || p.shortId === projectId) {
                        const blockers = Array.isArray(p.blockers) ? p.blockers : [];
                        return {
                            ...p,
                            blockers: blockers.map(b => b.id === blockerId ? { ...b, text } : b)
                        };
                    }
                    return p;
                })
            };
            break;
        }

        case 'DELETE_BLOCKER': {
            const { projectId, blockerId } = action.payload;
            newState = {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id === projectId || p.shortId === projectId) {
                        const blockers = Array.isArray(p.blockers) ? p.blockers : [];
                        return {
                            ...p,
                            blockers: blockers.filter(b => b.id !== blockerId)
                        };
                    }
                    return p;
                })
            };
            break;
        }

        case 'ADD_CHAT_MESSAGE': {
            newState = {
                ...state,
                chatHistory: [...(state.chatHistory || []), action.payload]
            };
            break;
        }

        case 'ADD_TOOL': {
            newState = {
                ...state,
                tools: [action.payload, ...(state.tools || [])]
            };
            break;
        }

        case 'UPDATE_TOOL': {
            const { id, updates } = action.payload;
            newState = {
                ...state,
                tools: (state.tools || []).map(t => t.id === id ? { ...t, ...updates } : t)
            };
            break;
        }

        case 'DELETE_TOOL': {
            newState = {
                ...state,
                tools: (state.tools || []).filter(t => t.id !== action.payload)
            };
            break;
        }

        default:
            return state;
    }

    // Persist
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    } catch (e) {
        console.warn('Failed to save state:', e);
    }

    return newState;
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, null, getInitialState);

    // Apply theme & font size to document root
    useEffect(() => {
        const theme = state.settings?.theme || 'dark';
        document.documentElement.setAttribute('data-theme', theme);

        const fontSize = state.settings?.fontSize || 14;
        document.documentElement.style.fontSize = `${fontSize}px`;
    }, [state.settings?.theme, state.settings?.fontSize]);

    return (
        <AppContext.Provider value={{ state, dispatch }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (!context) throw new Error('useApp must be used within AppProvider');
    return context;
}

export function useProjects() {
    const { state } = useApp();
    return state.projects;
}

export function useContacts() {
    const { state } = useApp();
    return state.contacts;
}

export function useSettings() {
    const { state } = useApp();
    return state.settings;
}
