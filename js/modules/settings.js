export const settingsModule = {
  id: 'settings',
  label: 'Settings',

  render(container, store) {
    const creds = store.getCredentials();

    container.innerHTML = `
      <form id="creds-form" class="card">
        <p class="muted">
          Saved strictly in this browser's localStorage. Never committed to GitHub.
        </p>

        <label for="gist-id">Private Gist ID</label>
        <input id="gist-id" type="text" value="${creds.gistId}" placeholder="e.g. a1b2c3d4e5f6..." required />

        <label for="gist-token">GitHub Personal Access Token (gist scope only)</label>
        <input id="gist-token" type="password" value="${creds.token}" placeholder="ghp_..." required />

        <div class="row">
          <button type="submit" class="primary" ${store.busy ? 'disabled' : ''}>Save & Test Sync</button>
        </div>
      </form>
    `;

    container.querySelector('#creds-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      await store.saveCredentials({
        gistId: container.querySelector('#gist-id').value,
        token: container.querySelector('#gist-token').value
      });
      if (store.status.kind === 'ok') {
        store.setTab('adder');
      }
    });
  }
};