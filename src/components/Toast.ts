// components/Toast.ts
import { Component } from '../utils/dom';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
  onClose?: () => void;
  [key: string]: unknown;
}

export class Toast extends Component<ToastProps, Record<string, unknown>> {
  private timeoutId: number | null = null;
  private toastElement: HTMLElement | null = null;

  init() {
    this.startTimer();
  }

  private startTimer() {
    const duration = this.props.duration ?? 3000;
    this.timeoutId = window.setTimeout(() => this.destroy(), duration);
  }

  destroy() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    // Properly remove the toast element
    if (this.toastElement && this.toastElement.parentNode) {
      this.toastElement.parentNode.removeChild(this.toastElement);
    }
    this.toastElement = null;
    // Call parent destroy to clean up event listeners
    super.destroy();
  }

  mount(container: HTMLElement) {
    // Override mount to append instead of replace
    const html = this.render();
    console.log('[Toast] mount called, html:', html.substring(0, 100));
    if (typeof html === 'string') {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = html;
      this.toastElement = wrapper.firstElementChild as HTMLElement;
      if (this.toastElement) {
        container.appendChild(this.toastElement);
        // Use the base class element for event binding
        this.element = this.toastElement;
        this.bindEvents(this.toastElement);
        this.mounted = true;
        console.log('[Toast] mounted successfully, element:', this.toastElement);
      }
    }
    return this.toastElement;
  }

  render() {
    const { message, type = 'info' } = this.props;
    const icons = {
      success: '✅',
      error: '❌',
      info: 'ℹ️',
      warning: '⚠️',
    };

    const colors = {
      success: 'var(--color-success)',
      error: 'var(--color-error)',
      info: 'var(--color-info)',
      warning: 'var(--color-warning)',
    };

    return `
      <div class="toast toast--${type}" role="alert" aria-live="polite"
           style="--toast-color: ${colors[type]};">
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${this.escapeHtml(message)}</span>
        <button class="toast-close" aria-label="Dismiss">✕</button>
      </div>
    `;
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Inject toast styles
if (typeof document !== 'undefined' && !document.querySelector('#toast-styles')) {
  const style = document.createElement('style');
  style.id = 'toast-styles';
  style.textContent = `
    .toast {
      position: fixed;
      bottom: var(--space-lg);
      right: var(--space-lg);
      display: flex;
      align-items: center;
      gap: var(--space-sm);
      padding: var(--space-md) var(--space-lg);
      background: var(--color-bg-elevated);
      border: 1px solid var(--color-border);
      border-left: 4px solid var(--toast-color);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      z-index: var(--z-tooltip);
      animation: slideIn 0.3s ease;
      max-width: 400px;
    }

    .toast-icon {
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .toast-message {
      flex: 1;
      font-size: 0.9375rem;
      line-height: 1.4;
    }

    .toast-close {
      background: none;
      border: none;
      color: var(--color-text-muted);
      cursor: pointer;
      padding: var(--space-xs);
      line-height: 1;
      border-radius: var(--radius-sm);
      transition: all var(--transition-fast);
      flex-shrink: 0;
    }

    .toast-close:hover {
      background: var(--color-bg-highlight);
      color: var(--color-text);
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateX(100px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    /* Stack multiple toasts */
    .toast + .toast {
      bottom: calc(var(--space-lg) + 70px);
    }
  `;
  document.head.appendChild(style);
}
