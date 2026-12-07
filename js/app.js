import { storage } from './storage.js';
import { engine } from './engine.js';
import { createStore } from './store.js';
import { adderModule } from './modules/adder.js';
import { settingsModule } from './modules/settings.js';

// Plug-and-play module registry: add/swap tabs here
const MODULES = [adderModule, settingsModule];

const store = createStore({ storage, engine });
const tabBar = document.getElementById('tab-bar');
const appRoot = document.getElementById('app-root');
const badge = document.getElementById('status-badge');

function render() {
  badge.textContent = store.status.text;
  badge.className = `badge ${store.status.kind}`;

  tabBar.innerHTML = MODULES.map((m) => `
    <button class="tab-btn ${m.id === store.activeTab ? 'active' : ''}" data-tab="${m.id}">
      ${m.label}
    </button>
  `).join('');

  tabBar.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => store.setTab(btn.dataset.tab));
  });

  const active = MODULES.find((m) => m.id === store.activeTab) || MODULES[0];
  active.render(appRoot, store);
}

store.subscribe(render);
render();
store.syncFromRemote();