# Vendored `prism-code`

This directory is a byte-for-byte copy of the browser-relevant files from the
published `prism-code@0.11.5` npm package. Nothing here is rebuilt.

- Package: `prism-code@0.11.5`, the version check.yml builds `app.holo` with
  (`PRISM_CODE`). It reads the holo v5 archive (`UORC`) that build writes, and
  the v4 archive (`HOLO`) the room kernel still is.
- Source: <https://registry.npmjs.org/prism-code/-/prism-code-0.11.5.tgz>
- Tarball shasum (SHA-1): `85aad0336255e9b9df7997fba0d0ba5dac219994`
- Tarball integrity:
  `sha512-OJqqj3HCh6mBziGIElL3XwUExi+OjihU7CIPzr/f/TPTp4ouXGiUuyJgGSdcwhhoJrtFxj8XdAa22dinUjp5yw==`
- Files taken: the 33 files of `src/` that `src/browser.mjs` reaches through
  static imports (the list is `MODULES` in `bootstrap/worker-runtime.mjs`),
  `fixtures/Calculator.holo` and `LICENSE`. The rest of `src/` (the CLI, the
  Node loader, the developer tools and their WASM) is not taken: the page and
  the tests import only `src/browser.mjs` and `src/index.mjs`, and the modules
  `index.mjs` imports lazily (`node.mjs`, `images-namespace.mjs`, and the
  check and attest paths of `verify-namespace.mjs`) are not reached by
  `loadArchive`.
- `package.json` here is a minimal replacement that keeps `version` and
  `type: module` (the published manifest is not needed for relative imports).
- `fixtures/Calculator.holo`: 24,801 bytes, SHA-256
  `84371aaac82af6b2a81a25a81d43d4097892985f55ae4919cfdcfa8b6e3486e7`, the same
  file 0.2.0 carried.
- `../node-crypto-shim.mjs` stays for the packaging step: 0.11.5's
  `canonical/index.js` no longer imports `node:crypto` (it asks
  `globalThis.process.getBuiltinModule`), so nothing is pointed at it now.

To update: `npm pack prism-code@<version>` into a scratch folder, check its
shasum and integrity against `npm view`, copy the files `src/browser.mjs`
reaches into `src/` unchanged, set `MODULES` in `bootstrap/worker-runtime.mjs`
to that list, and record the version here. No lock lists this directory
(`template.lock` covers `AGENTS.md`, `VERIFICATION.md` and
`template-contract.json` only); this file is its record.

Before 0.11.5 this was `prism-code@0.2.0` (tarball SHA-1
`b2c980029bd85b080116604e606b73021447ac21`), which read only `HOLO`, so the
page could not open the `app.holo` published beside it and ran on its built-in
rule copies.
