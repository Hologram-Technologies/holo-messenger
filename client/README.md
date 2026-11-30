# Client

The Holo Messenger interface: one static page, no build step, no dependencies. It loads itself and the rules holo and its loader from the same site, and the pinned uor-comms engine from uor-foundation.github.io, which it runs only once every file matches its BLAKE3 (the repository README, "Engine").

Open it from a web server (the engine needs IndexedDB and a secure page, https or localhost).

## State

Real people only (2026-11-21). Every chat is a room on the uor-comms engine, between real browsers; nothing is made up. There is no sample mode: its people, chats, scripted replies, simulated situations, sample devices, verification, receipts and recovery kit were removed, and the storage it left in a browser is deleted on load.

First run: a welcome, Create my Prism ID (made in this browser by the Prism frame; your other devices can join it), your name (your profile: people in your chats see it; a picture can be added in Account), then one notice, its why, how and what as plain sentences with no labels:

> Messages go between real browsers, and no server keeps them. They are end-to-end encrypted: only the devices of the people in a chat can open them. Browsers find each other through ntfy.sh, a public server, and the people you connect to and a public Google server see your network address. Both people must be online at the same time. On different networks, messages go through a member's device that passes messages on: one step, with both of you online through it.

The strip on top says "Messages are end-to-end encrypted." and the connection. The full statement of what is real is under Help and about.

Then the empty chat list, with Invite someone and Open an invite.

Works between real people: direct chats and groups, read receipts (two ticks once someone has read your message, the read colour once everyone has, and who in Message info; unread counts over the whole chat; Send read receipts in Privacy), who in a chat this browser reaches, invite links both ways, names you give your contacts (kept only in this browser), send, reply, edit, group links with a preview of the name, picture and member count, groups anyone with the link can join, one reaction per person (picking another replaces it), delete for everyone, forward, mentions, emoji drawn as the pinned Twemoji graphics (below), search, paging, reload restore, roles and removal through the engine, a message written as its sender was banned left out (soft-fail), typing notices, and a placeholder for content newer than this engine reads.

Not built, so not shown: pictures, files, the camera and voice (message content version 1 holds text only); "online" and when someone read a message (the engine cannot know); verifying people; blocking, reporting and message pins. A group's name, description and picture reach every member through the engine; until the bytes arrive the group shows as "Group · N people". Two people on different networks reach each other through a member's device that passes messages on (You, Privacy, "Pass messages on for my chats", off by default): one step, both ends online through it; what passes is sealed, and the member opens it only as a member of that chat.

The page asks the verified holo for nine of its rules and compares every answer with a built-in copy (205 answers, none differ in the tests); the other rules are built-in copies of the model's definitions, listed under Help and about.

## Emoji

Every emoji the page shows, in messages, reactions, the picker, the quick reactions, previews and names, is drawn from Twemoji 17.0.3 (jdecked/twemoji), copyright 2022 to present Jason Sofonia and Justine De Caires, and 2014 to 2021 Twitter, licensed under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/). The graphics are unchanged. The message box keeps plain text and the system's emoji.

`emoji/v17.0.3/` holds the 4,009 SVG files packed by `emoji/pack.mjs` into 61 shards and an index, each named by its BLAKE3; the page pins the index's BLAKE3. The page fetches the index and one shard only when an emoji in it is first shown, from its own site (`pages.yml` publishes the folder at `messenger/emoji/`), checks each shard and file against its BLAKE3, and shows the system's emoji for a graphic that is missing or fails its check. Copy, search, the message's bytes and screen readers keep the Unicode text: each picture carries its emoji as `alt` and `aria-label`. `docs/emoji.md` holds the requirements.

## Prism ID

The page's only identity (uor-comms #46, decisions 24 to 26 in its docs/DESIGN.md), on engine version 047052d7 from uor-comms a04d62e, which seals every message, edit and reaction (#47) and carries profiles (#48).

The page runs the Prism frame, `<prism-frame>`, mounted out of sight as Foundry mounts it: the frame makes the Prism id and links, lists, removes and recovers its devices, and You, Devices opens its own panel. The engine's `prismSigner` (`prism.mjs`), opened with the frame, its `verifySession` and the engine's store, is signer and verdict to the engine and the transport: events are signed with `frame.sign`, the sender is the Prism id and the device the Prism device, and a device whose removal is heard is refused from then on. The welcome makes the Prism ID; your name stays a step of the page, since the frame gives none. An invite link carries only the Prism id, `#p1.` and the 64 hex digits after `sha256:` in its κ, and opening it calls `transport.reach` with those 32 bytes; a group's link, from Group link in its info, adds the room's address (`#pg1.<id>.<room>`). A uc1 or ug1 link says it is from an older version. A browser with an identity or chats from before Prism ID is told once that they cannot be kept, then they are cleared and it starts again under its Prism ID. Chats kept under another Prism id than the frame holds (this browser was removed, or joined another id) are not shown, and Start fresh is offered. `trust.mjs` is never fetched. Every message, edit and reaction is sealed (below).

The frame is the repository's own `frame/` and `identity/`, which `frame.lock` binds to the template and which are byte for byte uor-comms `frame/` at the commit `prism-frame.lock` names. `pages.yml` publishes it with `frame/publish.mjs` at `messenger/frame/`, for this site's address, after checking every file against `prism-frame.lock`, and stops if the frame it makes is not the one the page pins. The page fetches it from there, checks its SHA-256 and runs only those bytes; the frame checks its panels and Prism id the same way. The page sets no Content-Security-Policy, so nothing was changed for the frame's relay (ntfy.sh, https and wss).

## Sealed rooms

Every message, edit and reaction is sealed on the sender's device before it is addressed (uor-comms #47, decisions 27 to 30): the engine is opened with a keyring (`keys.mjs`) whose X-Wing seed is made once per device and kept encrypted with the Prism ID's workspace key, so only a device of that Prism ID opens it after a reload. There is no unsealed send. A message whose key has not reached this device, such as one sent before you joined, shows as "Can't open this message on this device." and is read again when a key arrives. The mark at the top of each chat, "Messages are end-to-end encrypted", opens what is sealed, the key epoch this device sees, and what stays readable: the chat's name, description and picture, who is in it and when they send. The vendored X-Wing is audited by its author only.

## Read receipts

Privacy, Send read receipts: off, nobody sees when you have read their messages, and, as WhatsApp, you do not see when others have read yours (no read ticks, no Read by). Unread counts stay. It applies at once.

## Settings on your devices

Pinned chats and each chat's notification level (mute included) follow you to your other devices on the same Prism ID, over the Prism frame's app channel, sealed so only those devices open them (uor-comms decision 32). They are kept in this browser too; the newest change wins, and a browser catches up when it starts. At most three chats stay pinned on every device: the three pinned most recently, then the lower room address on equal times. Favourites, drafts and what you have read stay in this browser.

## Profiles

Your name and picture are your profile (uor-comms #48): a signed record that reaches everyone who shares a chat with you, so they are public to them. Set the name on the first run, in Profile or in Account (NFC, at most 64 bytes; a longer one is refused with the count) and the picture in Account (scaled to at most 256 px). Every person shows by the name you gave them, else by their profile name, else by the start of their identity, with their profile picture where they have one; their card shows their profile name too, and a change shows live.

## Pinned messages

The first of Phase 2 (`docs/phase-2-coverage.md`). A pin and an unpin are content on the engine (uor-comms `KIND.pin` and `KIND.unpin`), and `engine.pinned(room)` gives the pinned messages in the order they were pinned, the same on every member's browser. Any member pins a message that was sent, in a direct chat too (`Menu.messageAction`, action 6); for each message the last pin or unpin decides. The bar over the messages shows the newest pin; a press goes to that message and the bar then shows the pin before (`Timeline.pinBackAfterPress`). Its button opens the list, where each pin has Unpin and Unpin all asks first. A pin makes no row in the chat. Pinning cannot be kept for admins: the engine has no power to pin.

## Actions, locations and contact cards

Content kinds 4, 7 and 6 of uor-comms, which the engine lists as rows (`Timeline.kindIsRow`). `/me text` sends an action, drawn with the sender's name first. Attach offers a location and a contact besides photos and files (`Composer.attachOffered`). A location is a position someone chose to send: where the browser says they are, after it asks, or typed; it shows as coordinates and opens in a maps app (a phone's `geo:`) or on openstreetmap.org only after a dialog that says so. No map is fetched. A contact card names a person and carries their invite link; Message opens that link as any invite link opens, or the chat with them if there is one. Both are sent again, never edited, and forwarding keeps what they are.

## Polls

uor-comms kinds 10 and 11 (one answer, or several), 12 a vote and 13 the end. Attach offers a poll: a question and 2 to 12 answers. Votes are open, and the new-poll dialog says so: every member sees who chose what. Each member has one vote, the newest; picking your answer again takes it back (`Timeline.pollChoiceAfterPick`), and with several answers each press adds or removes one. Only the person who asked ends it, after a question, and an ended poll takes no vote (`Timeline.pollEndOffered`, `pollVoteOffered`). The chat's info lists its polls. A poll is not edited or forwarded. Results hidden until the end are not offered: the votes are open events, so hiding them would only pretend.

## Threads

A thread message (uor-comms kind 5) names its thread's first message and is no row of the chat (`Timeline.kindIsRow`). Reply in thread, in a message's menu (`Menu.messageAction`, action 7), opens the thread beside the chat, in its info panel on a wide screen and over it on a phone: the first message, View in chat, the replies, and a composer. Under the first message, its reply count, who replied last and how many are new open the thread. The chat's info lists its threads, All or Mine (started or replied in). New replies are counted per thread from the one read marker a chat has (uor-comms decision 22), so reading the chat to its end reads its threads; Threads in the menu over the chats lists the chats with new replies in threads (`Layout.overflowItem`, item 5).

## Why this folder is exempt from the gate

The gate refuses non-Prism code everywhere else in this repository. A browser page cannot be written in LexLean, so files under `client/` are not counted. The exemption is in `xtask/src/audit.rs` and covers this folder only.

## Size budget

150 KB, counted as sent: the page's size after compression, which is what a browser downloads. Decided by Ilya on 2026-11-19. The raw size is not the budget.

Since 2026-11-30 the page counted is the copy published, not this file: `bootstrap/page.mjs` takes the comments out (scripts through Terser with nothing compressed or renamed, style and HTML comments dropped), and pages.yml, the holo (`bootstrap/view.mjs`) and the client tests all use that copy. Run as `node bootstrap/page.mjs <out>` it refuses a copy over `Budget.firstLoadBytes` (153,600), measured with Node's gzip at its default level; check.yml runs it on every pull request. Before, nothing measured the page: the figures below were taken by hand with `gzip -c client/index.html`. On 2026-11-30, at 697cb2b, client/index.html is 466,650 bytes raw and 152,857 compressed by `gzip -c` (153,353 by Node); the published copy is 337,220 bytes raw and 114,255 compressed by `gzip -c` (115,160 by Node), about 38 KB smaller as sent and 38 KB under the budget. With app lock, the sticky day, one sound at a time, Bigger box and code blocks, client/index.html is 475,846 bytes raw and 156,215 by `gzip -c`; the published copy is 344,264 bytes raw and 116,822 by `gzip -c` (117,769 by Node), about 35.8 KB under the budget.

On 2026-11-21, real users only, the page is 330,728 bytes raw and 107,411 bytes compressed (`gzip -c client/index.html | wc -c`; 107,217 at level 9), down from 406,983 and 131,086 with sample mode, so about 42 KB of the budget is left. On 2026-11-22, with the emoji graphics, it is 336,542 bytes raw and 109,777 compressed (109,576 at level 9), about 40 KB under the budget. On 2026-11-22, with group links, open groups and the Prism ID prep, it is 347,077 bytes raw and 113,217 compressed (113,031 at level 9), about 37 KB under the budget. On 2026-11-22, with Prism ID the only mode, it is 341,332 bytes raw and 111,308 compressed (111,120 at level 9), about 39 KB under the budget. On 2026-11-23, with sealed rooms, 345,489 bytes raw and 112,873 compressed (112,682 at level 9), about 37 KB under. With profiles, 350,132 bytes raw and 114,273 compressed (114,081 at level 9). With settings on your devices, 352,927 raw and 115,318 compressed (115,129 at level 9), about 35 KB under. With the reaction button and the pin limit, 354,480 raw and 115,767 compressed (115,580 at level 9), about 34 KB under. With read receipts hidden while yours are off, 355,234 raw and 116,032 compressed (115,839 at level 9), about 36 KB under. The engine files are fetched at every start and not counted, and neither are the emoji shards, which are fetched only when an emoji is shown. On 2026-11-26, at the end of Phase 1, with Block and the last page items, it is 412,770 bytes raw and 135,284 compressed, about 14 KB under the budget; before those, with the invite count, this device's key and the new-version notice, it was 407,178 bytes raw and 133,618 compressed, about 16 KB under the budget; before those, with the upload bar and video recording, it was 401,733 bytes raw and 131,902 compressed, about 18 KB under the budget; earlier that day, on engine 4e73f948 with media and the page fixes, it was 397,527 bytes raw and 130,505 compressed, about 19 KB under the budget. On 2026-11-30, with Phase 2's pins, kinds, polls, edit history and threads, it was 448,260 bytes raw and 146,360 compressed; with slash commands, sent-message history and export it is 454,704 bytes raw and 148,611 compressed, about 5 KB under the budget. With voice calls it was 151,838 compressed; with Show joins and leaves, emoji while typing and the formatting toggles it is 465,515 bytes raw and 152,477 compressed, about 1.1 KB under the budget.

## Tests

`client/tests` holds the checks for this page, plain JavaScript run with Node and Playwright on this machine; its README says how to run each.
