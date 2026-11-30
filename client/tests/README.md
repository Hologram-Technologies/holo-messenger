# Client tests

The checks for `client/index.html`, run on this machine. They are plain JavaScript with no build step, and no CI workflow runs them. They reach the network only to fetch the pinned engine and the rules holo once, plus `real-ntfy.cjs` when you ask for it.

## What they need

- **Node** 22 (written and run with v22.21.0).
- **Playwright** with its Chromium.
  - The harness loads the repository's `playwright` devDependency (1.62.1 in `package.json`) when it is installed.
  - Otherwise it loads the machine's global one (`npm root -g`; these runs used 1.56.1 with its Chromium).
  - No package was added.
- **prism-code** 0.11.5 at `try/vendor/prism-code`, for BLAKE3 and for loading the room kernel holo in Node; the harness also packages the page's worker runtime from it (`bootstrap/worker-runtime.mjs`), beside `app.holo` from the published site.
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
| `lib/harness.cjs` | The local server for the page, the rules holo and its loader. The Prism frame published by `frame/publish.mjs` at `/messenger/frame/` and at its own host, as `pages.yml` publishes it; the frame's minifier comes from `npm ci` in `<OS temp>/holo-messenger-frame`, never in the repository. The emoji graphics from `client/emoji/` at `/messenger/emoji/`, as `pages.yml` publishes them. A local ntfy subset that can carry nothing between two labelled browsers, standing in for no direct path; it also keeps what it is sent per topic for the frame's relay (`<topic>/json?poll=1` and the `<topic>/ws` socket), so a Prism id's devices meet and hear a removal. Browser contexts whose engine comes from a checked local copy (files served by their path in the version folder, `vendor/noble/` included) or from the published site, with first-run onboarding as a person does it. |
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
| `receipts.cjs` | Read receipts and reachability between three browsers; with Send read receipts off, Ben sees no read tick or Read by from Ada and Ada no read tick from him, and both come back at once when he turns it on; and a store keeping its chats and a read marker across reloads. |
| `prism.cjs` | Prism ID, the only mode: no switch and no stand-in in the page, the engine pin and the frame `prism-frame.lock` names, its files matching it. The frame fetched by its pinned SHA-256 and a changed byte refused, the Prism id made by the frame and the engine's prismSigner signing as it, Devices opening the frame's panel centred, Account and About wording, a reload. The start-fresh notice over a store the live page before Prism ID made (4f53a68 on engine d25ea604) and what it clears. Two browsers on a `#p1` invite, an event naming the Prism id and device, the message stored sealed on both sides, `encryption(room)` and the mark and info that show it, a reload, old uc1 and ug1 links. Sealed rooms: a member invited after a message was sent sees it as the plain row "Can't open this message on this device.", `messages()` counts it locked, a later message opens for him, also after a reload. Profiles: Account offers name and picture, a name over 64 bytes refused with the count, a name kept NFC, the picture stored as a scaled JPEG; Ben keeps the name he gave Ada over her profile name, sees her profile name on her card, and her picture in the chat list, the header and the members, after his reload and hers, and a later change live. Settings on devices: Ada's two browsers share a pin, mute and a level live over the frame's app channel, keep them with their times after a reload, and a browser that lost its settings catches up on start; Ben gets none of them. A profile picture comes back after Ben reloads with no new record, his page showing her first letter until then. A second browser joining the Prism id through the frame's link and six digits, its old chats met by Start fresh, a removal in the frame's Devices list, and that device's later message refused by a peer for its device once the peer asks the relay again. |
| `preview.cjs` | Group links and open groups: the create dialog and roles card offer Anyone with the link; a person in no group with its members opens the link, sees only the name, picture and member count, joins and sends, and a member who never met them receives it; an invite-only group's link is refused in plain words. |
| `invite.cjs` | Opening an invite link, from Ilya's two-device check: on a fresh profile the first run's Turn on waits for the browser's notifications prompt before the link's Start a chat naming step opens; the page's own Turn on notifications? offer waits while a dialog is open and shows once it closes; a direct chat's invitation says "invited you to a chat" with no member count in the chat list, the card and the invitation dialog, and the composer says Join this chat. Start chat from someone's invite link before the two browsers have met is not refused: it says Reaching, makes the chat on its own once they meet, and after the wait says they need to be online with Try again. Notification.permission is held at default, since headless Chromium answers denied. |
| `softfail.cjs` | A message written as its sender was banned (uor-comms #44): admitted, marked softFailed by timeline(), shown nowhere and not counted unread. |
| `media.cjs` | Files between two browsers: the attach menu; staging by picking, pasting, dropping and the shortcut; the limits (four files, empty, over 25 MB, none in an edit); a picture with a caption, its sealed thumbnail and the viewer; a file card fetched and saved under its name; forwarding sealed again for the other chat; deleting withdraws the file; a reload; the upload bar and Cancel; a computer's camera, a photo and a recorded video, with Chromium's made-up device. |
| `fixes.cjs` | Page-only items between two browsers: New group on the home page; the emoji picker 340 px wide and open while emoji go into the text; Mark as unread, kept across a reload and cleared on opening; a notification level that could not be saved is put back; this device's key under Privacy; inviting two people with a count, a second try refused, and Invite anyway for a person not met; a newer page at the page's address said once; Block and Unblock, a blocked person's direct message and invitation, and the block across a reload; a known person's link opening their card, and Share contact; the picture in the profile dialog; the link shortcut; a first run with the name skipped and notifications as a step. |
| `recovery.cjs` | The Prism frame's recovery kit, through the page: the kit saved as a file; a browser that never held the ID recovers it with the kit, meets Start fresh, and chats as that ID with a device of its own; the chat with Ben arrives again and what Ada sends reaches him. The chat with Ben arrives as one she is in, both browsers hold the same events, and each opens what the other sends next. |
| `real-ntfy.cjs` | Two browsers over the real ntfy.sh with the published engine. It runs only with `--real-ntfy`. |
| `pins.cjs` | Pinned messages between two browsers in a direct chat: Pin and Unpin in a message's menu, by either person; the bar over the messages, which goes to the pin shown and then shows the one before; the list with Unpin on each; Unpin all asking first; the pins there again after a reload; a deleted message no longer listed; no row for a pin; nothing wider than a 320 px phone. It prints `KNOWN-GAP` where the page could not open the rules holo. |
| `kinds.cjs` | An action, a location and a contact card between three browsers: /me sent as an action and drawn with the sender's name; the attach menu's five entries; a typed position, refused out of range; where the browser says you are, after it asks; the location row, and the dialog that asks before a maps app or site opens (geo: on a phone, openstreetmap.org on a computer); a contact card naming a third person, whose Message opens that person's link; neither edited; a forwarded location still a location. |
| `polls.cjs` | Polls between two browsers: the new-poll dialog (two answers at least, Add an answer, remove, no question refused); one answer, voting, changing it, taking it back by picking it again; several answers, each press adding or removing one; End poll asking first, only for the person who asked; an ended poll taking no vote; the chat's Polls list, newest first, going to one; no Edit or Forward on a poll; nothing wider than a 320 px phone. |
| `edits.cjs` | Edit history between two browsers: an edited message offers Edit history and its word edited is a button, one never edited does not; the dialog lists the message as sent and each edit, oldest first, the newest marked shown now, each with the words taken out struck through and the words put in marked; the sender sees the same. |
| `threads.cjs` | Threads between two browsers: the empty list explaining threads; Reply in thread; the thread beside the chat with its first message, replies and composer; replies arriving in an open thread; the count and last replier under the first message; no row in the chat for a thread message; new replies counted per thread with the chat closed; Threads in the menu over the chats listing that chat; the list with All and Mine. |
| `commands.cjs` | Slash commands between two browsers: typing / lists the five with what each does; /help opens Commands and sends nothing; an unknown command sends nothing, says so, and Send as a message sends it as typed; /me without text says it needs text; a text that only starts with a slash is sent as it is; /spoiler hidden on the other browser until tapped; /whois opening a person's card, or saying no one is called that. |
| `run.cjs` | Runs the suites in turn. |
