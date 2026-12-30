# Decisions

One short entry per choice the plan leaves open. Append only, newest at the bottom. Date, choice, reason, and what would make us change our mind.

The format is deliberately small. If an entry needs more than six lines it probably belongs in `docs/REQUIREMENTS.md` instead.

---

## 2026-10-05: Rotation tiebreak stays a pure function

The daily pick must be deterministic and must differ from yesterday. crc32 collides on consecutive days sooner or later, so a tiebreak is needed.

**Choice:** recompute yesterday's index with the same formula over the same candidate list, and shift by one when they collide. Nothing about yesterday is stored.

**Why:** storing yesterday's pick would make the result depend on local history, so two users with the same catalog could see different picks and could not share "today's pick".

**Would change if:** we ever want a per user rotation that avoids repeats over a longer window. That needs stored state and gives up shareability.

## 2026-10-05: Footer date is the sync timestamp

**Choice:** the catalog has no date field. The app records the time of the last successful sync and shows that.

**Why:** a date inside the YAML has to be bumped by hand in every pull request, and contributors will forget. The sync time answers the question the user actually has, which is whether their catalog is fresh.

**Would change if:** we start publishing catalog releases, where a content version would be more meaningful.

## 2026-10-05: Settings move to M3

**Choice:** the `SettingsStore` interface and its implementation land in M3, not M6. M6 keeps the settings window and the reminder.

**Why:** M4 reads the player mode and M5 remembers the last genre and mood. Leaving storage until M6 would mean building it twice.

## 2026-10-05: Vitest for the Vue layer

**Choice:** install Vitest and Vue Test Utils in M0 and write component tests before components.

**Why:** rule 1 in `AGENTS.md` says no production code without a failing test. The stated exception covers NativePHP facades, not the frontend. Either the tooling exists or the rule has a hole.

**Would change if:** the component layer stays so thin that typecheck plus Feature tests genuinely cover it. Revisit after M5.

## 2026-10-05: Ship an empty playlist list, gate the release

**Choice:** `catalog/playlists.yaml` ships with genres and moods and no playlists. `catalog:validate --release` fails on an empty list or a leftover `TODO`, and the release workflow runs it.

**Why:** the old plan had placeholder playlists marked `TODO`, which would either ship an app that plays nothing or invent Spotify ids. An explicit gate makes the empty state a development state, not a release state.

---

## 2026-10-05: Privacy and credits are in scope for v1

**Choice:** add `PRIVACY.md` at the repository root, link it from the README and the About panel, and add a Credits section to About that lists the curators in the current catalog plus a link to the GitHub contributors page.

**Why:** the app's privacy story is a selling point, not a legal chore, so it should be stated plainly rather than left implicit. Curators are named in the catalog already and the people who contribute playlists should be visible somewhere other than a pick card.

**Would change if:** the curator list grows past what a small panel can show. Then it moves to the README or a generated page.

## 2026-10-05: Per user preferences and paid tiers are deferred, with seams

**Choice:** v1 stays single user and free. Section 11 of `docs/REQUIREMENTS.md` records the seams that keep both possible: all settings behind `SettingsStore`, the catalog URL as a setting rather than a constant, `CatalogSync` taking its source as a dependency, strict version rejection with tolerant unknown fields, and `PlayerInterface` hiding Spotify from the rest of the app.

**Why:** building either now would add profiles, identity or a licence server to an app whose rules say no accounts and no network calls beyond the catalog. The cost of keeping the door open is close to zero, the cost of walking through it now is not.

**Would change if:** a paid tier is actually wanted. That conversation starts by amending `AGENTS.md`, not by writing code.

## 2026-10-06: The repository is public at launch

**Choice:** `sudo-play` goes public before release. The catalog is served from it, community playlist pull requests come to it, and the README points to it.

**Why:** the app downloads the catalog over plain https with no token, because it ships no secrets and has no accounts. A private repository returns 404 for that URL. Everything else in the plan already assumed an open source project with community contributions.

**Note:** development is unaffected. While the repository is private the sync treats 404 as a network error and keeps the bundled catalog, so M3 can be built and tested in full before the repository opens.

## 2026-10-06: Main plus tags, no release branch

**Choice:** `main` is the only long lived code branch, protected, with `ci.yml` required. Releases are tags. Hotfix branches are created from a tag only when needed, then deleted. The version comes from the tag and is injected at build time.

**Why:** a tag is already an immutable pointer to an approved release, and people install a DMG from a GitHub Release, not a branch. A standing `live` branch would be a second thing to keep in sync and a second approval of a diff the same person already approved when merging. Deriving the version from the tag also keeps the release workflow from pushing to `main`, which the git rules forbid.

**Would change if:** the project ever supports an old major while developing the next, or gains co-maintainers shipping in parallel.

## 2026-10-06: Shipped apps read a catalog-live branch

**Choice:** the default catalog URL points at a `catalog-live` branch. `catalog-publish.yml` fast forwards it from `main` whenever `catalog/**` changes, so a merged playlist is live within a day. Playlist changes never need a release.

**Why:** the catalog URL is frozen into every binary. Pointing at `main` would lock every installed copy to `main` forever, and a review step could only be added by shipping a new version that people have to install. The indirection costs one branch and a small workflow, and behaves identically until the policy needs to change.

**Would change if:** volume or co-maintainers make a review step worth the friction. Then the workflow is turned off and promotion becomes manual, with no app release.

## 2026-10-06: Three Linux workflows, CI blocks the merge

**Choice:** `ci.yml` on every pull request and push to `main` with no path filter, `catalog.yml` as fast validator-only feedback on catalog pull requests, `catalog-publish.yml` for the branch copy. Branch protection on `main` with `ci.yml` required.

**Why:** no path filter on `ci.yml` because a broken catalog can break a test that reads the bundled file. `catalog.yml` exists so a contributor adding one line gets an answer in seconds rather than waiting for the full suite. Only the release build needs macOS, and those runners bill at ten times the Linux rate.

## 2026-10-06: Signed and notarized, with an API key

**Choice:** pay for an Apple Developer account and ship a signed, notarized DMG. Notarization uses an App Store Connect API key rather than an Apple ID.

**Why:** an unsigned build makes macOS warn that it cannot be checked for malware, and users have to allow it by hand. For a project whose stated goal is attracting interest, that warning costs more than the 99 USD a year. A key is scoped and revocable without touching the Apple account.

## 2026-10-06: First release by hand, automate after

**Choice:** build, sign and notarize the first DMG manually in M7, record the exact commands in `docs/RELEASE.md`, then write `release.yml` from them.

**Why:** notarization fails in dull ways, and each debugging attempt inside a workflow is a full run on a machine you cannot inspect. Doing it locally first is slower to set up and much faster to get right, and it leaves a document that explains the process rather than a workflow nobody understands.

## 2026-10-06: Contributions are MIT, with a relicensing line

**Choice:** `CONTRIBUTING.md` states that contributions are made under MIT and that future versions may be released under other terms. It must be in place before the repository goes public.

**Why:** contributors keep copyright on their own lines. Without this, changing the licence later needs the agreement of every one of them, which in practice means never. Most contributions here are playlist data rather than code, so the burden is small.

**Accepted cost:** a few developers read a relicensing clause as a reason not to contribute code.

## 2026-10-06: A paid tier would be a hosted catalog

**Choice:** if a paid tier ever happens, it is access to a premium catalog hosted by the maintainer. The app stays free and MIT. Nothing is built now.

**Why:** you cannot sell code in a desktop app, because the DMG contains readable PHP and a licence check inside it is a speed bump rather than a lock. What a fork cannot copy is a catalog you host and keep curating.

**Before any of it:** the no accounts, no analytics and one network call rules in `AGENTS.md` would have to be amended deliberately, and `PRIVACY.md` would be the first file to change.

## 2026-10-06: CI moved forward from M7 to M0

**Choice:** `.github/workflows/ci.yml` ships with the M0 scaffold instead of M7. It runs Pest, Larastan, Pint, Vitest and vue-tsc on every pull request and on pushes to `main`. The other workflows stay in M7, as do the `envaudit` step and branch protection.

**Why:** from M1 onward each milestone arrives as a pull request written by an agent that ran the suite in its own container and reported the result. Without CI, the reviewer is trusting that report. `AGENTS.md` also already told agents that `ci.yml` is a required check, which was not true. One Linux job of two to four minutes closes both gaps.

**Detail worth keeping:** `npm run build` has to run before `composer test`. The feature test renders the Blade layout, which calls `@vite` and fails without `public/build/manifest.json`.

## 2026-10-07: `symfony/yaml` is the one package M1 adds

**Choice:** add `symfony/yaml` to `require` in `composer.json`. It is the only package M1 adds.

**Why:** the catalog is YAML, so `CatalogParser` has to read YAML. The `yaml` PHP extension is not installed and CI does not install it, and the package was only in the lock file as a dev dependency of `laravel/sail`, so production code could not use it. The alternatives were worse: a hand written parser is real code to own, and it would reject valid YAML a contributor wrote in good faith, while moving the catalog to JSON contradicts requirements 4.1 and makes community pull requests harder to read.

**Why this package:** it is a first party Symfony component already resolved in `composer.lock`, so no new vendor enters the dependency tree.

**Would change if:** the app ever needs to dump YAML as well as read it, which would not change the package, only how much of it is used.

## 2026-10-07: `catalog:validate` stays in M1

**Choice:** `php artisan catalog:validate {path?} {--release}` ships with M1, as `docs/INSTRUCTIONS.md` M1 says, even though it is a command rather than one of the three classes M1 is named after.

**Why:** the build plan is the source of truth for scope and order, and the command is the only caller that proves the parser reports errors in a way a human can read. M7 also assumes it exists: `catalog.yml` runs it on contributor pull requests and `release.yml` runs it with `--release`. Leaving it out would mean writing the parser's error output twice.

**Where the release gate lives:** the zero playlists and leftover `TODO` checks from requirements 10.1 sit in a small `ReleaseGate` beside the parser, not inside `CatalogParser`. They are release policy, not catalog validity, and a catalog with no playlists is a normal development state that the app has to handle.

## 2026-10-07: The parser returns errors and warnings, and logs nothing

**Choice:** `CatalogParser::parse()` returns a `CatalogParseResult` with three things: a `Catalog` or null, a list of error messages, and a list of warning messages. All messages are plain strings. The parser never writes to a log.

**Why:** the format needs two channels, not one. An unknown field on a playlist must be reported and the playlist still kept, per requirements 4.3, so it cannot be an error. If it were, `catalog:validate` would fail a catalog the app is required to load. A null catalog is the separate signal that the whole file was rejected and the last good catalog should be kept.

**Why plain strings:** the messages are read by people, in command output and in a log line. A message object would need a renderer before it said anything more, and nothing in v1 filters or groups them.

**Why no logging:** `app/Catalog/` must not depend on the framework. The caller decides, so the command prints and the M3 sync logs.

**Would change if:** the settings window ever shows catalog problems in the UI. Then the messages need a code and a row reference, not a sentence.

## 2026-10-07: The daily pick walks the list with a coprime step

The rule in requirements 5 compared today's raw crc32 index with yesterday's raw index and shifted by one on a collision. The shift then changed the pick, so the number it compared against was not what the user saw yesterday. Over 400 days and twelve genre and mood pairs the same playlist came back two days running on 23 per cent of days with three candidates, and on 42 per cent with two.

**Choice:** sort the candidates, then walk the list one step per day: `index = (seed + dayNumber * step) % count`, with the seed and the step taken from the genre and the mood, and the step adjusted until it shares no factor with the number of candidates. This supersedes the entry of 2026-10-05.

**Why:** a step that is coprime with the count is never a multiple of it, so two days running cannot land on the same place and the promise holds by construction rather than by a tiebreak that cannot see its own effect. The walk also visits every candidate before coming round again. The pick stays a pure function of the day, the genre, the mood and the candidate list, so it is still shareable.

**Accepted cost:** the order is a rotation, so with three playlists a user sees a three day cycle rather than something that looks random.

**Would change if:** we want an order that looks random and still never repeats. That needs stored state, and gives up two users seeing the same pick.

## 2026-10-07: The picker takes a calendar date, not a moment

**Choice:** a readonly `CalendarDate` carries the day as `YYYY-MM-DD`. `CalendarDate::fromDateTime()` is the only place where a clock becomes a date, and `dayNumber()` counts whole days in UTC.

**Why:** requirements 5 says the date is the local calendar date on the user's Mac. A `DateTimeImmutable` carries a time and a zone as well, so a caller could hand the picker a moment in the wrong zone and get yesterday's pick. Counting the day number in UTC keeps every day 24 hours long, so a clock change at home cannot make two calendar days share a number or skip one.

**Would change if:** nothing foreseen. The type has no dependencies and M5 and M6 only need to call `fromDateTime()`.

## 2026-10-07: A pick carries the genre and the mood it was made for

**Choice:** `Pick` holds the playlist, the genre, the mood and a `PickSource`. The source is one of exact, same mood any genre, or same genre any mood.

**Why:** the caller does not always know the pair. "Surprise me" chooses it, so without carrying it the window could not show what was chosen. The source is what the fallback note in requirements 5 is built from, and keeping it an enum rather than a sentence leaves the wording to the UI, where it can be translated later.

**Would change if:** a third fallback is added. Then the order belongs in the enum itself rather than in the picker.

## 2026-10-07: The catalog is one JSON column

**Choice:** `catalog_snapshots` holds one row with the whole catalog as a JSON payload, plus the last successful sync time.

**Why:** tables for genres, moods, playlists and the moods on each playlist would be four tables and a pivot, and nothing would ever query them. The rotation is a pure function over the whole candidate list, so the app reads the catalog whole, uses it whole and replaces it whole.

**Reading it back is all or nothing:** the YAML parser is lenient because a contributor wrote that file, but this payload was written by the app, so a row that does not fit means a damaged database. The store then reports no catalog, which sends the caller to the bundled copy.

**Would change if:** the settings window ever needs to list or search playlists without loading them all.

## 2026-10-07: Settings go in our own table, not the NativePHP store

**Choice:** `SettingsStore` is backed by a `settings` key and value table in the app's SQLite database. Values are stored as JSON, so a checkbox comes back a boolean rather than the string "1".

**Why:** the NativePHP `Settings` facade writes to an Electron store over the local API, so every read needs an Electron process answering. That makes settings unreadable in a plain `artisan` run and turns every test that touches one into an HTTP fake. The catalog already needs the database, so one storage mechanism is simpler than two.

**Would change if:** settings ever have to be read by the Electron side rather than by PHP.

## 2026-10-07: A setting that was never changed has no row

**Choice:** defaults live in the `SettingKey` enum, not in the database. A key with no row answers with its default. A known key always answers with its own default, even when the caller offers another.

**Why:** seeding defaults on install freezes them into every existing database, so improving one would need a migration. This way a default changes with an app update. It also means the store stays the flat key to value interface requirements 11.1 asks for, without magic strings at the call sites.

## 2026-10-07: The reminder and launch at login start off

**Choice:** `reminder_enabled` and `launch_at_login` both default to false. The default genre and the default mood default to null, meaning not chosen yet.

**Why:** requirements 7.2 gives defaults for the reminder time and for weekdays only, but not for the reminder itself or for launch at login. An app that notifies you at 09:00 and adds itself to your login items without being asked is the kind of thing that gets uninstalled, so the quiet reading wins. A null genre and mood let the window open on the first pair the catalog offers, so no default can name an id a fork's catalog does not have.

**Worth confirming:** this is a gap in the requirements rather than something they state. If the reminder is meant to be on out of the box, it is a one line change.

## 2026-10-07: The bundled catalog is found with base_path()

**Choice:** `BundledCatalogSource::bundled()` reads `base_path('catalog/playlists.yaml')`, and that one method is the only place that knows where the file is.

**Why:** NativePHP starts PHP with the Laravel project root as its working directory in both modes. In development that is the project on disk; in a packaged app it is the copy inside the bundle, unpacked from the archive. The build copies the whole project apart from the patterns in `cleanup_exclude_files`, and `catalog` is not one of them. Checked against the installed package source, not from memory.

**Would change if:** a future NativePHP version serves the app from a read only archive without unpacking it. Then the file has to be copied out on first run.

## 2026-10-07: The no-playlists rule protects a catalog, it does not create one

**Choice:** a download that parses but ends with no playlists is refused and the stored catalog is kept, per requirements 4.3. A first run with an empty database still loads a bundled catalog that has no playlists.

**Why:** the rule exists so one bad pull request cannot take the catalog away from people who already have a good one. On a first run there is nothing to protect, and the genres and the moods are still needed for the window to draw its chips and its empty state.

## 2026-10-07: The bundled catalog ships from M3, not M7

**Choice:** `catalog/playlists.yaml` lands in this milestone with the genres and moods from requirements 4.2 and an empty `playlists` list. The build plan puts it in M7.

**Why:** M3 has to load the bundled catalog on a first run, and there was nothing to load. The file is data with no code behind it, so bringing it forward costs nothing and M7 keeps the review of it.

**Unchanged:** no playlist ids are invented. They are the maintainer's to add, and `catalog:validate --release` already refuses to ship a catalog without them.

## 2026-10-07: The startup sync is a child process, the daily one is the scheduler

**Choice:** `Schedule::command('catalog:sync')->daily()->withoutOverlapping()` in the console routes, and a NativePHP child process running the same command just after startup, behind a `SyncLauncher` interface.

**Why:** NativePHP runs `artisan schedule:run` every minute while the app is open, so the daily half needs no NativePHP API at all. The startup half cannot run inside the request that draws the window, because requirements 4.4 says the sync never blocks the first render. A child process returns at once and the window draws from the stored catalog.

**Known gap:** `daily()` fires at midnight. A Mac asleep at midnight misses that slot, and the scheduler restarting on resume does not make it up, so such a machine syncs only when the app is launched again. Worth revisiting in M6, where a "last synced more than a day ago" check could run hourly instead.

## 2026-10-07: PlayerMode is a setting's value, so it sits with the settings

**Choice:** the `PlayerMode` enum lives in `app/Settings/`, not in `app/Player/`.

**Why:** M3 defines the `player_mode` setting, and a setting cannot have a default without its allowed values. Keeping the enum here means `app/Player/` stays about players: M4 maps a case to a player, M6 uses the cases to validate what the settings window saves.

## 2026-10-07: The resolver is the player the app uses

**Choice:** `PlayerResolver` implements `PlayerInterface` itself. It reads `player_mode` on every play, plays through the matching player, and falls back to `WebPlayer` when that player returns a failed result. The container binds `PlayerInterface` to it.

**Why:** the fallback in requirements 6 applies whatever the mode, so it belongs in one place rather than inside each player. M5 then depends on `PlayerInterface` alone, and its tests can bind a fake there. Reading the setting on every play means a change in the settings window needs no restart.

**Messages:** each player says what went wrong in one sentence. The resolver adds "Opened the playlist in your browser instead." The raw error goes to the log, never to the window.

## 2026-10-07: AppleScript gives up after 8 seconds

**Choice:** `osascript` runs with an 8 second timeout. A timeout counts as a failure, so the playlist opens in the browser.

**Why:** `tell application "Spotify"` waits while Spotify launches, and the user is waiting on the Play button. A cold start usually takes a few seconds. After 8 seconds the browser is the better answer.

**Accepted cost:** if Spotify finishes launching just after the timeout, the script may still play, and the browser opens as well. This is rare and harmless, and better than a window that hangs.

**Would change if:** the manual checks in `docs/QA.md` show cold starts regularly taking longer on a normal Mac.

**Replaced** on 2026-10-11 by design fix D7: the play event sent during a cold start was lost, so a timeout left Spotify idle and the browser playing.

## 2026-10-07: A denied Automation permission gets its own message

**Choice:** when `osascript` fails with error -1743 ("Not authorized to send Apple events"), the message tells the user where to allow it: System Settings, Privacy & Security, Automation. Every other failure says "Could not start Spotify."

**Why:** this is the one failure only the user can fix, and macOS only shows its own prompt once. Without the hint, autoplay silently becomes the web player forever.

## 2026-10-07: Open only mode cannot see a missing Spotify app

**Choice:** `OpenAppPlayer` falls back only when the link cannot be handed to Electron at all.

**Why:** NativePHP's `Shell::openExternal` returns nothing, so when macOS has no app for a `spotify:` link the app is never told. Checking for Spotify on disk would be a second, macOS specific code path for a mode the user chose on purpose. The default mode, autoplay, does detect it and falls back.

**Would change if:** NativePHP starts returning the result of `shell.openExternal`.

## 2026-10-08: Today is read from the Mac's time zone

**Choice:** a `Today` interface gives the menu bar its date. `LocalToday` reads the zone from `TZ`, then from the `/etc/localtime` link that macOS keeps, then falls back to the app zone.

**Why:** Laravel runs in UTC and Electron does not pass the zone to PHP. Without this, a user in New York would see tomorrow's pick every evening from 20:00. Requirements 5 says the date is the local calendar date.

**Would change if:** NativePHP starts passing the system zone to PHP.

## 2026-10-08: The window keeps the Next count, the server checks its day

**Choice:** the state carries `presses` and `date`. The window sends both back with Next and with a refresh. If the day is not today, the server starts again at zero. Choosing a genre or mood also starts again at zero.

**Why:** NativePHP serves every request from a fresh PHP process, so the server has no memory between clicks. The window does, and it is gone on a restart. Sending the day with the count makes the reset on a date change a rule on the server, not a timer in the window.

## 2026-10-08: The selection opens on last, then default, then first

**Choice:** the window opens on the last genre and mood, if the catalog still has them. Otherwise the default from settings, otherwise the first in the catalog. Surprise me is remembered like a choice made by hand.

**Why:** a remembered id that a sync removed must not leave the window with no selection. Remembering a surprise means the window opens on what the user last saw.

## 2026-10-08: Surprise me stays on when only the chosen pair is empty

**Choice:** Play and Next are off when there is no pick. Surprise me is off only when the catalog has no playlists at all. The empty state line says which case it is: "No playlists in the catalog yet" or "No playlists for this genre or mood yet".

**Why:** requirements 7.1 describes the empty state of an empty catalog. A pair with no playlist and no fallback is a different case, and Surprise me is the quickest way out of it.

**Would change if:** the maintainer reads 7.1 as "all three off whenever there is no pick". That is a one line change in `MenuBarState`.

## 2026-10-08: The fallback note is written on the server

**Choice:** `FallbackNote` builds the sentence from the `PickSource`, in PHP. For the same genre in another mood it names the mood too: "No rock playlist for Flow State yet, here is a rock one for Friday Deploy. Add one on GitHub!" The card then shows the playlist's own mood, not the one the user asked for.

**Why:** the M5 tests ask for the note in the endpoint answer. The entry of 2026-10-07 left the wording to the UI layer, and the server is that layer here, as the window only draws. The pick itself still carries an enum, so translation later stays possible.

## 2026-10-08: The menu bar replaces the window, links go through the server

**Choice:** `NativeAppServiceProvider` creates a 360 by 480 menu bar window, not resizable, with no Dock icon, and opens no other window. "Add a playlist" and Quit call the server, which uses `UrlOpener` and a small `Quitter` interface. The window asks for the state again each time it gets focus.

**Why:** a plain link in the menu bar window would open GitHub inside that window. Asking again on focus is how a catalog replaced by the background sync, or a new day, shows up, per requirements 4.4, without polling.

**Gap:** the Settings link in the footer arrives with the settings window in M6. A link that does nothing would be worse than no link.

## 2026-10-08: Menu bar code lives in app/MenuBar

**Choice:** a new `app/MenuBar/` folder holds the state, the service behind the controller, the fallback note and the `Today` and `Quitter` interfaces.

**Why:** the controller has to stay thin and the logic does not belong in `Catalog/` or `Rotation/`, which must stay free of the framework and the settings. It is the same shape as `Player/`.

## 2026-10-08: Only the top of the menu bar window scrolls

**Choice:** the window has two parts. The command line, the chips and the pick card scroll when they do not fit. Play, Next, Surprise me, the status line and the footer stay fixed at the bottom, under one divider. The spacing is a little tighter than in M5.

**Why:** the window is 360 by 480 and not resizable. With a fallback note and the autoplay hint both shown, the content was about 550 pixels tall, so the footer and Quit went below the window edge. The catalog decides how many genres and moods there are, and a sync can add more, so no fixed spacing fits every case. Tighter spacing makes the note alone or the hint alone fit without scrolling.

**Would change if:** the catalog grows enough genres or moods to need more rows. The scrolling part is the safety net for that.

## 2026-10-08: The menu bar window is 520 tall

**Choice:** the window is 360 by 520, not 360 by 480.

**Why:** at 480, a fallback note and the autoplay hint together still pushed part of the note out of view, and macOS hides the scrollbar until you scroll. At 520 the worst case with the current catalog fits with a little room left. Requirements 7.1 says "about 360 x 480", and the maintainer chose 520.

## 2026-10-08: The reminder fires in the chosen minute, and nothing is stored

**Superseded** by the entry of 2026-10-09, "A missed reminder is sent up to 4 hours late". The every minute schedule below still holds. The "chosen minute only" rule and the accepted cost do not.

**Choice:** the scheduler runs `reminder:send` every minute. `DailyReminder` answers yes only when the local clock shows the chosen `HH:MM`. Nothing records that a reminder was sent.

**Why:** one minute a day means one reminder a day, with no "sent today" flag to keep in the settings store or anywhere else. Every minute, rather than `dailyAt()`, because the time is a setting that can change at any moment.

**Accepted cost:** a Mac asleep in that minute gets no reminder that day. A "today's pick" banner at four in the afternoon would be worse.

**Would change if:** users ask for a missed reminder on wake. That needs a stored date and a cut-off time. That is what the 2026-10-09 entry does.

## 2026-10-08: The reminder speaks for the default pair, or the first in the catalog

**Choice:** the reminder uses the default genre and mood. When one is not chosen, or a sync removed it, it uses the first one in the catalog, the same as the window. The text is "{emoji} {mood}? Today's pick is ready: {title}", with the emoji left out when the mood has none. When there is no pick at all, there is no reminder.

**Why:** requirements 7.3 says default, not last used. The defaults start as not chosen (entry of 2026-10-07), so a fallback is needed, and the window already has one. A banner saying a pick is ready when there is none would be a lie.

## 2026-10-08: A click on the reminder opens the menu bar window

**Choice:** NativePHP sends a `NotificationClicked` event with the reference the notification was sent with. The reminder always uses the reference `sudo-play-daily-reminder`, and a listener shows the menu bar when it sees it.

**Why:** requirements 7.3 asks for this when NativePHP supports it, and the installed version does. Checked in the package source, not from memory.

## 2026-10-08: Launch at login is saved only once macOS accepts it

**Choice:** `NativeLoginItem` calls `App::openAtLogin()` when the setting changes. The setting is stored only after that call worked. If it fails, the other settings are still saved and the window says launch at login could not be changed.

**Why:** a setting that says on while macOS has it off is worse than a short message. The call is made only on a change, so saving the window does not touch the login items every time.

**Note:** under `native:serve` this registers the development Electron binary, so the real check belongs to the signed DMG in M7.

## 2026-10-08: The settings window has a Save button

**Choice:** the settings window is its own 440 by 680 window, not resizable, with a Save button at the bottom. "Update catalog now" downloads from the saved URL while the user waits, which takes 5 seconds at most.

**Why:** the values depend on each other, for example a catalog URL and the update button. One save with one validation answer is easier to follow than a save per field. A synchronous update lets the window show the new date at once.

## 2026-10-08: Privacy and credits in About wait for M7

**Choice:** About in M6 shows the version, the GitHub link and "Not affiliated with Spotify". The privacy line, the `PRIVACY.md` link and the Credits section are left to M7.

**Why:** requirements 7.2 lists all of them, but the build plan gives the privacy link and the curators to M7 by name, and the build plan decides the order. M7 also reviews `PRIVACY.md` against what the app does, so the link and the review land together.

**Version:** About reads `nativephp.version`, which the release build sets from the tag. Nothing commits a version.

## 2026-10-08: Settings window code lives in app/SettingsWindow

**Choice:** the service behind the settings controller, the values it shows and saves, and the `LoginItem` interface sit in `app/SettingsWindow/`. `SettingsStore` and `SettingKey` stay in `app/Settings/`.

**Why:** the same shape as `app/MenuBar/`. `app/Settings/` is the store that every part of the app uses. The window is one user of it.

## 2026-10-09: A missed reminder is sent up to 4 hours late

**Choice:** `reminder:send` still runs every minute. `DailyReminder` answers yes when all of these hold: the chosen time has passed, it is no more than `DailyReminder::CATCH_UP_HOURS` (4) hours ago, it is still the same local day, and no reminder was sent today. The last minute counts in full, so with 09:00 the window ends at 13:00:59. The reminder names the pick of the day it is sent. Disabled, weekdays only and "no pick, no reminder" work as before.

**Why 4 hours, not 2:** this fixes a reminder that silently did not arrive, so the error to avoid is no reminder, not a late one. One banner at 12:30 saying today's pick is ready costs almost nothing. Silence costs the feature. With 2 hours, a slow start at 11:30 still gets nothing, which is the complaint this fix answers.

**Why not until the end of the day:** the user chose the time on purpose. A banner at 22:00 about a 09:00 habit is the same failure from the other side.

**Same day:** the window never passes midnight. With 22:00 chosen, 23:59 still gets the reminder, 01:00 the next day does not. Yesterday's reminder never arrives in the night. "Day" is the local calendar date from `Today` (`LocalToday` in the app), never UTC.

**Sent today:** the local date of the last reminder is stored as `SettingKey::ReminderSentOn`, through `SettingsStore` like every other stored value. It is not a choice the user makes, so the settings window does not show it. The command stores it only after the notification was shown. If showing it fails, the next minute in the window tries again. The cost is at most one log line a minute for 4 hours, on a Mac where notifications do not work at all.

**Side effect:** turning the reminder on, or moving the time earlier, inside the window sends the reminder at once. For example, turn it on at 10:00 with 09:00 chosen, and it arrives in the next minute. That is accepted, as it is the same banner the user just asked for.

**Replaces:** the "chosen minute only" rule of the 2026-10-08 entry.

## 2026-10-09: The Laravel auth scaffolding is removed

**Choice:** the `User` model, its factory, the seeder that used it, `config/auth.php`, and the `users` and `password_reset_tokens` tables are gone. The `sessions` table stays, in a migration renamed to `create_sessions_table`, because the session driver is the database. A test checks that the account tables stay out.

**Why:** the app has no accounts (`AGENTS.md` rule 3). The scaffolding came with the Laravel skeleton in M0 and nothing used it. Code that is never used still has to be read, analysed and kept up to date.

**Existing databases:** the renamed migration creates the table only when it is missing. A database made before this change already has it, from the old users migration, so migrating does not fail. The old `users` and `password_reset_tokens` tables stay in such a database. They are empty and nothing reads them. No release has shipped, so no user has one.

## 2026-10-09: The NativePHP updater is off

**Choice:** `nativephp.updater.enabled` is `false`, and no longer read from `NATIVEPHP_UPDATER_ENABLED`, so a build environment cannot turn it on by accident. A test keeps it there.

**Why:** with the updater on, `nativephp/electron` 1.3.0 calls `autoUpdater.checkForUpdatesAndNotify()` every time the packaged app starts. Checked in the package source (`electron-plugin/src/index.ts`, `startAutoUpdater`), not from memory. That is a second network call, and `AGENTS.md` rule 3 and `PRIVACY.md` both say the catalog download is the only one. The config came with the skeleton set to `true`, and nothing used it.

**Note:** this cannot be seen in development. `docs/QA.md` has a check for the installed DMG.

**Would change if:** the project wants automatic updates. That changes the product rules first, then `PRIVACY.md`.

## 2026-10-09: Credits list each curator once, in alphabetical order

**Choice:** About shows the curators of the current catalog, each handle once, sorted without regard to case, with `@` in front. Playlists without a curator add nothing. With no curators the list is not drawn at all. The "Contributors on GitHub" link is always there.

**Why:** a curator with ten playlists is not ten times a curator. Alphabetical order needs no rule about who came first. Requirements 7.2.

**Note:** the list is read when the settings window opens. After "Update catalog now", it shows the new curators the next time the window opens.

## 2026-10-09: About links open on GitHub, through the server

**Choice:** Privacy opens `PRIVACY.md` on `main`. "Contributors on GitHub" opens the contributors graph. Both go through the server and `UrlOpener`, like the GitHub link from M6.

**Why:** a plain link would open inside the settings window. `PRIVACY.md` is read from `main` because it is a document for people, not data the app reads, so it does not belong to `catalog-live`.

## 2026-10-09: catalog-live moves to the tip of main, with a plain push

**Choice:** `catalog-publish.yml` checks out `main` itself, not the commit that started the run, and runs `git push origin HEAD:refs/heads/catalog-live`. No force. Runs do not overlap and are never cancelled. If the branch does not exist, the first run creates it.

**Why:** a run that waited in the queue would otherwise try to move the branch back to an older commit. A plain push fails when `catalog-live` has commits `main` does not have, so a failed run is loud and loses nothing. There is no extra validation step: `main` only takes changes through a pull request with `ci.yml` green, and an app that meets a bad file keeps the catalog it has.

## 2026-10-09: envaudit runs as its GitHub Action

**Choice:** `ci.yml` runs `albertoarena/envaudit@v1` with `ignore-empty: true`, on a copy of `.env.example`, before the app key is generated.

**Why:** an example file is supposed to have empty values, so they are not worth a warning. Running it before `key:generate` audits the example exactly as committed. The Action runs the tool from its own checkout, so there is nothing to install.

## 2026-10-09: M7 lands in two pull requests

**Choice:** the first pull request has what a Linux container can do: the About panel, `CONTRIBUTING.md`, the `PRIVACY.md` review, the README, `catalog.yml`, `catalog-publish.yml` and envaudit. The second, after the signed build is done by hand, has `docs/RELEASE.md` with the real commands, `release.yml` and the `docs/QA.md` run. The Status box is ticked in the second.

**Why:** the build plan says to write `release.yml` only after a signed DMG was built by hand. That needs the maintainer's Mac and an Apple Developer account, and it should not hold back work that is ready for review.

## 2026-10-10: Colours are semantic tokens, checked by a test

**Choice:** `resources/css/app.css` defines the scheme as tokens named by job (`--color-accent`, `--color-muted`, `--color-edge`, `--color-term-bg` and the rest), with the dark values in a `prefers-color-scheme` media query. Components use those names and no palette class, which `resources/js/theme.test.ts` enforces while it measures every pair against WCAG AA. One `:focus-visible` rule in `app.css` draws the focus ring for the whole app.

**Why:** a palette class cannot be measured and has to be repeated for dark mode, which is how half the pairs ended up failing. A token is measured once and follows the scheme everywhere. The focus ring is one rule because a component that forgets it falls back to the macOS accent colour, which can put orange on a green chip.

**Note:** the dividers and the border of the terminal panel are decorative, so they are exempt from the 3 to 1 rule, as WCAG 1.4.11 allows. They separate blocks that carry their own meaning. The hover state of an outline control darkens its edge to `--color-ink`, which the critique left open.

**Would change if:** the app ever needs a theme the user picks rather than the system one. The tokens stay, the media query becomes a class on the root element.

## 2026-10-10: A fallback reads as a terminal comment

**Choice:** a pick from a wider search no longer shows an amber sentence on the card. The command line keeps the command as asked and adds a dim comment line, such as `# no electronic for flow-state, playing jazz`. The card shows a muted "Add one" link. Alberto decided this on 2026-10-10 as design fix D2, and requirements 5 now says so. It replaces the entry of 2026-10-08 on the fallback note.

**Why:** the header said `--genre electronic` while the card showed jazz, and an amber line reads as "something broke". Amber now means a real error only.

**Note:** `FallbackNote` returns the comment text from ids alone, so it no longer needs the catalog. The `#` sign is drawn by `CommandLine`, like the `$` sign. `PickCard` takes a `fallback` flag instead of the text, because it only needs to know whether to show the link. The window keeps its height: the card lost one line and the header gained one. The QA check on the footer at the default size is open again until it is seen on a Mac.

**Would change if:** the app is translated. The comment is built from ids, so only its few English words would move to the language files.

## 2026-10-10: The mark is a prompt and equaliser bars

**Choice:** the app icon and the menu bar icon show a `>` prompt followed by three equaliser bars. On the app icon the prompt is dim and the bars are the scheme's green, on a dark terminal panel. The art lives in `art/`, and the menu bar images in `public/` are exported from it. Alberto chose this on 2026-10-10 from two sketches.

**Why:** the old `>_` said "terminal" and nothing about music, and it was optically small next to other menu bar icons. The other sketch, `$` with a play triangle, was dropped because the `$` reads as money first, which looks like "pay to play" on a free app.

**Note:** the menu bar canvas is now 22 by 16 points instead of 16 by 16, so the mark can be wider than it is tall, as many menu bar icons are. The app icon is not wired into the build yet; that is a separate change. Design fix I2 wired it on 2026-10-11, see the entry of that date.

**Would change if:** the mark has to work as a single glyph, for example a favicon at 16 pixels, where the bars alone may read better than the pair.

## 2026-10-10: The popover works from the keyboard

**Choice:** Enter or Space on the window plays, `N` is Next, `S` is Surprise me and Esc hides the window. Each chip group is a `radiogroup` with one Tab stop. Alberto decided this on 2026-10-10 as design fix D3. Requirements 7.1 now says so.

**Why:** there were no shortcuts, Play was the 14th Tab stop, and a screen reader read each chip as a toggle button with no "2 of 7".

**Note:** the choices the fix left open:

- The arrow keys wrap round at either end of a chip group, as the ARIA radio group pattern does
- With no chip selected, the Tab stop is on the first chip
- A key with Command, Control or Option held is left alone, so Command N and the like keep their meaning
- A select counts as a control that takes text, because letters jump through its options
- Enter and Space on a focused button or chip are left to that control. Esc hides the window wherever the focus is, except in a text control
- Each button also carries `aria-keyshortcuts`, so a screen reader can say the key as well as the tooltip
- A failed hide shows "Could not hide the window. Please try again.", like Quit does

**Hiding the window:** `MenuBar::hide()` in nativephp/laravel 1.3.1 posts to `menu-bar/close`. The Electron plugin 1.3.0 serves only `menu-bar/hide`, so the facade call reaches nothing. Both are the newest tags, and the `main` branch of nativephp/laravel still has `menu-bar/close`. `Window::hide()` does not reach the menu bar window either, because Electron keeps it outside its list of windows. So `NativeMenuBarWindow` posts to `menu-bar/hide` itself, through NativePHP's own `Client`. Alberto chose this on 2026-10-10 over dropping Esc or calling the broken facade.

**Would change if:** NativePHP fixes the route. Then `NativeMenuBarWindow` calls `MenuBar::hide()` and its test checks the same request.

## 2026-10-10: The popover gives quiet feedback

**Choice:** the focus refresh is silent, a played Play shows `▶ playing "<title>"` until the next action, and one live region is always in the window. Alberto decided this on 2026-10-10 as design fix D4. Requirements 7.1 now says so. The line first went after three seconds. Alberto's Mac QA for D7 found on 2026-10-11 that it was never seen in Open only and Web player mode: Spotify or the browser takes the focus, the window hides on blur, and the timer cleared the line before the window opened again. So the timer went.

**Why:** the buttons dimmed on every open, a Play gave no sign that it worked, and a status line inserted with `v-if` may not be read out.

**Note:** the choices the fix left open:

- A failed focus refresh says nothing and keeps the state. The next open asks again
- "Differs" means the JSON of the two states differs. It is a small object, so this is cheap
- A focus answer that arrives after a click is dropped, because it is older than that click
- The line shows only for the `played` outcome. A fallback or a failure keeps its own message
- The line said "playing" in every player mode, because the window did not know the mode. In "open only" mode that was not true: Spotify waits for its own Play press. Design fix D5 closed the gap: the Play answer now names the mode, and that mode says `▶ opened "<title>" in Spotify`
- The play sign is hidden from screen readers, so they read "playing" and the title
- The line has no timer. It goes when another action starts: Next, Surprise me, a chip or another Play. A focus refresh does not clear it
- The new pick is said to screen readers only, because the card already shows it. It is not said on the first draw, and it does not replace a line on screen
- With nothing to show, the region is `sr-only`: out of the layout, still in the page
- A new action clears the announcement too, so an old pick is not read again when a message goes away

## 2026-10-10: The popover hint, footer and cursor

**Choice:** the permission hint goes after the first autoplay Play that works. The footer links look and act like buttons, "Bundled catalog" reads "Built-in playlists", the Play answer names the player mode, and Open only mode says `▶ opened "<title>" in Spotify`. The Settings window opens without the inspector, and every enabled control shows the pointer cursor. Alberto decided this on 2026-10-10 as design fix D5. Requirements 7.1 now says so.

**Why:** the hint stayed on every open, long after macOS had asked. The footer links read as captions with a 16px target. "Bundled" is a word for developers. "playing" was not true in Open only mode. In development the inspector took half of the Settings window, and nothing clickable showed the pointer.

**Note:** the choices the fix left open:

- The setting is `autoplay_worked`, false until a Play in autoplay mode comes back `played`. A fallback or a failure does not set it, and a Play in another mode does not either. Nothing clears it, and the Settings window does not show it
- If the permission is taken away later, the hint does not come back. The failed Play already says where to allow it
- `mode` in the Play answer is the mode the setting chose, with the same reading as the player resolver. A fallback still names that mode, not the browser, so the meaning of each outcome stays as it was
- The Web player mode keeps the "playing" line. Whether the web player starts on its own depends on the browser. D5 fixes Open only mode, where the line was known to be wrong. Design fix D7 closed this on 2026-10-11: the web player does not start a playlist opened from a link, so Web player mode says `▶ opened "<title>" in your browser`
- A footer link is 24px tall through `min-h-6` and `px-1.5`. The gap between links went from 12px to 4px, because the padding now gives the space
- Quit is set apart by a 1px line in the divider colour. It is decorative, so like the other dividers it is exempt from the 3 to 1 rule
- The pointer rule covers enabled buttons, links with an `href`, enabled chips, enabled checkboxes and radios, and the label around one. The `disabled:cursor-default` classes stay as they were

**Would change if:** NativePHP stops turning the inspector on with `app.debug`. Then `->showDevTools(false)` can go, but it does no harm.

## 2026-10-11: Autoplay waits for Spotify to start

**Choice:** a closed Spotify is started first, without the play event, and asked for its player state until it answers, for about 20 seconds. Then the play event goes, with one retry when Spotify is not playing. When the time runs out with Spotify running, the new `starting` outcome keeps the window open with `# spotify is still starting, press Play again`, and the browser does not open. Web player mode says `▶ opened "<title>" in your browser`. Alberto decided this on 2026-10-11 as design fix D7. Requirements 6 and 7.1 now say so.

**Why:** Alberto found on his Mac on 2026-10-10 that the play event sent during a cold start was lost. After 8 seconds the browser opened, and Spotify finished starting with nothing playing: the wrong player played and the right one was idle. A slow start is not a failure. Spotify is there and the next Play works, so a browser tab is the wrong answer. It stays the answer for real failures.

**Note:** the choices the fix left open:

- "Running" is asked with `application "Spotify" is running`, which does not start Spotify. Any answer other than `true`, a failure or a timeout included, means not running, and `open -g -a Spotify` then decides: it fails when Spotify is not installed
- `-g` keeps Spotify in the background, so the menu bar window keeps its focus and stays open. If Spotify brings itself to the front while it starts, the app cannot stop that
- Each question has a 2 second timeout, the play event 5 seconds. A question that hangs counts as no answer. A play event that hangs, with Spotify running, counts as still starting
- After each play event the app waits half a second, then asks the player state. The retry is skipped when the 20 seconds are already used up
- At the end of the 20 seconds, a Spotify that is not running means it did not start: "Spotify did not start.", and the browser opens. A `-1743` answer at any point means the permission is denied, and the wait ends at once
- The comment line sits in the live region under the buttons, not in the header, because it answers the Play press. It has no timer, because it asks for an action. It uses the muted colour of the Play line, not the terminal dim colour, which is measured against the terminal background only
- `starting` does not count as autoplay working, so the permission hint stays
- The clock and the sleep are behind `App\Player\Clock`. The tests use a fake clock and a fake Spotify behind `Process::fake()`

**Accepted cost:** the Play request can now take about 20 seconds, or a few more if a call hangs at the end. Nothing cuts it short: the window's `fetch` has no timeout, and PHP counts CPU time, not waiting. But NativePHP serves the app with `php -S`, one request at a time, so Esc, Settings or Quit pressed during the wait take effect after it.

**Would change if:** the QA checks show cold starts regularly taking longer than 20 seconds on a normal Mac, or NativePHP serves more than one request at a time.

## 2026-10-10: Small fixes to the popover and Settings

**Choice:** mood emoji are hidden from screen readers. A command too wide for the window wraps between flags, with a trailing ` \` and a two space indent. The curator handle and the Settings headings use the mono label style of "today's pick". The fallback link says "Add a classical playlist". The empty state for a genre and mood with nothing gets `# no playlists yet` in the header. `.impeccable/` is ignored. Alberto decided this on 2026-10-10 as design fix D6. Requirements 5, 7.1 and 7.2 now say so.

**Why:** a screen reader read "party popper Shipped It". The browser broke the command inside a flag, such as `--mood` on one line and `friday-deploy` on the next. "Add one" left the reader to guess what one was. The empty state had no line in the header to say why the card is empty, where a fallback has one.

**Note:** the choices the fix left open:

- An `<option>` holds plain text, so its emoji cannot be hidden on its own. Each mood option in Settings takes its label as its `aria-label` and keeps the emoji on screen
- The window counts the columns itself: the font is monospace, so the width of the line over the width of one character says how many fit. One character is measured on a hidden probe of ten characters that never wraps. The first version measured the command text, and Alberto's Mac QA found on 2026-10-11 that it never wrapped: the browser had already wrapped that text, so its box was as wide as the line and the command seemed to fit. It measures again when the line changes size. Before the window is laid out the command stays on one line
- `sudo play` counts as one part, like each flag with its value. A part wider than the whole line gets a line of its own, and only then may the browser break it, because the other choice is text cut off at the window edge
- The backslash is dimmed like the `$` sign. The comment line under the command does not wrap this way: it is a comment, not a command
- The curator handle takes `font-mono text-xs`, the size of the "today's pick" label, not only its font
- The Settings headings are lower case in the text itself, not through CSS, so a screen reader and a copy read what the screen shows. The bold and the letter spacing went with the capitals
- The link takes "an" before a genre that starts with a vowel: "Add an indie playlist". A genre missing from the catalog's list falls back to its id
- `# no playlists yet` is the state's `note`, built on the server like a fallback note. It shows only when the catalog has playlists but none for the chosen pair. An empty catalog keeps its own sentence and no comment, because it has no genre or mood to comment on

**Would change if:** a genre label ever needs a different article than its first letter suggests, such as one that starts with a silent consonant. Then the catalog should carry the link text.

## 2026-10-11: The app icon comes from public/

**Choice:** the app icon is wired in by copying `art/icon/SudoPlay.icns` to `public/icon.icns` and `art/icon/sudo-play-icon-1024.png` to `public/icon.png`. Nothing changes in `config/nativephp.php`. Alberto asked for this on 2026-10-11 as design fix I2.

**Why:** NativePHP has no icon setting. The `native:build` command copies these fixed names from `public/` into its Electron `build` folder, and electron-builder takes the macOS icon from there (`InstallsAppIcon` in nativephp/electron 1.3.0). The `.icns` from I1 already holds every size from 16 to 1024, so no step that needs a Mac is left. Committed copies follow the menu bar images, which I1 already exported into `public/`.

**Note:** the choices the fix left open:

- `AppIconTest` reads NativePHP's own `InstallsAppIcon` source for the two file names, so an upgrade that renames them fails the tests instead of shipping the default icon
- The same test fails when a copy in `public/` differs from its source in `art/icon/`
- No `IconTemplate.png` is added. NativePHP uses it only for a menu bar created without an icon, and `NativeAppServiceProvider` always passes `menuBarIconTemplate.png`
- No `icon.ico`: there is no Windows build
- `native:serve` runs inside Electron's own app bundle, so in development the notifications, Login Items and the Automation prompt still show the Electron icon. Only the built app shows the new one. The QA checks for it are in the Release section

**Would change if:** NativePHP adds an icon setting to `config/nativephp.php`, or renames the files it copies.

## 2026-10-13: The menu bar window shows on every Space

**Choice:** `NativeAppServiceProvider` calls `showOnAllWorkspaces()` on the menu bar. Alberto found the problem on 2026-10-13: with two Spaces on his main display, clicking the icon from the second one switched macOS to the first and opened the window there.

**Why:** the `menubar` package NativePHP uses defaults to every Space, but NativePHP passes `false` unless the app asks (`menuBar.ts` in nativephp/electron). A window that belongs to one Space makes macOS switch to that Space to show it. A menu bar app should open where the user is, like a native menu. The setting only adds the window to every Space, it does not change how the window is shown or hidden.

**Would change if:** NativePHP changes its default, or the window ever needs to stay on one Space.

## 2026-10-14: The catalog ships with 14 playlists

**Choice:** `catalog/playlists.yaml` holds 14 playlists curated by Alberto (three classical, one rock, two for each other genre), each tagged with the two moods of its family: Flow State and Debugging, Coffee Needed and Blue Monday, Shipped It and Friday Deploy. The tests that required an empty shipped catalog are replaced by tests that it passes the release gate, covers every mood and every genre, lists each Spotify playlist once, and holds none of the three playlists used for layout testing.

**Why:** the release gate refuses an empty catalog, and requirements 10.1 wants the app to play something on first run. The first fallback is the same mood in another genre, so covering every mood means no pick is ever empty, whatever genre is chosen. Tagging each playlist with two moods that sound alike covers all six moods with 14 playlists instead of 42. The layout-testing playlists had invented titles and one reused a real title, so the guard checks their Spotify ids.

**Note:** the choices this left open:

- Ids follow `{genre}-{first mood}-01`, so a second playlist for the same genre and family becomes `-02`
- Every playlist has `curator: albertoarena`, so the About panel lists one curator until contributions arrive
- Each playlist is public. The Spotify pages were checked without a login on 2026-10-14. Playing while logged out is still a check by hand

**Would change if:** a mood needs a playlist of its own rather than a shared one, for example if Debugging and Flow State drift apart.

## 2026-10-14: The macOS build is signed by our script, not by NativePHP

**Choice:** the app is built unsigned (`CSC_IDENTITY_AUTO_DISCOVERY=false`), then `scripts/macos/release.sh` signs it with the Developer ID and the hardened runtime, using `scripts/macos/entitlements.plist` and the Info.plist changes in `scripts/macos/info.json`, and makes, notarizes and staples the DMG. The bundle id defaults to `com.albertoarena.sudoplay` in `config/nativephp.php`.

**Why:** notarization requires the hardened runtime, and under it macOS refuses Apple events unless the app has the `com.apple.security.automation.apple-events` entitlement and an `NSAppleEventsUsageDescription`. NativePHP ships neither and has no setting for them, and editing `vendor/` would be undone on update. Without them Play is refused with no prompt and falls back to the browser, which passes a casual check. The same step drops the camera, microphone, Bluetooth and folder usage strings NativePHP and Electron add, which a menu bar music app should not declare. A missing `NATIVEPHP_APP_ID` used to fall back to NativePHP's id, which would make a build a different app to macOS, losing the user's permissions and unable to replace an installed copy.

**Note:** checked on 2026-10-14 with a notarized `1.0.0` build installed over the beta: only the "downloaded from the internet" question, then the Spotify permission prompt with our line, then playback in the Spotify app. `tests/Feature/Native/MacSigningTest.php` fails if NativePHP or Electron add an entitlement or a usage string we do not handle.

**Would change if:** NativePHP gains settings for entitlements and Info.plist keys, so the script can go back to being configuration.

## 2026-10-17: Two new moods and six more playlists

**Choice:** the catalog gains the moods Agent Mode (`agent-mode`, 🤖) and Night Shift (`night-shift`, 🌙), and six playlists curated by Alberto, 20 in all. Agent Mode has an electronic, a jazz and a classical playlist. Night Shift has one electronic playlist. The other four fill gaps: rock for Debugging, indie for Shipped It. Each new playlist pairs its first mood with Flow State, except the indie one, which pairs Shipped It with Coffee Needed.

**Why:** themes reach users only through a genre and a mood, so two developer situations that had no playlist became moods: watching an agent do the work, and coding late at night. Pairing them with Flow State keeps the fallback useful, since a calm or wired night still wants focus. Moods are catalog data, so this needs no code.

**Note:** ids follow `{genre}-{first mood}-01` as before. No song appears in two playlists across all 20. Each Spotify page was checked without a login on 2026-10-17. Night Shift has one genre for now, so in the other six genres its pick is a fallback until a second playlist (lofi or jazz) is added.

**Would change if:** eight mood chips no longer fit the menu bar window comfortably, in which case the moods need grouping or a smaller chip.

## 2026-10-22: The focus refresh reports a stopped app

**Choice:** when the menu bar window gains focus it refreshes in the background and stays silent if a request fails, except for `AppStoppedError`: then it shows "Sudo Play stopped in the background. Press ⌘Q and open it again." at once. Confirmed by Alberto on 2026-10-22.

**Why:** a failed refresh usually clears itself on the next click, so saying nothing is right. A stopped PHP server never recovers on its own (the 2026-10-21 incident), and every click would fail. Saying so when the window opens saves the user a click that cannot work.

**Would change if:** the app restarts its PHP server by itself and the restart proves reliable, so the window can wait for it instead of asking for ⌘Q.

## 2026-10-22: We patch NativePHP to restart the PHP server

**Choice:** `cweagans/composer-patches` 2.0 applies `patches/nativephp-electron-php-server-restart.patch` to `nativephp/electron` on every `composer install`. The patch changes the compiled `dist/` JS the build ships (`native:build` does not compile `src/`). When `php -S` exits and the app is not quitting, it restarts the server on the same port after a second. If that fails, the app relaunches itself. After 3 recoveries in 5 minutes it gives up and the window shows the stopped app message. The decisions live in `dist/server/phpServerWatchdog.js`, a pure module tested from `tests/electron/`.

**Why:** on 2026-10-21 the server was killed from outside and every click failed until the user quit, because NativePHP only logs the exit and nothing restarts it. `nativephp/desktop` 2.3.1 has the same handler, so upgrading does not help, and no upstream fix exists. A patch that fails to apply fails `composer install` (the default in composer-patches 2), and the Vitest checks fail if an update drops the wiring, so neither CI nor a release can ship without it. This is the extra package rule 4 asks to record.

**Would change if:** we migrate to `nativephp/desktop` and it restarts the server itself, ideally through our upstream PR. Then the patch and the package go.

## 2026-10-22: A log file for the Electron side

**Choice:** the same NativePHP patch copies Electron's console to `storage/logs/electron.log` in the app's support folder, next to the Laravel log, in a packaged app only. Each line has a timestamp and a level. At about 1 MB the file becomes `electron.old.log`, replacing the previous one. `PRIVACY.md` lists it.

**Why:** in a packaged app the Electron console goes nowhere, so the 2026-10-21 server exit left no trace. The restarts in the entry above need a record too. Writing is synchronous and swallows its own errors, so logging can never stop the app.

**Would change if:** the routine lines (the scheduler runs every minute) push useful history out too fast, in which case the file keeps warnings and errors only.

## 2026-10-26: We move to nativephp/desktop 2.4

**Choice:** `nativephp/desktop` ^2.4 replaces `nativephp/electron` 1.3, `nativephp/laravel` 1.3 and `nativephp/php-bin`. Decided by Alberto on 2026-10-26. The PHP namespace becomes `Native\Desktop`, `native:serve` becomes `native:run`, and the build lands in `nativephp/electron/dist` (ignored, with the downloaded PHP binaries in `nativephp/binaries`). The restart and `electron.log` patch is ported as it was, to `patches/nativephp-desktop-php-server-restart.patch`, because 2.4 still only logs the server exit. `scripts/macos/release.sh` refuses an app whose bundled PHP is older than the October 2026 fixes (8.3.36, 8.4.27, 8.5.12).

**Why:** PHP 8.3.36, 8.4.27 and 8.5.12 fixed two critical CVEs (CVE-2026-109618, CVE-2026-109619) on 2026-10-21. Every release up to 1.0.2 bundles PHP 8.4.21 from `php-bin` 1.2.0, and the 1.x line gets no new binaries: its last release was in September 2025. Desktop 2.4 downloads current binaries at build time and checks them against a SHA-256 manifest (NativePHP blog, 2026-10-25). The seven NativePHP advisories of the same week are for `nativephp/mobile` only. The app's PHP server listens on 127.0.0.1 alone, but NativePHP's secret is checked in Laravel, after PHP has parsed the request, so it does not shield these bugs. The build falls back to an older cached binary with only a warning when the download fails, hence the check in `release.sh`.

**Would change if:** NativePHP signs its binaries and checks the signature itself, or ships the restart upstream. Then the version check or the patch can go.

## 2026-11-13: The launch caches live in the user data folder

**Choice:** `app/Native/BootstrapCache.php`, called first thing in `bootstrap/app.php`, sets `APP_CONFIG_CACHE`, `APP_ROUTES_CACHE` and `APP_EVENTS_CACHE` to `bootstrap/cache` in the user data folder, when the app runs from inside a `.app` and Electron passed `NATIVEPHP_USER_DATA_PATH`. A path already set is kept. `APP_PACKAGES_CACHE` and `APP_SERVICES_CACHE` are left alone. `scripts/macos/check-launch.sh` starts a copy of each signed release and fails if a cache lands in the bundle or the signature breaks.

**Why:** NativePHP runs `artisan optimize` at every launch and points the caches at a writable folder only for its secure build. Ours is not one, so every release up to 1.0.3 wrote three files into its own signed bundle, and from then on macOS reported "a sealed resource is missing or invalid". From a mounted DMG the write failed instead. Electron passes the user data folder to every PHP process, `optimize` included, and Laravel reads the cache paths from the environment, so setting them before the app is built is enough, with no change to `vendor/`. Packages and services are written by the build and are part of the signature, and copies in the user data folder would go stale after an update that changes packages.

**Would change if:** we ship NativePHP's secure build, which sets these paths itself, or NativePHP stops running `optimize` inside the bundle.

## 2026-12-30: NativePHP restarts the PHP server, our patch keeps the log

**Choice:** `nativephp/desktop` moves from 2.4.0 to 2.6.0, decided by Alberto on 2026-12-30. Its own watchdog now keeps the PHP server alive, so our restart code goes: `phpServerWatchdog.js`, its wiring in `index.js`, `server/index.js` and `php.js`, and its tests. The patch keeps only `electron.log` and is renamed `patches/nativephp-desktop-electron-log.patch`. The window's stopped app message stays, for when NativePHP gives up. This replaces the restart part of the 2026-10-22 entries.

**Why:** 2.6.0 restarts the server on the same port when it exits, and also when it stops answering a health check every 30 seconds. Then it reloads the windows. It pauses the checks while the Mac sleeps, and gives up after 5 restarts in a row that do not stay up. That covers the 2026-10-21 incident and a hung server, which ours did not. Two restarters on one process would fight. The health check is a request to the app's own server on 127.0.0.1, so it does not leave the Mac. The 2026-10-26 entry already said the patch would go once NativePHP restarts the server itself. The log stays because NativePHP still writes the Electron console nowhere in a packaged app, and its restart messages are what the log is for. 2.6.0 also moves Electron from 40 to 45 and signs the native events Electron sends to PHP with the app key.

**Would change if:** NativePHP writes its own log file in a packaged app. Then the patch, `cweagans/composer-patches` and `scripts/patches/` can go.
