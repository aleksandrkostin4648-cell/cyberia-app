// main.ts - Application entry point
import './styles/main.css';
import { createApp } from './app';

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => createApp());
} else {
  createApp();
}

// Export for testing
export { createApp };