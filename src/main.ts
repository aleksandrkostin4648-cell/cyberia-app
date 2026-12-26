// main.ts - Application entry point
import { createApp } from './app';
import './styles/main.css';

// Initialize app when DOM is ready

// Guard to prevent double initialization
let appInitialized = false;

function initApp() {
  if (appInitialized) {
    return;
  }

  const appContainer = document.getElementById('app');
  if (!appContainer) {
    setTimeout(initApp, 10);
    return;
  }

  // Check if app is already rendered
  if (appContainer.innerHTML.length > 0) {
    return;
  }

  appInitialized = true;
  createApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// Export for testing
export { createApp };
