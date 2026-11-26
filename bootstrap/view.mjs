// The app's own page, as the holo carries it: app/view/ is made from client/index.html and the locked worker runtime
// (bootstrap/worker-runtime.mjs), so the page that runs in a holospace is the page Pages serves, with the runtime it
// imports beside it. client/ stays the one source; app/view/ is written here and never edited.
import { copyFile, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { prepareWorkerRuntime } from "./worker-runtime.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const view = join(root, "app", "view");
await rm(view, { recursive: true, force: true });
await mkdir(view, { recursive: true });
await copyFile(join(root, "client", "index.html"), join(view, "index.html"));
await prepareWorkerRuntime(view, join(root, "try", "vendor"));
console.log(`app/view: client/index.html and the worker runtime`);
