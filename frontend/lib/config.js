const DEFAULT_PORT = 9000;

// Initial backend URL preference order:
// 1) NEXT_PUBLIC_BACKEND_URL (build-time)
// 2) previously detected URL saved in localStorage
// 3) hostname with default port
let BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || (typeof window !== 'undefined' ? (localStorage.getItem('BACKEND_URL') || `${window.location.protocol}//${window.location.hostname}:${DEFAULT_PORT}`) : `http://localhost:${DEFAULT_PORT}`);

// Try to detect a running backend at ports 9000..9010 in the background
async function detectBackend() {
	if (typeof window === 'undefined') return BACKEND_URL;

	const host = window.location.hostname;
	const timeoutMs = 1200;

	for (let port = DEFAULT_PORT; port <= DEFAULT_PORT + 10; port++) {
		const url = `${window.location.protocol}//${host}:${port}`;
		try {
			const controller = new AbortController();
			const id = setTimeout(() => controller.abort(), timeoutMs);
			const res = await fetch(`${url}/token-debug`, { method: 'GET', mode: 'cors', signal: controller.signal });
			clearTimeout(id);
			if (res && res.ok) {
				localStorage.setItem('BACKEND_URL', url);
				BACKEND_URL = url;
				return url;
			}
		} catch (e) {
			// ignore and try next port
		}
	}

	return BACKEND_URL;
}

if (typeof window !== 'undefined') detectBackend();

export { BACKEND_URL, detectBackend };