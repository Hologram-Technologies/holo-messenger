// Module workers have no document import map. Package the locked runtime with
// the same explicit crypto adapter the page already selects. These are module
// address changes only: no archive parser, verifier or guest loop is replaced.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, posix } from "node:path";

// The static import closure of prism-code 0.11.5's src/browser.mjs, every file vendored in try/vendor/prism-code/src (VENDOR.md). 0.11.5 reads holo v5 (UORC), which the build writes, and v4 (HOLO)
const MODULES = ["browser.mjs", "index.mjs", "archive.mjs", "attestations.mjs", "blake3.mjs", "canonical/index.js", "capabilities.mjs", "closure.mjs", "containers.mjs", "core.mjs", "errors-namespace.mjs", "errors.mjs",
  "inspect.mjs", "lock.mjs", "manifest.mjs", "middleware.mjs", "networks.mjs", "provenance.mjs", "replay.mjs", "session.mjs", "sha256.mjs", "system.mjs", "toml.mjs", "tracing.mjs", "uorc.mjs",
  "vendor/spec/assurance-levels.mjs", "vendor/spec/constants.mjs", "vendor/verify.mjs", "verify-namespace.mjs", "verify.mjs", "version.mjs", "view.mjs", "volumes.mjs"];
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const refusal = (message) => Object.assign(new Error(`frame.worker.bundle: ${message}`), { code: "frame.worker.bundle" });

export async function prepareWorkerRuntime(site, vendor) {
  const output = join(site, "worker-runtime");
  const files = [];
  // Validate the whole graph before writing anything. Unknown imports are a
  // dependency change to review, never permission to fall back to the UI thread.
  for (const path of MODULES) {
    const source = `prism-code/src/${path}`;
    const before = await readFile(join(vendor, source), "utf8");
    let after = before;
    if (path === "canonical/index.js") {   // 0.2.0 imported node:crypto here; 0.11.5 reaches it through globalThis.process.getBuiltinModule, so there is nothing to point at the shim
      const alias = "from 'node:crypto'", n = before.split(alias).length - 1;
      if (n > 1) throw refusal("the canonical crypto import changed");
      if (n === 1) after = before.replace(alias, "from '../node-crypto-shim.mjs'");
    }
    // Every static import or re-export, one-line or across lines (0.11.5 has both). Validate those edges;
    // lazy Node/closure loaders retain their original code and are not linked
    // by browser.loadArchive. The real module-link test checks this inventory.
    const imports = [...after.matchAll(/^[ \t]*(?:import(?:[^;"']*?\sfrom)?|export[^;"']*?\sfrom)\s*(["'])([^"']+)\1/gm)];
    for (const [, , specifier] of imports) {
      if (!specifier.startsWith(".")) throw refusal(`unregistered import ${specifier} in ${path}`);
      const target = posix.normalize(posix.join(posix.dirname(path), specifier));
      if (!MODULES.includes(target) && target !== "node-crypto-shim.mjs") throw refusal(`import ${specifier} in ${path} is outside the locked runtime`);
    }
    files.push({ path, source, before, after });
  }
  const shim = await readFile(join(vendor, "node-crypto-shim.mjs"), "utf8");
  files.push({ path: "node-crypto-shim.mjs", source: "node-crypto-shim.mjs", before: shim, after: shim });
  for (const file of files) {
    await mkdir(dirname(join(output, file.path)), { recursive: true });
    await writeFile(join(output, file.path), file.after);
  }
  const receipt = { schema: "prism/worker-runtime-packaging/1", files: files.map(({ path, source, before, after }) => ({ path, source, source_sha256: digest(before), output_sha256: digest(after) })) };
  await writeFile(join(output, "packaging.json"), JSON.stringify(receipt, null, 2) + "\n");
  return output;
}
