// main.ts - Application entry point
import { createApp } from './app';
import './styles/main.css';

// Initialize app when DOM is ready
console.log('[main.ts] Module loaded, document.readyState:', document.readyState);

// Guard to prevent double initialization
let appInitialized = false;

function initApp() {
  if (appInitialized) {
    console.log('[main.ts] App already initialized, skipping');
    return;
  }

  console.log('[main.ts] initApp called, looking for #app');
  const appContainer = document.getElementById('app');
  console.log('[main.ts] #app element:', appContainer);
  console.log('[main.ts] #app element tagName:', appContainer?.tagName);
  console.log('[main.ts] #app element id:', appContainer?.id);
  console.log('[main.ts] #app element innerHTML length:', appContainer?.innerHTML?.length);
  if (!appContainer) {
    console.log('[main.ts] #app not found, waiting...');
    setTimeout(initApp, 10);
    return;
  }

  // Check if app is already rendered
  if (appContainer.innerHTML.length > 0) {
    console.log('[main.ts] App already rendered, skipping');
    return;
  }

  console.log('[main.ts] #app found, calling createApp()');
  appInitialized = true;
  createApp();
}

if (document.readyState === 'loading') {
  console.log('[main.ts] Adding DOMContentLoaded listener');
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  console.log('[main.ts] Document already ready, calling initApp()');
  initApp();
}

// Export for testing
export { createApp };
