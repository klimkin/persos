import Module from "node:module";
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { copyFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const repoRoot = process.cwd();
const distDir = path.join(repoRoot, "dist");
const requiredFiles = ["main.js", "manifest.json", "styles.css"];
const require = createRequire(import.meta.url);

for (const file of requiredFiles) {
  const absolutePath = path.join(distDir, file);
  if (!existsSync(absolutePath)) {
    throw new Error(`Missing dist artifact: ${file}`);
  }
}

const tempBundlePath = path.join(
  tmpdir(),
  `persos-dist-${process.pid}-${Date.now()}.cjs`
);

await copyFile(path.join(distDir, "main.js"), tempBundlePath);

try {
  const originalLoad = Module._load;
  Module._load = function patchedLoad(specifier, parent, isMain) {
    if (specifier !== "obsidian") {
      return originalLoad.call(this, specifier, parent, isMain);
    }

    class Plugin {
      constructor(app, manifest) {
        this.app = app;
        this.manifest = manifest;
      }

      addCommand() {}
      addSettingTab() {}
      registerEvent() {}
      registerView() {}
      registerInterval() {}
      async loadData() {
        return null;
      }
      async saveData() {}
    }

    class PluginSettingTab {
      constructor(app, plugin) {
        this.app = app;
        this.plugin = plugin;
        this.containerEl = {
          empty() {},
          createDiv() {
            return {
              createEl() {
                return {};
              },
              empty() {},
              addClass() {},
              setText() {},
              createDiv() {
                return this;
              }
            };
          },
          createEl() {
            return {};
          }
        };
      }
    }

    class ItemView {
      constructor(leaf) {
        this.leaf = leaf;
        this.contentEl = {
          empty() {},
          createDiv() {
            return {
              createEl() {
                return {};
              },
              empty() {},
              addClass() {},
              setText() {},
              createDiv() {
                return this;
              }
            };
          },
          createEl() {
            return {};
          }
        };
        this.containerEl = {
          children: [
            {},
            {
              empty() {},
              addClass() {},
              createDiv() {
                return {
                  createEl() {
                    return {};
                  },
                  empty() {},
                  addClass() {},
                  setText() {},
                  createDiv() {
                    return this;
                  }
                };
              }
            }
          ]
        };
      }
    }

    class Modal {
      constructor(app) {
        this.app = app;
        this.contentEl = {
          empty() {},
          createDiv() {
            return {
              createEl() {
                return {};
              },
              empty() {},
              addClass() {},
              setText() {},
              createDiv() {
                return this;
              }
            };
          },
          createEl() {
            return {};
          }
        };
        this.modalEl = { addClass() {} };
      }

      open() {}
      close() {}
    }

    class Notice {
      constructor(message) {
        this.message = message;
      }
    }

    class ButtonComponent {
      constructor(containerEl) {
        this.containerEl = containerEl;
        this.buttonEl = { addClass() {} };
      }

      setButtonText() {
        return this;
      }

      setCta() {
        return this;
      }

      setDisabled() {
        return this;
      }

      onClick() {
        return this;
      }
    }

    class Setting {
      constructor(containerEl) {
        this.containerEl = containerEl;
      }

      setName() {
        return this;
      }

      setDesc() {
        return this;
      }

      setHeading() {
        return this;
      }

      addText(cb) {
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

      addSlider(cb) {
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

      addButton(cb) {
        cb(new ButtonComponent(this.containerEl));
        return this;
      }

      addExtraButton(cb) {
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

      addDropdown(cb) {
        cb({
          addOption() {
            return this;
          },
          setValue() {
            return this;
          },
          onChange() {
            return this;
          }
        });
        return this;
      }
    }

    class TFile {
      constructor(filePath) {
        this.path = filePath;
      }
    }

    return {
      ButtonComponent,
      ItemView,
      Modal,
      Notice,
      Plugin,
      PluginSettingTab,
      Setting,
      TFile,
      WorkspaceLeaf: class WorkspaceLeaf {},
      normalizePath: (input) => input.replace(/\\/g, "/").replace(/\/{2,}/g, "/").replace(/\/$/, "")
    };
  };

  try {
    const pluginModule = require(tempBundlePath);
    const PluginClass = pluginModule.default;

    if (typeof PluginClass !== "function") {
      throw new Error("dist/main.js did not expose a default plugin class");
    }

    const app = {
      vault: {
        on() {
          return () => {};
        },
        getAbstractFileByPath() {
          return null;
        },
        async createFolder() {},
        getFiles() {
          return [];
        },
        async read() {
          return "";
        },
        async create(filePath) {
          return { path: filePath };
        },
        async modify() {}
      },
      workspace: {
        getLeavesOfType() {
          return [];
        },
        getLeaf() {
          return { setViewState: async () => {}, view: {} };
        },
        revealLeaf() {}
      }
    };

    const plugin = new PluginClass(app, {
      id: "persos",
      name: "PersOS",
      author: "Build",
      version: "0.1.0",
      minAppVersion: "1.5.0",
      description: "Build verification"
    });

    await plugin.onload();
  } finally {
    Module._load = originalLoad;
  }
} finally {
  await rm(tempBundlePath, { force: true });
}
