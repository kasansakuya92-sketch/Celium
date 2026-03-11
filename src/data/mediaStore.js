// mediaStore.js — IndexedDB-backed media storage for update attachments
// This works in both browser and Electron, and avoids localStorage size limits.

const DB_NAME = 'organizit_media';
const DB_VERSION = 1;
const STORE_NAME = 'attachments';

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

/**
 * Save a file to IndexedDB.
 * @param {string} id - Unique attachment ID
 * @param {File} file - The File object from input
 * @returns {Promise<{id, name, type, size, dataUrl}>} Stored attachment metadata
 */
export async function saveAttachment(id, file) {
    const dataUrl = await fileToDataUrl(file);
    const record = {
        id,
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl,
        createdAt: new Date().toISOString()
    };

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(record);
        tx.oncomplete = () => resolve(record);
        tx.onerror = () => reject(tx.error);
    });
}

/**
 * Get an attachment by ID.
 * @param {string} id
 * @returns {Promise<{id, name, type, size, dataUrl} | null>}
 */
export async function getAttachment(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const request = tx.objectStore(STORE_NAME).get(id);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
    });
}

/**
 * Get multiple attachments by IDs.
 * @param {string[]} ids
 * @returns {Promise<Array>}
 */
export async function getAttachments(ids) {
    const results = await Promise.all(ids.map(id => getAttachment(id)));
    return results.filter(Boolean);
}

/**
 * Delete an attachment by ID.
 * @param {string} id
 */
export async function deleteAttachment(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

/**
 * Get a human-readable file size string.
 */
export function formatFileSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Check if a MIME type is an image.
 */
export function isImage(type) {
    return type && type.startsWith('image/');
}

/**
 * Check if a MIME type is a video.
 */
export function isVideo(type) {
    return type && type.startsWith('video/');
}

/**
 * Get an emoji icon for a given file type.
 */
export function getFileIcon(type) {
    if (!type) return '📄';
    if (type.startsWith('image/')) return '🖼️';
    if (type.startsWith('video/')) return '🎥';
    if (type.startsWith('audio/')) return '🎵';
    if (type.includes('pdf')) return '📕';
    if (type.includes('spreadsheet') || type.includes('excel') || type.includes('csv')) return '📊';
    if (type.includes('presentation') || type.includes('powerpoint')) return '🖥️';
    if (type.includes('word') || type.includes('document')) return '📘';
    if (type.includes('zip') || type.includes('compressed')) return '🗜️';
    if (type.includes('text/') || type.includes('json') || type.includes('javascript') || type.includes('html')) return '📝';
    return '📄';
}
