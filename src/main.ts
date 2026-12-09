// main.ts - Application entry point
import { createApp } from './app';
import './styles/main.css';

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => createApp());
} else {
  createApp();
}

// Export for testing
export { createApp };
