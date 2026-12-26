// components/Modal.ts
import { Component } from '../utils/dom';

interface ModalProps {
  isOpen: boolean;
  title?: string;
  children?: string;
  dataAction?: string;
  [key: string]: unknown;
}

export class Modal extends Component<ModalProps, Record<string, unknown>> {
  state = { isOpen: false };

  init() {
    this.state.isOpen = this.props.isOpen;
  }

  render() {
    const { isOpen, title = '', children = '', dataAction = '' } = this.props;
    this.state.isOpen = isOpen;

    if (!this.state.isOpen) {
      return '';
    }

    return `
      <div class="modal-overlay" ${dataAction ? `data-action="${dataAction}"` : ''} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-content">
          <header class="modal-header">
            <h2 id="modal-title" class="modal-title">${title}</h2>
            <button class="modal-close" ${dataAction ? `data-action="${dataAction}"` : ''} aria-label="Close modal">✕</button>
          </header>
          <div class="modal-body">
            ${children}
          </div>
        </div>
      </div>
    `;
  }
}

// Inject modal styles
if (typeof document !== 'undefined' && !document.querySelector('#modal-styles')) {
  const style = document.createElement('style');
  style.id = 'modal-styles';
  style.textContent = `
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-md);
      z-index: var(--z-modal-backdrop);
      animation: fadeIn 0.2s ease;
    }

    .modal-content {
      background: var(--color-bg-elevated);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      max-width: 500px;
      width: 100%;
      max-height: 90vh;
      overflow: hidden;
      animation: slideUp 0.3s ease;
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-md) var(--space-lg);
      border-bottom: 1px solid var(--color-border);
    }

    .modal-title {
      font-size: 1.125rem;
      font-weight: 600;
    }

    .modal-close {
      background: none;
      border: none;
      color: var(--color-text-muted);
      font-size: 1.25rem;
      cursor: pointer;
      padding: var(--space-xs);
      line-height: 1;
      border-radius: var(--radius-sm);
      transition: all var(--transition-fast);
    }

    .modal-close:hover {
      background: var(--color-bg-highlight);
      color: var(--color-text);
    }

    .modal-body {
      padding: var(--space-lg);
      max-height: 60vh;
      overflow-y: auto;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `;
  document.head.appendChild(style);
}
