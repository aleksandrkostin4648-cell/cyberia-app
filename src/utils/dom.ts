// dom.ts - Lightweight reactive DOM library with proper event handling
export type VNode = string | HTMLElement | Text | VNode[];
export type ComponentProps = Record<string, any>;

export abstract class Component<P extends ComponentProps = ComponentProps> {
  props: P;
  state: Record<string, any> = {};
  private element: HTMLElement | null = null;
  private mounted = false;
  private eventListeners: Map<string, EventListener> = new Map();
  private boundHandlers: Map<string, EventListener> = new Map();

  constructor(props: P = {} as P) {
    this.props = props;
    this.init?.();
  }

  abstract render(): string | VNode;

  protected setState(partial: Partial<this['state']>) {
    this.state = { ...this.state, ...partial };
    if (this.mounted && this.element) {
      this.update();
    }
  }

  protected init?(): void;

  private update() {
    if (!this.element) return;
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
        // this.mounted?.(); - remove this, mounted is a boolean not a function
      }
    }
    return this.element;
  }

  private bindEvents(root: HTMLElement) {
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
    clickElements.forEach((el, index) => {
      const action = el.getAttribute('data-action');
      const eventType = el.getAttribute('data-event') || 'click';

      if (action && typeof this[action] === 'function') {
        // Create a stable bound handler
        const handlerKey = `${action}`;
        let handler = this.boundHandlers.get(handlerKey);
        if (!handler) {
          handler = (e: Event) => (this[action] as Function)(e);
          this.boundHandlers.set(handlerKey, handler);
        }
        el.addEventListener(eventType, handler);
        this.eventListeners.set(`${eventType}::${action}::${this.getSelector(el, index)}`, handler);
      }
    });

    // Bind form submit handlers
    const forms = root.querySelectorAll('[data-submit]');
    forms.forEach((form, index) => {
      const submitAction = form.getAttribute('data-submit');
      if (submitAction && typeof this[submitAction] === 'function') {
        const handlerKey = `submit:${submitAction}`;
        let handler = this.boundHandlers.get(handlerKey);
        if (!handler) {
          handler = (e: SubmitEvent) => {
            e.preventDefault();
            (this[submitAction] as Function)(e);
          };
          this.boundHandlers.set(handlerKey, handler);
        }
        form.addEventListener('submit', handler);
        this.eventListeners.set(`submit::${submitAction}::${this.getSelector(form, index)}`, handler);
      }
    });

    // Bind input change handlers
    const inputs = root.querySelectorAll('[data-input]');
    inputs.forEach((input, index) => {
      const inputAction = input.getAttribute('data-input');
      if (inputAction && typeof this[inputAction] === 'function') {
        const handlerKey = `input:${inputAction}`;
        let handler = this.boundHandlers.get(handlerKey);
        if (!handler) {
          handler = (e: Event) => (this[inputAction] as Function)(e);
          this.boundHandlers.set(handlerKey, handler);
        }
        input.addEventListener('input', handler);
        this.eventListeners.set(`input::${inputAction}::${this.getSelector(input, index)}`, handler);
      }
    });

    // Bind checkbox change handlers
    const checkboxes = root.querySelectorAll('[data-change]');
    checkboxes.forEach((checkbox, index) => {
      const changeAction = checkbox.getAttribute('data-change');
      if (changeAction && typeof this[changeAction] === 'function') {
        const handlerKey = `change:${changeAction}`;
        let handler = this.boundHandlers.get(handlerKey);
        if (!handler) {
          handler = (e: Event) => (this[changeAction] as Function)(e);
          this.boundHandlers.set(handlerKey, handler);
        }
        checkbox.addEventListener('change', handler);
        this.eventListeners.set(`change::${changeAction}::${this.getSelector(checkbox, index)}`, handler);
      }
    });
  }

  private getSelector(el: Element, index: number = 0): string {
    if (el.id) return `#${el.id}`;
    if (el.className) return `.${el.className.split(' ').join('.')}`;
    // Use the correct attribute for each type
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

export function render<P extends ComponentProps>(
  component: Component<P> | string | HTMLElement,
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
      if (typeof v === 'boolean') return k;
      return `${k}="${String(v).replace(/"/g, '&quot;')}"`;
    })
    .join(' ');

  const inner = children
    .flat()
    .map(c => typeof c === 'string' ? c : '')
    .join('');

  return `<${tag} ${attrs}>${inner}</${tag}>`;
}