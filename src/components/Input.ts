// components/Input.ts
import { Component } from '../utils/dom';

interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  'aria-label'?: string;
  'aria-describedby'?: string;
  name?: string;
  dataAction?: string;
  onChange?: (e: Event) => void;
  [key: string]: unknown;
}

export class Input extends Component<InputProps, Record<string, unknown>> {
  state = { value: '' };

  init() {
    this.state.value = this.props.value || '';
  }

  render() {
    const {
      type = 'text',
      placeholder = '',
      disabled = false,
      required = false,
      autoFocus = false,
      name = '',
      dataAction = '',
      ...props
    } = this.props;

    return `
      <input
        type="${type}"
        class="input"
        placeholder="${placeholder}"
        value="${this.escapeHtml(this.state.value)}"
        ${disabled ? 'disabled aria-disabled="true"' : ''}
        ${required ? 'required' : ''}
        ${autoFocus ? 'autoFocus' : ''}
        ${name ? `name="${name}"` : ''}
        ${dataAction ? `data-action="${dataAction}"` : ''}
        ${props['aria-label'] ? `aria-label="${props['aria-label']}"` : ''}
        ${props['aria-describedby'] ? `aria-describedby="${props['aria-describedby']}"` : ''}
      />
    `;
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Inject input styles
if (typeof document !== 'undefined' && !document.querySelector('#input-styles')) {
  const style = document.createElement('style');
  style.id = 'input-styles';
  style.textContent = `
    .input {
      width: 100%;
      padding: var(--space-sm) var(--space-md);
      font-family: inherit;
      font-size: 1rem;
      color: var(--color-text);
      background: var(--color-bg);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);
    }

    .input:focus {
      outline: none;
      border-color: var(--color-border-focus);
      box-shadow: 0 0 0 3px rgba(233, 69, 96, 0.2);
    }

    .input:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      background: var(--color-bg-highlight);
    }

    .input::placeholder {
      color: var(--color-text-muted);
    }

    .input:invalid:not(:placeholder-shown) {
      border-color: var(--color-error);
    }
  `;
  document.head.appendChild(style);
}
