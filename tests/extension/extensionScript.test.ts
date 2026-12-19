import fs from "fs";
import os from "os";
import path from "path";
import { ExtensionScript } from "../../src/extension/extensionScript";

describe("ExtensionScript.resolveRelativeScriptKey", () => {
  let baseDir: string;

  beforeEach(() => {
    baseDir = fs.mkdtempSync(path.join(os.tmpdir(), "expguard-import-path-"));
    fs.mkdirSync(path.join(baseDir, "js"), { recursive: true });
    fs.writeFileSync(path.join(baseDir, "js", "background.js"), "");
    fs.writeFileSync(path.join(baseDir, "js", "polyfill.js"), "");
    fs.writeFileSync(path.join(baseDir, "shared.js"), "");
    fs.writeFileSync(path.join(baseDir, "nested.js"), "");
  });

  afterEach(() => {
    fs.rmSync(baseDir, { recursive: true, force: true });
  });

  it.each(["/shared.js", "\\shared.js"])(
    "resolves extension-root importScripts path %s beneath baseDir",
    (source) => {
      const script = new ExtensionScript(
        path.join(baseDir, "js", "background.js"),
        baseDir,
      );

      expect(script.resolveRelativeScriptKey(source)).toBe("shared");
    },
  );

  it("keeps dot-relative imports anchored to the importing file", () => {
    const script = new ExtensionScript(
      path.join(baseDir, "js", "background.js"),
      baseDir,
    );

    expect(script.resolveRelativeScriptKey("../nested.js")).toBe("nested");
  });

  it("resolves bare paths from the extension root", () => {
    const script = new ExtensionScript(
      path.join(baseDir, "js", "background.js"),
      baseDir,
    );

    expect(script.resolveRelativeScriptKey("shared.js")).toBe("shared");
  });
});
