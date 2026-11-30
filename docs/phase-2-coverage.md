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
| HM-FEA-115 | Slash: /me | `/me text` sends content kind 4; every browser draws it with the sender's name first | `Timeline.kindIsRow`, MR-10 | `client/tests/kinds.cjs` |
| HM-CAP-125, HM-FEA-135, HM-JRN-052 | Share static location | Attach, Location: where the browser says you are, after it asks, or a typed position; content kind 7, a `geo:` URI | `Composer.attachOffered`, MR-10 | `client/tests/kinds.cjs` |
| HM-SUR-150 | Location share menu and picker | Send my current location, or a typed latitude and longitude, refused out of range. No map, so no pin on one | `Composer.attachOffered` | `client/tests/kinds.cjs` |
| HM-FEA-150, HM-SUR-144, HM-SUR-159 | View location; location body; viewer | The row shows the coordinates and how sure they are; pressing it shows who sent it, when, and what Open in maps does, before a phone's maps app (`geo:`) or openstreetmap.org opens | none: what a dialog says | `client/tests/kinds.cjs` |
| HM-FEA-268, HM-SUR-319 | Share a contact; contact card body | Attach, Contact: a person you chat with; content kind 6, naming them, with their invite link. The card shows their picture, name and identity; Message opens the link, or the chat with them | `Timeline.kindIsRow` | `client/tests/kinds.cjs` |
| HM-CAP-074, HM-FEA-052, HM-JRN-036 | Polls; create and run a poll | One answer or several; open votes, one per member; only the asker ends it, after a question; an ended poll takes no vote. Results hidden until the end are not offered: votes are open events | `Timeline.pollChoiceAfterPick`, `pollEndOffered`, `pollVoteOffered`, MR-11 | `client/tests/polls.cjs` |
| HM-SUR-066 | Poll body | The question, the answers with a bar and a count each, how many voted, Ended and End poll | `Timeline.pollVoteOffered` | `client/tests/polls.cjs` |
| HM-SUR-079 | Poll create dialog | A question, two answers to start, Add an answer up to 12, remove down to 2, Allow more than one answer. Editing a poll before votes is not offered: the engine applies no edit to a poll | `Composer.attachOffered` | `client/tests/polls.cjs` |
| HM-FEA-089, HM-SUR-086, HM-SUR-246 | Poll history | The chat's info lists its polls, newest first, running or ended; a press goes to one; Look further back loads older events | none: a list | `client/tests/polls.cjs` |
| HM-SUR-085 | End poll and unpin all dialogs | Both ask first. Built in full | `Overlay.explainOrdered` | `client/tests/polls.cjs`, `pins.cjs` |
| HM-CAP-076, HM-SUR-083 | Edit history; its dialog | Edit history in an edited message's menu, and its word edited, open the versions `engine.versions` gives: as sent, then each edit by its sender, oldest first, each marked against the one before (a word diff). Actions per version are not offered: an older version can only be read | none: a list | `client/tests/edits.cjs` |
| HM-CAP-143, HM-FEA-163, HM-JRN-059 | Thread model; threads; reply in thread | Reply in thread opens it beside the chat; replies group under the first message with a count; a thread message is no row of the chat | `Menu.messageAction` (action 7), `Timeline.kindIsRow`, MR-12 | `client/tests/threads.cjs` |
| HM-SUR-177, HM-SUR-179 | Thread summary; thread view | The count, the last replier and new replies under the message open the thread; the view has the first message, View in chat, the replies and a composer, and says when it is loading or could not be read. Copy link is not offered: no message has a link yet | none | `client/tests/threads.cjs` |
| HM-FEA-165, HM-SUR-178 | Thread list | The chat's info lists its threads with their reply counts, All or Mine; the empty list explains threads. Mark all read is not offered: one marker per chat, read by reading the chat | none: a list | `client/tests/threads.cjs` |
| HM-CAP-144, HM-FEA-164, HM-SUR-180 | Thread unread; activity | New replies per thread, from the chat's one marker, under the first message and in the list; Threads in the menu over the chats lists the chats with new replies in threads, or says there are none | `Layout.overflowItem` (item 5), MR-12 | `client/tests/threads.cjs` |
| HM-CAP-093, HM-FEA-118 | Slash commands; the command engine | Typing / at the start of a message lists /me, /shrug, /spoiler, /help and /whois, each with what it does. An unknown command, or one without the text it takes, sends nothing and says why; an unknown one offers Send as a message. A text that only starts with a slash (/usr/bin) is sent as it is. Commands for moderation, profiles and effects are not offered | `Composer.commandRuns`, MR-13 | `client/tests/commands.cjs`, `compare-model.mjs` |
| HM-SUR-105, HM-FEA-223 | Command help; /help | /help, and any command refused, open Commands: each command, how to type it and what it does. /devtools and /rageshake are not offered: there are no developer tools and no bug report | `Composer.commandRuns` | `client/tests/commands.cjs` |
| HM-FEA-111, HM-FEA-059 | /spoiler; spoilers | /spoiler and a text sends it marked hidden; it shows covered, read out as hidden text, until tapped. Both were in the page before Phase 2 with no check; this adds it | `Composer.commandRuns` | `client/tests/commands.cjs` |
| HM-FEA-009 | /whois | /whois and a name opens that person's card: a person in this chat first, then anyone you know; when no one has that name it says so | `Composer.commandRuns` | `client/tests/commands.cjs` |
| HM-CAP-088, HM-SUR-112 | Sent-message history; its shortcut | Ctrl+Alt+Up (Cmd+Alt+Up on a Mac) puts back the last text sent in this chat, then each one before; Down steps back, and past the newest gives the draft again. A recalled text you changed is never replaced. Kept per chat in the open tab only, never stored, so nothing you typed stays on the device; listed in Keyboard shortcuts. Alt+Up alone still moves between chats | `Composer.historyMoves`, MR-14 | `client/tests/commands.cjs`, `compare-model.mjs` |
| HM-CAP-078, HM-FEA-054 | Export a conversation; export chat | Export chat in the chat's info saves a file of its messages on this device: a web page, plain text or JSON, each message with its sender, time and text, oldest first; All reads the chat back to its start first. Files sent in the chat are counted, not included: each is fetched from the person who sent it, so a size limit is not offered either | none: a file | `client/tests/export.cjs` |
| HM-JRN-037, HM-SUR-082 | Export a chat; export dialog | Format, then All or The last and a number; while it reads the chat back, how many messages so far, with Stop; then Saved and the file's name, or Could not export and why. Stop asks nothing first: it loses nothing, and nothing is saved | none | `client/tests/export.cjs` |
| HM-CAP-059, HM-FEA-253 | Room list filters; filters and sort | Built before Phase 2, checked now. The chips All, Unread, Favourites and Groups over the list; the chip is kept after a reload. Sort by Recent, Name or Unread in Settings, Chats. People, mentions, invites and low priority are not chips: invitations are listed first in All, and a direct chat is any chat that is not a group | `RoomList.chipMatches`, `RoomList.restoredChip` | `client/tests/lists.cjs`, `rules.cjs` |
| HM-CAP-220 | Recently visited rooms | Built before Phase 2, checked now. Find a chat lists the last eight chats opened, the latest first, kept across reloads | `Search.switcherShows` | `client/tests/lists.cjs` |
| HM-FEA-090, HM-SUR-095 | Select several messages; selection bar | Built before Phase 2, checked now. A long press or a right-click selects a message, and a press on another adds it; the bar over the chat shows how many, Cancel, and what can be done to all of them, Forward among them, with the rest under More | `Menu.messageAction` | `client/tests/lists.cjs`, `real.cjs` |
| HM-CAP-162 | Notification sounds | Built before Phase 2, checked now. Play a sound in Settings, Notifications: one short tone, made in the page, for a message in a chat you are not viewing while the page is open. Choosing a tone is not offered: the page carries no sound files | `Notify.notifyLevel` | `client/tests/lists.cjs` |
| HM-FEA-070 | Setting: show joins and leaves | Show joins and leaves in Settings, Chats, on by default. Off, the lines saying who joined or left a group are not drawn; every other change still is, and three or more still fold into one line. Kept with the other settings | `Timeline.changeLineShown`, MR-16 | `client/tests/chatsettings.cjs`, `compare-model.mjs` |
| HM-FEA-101 | Setting: emoji suggestions | Suggest emoji in Settings, Chats, on by default: typing : and two letters lists matching emoji. Off, nothing is listed | none: a setting | `client/tests/chatsettings.cjs` |
| HM-CAP-096, HM-FEA-107 | Shortcode and emoticon replacement; its setting | A typed :name: of an emoji in the picker's list, then a space, becomes that emoji. Replace emoticons in Settings, Chats, off by default: on, :) :-) :D :( ;) :P :o <3 and :'( become their emoji at the space. Undo brings the typed text back; pasted text is never changed | none: a setting | `client/tests/chatsettings.cjs` |
| HM-SUR-115 | Formatting toolbar | In the bar over a selection, Bold, Italic, Strikethrough and Code now toggle: pressed again on a selection they marked, they take the marks off and keep the words selected. Quote, List and Link only add. Its place over the composer is the page's own, not a row in place of the attach row: the page has no rich-text mode | none | `client/tests/commands.cjs` |

What a pin is not here: there is no line in the chat saying who pinned what, and pinning cannot be kept for admins (the engine has no power to pin; uor-comms `docs/DESIGN.md`, "More kinds of content").

## Voice

Added to Phase 2 by Ilya on 2026-11-30, as its first item. One-to-one voice calls only; video and group calls stay in Phase 3.

The engine side is uor-comms #71 (`host/calls.mjs`, decisions 38 to 40): signalling and audio over the WebRTC connection the two devices already hold; a person is reachable only while their page is open; STUN only, no relay server for media. The page pins 7f10769b, published from uor-comms 4c56e19 (#72, the call record, on #74, which put `calls.mjs` in the published files, ends a declined call at once and adds busy). All five rows below are built and checked by `client/tests/calls.cjs` on that version. The call record, a sealed content kind of its own, is uor-comms #72, not landed yet.

| HM ID | Name | How | Rule | Checked by |
|---|---|---|---|---|
| HM-CAP-165, HM-JRN-065, HM-SUR-207 | Call button | Built: a phone in a direct chat's header, none in a group, for a blocked person or on an engine without calls. Not online and already in a call are said in plain words, before the microphone is asked for | `Layout.callButtonInChat`, MR-15 | `client/tests/calls.cjs`, `compare-model.mjs` |
| HM-CAP-173, HM-JRN-066, HM-SUR-204 | Outgoing and incoming call screens | Built: Calling the person, with Cancel; an incoming call with the caller's picture and name, Accept and Decline. The microphone is asked for only on Accept; refused, the call is declined and the notice says how to allow it | `Layout.callControl`, MR-15 | `client/tests/calls.cjs` |
| HM-FEA-199, HM-SUR-198, HM-SUR-210 | In-call controls | Built: Mute (the microphone track off), Hang up, the duration from the moment it connected in tabular numbers; Back to chats leaves a bar under the strip that returns to the call. Each end gives one short notice (Call ended, declined, No answer, Missed call, Answered on another device, Connection lost) and releases the microphone | `Layout.callControl`, MR-15 | `client/tests/calls.cjs` |
| HM-FEA-198, HM-SUR-196 | Call row in the chat | The call record (uor-comms #72, content kind 16), which the caller's engine sends to the direct chat when a call ends, drawn on the caller's side: Voice call with its length, No answer or Missed call, Declined, Cancelled. A press calls back; it is neither edited nor forwarded | `Timeline.kindIsRow`, `callMark`, `callMissedFor`, MR-17 | `client/tests/calls.cjs`, `compare-model.mjs` |
| HM-JRN-066, HM-SUR-196 | Missed call | An incoming call nobody answered, or one its caller cancelled, is a missed call: its row's phone is marked, and it is the chat list's preview and counted unread (the engine counts the record as a row). Pressing the row calls back | `Timeline.callMissedFor`, MR-17 | `client/tests/calls.cjs` |

The inventory had matching items for all five, each Phase 3 and each covering video and group calls too. No rows were added: the voice part of each is in Phase 2, as the inventory's "Open for Ilya" now records, and its phase column stays 3 for the rest.

## Order for the rest

Each step is one or more small pull requests, each with its rule in `app/src/Messenger`, its suite in `client/tests`, and a row here.

1. **Voice** (5 rows above): built; the page pins 7f10769b, which carries the call record (uor-comms #72).
2. **Spaces** (30 items): `engine.createSpace`, `engine.children`, `transport.askIn`.
3. **Asking to join and reporting** (13 and 4 items): `engine.notes`; the page must load `notes.mjs`.
4. **Verifying a contact** (17 items): `verify.mjs`, the record kept with the person's settings on their devices.
5. **Sharing history with later members** (4 items): the `history` setting.
6. **Presence** (2 items): `transport.presence`, off until the person turns it on.
7. **Items that need nothing of the engine** (about 62): export, the slash commands, app lock, share into the app, notification actions, language, and the rest.
8. **Devices and moderation screens** (about 47): what the Prism frame and the engine's rules already give, drawn.

## Waits on something outside this repository

| What | Items | Waits on |
|---|---|---|
| Restoring message history after recovery | 8 | The Prism frame giving a page a way to seal to the id's own key (uor-comms decision 35, `host/README.md` "Copies of keys") |
| Push | 3 | An always-on member node, which does not exist (uor-comms `docs/PHASE2-PROPOSALS.md`, P5) |
| Muting a member; handing a room over | 2 | Rules the engine does not have (P7 and P8 there) |

## Known gaps found while building

- **The page could not open the rules holo it is published with** (fixed on 2026-11-29). The holo `prism-code` 0.11.5 builds begins `UORC`, and the worker runtime the page loaded beside it, `try/vendor/prism-code` 0.2.0, read only `HOLO`, so the standalone page ran on its built-in rule copies (`RULES.note`). `try/vendor/prism-code` is now 0.11.5 (its `VENDOR.md`), which reads both, and the test harness serves the worker runtime packaged from this repository (`bootstrap/worker-runtime.mjs`) instead of the published one, so a stale cache no longer hides the gap. `real.cjs` and `rules.cjs` pass "holo verified" again. The copies are still checked against the model by `client/tests/compare-model.mjs`.
- **One start-up check follows the same gap.** `start.cjs`, "the earlier in-tab engine database is deleted", passes when the page opens the rules holo and fails when it cannot: without that load the welcome shows before the old database is gone, and the check reads the list 1.5 s later. The deletion is asked for either way; whether it always completes was not looked into.

- **The lists inside a choice did not answer on a phone.** On one pane a choice is a sheet, which the page's click handler does not reach; the pin and poll lists of #16 and #18 relied on it. Each now has its own handler (`onPick`), in the threads change.
