// components/Card.ts
import { Component } from '../utils/dom';

interface CardProps {
  children?: string;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  '@click'?: string;
  [key: string]: unknown;
}

export class Card extends Component<CardProps, Record<string, unknown>> {
  render() {
    const { children = '', className = '', padding = 'md', ...props } = this.props;
    const paddingClass = padding !== 'none' ? `p-${padding}` : '';

    return `
      <div
        class="card ${className} ${paddingClass}"
        style="background: var(--color-bg-elevated); border-radius: var(--radius-lg); border: 1px solid var(--color-border);"
        @click=${props['@click'] || ''}
      >
        ${children}
      </div>
    `;
  }
}
