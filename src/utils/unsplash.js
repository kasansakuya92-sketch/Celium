const UNSPLASH_ACCESS_KEY = 'OV0UJAH7w6naH0MryioogD-4hfXb9IEJD8sFxrVaGRY';

export async function fetchRandomPhoto(category = 'nature') {
    const url = `https://api.unsplash.com/photos/random?query=${encodeURIComponent(category)}&orientation=landscape&client_id=${UNSPLASH_ACCESS_KEY}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error(`Unsplash API error: ${response.status}`);

    const data = await response.json();
    return {
        url: data.urls?.full || data.urls?.regular,
        photographer: data.user?.name || 'Unknown',
        photographerUrl: data.user?.links?.html || '',
        fetchedDate: new Date().toISOString().split('T')[0]
    };
}
