// components/Button.ts
import { Component } from '../utils/dom';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  children?: string;
  'aria-label'?: string;
  dataAction?: string;
  dataTodoId?: string;
  dataToastMessage?: string;
  dataToastType?: string;
  [key: string]: unknown;
}

export class Button extends Component<ButtonProps, Record<string, unknown>> {
  static defaultProps: Partial<ButtonProps> = {
    variant: 'primary',
    size: 'md',
    disabled: false,
    type: 'button',
  };

  render() {
    const {
      variant = 'primary',
      size = 'md',
      disabled = false,
      type = 'button',
      children = '',
      dataAction = '',
      dataTodoId = '',
      dataToastMessage = '',
      dataToastType = '',
      ...props
    } = this.props;
    const className = `btn btn--${variant} btn--${size} ${disabled ? 'btn--disabled' : ''}`;

    const attrs: string[] = [
      `class="${className}"`,
      `type="${type}"`,
      disabled ? 'disabled aria-disabled="true"' : '',
      props['aria-label'] ? `aria-label="${props['aria-label']}"` : '',
      dataAction ? `data-action="${dataAction}"` : '',
      dataTodoId ? `data-todo-id="${dataTodoId}"` : '',
      dataToastMessage ? `data-toast-message="${dataToastMessage}"` : '',
      dataToastType ? `data-toast-type="${dataToastType}"` : '',
    ].filter(Boolean);

    return `
      <button ${attrs.join(' ')}>
        ${children}
      </button>
    `;
  }
}

// Add button styles to main.css via injection
if (typeof document !== 'undefined' && !document.querySelector('#button-styles')) {
  const style = document.createElement('style');
  style.id = 'button-styles';
  style.textContent = `
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-xs);
      font-family: inherit;
      font-weight: 500;
      border: none;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all var(--transition-fast);
      text-decoration: none;
      white-space: nowrap;
    }

    .btn:focus-visible {
      outline: 2px solid var(--color-border-focus);
      outline-offset: 2px;
    }

    .btn:disabled,
    .btn--disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* Variants */
    .btn--primary {
      background: var(--color-primary);
      color: white;
    }
    .btn--primary:hover:not(:disabled) {
      background: var(--color-primary-hover);
    }
    .btn--primary:active:not(:disabled) {
      transform: scale(0.98);
    }

    .btn--secondary {
      background: var(--color-bg-highlight);
      color: var(--color-text);
      border: 1px solid var(--color-border);
    }
    .btn--secondary:hover:not(:disabled) {
      background: var(--color-border);
    }

    .btn--ghost {
      background: transparent;
      color: var(--color-text);
    }
    .btn--ghost:hover:not(:disabled) {
      background: var(--color-bg-highlight);
    }

    .btn--danger {
      background: var(--color-error);
      color: white;
    }
    .btn--danger:hover:not(:disabled) {
      background: #c0392b;
    }

    /* Sizes */
    .btn--sm {
      padding: var(--space-xs) var(--space-sm);
      font-size: 0.875rem;
    }
    .btn--md {
      padding: var(--space-sm) var(--space-md);
      font-size: 1rem;
    }
    .btn--lg {
      padding: var(--space-md) var(--space-xl);
      font-size: 1.125rem;
    }
  `;
  document.head.appendChild(style);
}
