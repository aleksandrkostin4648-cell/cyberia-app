// dom.ts - Lightweight reactive DOM library with proper event handling
export type VNode = string | HTMLElement | Text | VNode[];
export type ComponentProps = Record<string, unknown>;
export type ComponentState = Record<string, unknown>;

export abstract class Component<
  P extends ComponentProps = ComponentProps,
  S extends ComponentState = ComponentState,
> {
  props: P;
  state: S = {} as S;
  protected element: HTMLElement | null = null;
  protected mounted = false;
  private eventListeners: Map<string, EventListener> = new Map();
  private boundHandlers: Map<string, EventListener> = new Map();

  // Index signature for dynamic method access
  [key: string]: unknown;

  constructor(props: P = {} as P) {
    this.props = props;
    // Don't call init() here - derived class state isn't initialized yet
    // Derived classes should call this.initialize() after construction
  }

  abstract render(): string | VNode;

  protected setState(partial: Partial<S>) {
    this.state = { ...this.state, ...partial };
    if (this.mounted && this.element) {
      this.update();
    }
  }

  protected init?(): void;

  // Call this after construction to initialize
  initialize() {
    this.init?.();
  }

  private update() {
    if (!this.element) {
      return;
    }
    const newHtml = this.render();
    if (typeof newHtml === 'string') {
      this.element.innerHTML = newHtml;
      this.bindEvents(this.element);
    }
  }

  mount(container: HTMLElement) {
    const html = this.render();
    if (typeof html === 'string') {
      container.innerHTML = html;
      this.element = container.firstElementChild as HTMLElement;
      if (this.element) {
        this.bindEvents(this.element);
        this.mounted = true;
      }
    }
    return this.element;
  }

  protected bindEvents(root: HTMLElement) {
    // Clean up old listeners
    this.eventListeners.forEach((listener, key) => {
      const parts = key.split('::');
      const event = parts[0];
      const selector = parts[2]; // key format: eventType::action::selector
      root.querySelectorAll(selector).forEach(el => {
        el.removeEventListener(event, listener);
      });
    });
    this.eventListeners.clear();

    // Bind click events from data-action attributes
    const clickElements = root.querySelectorAll('[data-action]');
    clickElements.forEach(el => {
      const action = el.getAttribute('data-action');
      const eventTypeAttr = el.getAttribute('data-event') || 'click';

      // Parse event type and check for .stop modifier
      const [eventType, modifier] = eventTypeAttr.split('.');
      const stopPropagation = modifier === 'stop';

      if (action && typeof (this as Record<string, unknown>)[action] === 'function') {
        // Create a stable bound handler
        const handlerKey = `${action}`;
        let handler = this.boundHandlers.get(handlerKey);
        if (!handler) {
          handler = (e: Event) => {
            if (stopPropagation) {
              e.stopPropagation();
            }
            ((this as Record<string, unknown>)[action] as Function)(e);
          };
          this.boundHandlers.set(handlerKey, handler);
        }
        el.addEventListener(eventType, handler);
        const selector = this.getSelector(el);
        this.eventListeners.set(`${eventType}::${action}::${selector}`, handler);
      }
    });

    // Also bind elements with data-event but no data-action (for stopPropagation only)
    const eventOnlyElements = root.querySelectorAll('[data-event]:not([data-action])');
    eventOnlyElements.forEach(el => {
      const eventTypeAttr = el.getAttribute('data-event');
      if (!eventTypeAttr) {
        return;
      }
      const [eventType, modifier] = eventTypeAttr.split('.');
      const stopPropagation = modifier === 'stop';

      if (stopPropagation) {
        const handler = (e: Event) => {
          e.stopPropagation();
        };
        el.addEventListener(eventType, handler);
        const selector = this.getSelector(el);
        this.eventListeners.set(`${eventType}::event-only::${selector}`, handler);
      }
    });

    // Bind form submit handlers
    const forms = root.querySelectorAll('[data-submit]');
    forms.forEach(form => {
      const submitAction = form.getAttribute('data-submit');
      const eventTypeAttr = form.getAttribute('data-event') || 'submit';
      const [eventType, modifier] = eventTypeAttr.split('.');
      const stopPropagation = modifier === 'stop';

      if (submitAction && typeof (this as Record<string, unknown>)[submitAction] === 'function') {
        const handlerKey = `submit:${submitAction}`;
        let handler = this.boundHandlers.get(handlerKey);
        if (!handler) {
          handler = (e: Event) => {
            e.preventDefault();
            if (stopPropagation) {
              e.stopPropagation();
            }
            ((this as Record<string, unknown>)[submitAction] as Function)(e);
          };
          this.boundHandlers.set(handlerKey, handler);
        }
        form.addEventListener('submit', handler);
        const selector = this.getSelector(form);
        this.eventListeners.set(`submit::${submitAction}::${selector}`, handler);
      }
    });

    // Bind input change handlers
    const inputs = root.querySelectorAll('[data-input]');
    inputs.forEach(input => {
      const inputAction = input.getAttribute('data-input');
      if (inputAction && typeof (this as Record<string, unknown>)[inputAction] === 'function') {
        const handlerKey = `input:${inputAction}`;
        let handler = this.boundHandlers.get(handlerKey);
        if (!handler) {
          handler = (e: Event) => ((this as Record<string, unknown>)[inputAction] as Function)(e);
          this.boundHandlers.set(handlerKey, handler);
        }
        input.addEventListener('input', handler);
        const selector = this.getSelector(input);
        this.eventListeners.set(`input::${inputAction}::${selector}`, handler);
      }
    });

    // Bind checkbox change handlers
    const checkboxes = root.querySelectorAll('[data-change]');
    checkboxes.forEach(checkbox => {
      const changeAction = checkbox.getAttribute('data-change');
      if (changeAction && typeof (this as Record<string, unknown>)[changeAction] === 'function') {
        const handlerKey = `change:${changeAction}`;
        let handler = this.boundHandlers.get(handlerKey);
        if (!handler) {
          handler = (e: Event) => ((this as Record<string, unknown>)[changeAction] as Function)(e);
          this.boundHandlers.set(handlerKey, handler);
        }
        checkbox.addEventListener('change', handler);
        const selector = this.getSelector(checkbox);
        this.eventListeners.set(`change::${changeAction}::${selector}`, handler);
      }
    });
  }

  private getSelector(el: Element): string {
    if (el.id) {
      return `#${el.id}`;
    }
    // Use data-action, data-submit, data-input, data-change, data-event for unique selectors
    // These are the attributes we use for event binding, so they should be prioritized
    const action = el.getAttribute('data-action');
    const submit = el.getAttribute('data-submit');
    const input = el.getAttribute('data-input');
    const change = el.getAttribute('data-change');
    const event = el.getAttribute('data-event');

    if (action) {
      return `${el.tagName.toLowerCase()}[data-action="${action}"]`;
    }
    if (submit) {
      return `${el.tagName.toLowerCase()}[data-submit="${submit}"]`;
    }
    if (input) {
      return `${el.tagName.toLowerCase()}[data-input="${input}"]`;
    }
    if (change) {
      return `${el.tagName.toLowerCase()}[data-change="${change}"]`;
    }
    if (event) {
      return `${el.tagName.toLowerCase()}[data-event="${event}"]`;
    }
    // Fall back to className if no data-* binding attribute
    if (el.className) {
      return `.${el.className.split(' ').join('.')}`;
    }
    // Use nth-child as fallback for uniqueness
    const parent = el.parentElement;
    if (parent) {
      const children = Array.from(parent.children).filter(c => c.tagName === el.tagName);
      const nth = children.indexOf(el) + 1;
      return `${el.tagName.toLowerCase()}:nth-of-type(${nth})`;
    }
    return el.tagName.toLowerCase();
  }

  destroy() {
    if (this.element) {
      this.eventListeners.forEach((listener, key) => {
        const parts = key.split('::');
        const event = parts[0];
        const selector = parts[2]; // key format: eventType::action::selector
        this.element?.querySelectorAll(selector).forEach(el => {
          el.removeEventListener(event, listener);
        });
      });
      this.element.remove();
      this.element = null;
      this.mounted = false;
    }
    this.boundHandlers.clear();
  }
}

export function render<P extends ComponentProps, S extends ComponentState>(
  component: Component<P, S> | string | HTMLElement,
  container: HTMLElement
): HTMLElement | null {
  if (typeof component === 'string') {
    container.innerHTML = component;
    return container.firstElementChild as HTMLElement;
  }
  if (component instanceof HTMLElement) {
    container.appendChild(component);
    return component;
  }
  return component.mount(container);
}

export function h(tag: string, props: Record<string, any> = {}, ...children: VNode[]): string {
  const attrs = Object.entries(props)
    .filter(([_, v]) => v != null && v !== false)
    .map(([k, v]) => {
      if (typeof v === 'boolean') {
        return k;
      }
      return `${k}="${String(v).replace(/"/g, '&quot;')}"`;
    })
    .join(' ');

  const inner = children
    .flat()
    .map(c => (typeof c === 'string' ? c : ''))
    .join('');

  return `<${tag} ${attrs}>${inner}</${tag}>`;
}
