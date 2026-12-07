export const adderModule = {
  id: 'adder',
  label: 'Toy Adder',

  render(container, store) {
    const { value, updatedAt } = store.derived;
    const stamp = updatedAt
      ? `Last update: ${new Date(updatedAt).toLocaleString()}`
      : 'No updates recorded yet';

    container.innerHTML = `
      <div class="card">
        <div class="muted center">Remote Cloud State</div>
        <div class="big-value">${value}</div>
        <div class="muted center">${stamp}</div>
      </div>

      <form id="adder-form" class="card">
        <label for="delta-input">Add value (positive or negative)</label>
        <input id="delta-input" type="number" step="any" inputmode="decimal" value="1" required />

        <div class="row">
          <button type="submit" class="primary" ${store.busy ? 'disabled' : ''}>+ Add & Save</button>
          <button type="button" id="refresh-btn" class="secondary" ${store.busy ? 'disabled' : ''}>Refresh</button>
        </div>

        <div class="row">
          <button type="button" id="reset-btn" class="danger" ${store.busy ? 'disabled' : ''}>Reset to 0</button>
        </div>
      </form>
    `;

    container.querySelector('#adder-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const delta = parseFloat(container.querySelector('#delta-input').value);
      if (Number.isFinite(delta)) {
        store.dispatch({ type: 'ADD', delta });
      }
    });

    container.querySelector('#refresh-btn').addEventListener('click', () => {
      store.syncFromRemote();
    });

    container.querySelector('#reset-btn').addEventListener('click', () => {
      if (confirm('Reset cloud state to 0?')) {
        store.dispatch({ type: 'RESET' });
      }
    });
  }
};