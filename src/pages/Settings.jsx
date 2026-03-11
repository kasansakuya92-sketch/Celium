import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bot, Hourglass, Plug, Calendar as CalendarIcon, Palette, Save, Search, Sparkles, User } from 'lucide-react';
import { defaultCustomPalette } from '../utils/themes';

const COUNTRIES = [
    { code: 'ZA', name: 'South Africa' },
    { code: 'US', name: 'United States' },
    { code: 'GB', name: 'United Kingdom' },
    { code: 'DE', name: 'Germany' },
    { code: 'FR', name: 'France' },
    { code: 'AE', name: 'UAE' },
    { code: 'IN', name: 'India' },
    { code: 'AU', name: 'Australia' },
    { code: 'CA', name: 'Canada' },
    { code: 'NL', name: 'Netherlands' }
];

export default function Settings() {
    const { state, dispatch } = useApp();
    const { settings } = state;
    const [testStatus, setTestStatus] = useState(null); // null | 'loading' | 'success' | 'error'
    const [testResult, setTestResult] = useState('');
    const [testRawRequest, setTestRawRequest] = useState('');
    const [testRawResponse, setTestRawResponse] = useState('');

    const [aiThemePrompt, setAiThemePrompt] = useState('');
    const [isGeneratingTheme, setIsGeneratingTheme] = useState(false);

    function update(key, value) {
        dispatch({ type: 'UPDATE_SETTINGS', payload: { [key]: value } });
    }

    function updateCustomColor(cssVar, hexValue) {
        const currentPalette = settings.customPalette || defaultCustomPalette;
        const newPalette = { ...currentPalette, [cssVar]: hexValue };
        update('customPalette', newPalette);
        update('theme', 'custom');
    }

    function clearData() {
        if (confirm('Are you sure? This will reset all data to the original seed.')) {
            localStorage.removeItem('organizit_v2_state');
            window.location.reload();
        }
    }

    async function testConnection() {
        setTestStatus('loading');
        setTestResult('');
        setTestRawRequest('');
        setTestRawResponse('');

        const endpoint = settings.aiEndpoint || '/api/ai/chat/completions';

        const requestBody = {
            model: settings.aiModel || '',
            messages: [
                { role: "system", content: "You are a helpful assistant. Respond in one short sentence." },
                { role: "user", content: "Say hello and confirm you are working." }
            ],
            temperature: 0.7,
            max_tokens: 100,
            stream: false
        };

        setTestRawRequest(JSON.stringify(requestBody, null, 2));

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer lm-studio'
                },
                body: JSON.stringify(requestBody)
            });

            const rawText = await response.text();
            setTestRawResponse(rawText);

            if (!response.ok) {
                setTestStatus('error');
                setTestResult(`HTTP ${response.status}: ${rawText}`);
                return;
            }

            let data;
            try {
                data = JSON.parse(rawText);
            } catch (e) {
                setTestStatus('error');
                setTestResult(`Response is not JSON: ${rawText.substring(0, 200)}`);
                return;
            }

            const reply = data.choices?.[0]?.message?.content;
            if (reply) {
                setTestStatus('success');
                setTestResult(`AI responded: "${reply}"`);
            } else {
                setTestStatus('error');
                setTestResult(`Unexpected response structure: ${JSON.stringify(data).substring(0, 300)}`);
            }
        } catch (err) {
            setTestStatus('error');
            setTestRawResponse(err.message);
            if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
                setTestResult(`Cannot connect to ${endpoint}. Is LM Studio running with the server started?`);
            } else {
                setTestResult(`Error: ${err.message}`);
            }
        }
    }

    async function generateAITheme() {
        if (!aiThemePrompt.trim()) return;
        setIsGeneratingTheme(true);

        const endpoint = settings.aiEndpoint || '/api/ai/chat/completions';
        const requestBody = {
            model: settings.aiModel || '',
            messages: [
                {
                    role: "system",
                    content: "You are an expert UI/UX designer. You must only output a raw JSON object containing exactly 5 hex color codes based on the user's prompt. The keys must exactly be: '--bg-primary', '--bg-secondary', '--bg-card', '--text-primary', '--accent-cyan'. Do not wrap the JSON in backticks or markdown."
                },
                {
                    role: "user",
                    content: `Generate a color palette for: "${aiThemePrompt}"`
                }
            ],
            temperature: 0.8,
            max_tokens: 150,
            stream: false
        };

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer lm-studio'
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) throw new Error('Failed to generate theme.');

            const rawText = await response.text();
            const data = JSON.parse(rawText);
            const content = data.choices?.[0]?.message?.content || "";

            // Attempt to parse out JSON if the model still returns markdown blocks
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            const jsonText = jsonMatch ? jsonMatch[0] : content;
            const newPalette = JSON.parse(jsonText);

            // Double check keys exist before applying
            const requiredKeys = ['--bg-primary', '--bg-secondary', '--bg-card', '--text-primary', '--accent-cyan'];
            const isValid = requiredKeys.every(k => typeof newPalette[k] === 'string' && newPalette[k].startsWith('#'));

            if (isValid) {
                update('customPalette', newPalette);
                update('theme', 'custom');
                setAiThemePrompt('');
            } else {
                console.error('Invalid AI Theme format:', newPalette);
                alert("The AI generated an invalid color format. Try a different prompt.");
            }

        } catch (err) {
            console.error(err);
            alert("Failed to connect to the AI model or parse the response.");
        } finally {
            setIsGeneratingTheme(false);
        }
    }

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1 className="page-title">Settings</h1>
                <p className="page-subtitle">Configure your Celium experience</p>
            </div>

            {/* AI Configuration */}
            <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
                <div className="settings-group">
                    <div className="settings-group-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Bot size={18} /> AI Assistant</div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Endpoint URL</div>
                            <div className="settings-desc">Local LLM server address (e.g. LM Studio)</div>
                        </div>
                        <input
                            className="settings-input"
                            type="text"
                            value={settings.aiEndpoint || ''}
                            onChange={e => update('aiEndpoint', e.target.value)}
                            placeholder="/api/ai/chat/completions"
                        />
                    </div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Model Identifier</div>
                            <div className="settings-desc">Exact model identifier from LM Studio (check loaded model name)</div>
                        </div>
                        <input
                            className="settings-input"
                            type="text"
                            value={settings.aiModel || ''}
                            onChange={e => update('aiModel', e.target.value)}
                            placeholder="e.g. lmstudio-community/Meta-Llama-3.1-8B-Instruct-GGUF"
                        />
                    </div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Profession / Interests</div>
                            <div className="settings-desc">Used by AI to personalize your dashboard quotes</div>
                        </div>
                        <input
                            className="settings-input"
                            type="text"
                            value={settings.profession || ''}
                            onChange={e => update('profession', e.target.value)}
                            placeholder="e.g. Senior Software Engineer"
                        />
                    </div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Temperature</div>
                            <div className="settings-desc">Creativity level (0 = precise, 1 = creative)</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={settings.aiTemperature || 0.7}
                                onChange={e => update('aiTemperature', parseFloat(e.target.value))}
                                style={{ width: 160, background: 'transparent', border: 'none', padding: 0 }}
                            />
                            <span style={{ color: 'var(--accent-cyan)', fontWeight: 600, minWidth: 30 }}>{settings.aiTemperature || 0.7}</span>
                        </div>
                    </div>

                    {/* Test Connection Button */}
                    <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--space-md)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div className="settings-label">Test Connection</div>
                                <div className="settings-desc">Send a test message to verify your AI endpoint is working</div>
                            </div>
                            <button
                                className="command-btn"
                                onClick={testConnection}
                                disabled={testStatus === 'loading'}
                                style={{
                                    background: testStatus === 'success' ? 'var(--accent-emerald-dim)' : testStatus === 'error' ? 'var(--accent-red-dim)' : 'var(--accent-cyan-dim)',
                                    color: testStatus === 'success' ? 'var(--accent-emerald)' : testStatus === 'error' ? 'var(--accent-red)' : 'var(--accent-cyan)',
                                    minWidth: 140,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                                }}
                            >
                                {testStatus === 'loading' ? <><Hourglass size={16} /> Testing...</> : <><Plug size={16} /> Test Connection</>}
                            </button>
                        </div>

                        {/* Test Result */}
                        {testResult && (
                            <div style={{
                                padding: 'var(--space-md)',
                                background: testStatus === 'success' ? 'var(--accent-emerald-dim)' : 'var(--accent-red-dim)',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.82rem',
                                borderLeft: `3px solid ${testStatus === 'success' ? 'var(--accent-emerald)' : 'var(--accent-red)'}`
                            }}>
                                {testResult}
                            </div>
                        )}

                        {/* Raw Request/Response Debug */}
                        {testRawRequest && (
                            <details style={{ fontSize: '0.75rem' }}>
                                <summary style={{ cursor: 'pointer', color: 'var(--text-muted)', marginBottom: 'var(--space-sm)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <Search size={14} /> Debug: Request & Response
                                </summary>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                                    <div>
                                        <div style={{ color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: 4 }}>Request Body:</div>
                                        <pre style={{ background: 'var(--bg-primary)', padding: 'var(--space-sm)', borderRadius: 'var(--radius-sm)', overflow: 'auto', maxHeight: 200, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                                            {testRawRequest}
                                        </pre>
                                    </div>
                                    {testRawResponse && (
                                        <div>
                                            <div style={{ color: 'var(--accent-amber)', fontWeight: 600, marginBottom: 4 }}>Response:</div>
                                            <pre style={{ background: 'var(--bg-primary)', padding: 'var(--space-sm)', borderRadius: 'var(--radius-sm)', overflow: 'auto', maxHeight: 200, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                                                {testRawResponse}
                                            </pre>
                                        </div>
                                    )}
                                </div>
                            </details>
                        )}
                    </div>
                </div>
            </div>

            {/* Calendar */}
            <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
                <div className="settings-group">
                    <div className="settings-group-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><CalendarIcon size={18} /> Calendar</div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Holiday Country</div>
                            <div className="settings-desc">Public holidays will be shown from this country</div>
                        </div>
                        <select
                            className="settings-input"
                            value={settings.holidayCountry || 'ZA'}
                            onChange={e => update('holidayCountry', e.target.value)}
                        >
                            {COUNTRIES.map(c => (
                                <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Personalization */}
            <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
                <div className="settings-group">
                    <div className="settings-group-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><User size={18} /> Personalization</div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Display Name</div>
                            <div className="settings-desc">Used in dashboard greetings</div>
                        </div>
                        <input
                            className="settings-input"
                            type="text"
                            value={settings.displayName || ''}
                            onChange={e => update('displayName', e.target.value)}
                            placeholder="e.g. Thabo"
                        />
                    </div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Work Hours</div>
                            <div className="settings-desc">Greetings adapt to your schedule</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <input
                                type="time"
                                value={settings.workStart || '08:00'}
                                onChange={e => update('workStart', e.target.value)}
                                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: '4px 8px' }}
                            />
                            <span style={{ color: 'var(--text-muted)' }}>to</span>
                            <input
                                type="time"
                                value={settings.workEnd || '17:00'}
                                onChange={e => update('workEnd', e.target.value)}
                                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: '4px 8px' }}
                            />
                        </div>
                    </div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Photo Category</div>
                            <div className="settings-desc">Daily hero image style on your dashboard</div>
                        </div>
                        <select
                            className="settings-input"
                            value={settings.photoCategory || 'nature'}
                            onChange={e => update('photoCategory', e.target.value)}
                        >
                            <option value="nature">Nature</option>
                            <option value="beaches">Beaches</option>
                            <option value="mountains">Mountains</option>
                            <option value="castles">Castles</option>
                            <option value="architecture">Architecture</option>
                            <option value="space">Space</option>
                            <option value="cityscapes">Cityscapes</option>
                            <option value="abstract">Abstract</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Display */}
            <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
                <div className="settings-group">
                    <div className="settings-group-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Palette size={18} /> Display</div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Theme</div>
                            <div className="settings-desc">Visual theme for the application</div>
                        </div>
                        <select
                            className="settings-input"
                            value={settings.theme || 'dark'}
                            onChange={e => update('theme', e.target.value)}
                        >
                            <option value="dark">Dark</option>
                            <option value="light">Light</option>
                            <option value="ocean">Ocean</option>
                            <option value="midnight">Midnight</option>
                            <option value="forest">Forest</option>
                            <option value="custom">Custom JSON/AI</option>
                        </select>
                    </div>

                    {settings.theme === 'custom' && (
                        <div className="settings-row" style={{ marginTop: 'var(--space-md)', flexDirection: 'column', alignItems: 'stretch' }}>
                            <div style={{ marginBottom: 'var(--space-md)' }}>
                                <div className="settings-label">Custom Palette</div>
                                <div className="settings-desc">Pick exact colors for your bespoke theme, or ask the AI to generate one.</div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-md)', background: 'rgba(0,0,0,0.1)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)' }}>
                                {['--bg-primary', '--bg-secondary', '--bg-card', '--text-primary', '--accent-cyan'].map(cssVar => (
                                    <div key={cssVar} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                        <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{cssVar}</label>
                                        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                            <input
                                                type="color"
                                                value={(settings.customPalette || defaultCustomPalette)[cssVar].substring(0, 7)}
                                                onChange={e => updateCustomColor(cssVar, e.target.value)}
                                                style={{ width: 36, height: 36, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}
                                            />
                                            <input
                                                className="settings-input"
                                                type="text"
                                                value={(settings.customPalette || defaultCustomPalette)[cssVar]}
                                                onChange={e => updateCustomColor(cssVar, e.target.value)}
                                                style={{ flex: 1, fontFamily: 'monospace', fontSize: '0.8rem' }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ marginTop: 'var(--space-md)', display: 'flex', gap: 'var(--space-sm)' }}>
                                <input
                                    className="settings-input"
                                    type="text"
                                    value={aiThemePrompt}
                                    onChange={e => setAiThemePrompt(e.target.value)}
                                    placeholder="e.g. A cyberpunk 2077 neon city with dark alleys and hot pink accents"
                                    style={{ flex: 1 }}
                                />
                                <button
                                    className="command-btn"
                                    onClick={generateAITheme}
                                    disabled={isGeneratingTheme || !aiThemePrompt.trim()}
                                    style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--accent-purple-dim)', color: 'var(--accent-purple)' }}
                                >
                                    {isGeneratingTheme ? <Hourglass size={16} /> : <Sparkles size={16} />}
                                    Ask AI
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="settings-row" style={{ marginTop: 'var(--space-md)' }}>
                        <div>
                            <div className="settings-label">UI Font Size</div>
                            <div className="settings-desc">Scale the entire application ({settings.fontSize || 14}px base)</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <input
                                type="range"
                                min="10"
                                max="20"
                                step="1"
                                value={settings.fontSize || 14}
                                onChange={e => update('fontSize', parseInt(e.target.value))}
                                style={{ width: '120px' }}
                            />
                            <button
                                className="control-btn"
                                onClick={() => update('fontSize', 14)}
                                style={{ fontSize: '0.65rem' }}
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Data */}
            <div className="glass-card">
                <div className="settings-group">
                    <div className="settings-group-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Save size={18} /> Data</div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Reset All Data</div>
                            <div className="settings-desc">Clear localStorage and reload with seed data</div>
                        </div>
                        <button
                            className="command-btn"
                            style={{ background: 'var(--accent-red-dim)', color: 'var(--accent-red)' }}
                            onClick={clearData}
                        >
                            Reset Data
                        </button>
                    </div>

                    <div className="settings-row">
                        <div>
                            <div className="settings-label">Storage Used</div>
                            <div className="settings-desc">Approximate localStorage usage</div>
                        </div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                            {(JSON.stringify(state).length / 1024).toFixed(1)} KB
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
