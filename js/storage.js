const CREDS_KEY = 'ekf_fitness_gist_creds';
const GIST_FILENAME = 'state.json';
const API_VERSION = '2026-03-10';

export const storage = {
  getCredentials() {
    try {
      return JSON.parse(localStorage.getItem(CREDS_KEY)) || { gistId: '', token: '' };
    } catch {
      return { gistId: '', token: '' };
    }
  },

  setCredentials({ gistId, token }) {
    const clean = { gistId: gistId.trim(), token: token.trim() };
    localStorage.setItem(CREDS_KEY, JSON.stringify(clean));
    return clean;
  },

  isConfigured() {
    const { gistId, token } = this.getCredentials();
    return Boolean(gistId && token);
  },

  async load() {
    const { gistId, token } = this.getCredentials();
    if (!gistId || !token) throw new Error('Missing Gist ID or Token');

    const url = `https://api.github.com/gists/${encodeURIComponent(gistId)}?_t=${Date.now()}`;
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${token}`,
        'X-GitHub-Api-Version': API_VERSION
      }
    });

    if (!res.ok) throw new Error(`Gist load failed (${res.status})`);
    const data = await res.json();
    const file = data.files?.[GIST_FILENAME];
    if (!file) throw new Error(`File "${GIST_FILENAME}" not found in Gist`);

    return JSON.parse(file.content);
  },

  async save(state) {
    const { gistId, token } = this.getCredentials();
    if (!gistId || !token) throw new Error('Missing Gist ID or Token');

    const url = `https://api.github.com/gists/${encodeURIComponent(gistId)}`;
    const res = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${token}`,
        'X-GitHub-Api-Version': API_VERSION,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        files: {
          [GIST_FILENAME]: { content: JSON.stringify(state, null, 2) }
        }
      })
    });

    if (!res.ok) throw new Error(`Gist save failed (${res.status})`);
    return state;
  }
};