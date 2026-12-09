export async function api(path, options = {}) {
  let response;
  try {
    const headers = new Headers(options.headers);
    headers.set('X-NearDo-Request', '1');
    response = await fetch(path, { ...options, headers, credentials: 'include' });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }
  if (response.status === 204) return null;
  let body;
  try { body = await response.json(); } catch {
    const error = new Error('The server returned an unexpected response. Check the backend and try again.');
    error.status = response.status;
    throw error;
  }
  if (!response.ok) {
    const error = new Error(body.error || 'Request failed. Please try again.');
    error.status = response.status;
    throw error;
  }
  return body;
}

export function jsonRequest(method, body) {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}
