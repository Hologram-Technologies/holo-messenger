# Phase 1 interface coverage

2026-11-30: Phase 1 is complete and published at https://hologram-technologies.github.io/holo-messenger/messenger/. Ilya's check passed on a real phone and a second device over real Wi-Fi: messages both ways, a reload, and messages again. The live page ran engine dbee4ea5 (uor-comms dc18ed1, #70: hellos within ntfy.sh's rate limit) on main 9dbf08f, after #21 to #25: the repin to the manifest's commit cb16cd8, the repin to dbee4ea5, prism-code 0.11.5's browser runtime, no notifications prompt over a naming step with a direct chat's invitation worded as a chat, and Start chat from an invite link waiting to reach the person. The same day the uor-comms side's live check (a browser and a phone-sized Chromium over the real ntfy.sh) passed, including a reload and a quick Start chat.

2026-11-27: pinned engine 047052d7 (uor-comms a04d62e, #67). A device recovered with a kit now admits what its person's removed devices signed once a device in good standing builds on it, so the chats arrive as theirs and receive again: HM-FEA-123, recovery, moved to built, checked by recovery.cjs. The counts were taken again from the rows: 215 items, 215 built, 0 partly, 0 not built. Phase 1 is complete.

2026-11-26, Ilya's three rulings and the last page work. One: a row the Prism frame does counts as built where a test drives it (ten rows, by prism.cjs and recovery.cjs); HM-FEA-123, recovery, stays partly until the engine admits what a removed device signed before its removal (UOR-Foundation/uor-comms#64). Two: what needs an engine feature that is not published moved to Phase 2: verifying another person left this table (HM-FEA-122, HM-JRN-040, HM-SUR-129, HM-SUR-130, HM-SUR-132), and six rows are built with one part moved (a trust icon, a reason on delete, read times, the edit history). Three: seven rows of page work were built and checked by fixes.cjs: Block, a person's link and Share contact, the picture in the profile dialog, the first-run steps, and the link shortcut. The counts were taken again from the rows: 215 items, 214 built, 1 partly, 0 not built.

2026-11-26, recovery: recovery.cjs drives the Prism frame's recovery kit through the page: the kit is saved, a browser that never held the ID recovers it, and chats on as that ID. No verdict changed, and five rows now say what was driven. It found that after recovery the engine refuses the events the removed devices signed, so the recovered browser's existing chats arrive as invitations and do not receive what others send next (HM-FEA-123, HM-JRN-024).

2026-11-26, Ilya's ruling: seven items left Phase 1 (drop in the inventory) and their rows here, because the design makes them unnecessary: the search index, its setting and its dialogs (HM-FEA-168, HM-FEA-172, HM-SUR-184), and the encryption reminders, the identity confirmation and confirmed screens and the home banners (HM-SUR-133, HM-SUR-135, HM-SUR-137, HM-SUR-314). Two rows moved to built because the part they lacked was dropped: HM-SUR-060 (a loading and an error state for one chat) and HM-SUR-061 (a run of 100,000 messages). The counts were taken again from the rows: 220 items, 191 built, 23 partly, 6 not built.

2026-11-26, last: four more rows built in the page and checked by fixes.cjs: inviting several people with a count and Invite anyway (HM-JRN-027, HM-SUR-049), this device's key (HM-SUR-233) and a notice that a new version of the page is ready (HM-SUR-249). The counts were taken again from the rows: 189 built, 25 partly, 13 not built.

2026-11-26: pinned engine 4e73f948 (uor-comms b16185b: #49 sealed attachments, #50 locked rows). The page sends and shows files through engine.attach and engine.file, and four page-only items were built. Twenty-one rows were judged again against the page, media.cjs and fixes.cjs: twenty-one moved to built, the camera (HM-FEA-146) and the upload bar (HM-SUR-146) among them. The counts were taken again from the rows: 185 built, 28 partly, 14 not built.

2026-11-23, last: Ilya ruled the name order: the name you gave someone, else their profile name, else the start of their identity; a person's card shows their profile name when you have named them (HM-FEA-011). No verdict changed.

2026-11-23: HM-FEA-072 moves to built: with Send read receipts off the page shows nobody's receipts, as WhatsApp (Ilya, amending uor-comms decision 22). The client suites were not run on it. The counts were taken again from the rows.

2026-11-23: HM-SUR-318 moves to built: a 32 px reaction button beside each bubble opens the reaction menu (the size is the inventory row's; Budget names none, and no rule copy changed). Pins synced from other devices keep the three-pin limit, the same three everywhere. The client suites were not run on it. The counts were taken again from the rows.

2026-11-23: pins and notification levels follow you to your other devices over the Prism frame's app channel (decision 32), newest wins; client only, the engine pin is unchanged. HM-JRN-061 was read again and moves to built: saveUi() has answered false on a storage failure since 7a287dd, so setLevel() does put the level back, and the row had not been judged again; saveUi() now also answers false before the chats show. This pass read code only; the client suites were not run on it. The counts were taken again from the rows.

2026-11-23: pinned engine 5405b44d (uor-comms 9c890c0: #48 profiles, and sealed rooms meeting on topics from their epoch secrets). A person's name and picture are their profile, public to everyone who shares a chat with them, shown wherever the person appears; HM-FEA-012, HM-SUR-156 and HM-SUR-224 move to built, and HM-FEA-011 and HM-SUR-013 name what is left. This pass read code only; the client suites were not run on it. The counts were taken again from the rows.

2026-11-23: pinned engine 8c2803b9 (uor-comms 1edc0b6: #47 sealed rooms, on #46). HM-FEA-121, HM-JRN-010 and HM-FEA-021 (direct chats, which waited only on encryption) move to built: every message, edit and reaction is sealed, with no unsealed send. The media rows now name what they wait on, a content version with attachments, no longer encryption; no verdict of theirs changed. This pass read code only; the client suites were not run on it. The counts were taken again from the rows.

2026-11-22: pinned engine ff6bb9be (uor-comms d54a44a: #46 Prism ID, on #45 and #44). Prism ID is the page's only identity: the rows of identity, onboarding, recovery and own devices were read again against the page and moved where the Prism frame's panel now holds what they name; those screens are the frame's, so they are partly at most. This pass read code only; the client suites were not run on it. The counts were taken again from the rows.

2026-11-22: pinned engine d25ea604 (uor-comms 3d0f4f2: #43 group link previews and open groups, #44 soft-fail, #45 link joiners reach every member and one reaction per member). HM-SUR-036 was judged again against the page and preview.cjs and moved to built; groups anyone with the link can join are offered. Reactions (HM-FEA-055) and the timeline rows were judged again against messages.cjs and softfail.cjs: changing a reaction replaces it on every browser, and a message written as its sender was banned shows nowhere and is not counted unread; no verdict changed. The counts were taken again from the rows.

2026-11-22: the page draws every emoji from the pinned Twemoji 17.0.3 graphics (HM-CAP-228, `docs/emoji.md`); HM-FEA-098 and HM-SUR-104 were judged again against the page and emoji.cjs, and neither verdict changed.

2026-11-22, later: HM-SUR-317 (typing bubble) was decided by Ilya not to be drawn, so it left Phase 1 (drop in the inventory) and its row here; the counts were taken again from the rows: 227 items, one fewer not built.

2026-11-21, last: pinned engine 48641293 (uor-comms cbf6184, #41 read receipts and #42 reachability); the receipt, tick, unread and Mark read rows were judged again against the page and receipts.cjs. Later the same day, by Ilya's ruling that read implies delivered, the tick shows two ticks once someone has read a message and the read colour once everyone has; the rows held back by the tick were judged again (two moved to built).

2026-11-21, later still: pinned engine def97d51 (uor-comms 909cba3, #40, the member relay); no verdict changed, since no row waited on the relay alone.

2026-11-21, later: pinned engine 6c61e9f2 (uor-comms 4bcebfe, #38), which serves a settings change's name, description and picture to every member; eight rows that waited on it were judged again against the page and the three-browser room-settings run (Ben and Cam see the name, description and picture at creation and after a change), six moved from partly to built.

2026-11-21: sample mode was removed; the page runs only on the uor-comms engine with real people, and this coverage now counts real people only.

The page, `client/index.html`, has no sample people, rooms or messages. Every chat is a room on the uor-comms engine (pinned version 047052d7…, commit a04d62e), between real browsers that reach each other through invite links carrying a Prism ID. Nothing is encrypted yet, and the page never shows a message as delivered, read, encrypted or verified, or a person as online.

Scope: the 215 Phase 1 items (226 judged on 2026-11-19, two added on 2026-11-20 by the wa-ui pass, `docs/wa-ui-gap.md`, HM-SUR-317 removed on 2026-11-22, and seven removed on 2026-11-26, and five moved to Phase 2 on 2026-11-26) a person can see or use (features, journeys and surfaces; capabilities are left out), judged against `client/index.html` as it stood on 2026-11-21.

How it was judged: on 2026-11-21 every row was read again against the page's code, against the acceptance check its inventory row names, and given the lower verdict when torn. This pass read code only; it drove nothing in a browser. Items marked adapt in the inventory were judged on their adapted intent. Where an item needs something the engine does not have yet, the row names it. The engine's limits that recur below: people on different networks meet only through a member's device that passes messages on, one step; there is no encryption, no delivery report (receipts say who has read), no profiles and no Prism ID.

Not exercised by anyone: two browsers on different networks, a real network drop, reading a picture code with a camera, real touch gestures, and any browser other than one Chromium.

- built: it works between real people now, with its main states.
- partly: some of it works between real people; the last column says what is missing.
- not built: nothing in the page does this; the last column names what it waits on in uor-comms, or why it was removed with sample mode.

| Domain | items | built | partly | not built |
|---|---|---|---|---|
| identity and devices | 10 | 10 | 0 | 0 |
| onboarding and recovery | 15 | 15 | 0 | 0 |
| rooms and membership | 28 | 28 | 0 | 0 |
| encryption and verification | 7 | 7 | 0 | 0 |
| moderation | 2 | 2 | 0 | 0 |
| timeline and events | 35 | 35 | 0 | 0 |
| composer | 24 | 24 | 0 | 0 |
| media and attachments | 16 | 16 | 0 | 0 |
| search | 9 | 9 | 0 | 0 |
| notifications | 11 | 11 | 0 | 0 |
| settings | 18 | 18 | 0 | 0 |
| navigation and layout | 40 | 40 | 0 | 0 |
| Total | 215 | 215 | 0 | 0 |

| HM ID | domain | name | verdict | where in the page | absent |
|---|---|---|---|---|---|
| HM-FEA-011 | identity and devices | User profile | built | profile(id) opened by data-user from memList(), a bubble's name or picture, and personRow()'s info button: the name you gave, else their profile's name (engine.profiles, engProf), with their profile picture; when you named them, a line gives their profile name, Holo ID (personRows), Message, Mention | a person's link opens their card when this browser knows them and has no chat with them, and their chat when it has one; the card's Share contact copies the link (fixes.cjs) |
| HM-FEA-012 | identity and devices | Edit profile | built | nameDlg("me") from data-acname (Profile and Account) and askName(); setName("me") normalises the name to NFC, refuses it over 64 bytes in plain words, and publishes it as your profile (engProfSet, engine.profiles.set); Your picture (data-acpic, myPic) scales the picture to at most 256 px as JPEG, stores it (store.put) and publishes its address | - |
| HM-JRN-001 | identity and devices | Sign out | built | signOut() confirmDlg "Sign out and delete everything here?": your Prism ID stays on your devices and Devices removes this one, then deletes the hm- keys and engWipe() | - |
| HM-JRN-003 | identity and devices | Session opened in another tab | built | lockScreen("ask"/"moved") over BroadcastChannel "hm-lock", Use it here (data-take) | - |
| HM-SUR-002 | identity and devices | Session lock screens | built | lockScreen() shows the take-over and moved-tab screens | - |
| HM-SUR-005 | identity and devices | User info card | built | profile(): Message, Mention, Name only you see, Holo ID, Invite to a group (personRows, inviteRooms); Make admin, Make moderator, Dismiss, Remove from group, Ban, Lift the ban only where offered() allows (engCan, engCanLv, personAct) | adapted: Block is a list of this browser, about the direct chat; they are not told (blocked, setBlock; fixes.cjs) |
| HM-SUR-009 | identity and devices | Sign-out dialog | built | signOut(): the dialog says every chat, name and setting here is deleted, the Prism ID stays on your devices, and it cannot be undone | - |
| HM-SUR-011 | identity and devices | Clear data confirm dialog | built | signOut() asks before deleting; Delete and sign out (danger) | - |
| HM-SUR-012 | identity and devices | User info sub-views | built | profile(): picture, name, role line, personRows(), Message, Mention, the moderation rows | adapted: Block in place of ignore, a list of this browser (fixes.cjs) |
| HM-SUR-013 | identity and devices | Edit profile screen | built | nameDlg("me"): #cn2 marked data-was, guardLeave() asks before leaving changes, Save (data-acsave); the 64-byte refusal keeps the dialog open | - |
| HM-FEA-018 | onboarding and recovery | Recovery prompts | built | the Prism frame's panel, opened from You, Devices: the recovery kit waits there (Save recovery kit) until saved | the Prism frame's screen, opened from the page; the frame offers Save your recovery kit on its first screen, and the page raises no prompt of its own; recovery.cjs |
| HM-JRN-008 | onboarding and recovery | First launch | built | start-up: storageOk() else noStorage() with Try again or Carry on; a new browser gets welcome(), a returning one engineStart(true) | - |
| HM-JRN-009 | onboarding and recovery | Register | built | welcome() Create my Prism ID, engineStart() has the frame make the Prism id and opens the engine on the prismSigner, askName(), notice(), then the chat list with Invite someone and Open an invite | - |
| HM-JRN-010 | onboarding and recovery | First-time encryption setup after register | built | adapted, nothing to set up: engineStart() makes this device's X-Wing seed once (prSeed), kept sealed with the Prism ID's workspace key, and opens the engine with its keyring | - |
| HM-JRN-011 | onboarding and recovery | Sign in with password | built | adapted: no password; an ID is brought to a browser by the frame's link and six digits (prism.cjs) or by its recovery kit (recovery.cjs) | - |
| HM-JRN-016 | onboarding and recovery | Set up recovery | built | the Prism frame's panel, opened from You, Devices: Save recovery kit, Add a guardian | the Prism frame's screen, opened from the page; saving the kit is driven by recovery.cjs; adding a guardian is not driven |
| HM-JRN-023 | onboarding and recovery | Post-login onboarding | built | firstRun(): askName() then notice(), each shown until done (EN.meta "myname", "noticed"), also after a reload | the name step can be skipped, and notifications are a step of their own, asked once (askName, notifStep; fixes.cjs) |
| HM-JRN-024 | onboarding and recovery | Verify by recovery key | built | the Prism frame's panel, opened from You, Devices: Use a recovery kit | the Prism frame's screen, opened from the page; driven by recovery.cjs |
| HM-SUR-015 | onboarding and recovery | Loading and splash screens | built | #boot "Loading…" removed on DOMContentLoaded; busy("Restoring…") after 300 ms on a resume; bootOut() offers Reload or Sign out after 5 s | - |
| HM-SUR-016 | onboarding and recovery | Fatal error page | built | "This browser is too old" page with Try again; engFailed() when the engine cannot be loaded and checked, with Try again | - |
| HM-SUR-017 | onboarding and recovery | Welcome page | built | welcome(): Create my Prism ID, which other devices can join; says when an invite link was opened | no route on the welcome itself: after the Prism ID is made, You, Devices offers Use an ID you already have and Recover with a kit (prism.cjs, recovery.cjs), and the chats made first are met by Start fresh |
| HM-SUR-018 | onboarding and recovery | Auth page frame | built | stage() frame shared by welcome(), askName(), notice(), noStorage(), engLost(), engFailed() | - |
| HM-SUR-024 | onboarding and recovery | Encryption setup after registration | built | adapted to identity setup: welcome() shows "Creating your Prism ID…" with a progress bar while engineStart() runs; a failure opens engFailed() with Try again | - |
| HM-SUR-028 | onboarding and recovery | Session restore error dialog | built | engLost("keys") and engLost("older"): says what was found, shows nothing partial, Start fresh (engWipe, engineStart) | - |
| HM-SUR-029 | onboarding and recovery | Storage evicted dialog | built | engLost("evicted") when browserStore reports evicted: "The chats were cleared", Start fresh | - |
| HM-FEA-021 | rooms and membership | Direct chats | built | engOpenDm(): findDirect() reuses the one room per pair, else createDirect(); startDm() confirms first; sealed like every chat | - |
| HM-FEA-037 | rooms and membership | Chat list | built | drawList() rows from engSyncNow(): picture, name, preview(), listTime(), rowMark() count, dot or @, unsent "!", pin and mute marks | - |
| HM-FEA-038 | rooms and membership | Mark read / unread | built | Mark as read moves the engine's marker (engMarkRead); Mark as unread is a mark of this browser on the chat (r.um), kept across reloads and cleared when the chat is opened; fixes.cjs | adapted: nobody else is told, since the engine's read marker only moves forward (uor-comms #41) |
| HM-FEA-039 | rooms and membership | Invites in the list | built | drawList() Invitations section: "X invited you", Accept (data-accept), Decline (data-decline) | - |
| HM-FEA-041 | rooms and membership | Start a chat | built | adapted, invite links in place of codes: newChat(): New group, Invite someone (engInviteDlg), Open an invite (openInviteDlg), People you can reach; a pasted #p1 link opens engLinkOpen() | - |
| HM-FEA-042 | rooms and membership | Create room | built | createRoom() then engMakeRoom(): createRoom on the engine, name, description and picture by changeSetting, then invitePeople() | - |
| HM-FEA-044 | rooms and membership | Room details | built | drawPanel(): hero, Search, Mute, Links (data-files), members (memList), Notifications (data-levels), favourites, Roles and permissions, Leave where offered() names leave | - |
| HM-FEA-045 | rooms and membership | Edit room details | built | editRoom(): pickPic() picture, name, description where mayChangeSetting allows (engMay); data-was and data-dirty with guardLeave(); each change one changeSetting | - |
| HM-FEA-046 | rooms and membership | Member list | built | memList(): #mq search, #mc count, you first, then by power with Admin and Moderator tags, Invited, and Banned for moderators | - |
| HM-FEA-047 | rooms and membership | Member profile | built | profile(): picture, name, role line, personRows(), Message | adapted: Block on a member's card, a list of this browser; in the group they share they show as before (fixes.cjs) |
| HM-FEA-048 | rooms and membership | Invite people | built | pickPeople() several at once from the people this browser holds a key for, then engInvite() | - |
| HM-FEA-050 | rooms and membership | Leave room | built | leaveDlg() confirmDlg "Leave <name>?", then engine.leave | - |
| HM-JRN-025 | rooms and membership | Start a direct chat | built | startDm() then engOpenDm(); engLinkOpen() offers Start chat with a name; the chat opens ready to type | - |
| HM-JRN-026 | rooms and membership | Create a room | built | createRoom(): name check, "Creating…" state, duplicate-name refusal; engMakeRoom() opens the room | - |
| HM-JRN-027 | rooms and membership | Invite people to a room | built | invitePeople() and engInvite(): one person as before; several show Inviting 2 of 5 with the name while they go out, then how many were invited, or one dialog naming who was not and why (Invite.inviteOutcome); fixes.cjs | - |
| HM-JRN-028 | rooms and membership | Receive and answer an invite | built | drawList() Invitations count badge; previewRoom() Join (engine.join) or Decline (engine.leave), with a name asked for an unnamed person's direct chat | - |
| HM-JRN-032 | rooms and membership | Leave a room | built | leaveDlg(): "You are the only admin" warning; the chat leaves the list once the engine admits the leave | - |
| HM-SUR-035 | rooms and membership | Room preview bar | built | previewRoom(id, st): invite, "Joining…", "Declining…", the "Invitation declined" toast; a refusal opens engAct()'s dialog with the engine's reason | - |
| HM-SUR-036 | rooms and membership | Room preview card | built | previewRoom(): picture, name, "X invited you · N people", description, Join; for a group link, engGroupLink(): transport.preview(room), the name, picture and member count only, "Anyone with the link can join and read this group's messages" for an open group, a name for the sender, Join (transport.hold then engine.join) or the refusal in plain words | - |
| HM-SUR-040 | rooms and membership | Room info card | built | drawPanel(): hero, description (data-topic), member count, Links, settings pencil (data-editroom); says when the name has not reached this browser (r.setMiss) | - |
| HM-SUR-041 | rooms and membership | Member list | built | memList(): #mc total, "n of m" when filtered, invited listed, "Nobody here matches" | - |
| HM-SUR-042 | rooms and membership | Member tile | built | memList() .rw.m row: picture, name or start of identity with Add name, role .tag, Invited | the trust icon moved to Phase 2 with verifying another person |
| HM-SUR-047 | rooms and membership | Create room dialog | built | createRoom(): name required, duplicate refused, description, picture, Create group | - |
| HM-SUR-048 | rooms and membership | Invite and new-chat dialog | built | pickPeople(): typing filters, picked people as removable chips (data-unpick), Invite by link (engInviteDlg) | - |
| HM-SUR-049 | rooms and membership | Invite progress and invite-anyway dialogs | built | engInvite(): the progress dialog (#ivp, #ivb), the outcome, and for a person this browser has not met a dialog that says so and offers Invite anyway, which sends the invitation and starts looking for them; fixes.cjs | - |
| HM-SUR-051 | rooms and membership | Room topic dialog | built | topicDlg() from data-topic: the whole description, Edit where engMay(r, "description") | - |
| HM-SUR-054 | rooms and membership | Invite row and decline menu | built | drawList() .inv row with Accept and Decline | - |
| HM-SUR-055 | rooms and membership | Start-DM confirmation sheet | built | startDm() confirmDlg "Start a chat with <name>?" | - |
| HM-FEA-121 | encryption and verification | Encryption by default | built | every engine is opened with keys (host/keys.mjs keyring), so every message, edit and reaction is sealed and there is no unsealed send; "Messages are end-to-end encrypted" (data-why="lock") at the top of every chat, whyDlg() says what is sealed, the epoch engine.encryption(room) gives, and what stays readable; a message whose key has not reached this device is a plain row, "Can't open this message on this device." | - |
| HM-FEA-123 | encryption and verification | Recovery | built | the Prism frame's panel, opened from You, Devices: Use a recovery kit brings the Prism ID back | the Prism frame's screen, opened from the page; driven by recovery.cjs: the chats the person was in arrive as theirs and receive again. What their lost devices sealed stays locked on the recovered one |
| HM-JRN-041 | encryption and verification | Verify own session by QR | built | the frame's Add a device or app shows the link as a QR code, confirmed by six digits | the Prism frame's screen, opened from the page; the link and its six digits, driven by prism.cjs |
| HM-JRN-046 | encryption and verification | Confirm identity on a new device | built | the Prism frame's panel, opened from You, Devices: the link offer and six digits; client/tests/prism.cjs links a second browser this way | the second browser's chats made before joining are met by Start fresh (prism.cjs) |
| HM-SUR-121 | encryption and verification | Recovery key entry dialog | built | the Prism frame's panel, opened from You, Devices: Use a recovery kit | the Prism frame's screen, opened from the page; driven by recovery.cjs |
| HM-SUR-122 | encryption and verification | Create recovery dialog | built | the Prism frame's panel, opened from You, Devices: Save recovery kit | the Prism frame's screen, opened from the page; driven by recovery.cjs |
| HM-SUR-138 | encryption and verification | Room footer warnings | built | drawRoom(): "Your role in this group is too low to send messages." when maySend() (offered()) refuses; engOustedWhy() when removed or banned | - |
| HM-FEA-237 | moderation | Message deletion | built | msgActs() offers Delete where engine.mayRedact allows (EN.may); deleteDlg() then engine.redact; every browser shows "Message deleted" | - |
| HM-SUR-271 | moderation | Delete message dialogs | built | deleteDlg() "Delete this message?": removed for everyone, cannot be undone; unsent ones removed from this page only | the reason field moved to Phase 2: engine.redact carries none |
| HM-FEA-055 | timeline and events | Reactions | built | engReact() one per person (reactionAfterPick; the engine keeps a member's newest, and changing it redacts every event in mine first): six quick emoji in msgMenu() and .qrow, "More emoji" picker() | - |
| HM-FEA-056 | timeline and events | Replies | built | engSend() with relates; .quote data-jump runs jump(); chainDlg() "Show the reply chain" | - |
| HM-FEA-057 | timeline and events | Read receipts and markers | built | engMarkRead() marks a chat read when its newest messages are on screen and the page is visible; tick(): two ticks once someone has read a message, the read colour once every other member has (read implies delivered); Message info lists the readers from engine.readers(); .day.new unread pill; Shift+PageUp to the first unread | read times moved to Phase 2: the engine gives none |
| HM-FEA-072 | timeline and events | Setting: show read receipts | built | Privacy, Send read receipts (rcSend): off, engine.sendReceipts(false) and, as WhatsApp (Ilya, amending uor-comms decision 22), seeRc() hides others' receipts from you: tick() shows no read state and whyDlg() no Read by. Unread counts unchanged; applySet() redraws every row at once | - |
| HM-FEA-073 | timeline and events | Setting: send read receipts | built | Privacy "Send read receipts" (rcSend) through engine.sendReceipts() and open({ receipts }); off keeps markers on this device | - |
| HM-FEA-074 | timeline and events | Setting: timestamps | built | every bubble shows clock() in .meta; the "12-hour clock" switch (data-sw2 h12) changes every time at once, kept in hm-set | - |
| HM-FEA-084 | timeline and events | Who reacted | built | whoReacted() from msgMenu "Reactions" (doAct "rx") or the .rxc chip, from messages().reactions (engRx) | - |
| HM-FEA-085 | timeline and events | Delivery status | built | tick(): clock while sending, one tick at sent, two once someone has read it, the read colour once everyone has, through Timeline.tickShown (delivery known only for a message someone has read); "!" (.tkb.bad) when the engine refused it opens whyDlg() with Try again (retry) and Remove (rmFail) | - |
| HM-FEA-086 | timeline and events | Unread marker and jump | built | openRoom() then toUnread() at the .day.new pill; roomMenu "Jump to first unread"; #toEnd badge counts new messages | - |
| HM-FEA-091 | timeline and events | Copy text, caption, link | built | doAct "copy" ("Copy text") from msgMenu() or the selection bar | - |
| HM-FEA-093 | timeline and events | Collapsed room changes | built | flush() folds three or more joins, leaves and changes into one line; "hide these N" | - |
| HM-FEA-094 | timeline and events | Link safety prompt | built | a[data-ask] click opens "Open this link?" | - |
| HM-SUR-060 | timeline and events | Room view | built | drawTimeline(): invited tile() with Join and Decline; joined timeline; the read-only notice when removed (engOustedWhy) | - |
| HM-SUR-061 | timeline and events | Timeline | built | drawTimeline() keeps a window of 80 to 240 rows (WIN, MAXW); onScroll() pages back 50 events at a time (engOlder) | - |
| HM-SUR-062 | timeline and events | Event tile | built | drawTimeline() row: sender name and picture in groups, clock(), rich() body, "edited", .rxc reactions, tick() with the read state from engine.readers() | - |
| HM-SUR-063 | timeline and events | Message action bar | built | drawRbar() after a long press: Reply, Copy, Forward, Delete, More (BARACT, barActs, doAct); on wide the bubble arrow .chv opens msgMenu() | - |
| HM-SUR-064 | timeline and events | Message context menu | built | msgMenu() from msgActs(): only what messageAction() and engine.mayRedact allow | - |
| HM-SUR-065 | timeline and events | Text message body | built | rich(): links, mention and room pills, code, strike, hidden text (.spoil), quotes, lists; "/me" italic; .ed "edited" | - |
| HM-SUR-067 | timeline and events | Undecryptable, hidden, redacted and error bodies | built | ghost(): "Message deleted", and the unsupportedShown() placeholder with its time for a newer kind; "has not arrived in full yet" while engWant() fetches; sysText() neutral line for an unknown change | - |
| HM-SUR-068 | timeline and events | State and system event tiles | built | engEvent() then sysText(): created, joined, left, invited, removed, banned, name, description, picture, and the neutral line | - |
| HM-SUR-069 | timeline and events | Event summaries | built | "N joined, N left · show", data-expand opens the run | - |
| HM-SUR-070 | timeline and events | New room intro | built | .intro: "X created this room", Add a description (engMay), Invite people (engCanAny) | - |
| HM-SUR-071 | timeline and events | Date separator | built | .day pill per day from dayText() and dayLabel() | - |
| HM-SUR-072 | timeline and events | Reply chain and reply preview | built | .quote data-jump; chainDlg(); drawCtx() "Replying to" over the field | - |
| HM-SUR-073 | timeline and events | Reactions row and picker | built | .rxc chip under the bubble (4 px over a received bubble, 8 px over a sent one), emoji stacked, count from two (reactionCountShown), yours outlined (.mine) | - |
| HM-SUR-074 | timeline and events | Read receipts group | built | whyDlg "info": "Read by" with each reader by the name you gave, from engine.readers(); hidden, with a sentence saying why, while your own receipts are off (HM-FEA-072) | read times moved to Phase 2: the engine gives none |
| HM-SUR-076 | timeline and events | Jump to bottom and unread bars | built | #toEnd with a count badge (syncEnd); .day.new "N unread messages"; roomMenu "Jump to first unread" | no "Mark as read" inside the open chat: opening it marks it read |
| HM-SUR-078 | timeline and events | Room status bar | built | drawBanner(): no connection, not connected, nobody else connected (engRoomNet); "Try all again" and "Remove all" (data-unsent) | - |
| HM-SUR-088 | timeline and events | Shortcut: timeline scrolling | built | keydown: PageUp, PageDown, Ctrl+Home, Ctrl+End on #tl | - |
| HM-SUR-089 | timeline and events | Shortcut: read marker | built | keydown: Escape draws the latest; Shift+PageUp jumps to the oldest unread | - |
| HM-SUR-091 | timeline and events | Swipe to reply | built | touchstart, touchmove, touchend: a 64 px drag runs doAct("reply") | - |
| HM-SUR-092 | timeline and events | Double-tap / tap behaviours | built | a tap on a picture or video opens the viewer; on a file card it fetches and saves the file | - |
| HM-SUR-093 | timeline and events | Reaction summary sheet | built | whoReacted(): a tab per emoji; your own is a button that takes it back | - |
| HM-SUR-096 | timeline and events | Send-failure dialog | built | "!" (.tkb.bad, data-why) opens whyDlg(): the engine's reason in plain words (engSay), Try again, Remove | - |
| HM-SUR-318 | timeline and events | Reaction button beside a message | built | a 32 px round .rxb (data-rxb) beside each bubble where Menu.messageAction allows a reaction, on the side away from it (right of a received bubble, left of your own), shown on hover or focus and never on touch (hover:none); it opens msgMenu(): six quick reactions, more emoji and the actions | - |
| HM-FEA-095 | composer | Message editing | built | doAct "edit" runs startEdit(); #send then saveEdit() sends engEdit(); "edited" shows from messages() | the history behind the edited mark moved to Phase 2: it waits on engine.versions (uor-comms #54) |
| HM-FEA-096 | composer | Typing notifications | built | adapted, as WhatsApp: transport.typingIn() names typists under the chat name (drawSub, headerLine) and in the chat's list row; myTyping() sends transport.typing | - |
| HM-FEA-097 | composer | Mentions and pills | built | engMentions() sends mentions by identity; rich() pills (mentionPill); mentionsMe() reads e.ment from messages() | - |
| HM-FEA-098 | composer | Emoji picker | built | picker(): opened from the composer it stays open while emoji go into the text (Composer.pickerStaysOpen); fixes.cjs | - |
| HM-FEA-099 | composer | Formatting | built | #fbar over a selection calls fmt(); rich() renders bold, italic, strike, code, quote, list, link | - |
| HM-FEA-105 | composer | Setting: modifier+Enter to send | built | "Send with Ctrl Enter" switch (modSend); enterWith() in keydown | - |
| HM-FEA-110 | composer | Setting: typing notifications | built | Privacy: "Send typing notices" (tySend) stops myTyping(); "Show typing notices" (tyShow) hides the line | - |
| HM-FEA-119 | composer | Draft restore | built | saveDraft() keeps text, the reply target (S.rep) and an open edit per chat; the text is kept in hm-local and back after a reload | - |
| HM-JRN-038 | composer | Send a message | built | send() then engSend(): clock while signing and storing, one tick once announced, two once someone has read it, the read colour once everyone has; "waiting for a browser" while in the outbox; a refusal shows "!" with Try again | - |
| HM-JRN-039 | composer | Edit or delete own message | built | startEdit() puts the text in #ta under "Editing"; #send saves (saveEdit), data-cancel cancels; deleteDlg() confirms | the reason on delete moved to Phase 2: engine.redact carries none |
| HM-SUR-097 | composer | Typing indicator row | built | typingText() from subLine() and headerLine(): one name, two first names, or "N people are typing…"; "typing…" in a direct chat; never yourself | - |
| HM-SUR-098 | composer | Message composer | built | the composer with its attach button, the strip of files that wait to be sent (#stg, drawStg) and the send button, on when there is text or a file | - |
| HM-SUR-099 | composer | Plain composer editor | built | #pre preview of pills and formatting (grow), suggest(), #fbar | - |
| HM-SUR-101 | composer | Edit composer | built | #ta holds the text, #ctx says "Editing" (drawCtx), #send shows Save (grow), data-cancel | - |
| HM-SUR-102 | composer | Autocomplete popup | built | suggest() People, Everyone, Rooms, Commands, Emoji; drawPop() group headers; arrows | - |
| HM-SUR-104 | composer | Emoji picker | built | #picker: 340 px wide on a wide screen, a sheet on a phone; the emoji are 22 px pinned graphics (HM-CAP-228) | - |
| HM-SUR-106 | composer | Shortcut: send and new line | built | keydown Enter uses enterWith(); Shift+Enter adds a line | - |
| HM-SUR-107 | composer | Shortcut: formatting | built | keydown in #ta: Ctrl+B, I, E, and Ctrl+Shift+> for a quote, via fmt() | the link shortcut is Ctrl or Cmd, Shift, K, since Ctrl Shift L hides the chat list (fixes.cjs) |
| HM-SUR-108 | composer | Shortcut: undo and redo | built | ins() uses execCommand insertText, so formatting and completions undo | - |
| HM-SUR-109 | composer | Shortcut: composer cursor | built | textarea #ta; the timeline's Ctrl+Home and Ctrl+End are skipped while typing | - |
| HM-SUR-110 | composer | Shortcut: cancel reply or edit | built | keydown Escape in #ta calls startEdit(null) or cancelMode() | - |
| HM-SUR-111 | composer | Shortcut: edit previous or next message | built | Up in an empty #ta edits the last of ownMsgs(); Up and Down step while editing | - |
| HM-SUR-114 | composer | Shortcut: autocomplete | built | keydown: Enter and Tab complete(), arrows move, Escape closes #pop | - |
| HM-SUR-116 | composer | Attachment menu | built | attachMenu() from the composer's attach button (data-attach): Photo or video, Camera, File (Composer.attachOffered) | - |
| HM-FEA-138 | media and attachments | File and media sharing | built | attStage() checks the engine's limits (four files, 1 byte to 25 MB each, none in an edit); engSend() seals each with engine.attach and sends one message naming them; media.cjs between two browsers | - |
| HM-FEA-139 | media and attachments | Image viewer | built | viewer(): fetches the picture with engine.file, zoom by buttons, wheel and keys, rotate, Save, arrows through the chat's pictures and videos (Render.viewerNext, viewerPreviousWraps, viewerArrowsShown) | - |
| HM-FEA-145 | media and attachments | Attach photo or video from library | built | attachMenu(): Photo or video opens the browser's chooser for image/* and video/*, several at once | the chooser itself is the browser's, so the tests stage files as it would hand them over |
| HM-FEA-146 | media and attachments | Camera capture | built | attachMenu(): Camera; on a computer camDlg() shows the live view with Take photo and Record video (MediaRecorder, stopped before 25 MB); on a phone the chooser opens the phone's camera; media.cjs with a made-up device | a phone's camera was not run in the tests |
| HM-FEA-147 | media and attachments | Paste or drop media | built | paste into the message box and drop on an open chat both go to attStage(); the drop target shows while files are dragged (Render.dropOverlay) | - |
| HM-FEA-148 | media and attachments | Captions | built | the text in the box is sent as the caption of the files staged with it; a file can be sent with no text | - |
| HM-JRN-050 | media and attachments | Send a file or image | built | attach, the staged strip, Send; the other browser shows the thumbnail, opens the picture, or fetches and saves the file (media.cjs) | - |
| HM-SUR-141 | media and attachments | Image, video, file and audio bodies | built | rowAtt(): a picture or video as its thumbnail, a sound as a player once fetched, any other file as a card with its size, then its name | a video and a sound were not sent in the tests |
| HM-SUR-146 | media and attachments | Upload bar | built | #upbar over the composer (drawUp): the file being read and sealed, how many of how many, and Cancel, which stops before the message is sent; a file being fetched shows how much has arrived on its card or in the viewer; media.cjs | - |
| HM-SUR-147 | media and attachments | File drop target | built | #drop over an open chat while files are dragged (dropShow, Render.dropOverlay), not in an invitation, a chat you were removed from, or Q's chat | - |
| HM-SUR-153 | media and attachments | Upload confirm and failure dialogs | built | adapted: the staged strip stands for the confirm step, each file with its size and Remove; a file that is empty or over 25 MB, a fifth file, and a file during an edit are each refused in plain words; a send the engine refuses shows Not sent with its reason | - |
| HM-SUR-154 | media and attachments | Image viewer overlay | built | viewer(): full screen, who sent it and when, zoom, rotate, Save, Previous and Next with the count | - |
| HM-SUR-155 | media and attachments | Shortcut: upload file | built | Ctrl or Cmd, Shift, U opens the attach menu (Keys.globalAction, upload) | - |
| HM-SUR-156 | media and attachments | Avatar source sheet | built | pickPic(): Take a photo, Photo library, Choose a file, Remove the picture; used by createRoom(), editRoom() and Your picture (myPic) | - |
| HM-SUR-157 | media and attachments | Timeline item: image / video / sticker | built | rowAtt(): the thumbnail in the box its size gives (attBox), the time over it when there is no caption (Timeline.timeOnMedia), ▶ and the size on a video | no stickers: the engine has none |
| HM-SUR-161 | media and attachments | Avatar preview | built | data-avbig on the info hero, a person's card and the Profile screen opens a .full dialog: the group's picture, else the initial | - |
| HM-FEA-167 | search | Message search | built | searchDlg(): this chat or all chats, engAllOf() pages each chat back first, snip() context, a result jumps to its message | - |
| HM-FEA-169 | search | Quick switcher (spotlight) | built | finds() for switcher() on mod+K and the one-pane #filter (findOn): recent chats first, chats, people with no chat (Start chat), the "Search messages for" hand-off | - |
| HM-FEA-173 | search | Room list search | built | #filter input redraws drawList() at each key | - |
| HM-JRN-060 | search | Search messages | built | searchDlg(): scope switch, "Show 30 more", "Searching…", the error note, the note when a chat was cut short at 5,000 events, jump | - |
| HM-SUR-181 | search | Room list search bar | built | #filter over the list: matching chats, People, "Search messages for" (data-allhits), Messages found; on one pane it opens the switcher on focus (findOn) with a close arrow (#fx) | - |
| HM-SUR-182 | search | Room search view | built | searchDlg(): "Loading the whole chat from the engine…", "Searching…", error note, "No messages match.", count, data-more | - |
| HM-SUR-183 | search | Quick switcher dialog | built | switcher(): recent searches (sqChips) and Recent before typing, then chats and people (finds); the one-pane #filter is the same, closed by #fx, Escape or Back | - |
| HM-SUR-185 | search | Shortcut: search in room | built | keydown mod+F calls searchDlg() | - |
| HM-SUR-186 | search | Shortcut: quick switcher | built | keydown mod+K calls switcher() | - |
| HM-FEA-174 | notifications | Notification rules | built | Notifications screen (youSub "notify"): Notifications, Mentions, Words to watch (#kw, KW in mentionsMe), Show message text, Play a sound | - |
| HM-FEA-179 | notifications | Setting: desktop notifications | built | switches notify, showText, sound; used by toast() for messages that arrived (arrived) | - |
| HM-FEA-181 | notifications | Per-room notifications | built | levelDlg() from data-levels, editRoom() data-rlevel, chatMenu() n:level; lvl() follows Settings; arrived() asks notifyLevel(), which gives nothing for a muted chat | - |
| HM-JRN-061 | notifications | Change notification level for a room | built | setLevel() applies at once and saves to hm-local; saveUi() answers false whenever the browser did not keep it (also before the chats show), so the level is put back with a notice; a kept level goes to your other devices (syMark, frame.appChannel) | - |
| HM-JRN-062 | notifications | Enable desktop notifications | built | toast "Turn on notifications?" or Settings Turn on (data-notifyon); askNotify() asks the browser and explains a block | - |
| HM-JRN-063 | notifications | Open a notification | built | the in-page toast and Notification onclick: focus, openRoom(), close | - |
| HM-SUR-190 | notifications | Room notification menu | built | LEVELS Default, Everything, Mentions, Nothing in levelDlg(), editRoom() and chatMenu() | - |
| HM-SUR-191 | notifications | Toast: desktop notifications prompt | built | toast(): "Turn on notifications?" with Turn on and Not now, once | - |
| HM-SUR-192 | notifications | Notification badges | built | drawList() rowMark(): dot, count (badgeNumber, badgePlus) or "@"; "!" unsent; mute mark; Invitations count; #nav badge | - |
| HM-SUR-193 | notifications | Default notification mode screen | built | Notifications screen: Default level (data-deflevel) and "Chats with their own level" with Use default (data-lvreset) | - |
| HM-SUR-195 | notifications | System notification | built | toast(): new Notification with sender, room, text or "New message", tag per room | - |
| HM-FEA-207 | settings | Themes and custom themes | built | Chats screen (youSub "chats"): System, Light, Dark (data-theme2) and High contrast (contrast) | - |
| HM-FEA-211 | settings | Setting: font size and custom size | built | A− and A+ (data-font2) and #fz from 12 to 24 set --fz; sizes in rem | - |
| HM-FEA-213 | settings | Setting: theme and match system | built | data-theme2; applySet() saves to hm-set; System follows the device | - |
| HM-FEA-229 | settings | Settings home | built | drawYou(): Profile, Account (Sign out), Privacy, Devices (the Prism frame's panel), Chats, Notifications, Storage and data, Keyboard shortcuts, Help and about | recovery has no row of the page's own: the kit is in the frame's panel, which Devices opens |
| HM-FEA-233 | settings | About and legal | built | Help and about: version 0.2.0, buildAddr() sha256 of the served page, engAbout() with the pinned engine, Licences and Privacy (data-legal) | - |
| HM-SUR-223 | settings | User settings dialog | built | settings() opens the You column (drawYou): eight screens from youSub(), each with a back arrow (data-yback) to where it was opened from (settingsBack) | - |
| HM-SUR-224 | settings | Settings tab: Account | built | Account: You chat as your Prism ID, Your name and Your picture (each says people in your chats see it), Sign out; Profile screen: Your name, Holo ID copy (personRows), Your invite link | - |
| HM-SUR-226 | settings | Settings tab: Appearance | built | Chats screen: theme, contrast and text size apply at once via applySet() | - |
| HM-SUR-227 | settings | Settings tab: Notifications | built | Notifications screen: master switch, default level, Mentions, sound | - |
| HM-SUR-228 | settings | Settings tab: Preferences | built | Chats and Privacy screens: switches (data-sw2) and segments, saved to hm-set | - |
| HM-SUR-229 | settings | Settings tab: Keyboard | built | Keyboard shortcuts screen (youSub "keys"): Chats, Messages, Writing, Panels, menus and dialogs; shown on wide screens only (rowShown) | - |
| HM-SUR-233 | settings | Settings tab: Encryption | built | Privacy: End-to-end encrypted, and This device's key, the start of the BLAKE3 of its X-Wing public key (#devkey); fixes.cjs | - |
| HM-SUR-236 | settings | Settings tab: Help and about | built | Help and about: "Holo Messenger 0.2.0" and #ba sha256 address from buildAddr() | - |
| HM-SUR-237 | settings | Room settings dialog | built | editRoom(): General and Notifications tabs; a direct chat has its name only you see and notifications | - |
| HM-SUR-238 | settings | Room settings: General | built | editRoom() General: pickPic() picture, name, description where engMay() allows, Save (one changeSetting each), Leave | - |
| HM-SUR-243 | settings | Room settings: Notifications | built | editRoom() data-rlevel segment sets the chat's level | - |
| HM-SUR-249 | settings | Toast: update available | built | updCheck(): the page asks its own address again, at most every half hour while in front, and compares the SHA-256 with the bytes it was served; a newer page is said once, with Reload now, and never swapped in (Settings.activates); fixes.cjs | - |
| HM-SUR-267 | settings | Licences screens | built | legal("lic"): licence list, full MIT text, link to the Apache 2.0 text | - |
| HM-FEA-256 | navigation and layout | Message previews in room list | built | drawList() shows preview(r) under each chat name | - |
| HM-FEA-257 | navigation and layout | Keyboard shortcuts | built | keydown handlers cover each shortcut the Keyboard shortcuts screen lists | - |
| HM-FEA-258 | navigation and layout | Landmark navigation | built | F6 moves focus: #filter, #tl, #ta, the panel | - |
| HM-FEA-262 | navigation and layout | Setting: room list | built | Chats screen: "Sort chats by" (data-sort, setSort, listOrder) and "Message previews" | - |
| HM-FEA-263 | navigation and layout | Setting: room list display | built | Chats screen: "Sort chats by" (setSort) and "Message previews" | - |
| HM-FEA-264 | navigation and layout | Internal state: recents | built | saveUi() keeps REC and SQ in hm-local; hm-emoji keeps recent emoji; shown by switcher() and sqChips() | - |
| HM-FEA-265 | navigation and layout | Internal state: room list layout | built | chip, sort, list width, hidden list, text size, theme and 12-hour clock in hm-set (applySet); favourites, pins, levels and drafts in hm-local (saveUi); pins and levels also over frame.appChannel to the other devices of the Prism ID, newest wins (syTake) | - |
| HM-FEA-266 | navigation and layout | Internal state: panels and viewers | built | r.ph card stack per chat saved by saveUi() from drawPanel(), put back by uiApply() | - |
| HM-FEA-267 | navigation and layout | Offline indicator | built | drawBanner(): "No connection" from navigator.onLine (netReal), "Not connected" and "Nobody else in this chat is connected now" from the transport (engRoomNet) | - |
| HM-JRN-075 | navigation and layout | Lose and regain connection | built | netReal() banner; what is sent is signed and stored, waits in the engine's outbox and goes out when a browser of the chat connects; Try again (engine.retry) | - |
| HM-SUR-279 | navigation and layout | App root and view switcher | built | #boot loading, stage() first-run screens, or #app; busy() removes the loading screen | - |
| HM-SUR-280 | navigation and layout | Main layout | built | panes() and CSS grid: one, two or three columns by width; on one pane Back closes the top screen (popstate, hsync) | - |
| HM-SUR-281 | navigation and layout | Left panel | built | data-nolist in the list bar and the room bar, noList(); Ctrl Shift L | - |
| HM-SUR-282 | navigation and layout | User menu | built | You tab (drawYou): profile row, the settings screens, Account with Sign out; the theme is under Chats | no menu and no one-press theme entry: the user menu became the You screen |
| HM-SUR-283 | navigation and layout | Room list header | built | drawBar(): title, New chat (data-home, #fab on a phone) and #moreBtn, which opens homeMenu(): New group, Read all, Settings | - |
| HM-SUR-284 | navigation and layout | Room list | built | drawList(): keyed rows, a window above 200 chats, #flt chips, "Loading chats…", empty states with Invite someone and Open an invite | drag overlay for list rows (minor); 60 fps not measured as frames |
| HM-SUR-285 | navigation and layout | Room list item | built | drawList() row: picture, name, preview, time, the badge from engine.unread() over the whole room through badgeNumber and badgePlus (a plus while text is missing), a tick only on your own last message with nothing unread (previewTicks); chatMenu() by right-click or the row arrow | - |
| HM-SUR-289 | navigation and layout | Home page | built | the home page offers New chat and New group (data-homegroup); fixes.cjs | - |
| HM-SUR-290 | navigation and layout | Room header | built | drawRbar(): picture, name, the people count or typing line (drawSub), Search and More; no online line, since the engine reports no presence | - |
| HM-SUR-291 | navigation and layout | Right panel container | built | card() pushes to r.ph per chat; drawPanel() shows the top card; data-pback pops; under 1200 px Escape or a click outside closes it (hidePanel) | - |
| HM-SUR-292 | navigation and layout | Right panel empty state | built | panelShows() 3: a card with nothing in it shows its ".empty" words (the Links card) | - |
| HM-SUR-293 | navigation and layout | Room context menu | built | contextmenu on a chat row, chatMenu(): read, Pin, favourites, Invite people (engCanAny), settings, Info, levels, Leave | - |
| HM-SUR-294 | navigation and layout | Generic menus and base | built | MutationObserver focuses a menu's first button; controlKey() arrows, Home, End; Tab kept inside; Escape | - |
| HM-SUR-296 | navigation and layout | Server offline dialog | built | netDlg() from the banner's "Why?": causes, the browser's online report, Try again (offlineDialog) | - |
| HM-SUR-297 | navigation and layout | Generic dialogs | built | dialog() frame used by confirmDlg(), failed(), engAct() refusals and input dialogs | - |
| HM-SUR-298 | navigation and layout | Modal manager | built | dialog(keep) pushes to STACK; closeTop() restores the dialog under; Tab trapped over buttons, fields and links | - |
| HM-SUR-300 | navigation and layout | Toast containers | built | toastMsg(): notices that wait for an answer go to #toasts, plain ones to #notes | - |
| HM-SUR-301 | navigation and layout | Avatars | built | av(): first letter on a colour from the name; rav() uses a group's picture when held | - |
| HM-SUR-302 | navigation and layout | Error boundary | built | "error" and "unhandledrejection" listeners call failed(): "Something went wrong" with Reload | - |
| HM-SUR-304 | navigation and layout | Shortcut: room list navigation | built | listGo(): arrows move between .ri rows, Enter opens, Escape clears the filter | - |
| HM-SUR-305 | navigation and layout | Shortcut: room list panel | built | listPanelKey(): Alt Shift Left/Right resizeList() through hidden, 240, 320, 384 px; Ctrl Shift L toggles | - |
| HM-SUR-306 | navigation and layout | Shortcut: switch rooms | built | keydown Alt Up/Down, with Shift only chats with unread | - |
| HM-SUR-307 | navigation and layout | Shortcut: history back and forward | built | Alt Left and Alt Right call histGo() over HIST | - |
| HM-SUR-308 | navigation and layout | Shortcut: panels and menus | built | keydown: mod+. toggles info; mod+` opens You or returns to chats; mod+/ shortcuts; mod+, settings; Ctrl Alt H | - |
| HM-SUR-309 | navigation and layout | Shortcut: landmarks | built | F6 and Shift F6 cycle the four areas | - |
| HM-SUR-310 | navigation and layout | Shortcut: accessibility keys | built | controlKey(): arrows, Home, End in menus, tabs and segments; mod+S saves (saveKey); Backspace removes chips | - |
| HM-SUR-311 | navigation and layout | Right panel card frame | built | drawPanel() frames each card in CARDS (Links, Roles and permissions) with Back (data-pback, panelBack), title, Close (panelClose) | - |
| HM-SUR-312 | navigation and layout | Small shared structures | built | pickPeople() #iq with chips, data-unpick, Backspace removes; one search field style (.search, .pin) | - |
| HM-SUR-313 | navigation and layout | Home tab bar | built | #nav from tabsShown(): Chats and You, a bar under 768 px and a rail on wide screens (drawNav); Spaces waits on FEATURES.spaces | - |
| HM-SUR-316 | navigation and layout | Global indicators | built | busy() #boot overlay at start and on a resume; toastMsg(); confirmDlg() | - |
