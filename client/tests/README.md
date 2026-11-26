# Client tests

The checks for `client/index.html`, run on this machine. They are plain JavaScript with no build step, and no CI workflow runs them. They reach the network only to fetch the pinned engine and the rules holo once, plus `real-ntfy.cjs` when you ask for it.

## What they need

- **Node** 22 (written and run with v22.21.0).
- **Playwright** with its Chromium.
  - The harness loads the repository's `playwright` devDependency (1.62.1 in `package.json`) when it is installed.
  - Otherwise it loads the machine's global one (`npm root -g`; these runs used 1.56.1 with its Chromium).
  - No package was added.
- **prism-code** at `try/vendor/prism-code`, for BLAKE3 and for loading the room kernel holo in Node.
- **Network, the first time only:**
  - The engine version the page pins, from `uor-foundation.github.io`. It is checked file by file and against its version, and kept in `<OS temp>/holo-messenger-engine/<version>`.
  - `app.holo` and its worker runtime, from the published Holo Messenger site, kept in `<OS temp>/holo-messenger-site`.

## Run

From this folder:

```
node run.cjs                 every local suite, one process each; stops if the temp disk has under 2 GB free
node run.cjs real.cjs        one suite (or several)
node run.cjs --real-ntfy     also the run against the real ntfy.sh
node fetch-engine.mjs        download and check the page's pinned engine; prints where it is
```

Each suite can also be run alone with `node <file>`. It prints `PASS` or `FAIL` for each check, ends with `N passed, M failed`, and exits non-zero on a failure. No suite leaves a browser running.

## The files

| File | What it checks |
|---|---|
| `fetch-engine.mjs` | Downloads a pinned engine version and checks every file's BLAKE3 against the manifest, and the version against the file list, as the page does. |
| `lib/harness.cjs` | The local server for the page, the rules holo and its loader. With `frame: true`, the Prism frame published by `frame/publish.mjs` at `/messenger/frame/` and at its own host, as `pages.yml` publishes it; the frame's minifier comes from `npm ci` in `<OS temp>/holo-messenger-frame`, never in the repository, and the frame's relay socket goes nowhere. The emoji graphics from `client/emoji/` at `/messenger/emoji/`, as `pages.yml` publishes them. A local ntfy subset that can carry nothing between two labelled browsers, standing in for no direct path. Browser contexts whose engine comes from a checked local copy or from the published site, with first-run onboarding as a person does it. |
| `lib/check.cjs` | Counting checks, waiting on the page, linking two people, making a group. |
| `lib/engines.mjs` | Real engines and kernels in Node for the unit checks. |
| `compare-model.mjs` | Every built-in rule copy in the page against its definition parsed from `app/src/Messenger/*.lex.tex`, over every input in range, plus the key codes. `--plant` changes one copy and passes only if the difference is caught. |
| `unit-engine.mjs` | Room settings, newer content and the member relay with real engines. |
| `real.cjs` | 320, 412 and 1280 in dark and light. Onboarding from cleared storage, links both ways, contact names, send, reply, edit, one reaction per person, forward, delete, selection, info, Back, search, reload. No sideways scroll, no console errors, holo 173 none differing. |
| `rules.cjs` | What each rule copy does on screen: system lines, mentions, formatting, the emoji picker, the offline dialog, settings rows, panels, keys, the restored chip, sizes, spacing, the composer, reactions, preview ticks, text size 24, failure views. |
| `start.cjs` | The strip, About, Account, invite links and `#engine` on a first visit, the old sample storage purged, tampered and re-pinned engine files refused, restore timings. |
| `typing.cjs` | Typing notices between three browsers, and a newer peer's message shown as the placeholder. |
| `relay.cjs` | The member relay where two browsers have no direct path, and the pass-on setting and its offer. |
| `settings.cjs` | A group's name, description, picture and powers between three browsers, and refusals in plain words. |
| `messages.cjs` | Edits, reactions and deleting through the engine in a group; one reaction per member, so changing it replaces it on every browser. |
| `paging.cjs` | A chat read in windows: 320 messages, paging back without jumps, a late message, search. |
| `content.cjs` | Message text fetched when its event arrives, and a gap healed once a holder is back. |
| `groups.cjs` | Introductions, invitations, content limits, sending while someone is away, removal and ban. |
| `emoji.cjs` | The Twemoji graphics in message text, emoji-only messages at 32 px, the reaction pill, the quick reactions, the picker, previews and names, each at its size; the message box plain text; nothing fetched before an emoji is shown and nothing from another site; a tampered shard and a missing graphic shown as the system's emoji; copy, search, the bytes and the accessibility tree keep the text. |
| `receipts.cjs` | Read receipts and reachability between three browsers, and a store from engine def97d51, before Prism ID, met with the start-fresh notice. |
| `prism.cjs` | The page on Prism ID: `PRISM` is `!HS`, no stand-in signer, pinning the frame `prism-frame.lock` names, its files matching it. The frame fetched by its pinned SHA-256 and a changed byte refused, the Prism id made by the frame and the engine running as it, Devices opening the frame's panel centred, Account and About wording, the start-fresh notice over a store from before Prism ID and what it clears, and the invite and group link formats both ways, an old uc1 link refused. |
| `preview.cjs` | Group links and open groups: the create dialog and roles card offer Anyone with the link; a person in no group with its members opens the link, sees only the name, picture and member count, joins and sends, and a member who never met them receives it; an invite-only group's link is refused in plain words. |
| `softfail.cjs` | A message written as its sender was banned (uor-comms #44): admitted, marked softFailed by timeline(), shown nowhere and not counted unread. |
| `profiles.cjs` | Profiles between two browsers: a person not named shows by the name they chose; a name you give wins and stays yours; a changed name and a picture reach the other browser, the picture fetched from its owner; a reload keeps both; a name is cut to 64 bytes of NFC. |
| `media.cjs` | Files between two browsers: the attach menu; staging by picking, pasting, dropping and the shortcut; the limits (four files, empty, over 25 MB, none in an edit); a picture with a caption, its sealed thumbnail and the viewer; a file card fetched and saved under its name; forwarding sealed again for the other chat; deleting withdraws the file; a reload. |
| `fixes.cjs` | Page-only items between two browsers: New group on the home page; the React button beside a message; the emoji picker 340 px wide and open while emoji go into the text; whoever keeps their read receipts is shown no one else's; Mark as unread, kept across a reload and cleared on opening; a notification level that could not be saved is put back. |
| `real-ntfy.cjs` | Two browsers over the real ntfy.sh with the published engine. It runs only with `--real-ntfy`. |
| `run.cjs` | Runs the suites in turn. |
