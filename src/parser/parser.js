// Command Parser for Organizit chat CLI
// Grammar: verb [selectors] - "text" [fields]

export function parseCommand(input) {
    const result = {
        verb: null,
        selector: null,
        selectorType: null, // 'project' or 'task'
        text: null,
        fields: {}
    };

    const trimmed = input.trim();
    if (!trimmed) return { error: 'Empty command' };

    // Tokenize, respecting quoted strings
    const tokens = tokenize(trimmed);
    if (tokens.length === 0) return { error: 'Empty command' };

    let i = 0;

    // Parse verb
    const verbToken = tokens[i].toLowerCase();
    const verbMap = {
        'h': 'HELP',
        'help': 'HELP',
        't': 'ADD_TASK',
        'u': 'ADD_UPDATE',
        'c': 'ADD_CONTACT',
        'x': 'MARK_DONE',
        's': 'SET_STATUS',
        'update': 'SET_STATUS'
    };

    if (!verbMap[verbToken]) {
        return { error: `Unknown verb "${tokens[i]}". Use: t, u, c, x, s, or update` };
    }
    result.verb = verbMap[verbToken];
    i++;

    // Parse remaining tokens
    while (i < tokens.length) {
        const token = tokens[i];

        // Project selector: #P1
        if (token.startsWith('#')) {
            result.selector = token.substring(1).toUpperCase();
            result.selectorType = 'project';
            i++;
            continue;
        }

        // Task selector: t:P1-1
        if (token.startsWith('t:') || token.startsWith('T:')) {
            result.selector = token.substring(2).toUpperCase();
            result.selectorType = 'task';
            i++;
            continue;
        }

        // Text after hyphen: - "some text" or - some text until next field
        if (token === '-') {
            i++;
            if (i < tokens.length) {
                // Collect text until we hit a field marker
                let textParts = [];
                while (i < tokens.length && !tokens[i].startsWith('!') && !tokens[i].startsWith('^') && !tokens[i].startsWith('>') && !tokens[i].startsWith('@')) {
                    textParts.push(tokens[i]);
                    i++;
                }
                result.text = textParts.join(' ');
            }
            continue;
        }

        // Priority field: !priority H or !H
        if (token === '!priority' || token === '!H' || token === '!M' || token === '!L') {
            if (token.length === 2) {
                result.fields.priority = token[1].toUpperCase();
            } else {
                i++;
                if (i < tokens.length) result.fields.priority = tokens[i].toUpperCase();
            }
            i++;
            continue;
        }

        // Status field: !status doing
        if (token === '!status') {
            i++;
            if (i < tokens.length) result.fields.status = tokens[i].toLowerCase();
            i++;
            continue;
        }

        // Due date: !dueDate 2025-12-31
        if (token === '!dueDate' || token === '!duedate') {
            i++;
            if (i < tokens.length) result.fields.dueDate = tokens[i];
            i++;
            continue;
        }

        // Role (contacts): !role "Lead"
        if (token === '!role') {
            i++;
            if (i < tokens.length) result.fields.role = tokens[i];
            i++;
            continue;
        }

        // Company (contacts): !company "Internal"
        if (token === '!company') {
            i++;
            if (i < tokens.length) result.fields.company = tokens[i];
            i++;
            continue;
        }

        // Phone (contacts)
        if (token === '!phone') {
            i++;
            if (i < tokens.length) result.fields.phone = tokens[i];
            i++;
            continue;
        }

        // Email (contacts)
        if (token === '!email') {
            i++;
            if (i < tokens.length) result.fields.email = tokens[i];
            i++;
            continue;
        }

        // Tags (contacts)
        if (token === '!tags') {
            i++;
            if (i < tokens.length) result.fields.tags = tokens[i].split(',').map(t => t.trim());
            i++;
            continue;
        }

        // Estimate: ^2d, ^4h
        if (token.startsWith('^')) {
            result.fields.estimate = token.substring(1);
            i++;
            continue;
        }

        // Dependencies: >P1-2
        if (token.startsWith('>')) {
            result.fields.dependencies = token.substring(1);
            i++;
            continue;
        }

        // Assignee: @Name
        if (token.startsWith('@')) {
            if (!result.fields.assignees) result.fields.assignees = [];
            result.fields.assignees.push(token.substring(1));
            i++;
            continue;
        }

        // Unknown token, skip
        i++;
    }

    return result;
}

function tokenize(input) {
    const tokens = [];
    let i = 0;

    while (i < input.length) {
        // Skip whitespace
        if (input[i] === ' ' || input[i] === '\t') {
            i++;
            continue;
        }

        // Quoted string
        if (input[i] === '"') {
            i++; // skip opening quote
            let str = '';
            while (i < input.length && input[i] !== '"') {
                str += input[i];
                i++;
            }
            i++; // skip closing quote
            tokens.push(str);
            continue;
        }

        // Regular token
        let token = '';
        while (i < input.length && input[i] !== ' ' && input[i] !== '\t') {
            if (input[i] === '"') break; // start of quote
            token += input[i];
            i++;
        }
        if (token) tokens.push(token);
    }

    return tokens;
}

// Execute a parsed command against the dispatch function
export function executeCommand(parsed, dispatch, state) {
    if (parsed.error) return { success: false, message: parsed.error };

    switch (parsed.verb) {
        case 'HELP':
            return {
                success: true,
                message: `Available CLI Commands:
• help (or h) — show this message
• t #P1 - "task name" !priority H !status doing !dueDate 2025-12-31 @Assignee ^2d >P1-2 — add task
• u #P1 - "update text" — add update
• x t:P1-1 — mark done
• s #P1 !status "On Hold" — set status
• c - "Name" !role "Role" !company "Inc" !phone "123" !email "a@b.c" !tags "tag1, tag2" — add/edit contact`
            };

        case 'ADD_TASK': {
            // Need a project selector
            let projectId = parsed.selector;
            if (!projectId && state.activeProjectId) {
                const activeProj = state.projects.find(p => p.id === state.activeProjectId);
                if (activeProj) projectId = activeProj.shortId;
            }
            if (!projectId) return { success: false, message: 'No project selected. Use #P1 to specify.' };
            if (!parsed.text) return { success: false, message: 'Task name required. Use - "task name"' };

            dispatch({
                type: 'ADD_TASK',
                payload: {
                    projectId,
                    task: {
                        name: parsed.text,
                        priority: parsed.fields.priority || 'M',
                        status: parsed.fields.status || 'todo',
                        assignees: parsed.fields.assignees || [],
                        estimate: parsed.fields.estimate || '',
                        dependencies: parsed.fields.dependencies || '',
                        dueDate: parsed.fields.dueDate || ''
                    }
                }
            });
            return { success: true, message: `Task "${parsed.text}" added to ${projectId}` };
        }

        case 'ADD_UPDATE': {
            let targetId = parsed.selector;
            if (!targetId && state.activeProjectId) {
                const activeProj = state.projects.find(p => p.id === state.activeProjectId);
                if (activeProj) targetId = activeProj.shortId;
            }
            if (!targetId) return { success: false, message: 'No target selected.' };
            if (!parsed.text) return { success: false, message: 'Update text required.' };

            dispatch({
                type: 'ADD_UPDATE',
                payload: { targetId, event: parsed.text }
            });
            return { success: true, message: `Update added to ${targetId}` };
        }

        case 'ADD_CONTACT': {
            if (!parsed.text) return { success: false, message: 'Contact name required.' };
            dispatch({
                type: 'ADD_CONTACT',
                payload: {
                    contact: {
                        name: parsed.text,
                        role: parsed.fields.role || '',
                        company: parsed.fields.company || '',
                        phone: parsed.fields.phone || null,
                        email: parsed.fields.email || null,
                        tags: parsed.fields.tags || []
                    }
                }
            });
            return { success: true, message: `Contact "${parsed.text}" added/updated` };
        }

        case 'MARK_DONE': {
            if (!parsed.selector) return { success: false, message: 'Task selector required. Use t:P1-1' };
            dispatch({
                type: 'MARK_DONE',
                payload: { taskId: parsed.selector }
            });
            return { success: true, message: `Task ${parsed.selector} marked as done` };
        }

        case 'SET_STATUS': {
            let targetId = parsed.selector;
            if (!targetId && state.activeProjectId) {
                const activeProj = state.projects.find(p => p.id === state.activeProjectId);
                if (activeProj) targetId = activeProj.shortId;
            }
            if (!targetId) return { success: false, message: 'No target selected.' };

            dispatch({
                type: 'SET_STATUS',
                payload: { targetId, fields: parsed.fields }
            });
            return { success: true, message: `Updated ${targetId}` };
        }

        default:
            return { success: false, message: 'Unknown command' };
    }
}
