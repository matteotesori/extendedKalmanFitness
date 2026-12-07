export function createStore({ storage, engine }) {
  const listeners = new Set();

  const store = {
    state: engine.defaultState(),
    derived: engine.compute(engine.defaultState()),
    busy: false,
    status: { text: 'Not synced', kind: '' },
    activeTab: storage.isConfigured() ? 'adder' : 'settings',

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    notify() {
      listeners.forEach((fn) => fn(store));
    },

    setTab(tabId) {
      store.activeTab = tabId;
      store.notify();
    },

    getCredentials() {
      return storage.getCredentials();
    },

    async saveCredentials(creds) {
      storage.setCredentials(creds);
      await store.syncFromRemote();
    },

    async syncFromRemote() {
      if (store.busy) return;
      if (!storage.isConfigured()) {
        store.status = { text: 'Configure Gist', kind: 'err' };
        store.notify();
        return;
      }
      store.busy = true;
      store.status = { text: 'Syncing...', kind: 'busy' };
      store.notify();

      try {
        store.state = await storage.load();
        store.derived = engine.compute(store.state);
        store.status = { text: 'Synced', kind: 'ok' };
      } catch (err) {
        store.status = { text: err.message, kind: 'err' };
      } finally {
        store.busy = false;
        store.notify();
      }
    },

    async dispatch(action) {
      if (store.busy) return;
      if (!storage.isConfigured()) {
        store.status = { text: 'Configure Gist first', kind: 'err' };
        store.notify();
        return;
      }

      store.busy = true;
      store.status = { text: 'Saving...', kind: 'busy' };
      store.notify();

      try {
        // Fetch latest remote state before applying delta (cross-device safety)
        const base = action.type === 'RESET'
          ? engine.defaultState()
          : await storage.load();

        const next = engine.reduce(base, action);
        await storage.save(next);

        store.state = next;
        store.derived = engine.compute(next);
        store.status = { text: 'Saved', kind: 'ok' };
      } catch (err) {
        store.status = { text: err.message, kind: 'err' };
      } finally {
        store.busy = false;
        store.notify();
      }
    }
  };

  return store;
}