export function normalizePath(input: string): string {
  return input.replace(/\\/g, "/").replace(/\/{2,}/g, "/").replace(/\/$/, "");
}

export interface PluginManifest {
  id: string;
  name: string;
  author: string;
  version: string;
  minAppVersion: string;
  description: string;
}

export class Plugin {
  app: unknown;
  manifest: unknown;

  constructor(app: unknown, manifest: unknown) {
    this.app = app;
    this.manifest = manifest;
  }

  addCommand() {}

  addSettingTab() {}

  registerEvent() {}

  registerView() {}

  registerInterval() {}

  async loadData(): Promise<unknown> {
    return null;
  }

  async saveData(): Promise<void> {}
}

export class PluginSettingTab {
  app: unknown;
  plugin: unknown;
  containerEl = createElementShim();

  constructor(app: unknown, plugin: unknown) {
    this.app = app;
    this.plugin = plugin;
  }
}

export class ItemView {
  contentEl = createElementShim();

  constructor(public leaf: unknown) {}
}

export class WorkspaceLeaf {}

export class Modal {
  modalEl = createElementShim();
  contentEl = createElementShim();

  constructor(public app: unknown) {}

  open() {}

  close() {}
}

export class Notice {
  static messages: string[] = [];

  constructor(public message: string) {
    Notice.messages.push(message);
  }

  static clear(): void {
    Notice.messages = [];
  }
}

export class ButtonComponent {
  text = "";
  clickHandler: (() => unknown) | null = null;
  disabled = false;
  buttonEl: ReturnType<typeof createElementShim>;

  constructor(public containerEl: unknown) {
    const parent = containerEl as ReturnType<typeof createElementShim>;
    this.buttonEl = typeof parent?.createEl === "function" ? parent.createEl("button") : createElementShim("button");
  }

  setButtonText(value: string): this {
    this.text = value;
    this.buttonEl.setText(value);
    return this;
  }

  setCta(): this {
    this.buttonEl.addClass("mod-cta");
    return this;
  }

  setDisabled(value: boolean): this {
    this.disabled = value;
    this.buttonEl.disabled = value;
    return this;
  }

  onClick(handler: () => unknown): this {
    this.clickHandler = handler;
    this.buttonEl.addEventListener("click", handler);
    return this;
  }

  click(): unknown {
    if (this.disabled) {
      return undefined;
    }
    return this.clickHandler?.();
  }
}

export class Setting {
  static records: Setting[] = [];
  name = "";
  desc = "";
  heading = false;
  texts: TextComponent[] = [];
  toggles: ToggleComponent[] = [];
  dropdowns: DropdownComponent[] = [];
  buttons: ButtonComponent[] = [];
  extraButtons: ExtraButtonComponent[] = [];

  constructor(public containerEl: unknown) {}

  static clear(): void {
    Setting.records = [];
  }

  setName(value: string | DocumentFragment): this {
    this.name = String(value);
    Setting.records.push(this);
    return this;
  }

  setDesc(value: string | DocumentFragment): this {
    this.desc = String(value);
    return this;
  }

  setHeading(): this {
    this.heading = true;
    return this;
  }

  setClass(): this {
    return this;
  }

  setDisabled(): this {
    return this;
  }

  addText(cb: (value: TextComponent) => unknown): this {
    const text = new TextComponent(this.containerEl);
    this.texts.push(text);
    cb(text);
    return this;
  }

  addSlider(cb: (value: {
    setLimits: (min: number, max: number, step: number) => unknown;
    setValue: (value: number) => unknown;
    setDynamicTooltip: () => unknown;
    onChange: (handler: (value: number) => unknown) => unknown;
  }) => unknown): this {
    cb({
      setLimits() {
        return this;
      },
      setValue() {
        return this;
      },
      setDynamicTooltip() {
        return this;
      },
      onChange() {
        return this;
      }
    });
    return this;
  }

  addButton(cb: (button: ButtonComponent) => unknown): this {
    const button = new ButtonComponent(this.containerEl);
    this.buttons.push(button);
    cb(button);
    return this;
  }

  addToggle(cb: (toggle: ToggleComponent) => unknown): this {
    const toggle = new ToggleComponent(this.containerEl);
    this.toggles.push(toggle);
    cb(toggle);
    return this;
  }

  addDropdown(cb: (dropdown: DropdownComponent) => unknown): this {
    const dropdown = new DropdownComponent(this.containerEl);
    this.dropdowns.push(dropdown);
    cb(dropdown);
    return this;
  }

  addExtraButton(cb: (button: ExtraButtonComponent) => unknown): this {
    const button = new ExtraButtonComponent(this.containerEl);
    this.extraButtons.push(button);
    cb(button);
    return this;
  }
}

export class TFile {
  constructor(public path: string) {}
}

export class TextComponent {
  value = "";
  placeholder = "";
  disabled = false;
  changeHandler: ((value: string) => unknown) | null = null;
  inputEl = createInputShim();

  constructor(public containerEl: unknown) {}

  setValue(value: string): this {
    this.value = value;
    this.inputEl.value = value;
    return this;
  }

  setPlaceholder(value: string): this {
    this.placeholder = value;
    return this;
  }

  setDisabled(value: boolean): this {
    this.disabled = value;
    return this;
  }

  onChange(handler: (value: string) => unknown): this {
    this.changeHandler = handler;
    return this;
  }

  async change(value: string): Promise<void> {
    this.value = value;
    this.inputEl.value = value;
    await this.changeHandler?.(value);
  }
}

export class ToggleComponent {
  value = false;
  changeHandler: ((value: boolean) => unknown) | null = null;

  constructor(public containerEl: unknown) {}

  setValue(value: boolean): this {
    this.value = value;
    return this;
  }

  onChange(handler: (value: boolean) => unknown): this {
    this.changeHandler = handler;
    return this;
  }

  async change(value: boolean): Promise<void> {
    this.value = value;
    await this.changeHandler?.(value);
  }
}

export class DropdownComponent {
  value = "";
  options: Record<string, string> = {};
  changeHandler: ((value: string) => unknown) | null = null;

  constructor(public containerEl: unknown) {}

  addOption(value: string, display: string): this {
    this.options[value] = display;
    return this;
  }

  addOptions(options: Record<string, string>): this {
    this.options = { ...this.options, ...options };
    return this;
  }

  setValue(value: string): this {
    this.value = value;
    return this;
  }

  onChange(handler: (value: string) => unknown): this {
    this.changeHandler = handler;
    return this;
  }

  async change(value: string): Promise<void> {
    this.value = value;
    await this.changeHandler?.(value);
  }
}

export class ExtraButtonComponent {
  icon = "";
  tooltip = "";
  clickHandler: (() => unknown) | null = null;

  constructor(public containerEl: unknown) {}

  setIcon(name: string): this {
    this.icon = name;
    return this;
  }

  setTooltip(value: string): this {
    this.tooltip = value;
    return this;
  }

  onClick(handler: () => unknown): this {
    this.clickHandler = handler;
    return this;
  }

  click(): unknown {
    return this.clickHandler?.();
  }
}

export async function requestUrl(): Promise<never> {
  throw new Error("requestUrl was not mocked.");
}

function createElementShim(tag = "div") {
  const classes = new Set<string>();
  const listeners: Record<string, Array<() => void>> = {};
  return {
    tag,
    text: "",
    cls: "",
    type: tag === "input" ? "text" : "",
    value: "",
    checked: false,
    disabled: false,
    children: [] as unknown[],
    empty() {
      this.children = [];
      Setting.clear();
    },
    addClass(value: string) {
      value
        .split(/\s+/)
        .filter(Boolean)
        .forEach((name) => classes.add(name));
      this.cls = [...classes].join(" ");
    },
    setText(value: string) {
      this.text = value;
    },
    addEventListener(event: string, handler: () => void) {
      listeners[event] = [...(listeners[event] ?? []), handler];
    },
    dispatchEvent(event: { type: string }) {
      for (const handler of listeners[event.type] ?? []) {
        handler();
      }
      return true;
    },
    click() {
      this.dispatchEvent({ type: "click" });
    },
    createDiv(options?: { text?: string; cls?: string }) {
      return this.createEl("div", options);
    },
    createSpan(options?: { text?: string; cls?: string }) {
      return this.createEl("span", options);
    },
    createEl(tagName = "div", options?: { text?: string; cls?: string; type?: string }) {
      const child = createElementShim(tagName);
      if (options?.text) {
        child.setText(options.text);
      }
      if (options?.cls) {
        child.addClass(options.cls);
      }
      if (options?.type) {
        child.type = options.type;
      }
      this.children.push(child);
      return child;
    }
  };
}

function createInputShim() {
  const listeners: Record<string, Array<() => void>> = {};
  return {
    type: "text",
    value: "",
    addEventListener(event: string, handler: () => void) {
      listeners[event] = [...(listeners[event] ?? []), handler];
    },
    dispatchEvent(event: { type: string }) {
      for (const handler of listeners[event.type] ?? []) {
        handler();
      }
      return true;
    },
    focus() {
      this.dispatchEvent({ type: "focus" });
    },
    blur() {
      this.dispatchEvent({ type: "blur" });
    }
  };
}
