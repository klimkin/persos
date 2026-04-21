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
  containerEl = {
    empty() {},
    createDiv() {
      return {
        empty() {},
        addClass() {},
        setText() {},
        createDiv() {
          return this;
        },
        createEl() {
          return {};
        }
      };
    },
    createEl() {
      return {};
    }
  };

  constructor(app: unknown, plugin: unknown) {
    this.app = app;
    this.plugin = plugin;
  }
}

export class ItemView {
  contentEl = {
    empty() {},
    createDiv() {
      return {
        empty() {},
        addClass() {},
        setText() {},
        createDiv() {
          return this;
        },
        createEl() {
          return {};
        }
      };
    },
    createEl() {
      return {};
    }
  };

  constructor(public leaf: unknown) {}
}

export class WorkspaceLeaf {}

export class Modal {
  contentEl = {
    empty() {},
    createDiv() {
      return {
        empty() {},
        addClass() {},
        setText() {},
        createDiv() {
          return this;
        },
        createEl() {
          return {};
        }
      };
    },
    createEl() {
      return {};
    }
  };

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
  constructor(public containerEl: unknown) {}

  setButtonText(): this {
    return this;
  }

  setCta(): this {
    return this;
  }

  onClick(): this {
    return this;
  }
}

export class Setting {
  constructor(public containerEl: unknown) {}

  setName(): this {
    return this;
  }

  setDesc(): this {
    return this;
  }

  setHeading(): this {
    return this;
  }

  addText(cb: (value: {
    setValue: (value: string) => unknown;
    setPlaceholder: (value: string) => unknown;
    onChange: (handler: (value: string) => unknown) => unknown;
  }) => unknown): this {
    cb({
      setValue() {
        return this;
      },
      setPlaceholder() {
        return this;
      },
      onChange() {
        return this;
      }
    });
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
    cb(new ButtonComponent(this.containerEl));
    return this;
  }

  addExtraButton(cb: (button: {
    setIcon: (name: string) => unknown;
    setTooltip: (value: string) => unknown;
    onClick: (handler: () => unknown) => unknown;
  }) => unknown): this {
    cb({
      setIcon() {
        return this;
      },
      setTooltip() {
        return this;
      },
      onClick() {
        return this;
      }
    });
    return this;
  }
}

export class TFile {
  constructor(public path: string) {}
}
