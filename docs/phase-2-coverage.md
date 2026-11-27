# Phase 2 coverage

Started 2026-11-27. What of the inventory's Phase 2 (`docs/inventory/holo-messenger-inventory.md`, 272 items tagged phase 2) is built in `client/index.html`, in what order the rest is to be built, and what waits on something outside this repository.

uor-comms is the reference for the engine. Its side of Phase 2 was merged on 2026-11-27 (uor-comms #54 to #66); `client/index.html` pins the version that carries it.

## Built

| HM ID | Name | How | Rule | Checked by |
|---|---|---|---|---|
| HM-CAP-073 | Pin and unpin messages | A pin and an unpin are content the engine keeps (`KIND.pin`, `KIND.unpin`); `engine.pinned(room)` gives every member the same list. Any member pins a message that was sent, in a direct chat too | `Menu.messageAction` (action 6), MR-09 | `client/tests/pins.cjs`, `compare-model.mjs` |
| HM-FEA-053 | Pinned messages | Pin and Unpin in a message's menu; a bar over the messages; a list of all pins | `Timeline.pinBackAfterPress`, MR-09 | `client/tests/pins.cjs` |
| HM-SUR-077 | Pinned message banner | The bar shows the newest pin. A press goes to that message and the bar then shows the pin before it, and after the oldest the newest again. Its button opens the list | `Timeline.pinBackAfterPress` | `client/tests/pins.cjs` |
| HM-SUR-080 | Pinned messages card | Every pin, newest first; a press goes to the message; Unpin on each. Forwarding is from the message itself, where the press lands | none: a list | `client/tests/pins.cjs` |
| HM-SUR-085 | End poll and unpin all dialogs | Unpin all asks first. The poll half waits for polls | `Overlay.explainOrdered` | `client/tests/pins.cjs` |

What a pin is not here: there is no line in the chat saying who pinned what, and pinning cannot be kept for admins (the engine has no power to pin; uor-comms `docs/DESIGN.md`, "More kinds of content").

## Order for the rest

Each step is one or more small pull requests, each with its rule in `app/src/Messenger`, its suite in `client/tests`, and a row here.

1. **More kinds of row the engine already gives**: `/me` (HM-FEA-115), location (7 items), contact cards (2), polls (8 with the poll half of HM-SUR-085). Until built, the page shows each as its text.
2. **Edit history** (HM-CAP-076, HM-SUR-083): `engine.versions`.
3. **Threads** (10 items, and the 3 on unread per thread): `engine.messages(room, { thread })`, `unread(room).threads`.
4. **Spaces** (30 items): `engine.createSpace`, `engine.children`, `transport.askIn`.
5. **Asking to join and reporting** (13 and 4 items): `engine.notes`; the page must load `notes.mjs`.
6. **Verifying a contact** (17 items): `verify.mjs`, the record kept with the person's settings on their devices.
7. **Sharing history with later members** (4 items): the `history` setting.
8. **Presence** (2 items): `transport.presence`, off until the person turns it on.
9. **Items that need nothing of the engine** (about 62): export, the slash commands, app lock, share into the app, notification actions, language, and the rest.
10. **Devices and moderation screens** (about 47): what the Prism frame and the engine's rules already give, drawn.

## Waits on something outside this repository

| What | Items | Waits on |
|---|---|---|
| Restoring message history after recovery | 8 | The Prism frame giving a page a way to seal to the id's own key (uor-comms decision 35, `host/README.md` "Copies of keys") |
| Push | 3 | An always-on member node, which does not exist (uor-comms `docs/PHASE2-PROPOSALS.md`, P5) |
| Muting a member; handing a room over | 2 | Rules the engine does not have (P7 and P8 there) |

## Known gaps found while building

- **The page cannot open the rules holo it is published with.** The holo `prism-code` 0.11.5 builds begins `UORC`; the worker runtime the page loads beside it (`try/vendor/prism-code`, 0.2.0) expects `HOLO`. The standalone page therefore runs on its built-in copies of the rules, and says so (`RULES.note`). This is so on `main` with freshly downloaded site files; a test machine with an older cached copy still passes "holo verified". The copies are checked against the model by `client/tests/compare-model.mjs`, which now compares `messageAction` too. `real.cjs`, `rules.cjs` and `pins.cjs` cannot confirm the holo's answers until the page's runtime reads the new format.
- **One start-up check follows the same gap.** `start.cjs`, "the earlier in-tab engine database is deleted", passes when the page opens the rules holo and fails when it cannot: without that load the welcome shows before the old database is gone, and the check reads the list 1.5 s later. The deletion is asked for either way; whether it always completes was not looked into.
