# Client

The Holo Messenger interface: one static page, no build step, no dependencies. It loads itself and the rules holo and its loader from the same site, and the pinned uor-comms engine from uor-foundation.github.io, which it runs only once every file matches its BLAKE3 (the repository README, "Engine").

Open it from a web server (the engine needs IndexedDB and a secure page, https or localhost).

## State

Real people only (2026-11-21). Every chat is a room on the uor-comms engine, between real browsers; nothing is made up. There is no sample mode: its people, chats, scripted replies, simulated situations, sample devices, verification, receipts and recovery kit were removed, and the storage it left in a browser is deleted on load.

First run: a welcome, Create my identity (the identity and a non-extractable device key, made in this browser), your name (kept on this device; until profiles exist others do not see it), then one notice:

> Why: Holo Messenger sends real messages between real browsers, and no server keeps them. It is early: nothing is encrypted yet, so send nothing sensitive.
> How: Connection setup goes through ntfy.sh, a public server; the people you connect to and a public STUN server (Google's) see your network address. Both people must be online at the same time.
> What: Two people on different networks can reach each other through a member's device that passes messages on, such as a computer left open on this page. That is one step, both ends must be online through that device, and it is not encrypted yet. Invite someone with your link, or open an invite someone sent you.

Then the empty chat list, with Invite someone and Open an invite.

Works between real people: direct chats and groups, read receipts (two ticks once someone has read your message, the read colour once everyone has, and who in Message info; unread counts over the whole chat; Send read receipts in Privacy), who in a chat this browser reaches, invite links both ways, names you give your contacts (kept only in this browser), send, reply, edit, one reaction per person, delete for everyone, forward, mentions, emoji drawn as the pinned Twemoji graphics (below), search, paging, reload restore, roles and removal through the engine, typing notices, and a placeholder for content newer than this engine reads.

Not built, so not shown: pictures, files, the camera and voice (they wait on encryption); "online" and when someone read a message (the engine cannot know); verifying people or devices; a recovery kit or linked devices (the device key cannot leave this browser, so the identity lives here only); blocking, reporting and message pins; groups anyone can join (uor-comms item 8). A group's name, description and picture reach every member through the engine; until the bytes arrive the group shows as "Group · N people". Two people on different networks reach each other through a member's device that passes messages on (You, Privacy, "Pass messages on for my chats, even ones this device has not opened", off by default): one step, both ends online through it, not encrypted yet.

The page asks the verified holo for nine of its rules and compares every answer with a built-in copy (173 answers, none differ in the tests); the other rules are built-in copies of the model's definitions, listed under Help and about.

## Emoji

Every emoji the page shows, in messages, reactions, the picker, the quick reactions, previews and names, is drawn from Twemoji 17.0.3 (jdecked/twemoji), copyright 2022 to present Jason Sofonia and Justine De Caires, and 2014 to 2021 Twitter, licensed under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/). The graphics are unchanged. The message box keeps plain text and the system's emoji.

`emoji/v17.0.3/` holds the 4,009 SVG files packed by `emoji/pack.mjs` into 61 shards and an index, each named by its BLAKE3; the page pins the index's BLAKE3. The page fetches the index and one shard only when an emoji in it is first shown, from its own site (`pages.yml` publishes the folder at `messenger/emoji/`), checks each shard and file against its BLAKE3, and shows the system's emoji for a graphic that is missing or fails its check. Copy, search, the message's bytes and screen readers keep the Unicode text: each picture carries its emoji as `alt` and `aria-label`. `docs/emoji.md` holds the requirements.

## Why this folder is exempt from the gate

The gate refuses non-Prism code everywhere else in this repository. A browser page cannot be written in LexLean, so files under `client/` are not counted. The exemption is in `xtask/src/audit.rs` and covers this folder only.

## Size budget

150 KB, counted as sent: the page's size after compression, which is what a browser downloads. Decided by Ilya on 2026-11-19. The raw size is not the budget.

On 2026-11-21, real users only, the page is 330,728 bytes raw and 107,411 bytes compressed (`gzip -c client/index.html | wc -c`; 107,217 at level 9), down from 406,983 and 131,086 with sample mode, so about 42 KB of the budget is left. On 2026-11-22, with the emoji graphics, it is 336,542 bytes raw and 109,777 compressed (109,576 at level 9), about 40 KB under the budget. The engine files are fetched at every start and not counted, and neither are the emoji shards, which are fetched only when an emoji is shown.

## Tests

`client/tests` holds the checks for this page, plain JavaScript run with Node and Playwright on this machine; its README says how to run each.
