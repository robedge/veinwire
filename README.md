# Veinwire for T3 Code

Veinwire is a terminal client for T3 Code Nightly on Apple Silicon Macs. Browse grouped threads, follow streaming replies, choose a model and effort level, and manage your workspace with the keyboard or mouse. The interface uses [Blood](https://blood-lang.org/) and its tui and terminal packages.

![Veinwire offline demo showing the thread list, conversation and workspace](preview.png)

## Quick start

Install Blood 0.0.25 and build the native executable from source.

```sh
git clone https://github.com/robedge/veinwire.git
cd veinwire
blood build -o veinwire-ui
./veinwire --demo
```

For live use, install T3 Code Nightly and its CLI, configure a provider, and confirm `t3 --version` works. Run `./veinwire` or double-click **Veinwire.command**. The offline demo is also available through **Veinwire Demo.command**.

From this directory you can also run any of these commands.

```sh
./veinwire
./veinwire --all
./veinwire /path/to/project
./veinwire --demo
```

For the full three-pane layout use at least 112 columns, ideally 150 columns and 35 rows. The workspace panel hides below 112 columns. Minimum size is 64 × 14. A true-color terminal with SGR mouse support, bracketed paste and OSC 8 links works best.

## Run without Desktop

Let active tasks finish before switching hosts. Quit T3 Code completely, then start **Veinwire.command** or run `./veinwire`. Keep Nightly installed because your local `t3` command uses its bundled runtime. The zsh launcher starts `t3 serve` with your existing T3 profile. The BloodTUI executable is `veinwire-ui`. Launch through `veinwire` for automatic hosting.

* **HOST** marks the terminal that owns the server. Leave it running and keep your Mac awake for phone access and enabled T3 server workflows and automations. Quitting that window stops its server and can interrupt active tasks. No login service is installed.
* If Desktop, another Veinwire window or a T3 service already owns the profile, Veinwire shares it. Closing a connected client leaves that host running. If you subsequently quit Desktop, relaunch Veinwire to become the host.
* New servers listen on loopback by default. To allow mobile access over a trusted LAN, start with `VEINWIRE_LAN=1 ./veinwire`. This binds all IPv4 interfaces on port 3773. Run `t3 pair` in another terminal to pair a phone. Keep the pairing details private.
* To remember LAN access for the default profile and port, create an empty `.veinwire-lan` file beside the launcher. Set `VEINWIRE_LAN=0` to override it. Veinwire leaves existing servers and forwarding rules unchanged.

## Write a message

Press **n** or click **+ New**. Choose **No project** for T3’s scratch workspace, or select a project. Use the arrow keys and Enter or click a row. The first send creates the thread. Creating a thread in another project while using a single-project view shows it until the next list refresh.

Click the model name or press **Ctrl-P**. Select an enabled provider and model. Choose an effort level or Provider default when offered. Esc returns to the model list. Veinwire reads Claude effort levels from T3’s manifest and Codex reasoning levels from the local Codex model cache. Models without advertised levels skip this step. For new threads the selection applies at first send. For existing threads, selecting a model immediately runs `t3 thread configure`. T3 may reject unsupported models. Providers missing from the local manifest use their most recently used models where available.

**Enter** sends. **Shift-Enter** adds a line in terminals that report modified Enter via CSI u or modifyOtherKeys. **Ctrl-J** also adds a line. If your terminal sends a plain Enter for Shift-Enter, use Ctrl-J to avoid submitting early. Multiline bracketed paste stays in the draft. Esc returns to browsing. Ctrl-U clears the draft, Ctrl-A/E jump to its ends, and Left/Right move by grapheme. Drafts are in memory only.

### Skills

Start an empty draft with **/** to browse skills. Keep typing to narrow the list. Matches at the start of a name come first. Use the arrow keys and **Tab** or **Enter**, or click a result. Veinwire inserts the slash command with a trailing space. Add arguments and press **Enter** to send. **Esc** dismisses suggestions and keeps the text.

Veinwire looks for `SKILL.md` in the project or worktree and your home directory under `.agents/skills` and the selected provider’s `.claude/skills`, `.codex/skills` or `.cursor/skills`. Project names take priority over duplicates. Suggestions use directory names. Providers decide how to interpret the submitted text. Remote and plugin-only skills may be missing.

### Answer a question

A pending T3 input request appears below the conversation. For a single-choice question, click an option label or press its number (1–9) while browsing to put the answer in the composer. Review any supplied preview and press **Enter** to send. You can also press **i** to type an answer. For multiple questions or multiple selections, type your response or use T3 Desktop for its structured controls.

## Browse

| Key | Action |
|---|---|
| ↑ / ↓ | Move among visible threads and group headers |
| Enter | Toggle the focused group or start composing |
| a | Show or hide workflow runs, side chats and subagents in the sidebar |
| s | Expand or collapse Settled |
| g | Open thread actions to settle, restore, move, create or remove a group assignment |
| i | Compose in the current thread |
| n / Ctrl-N | Choose a project for a new thread |
| m / Ctrl-P | Choose provider, model and supported effort |
| Page Up / Page Down | Scroll the conversation |
| p | Toggle the workspace panel on wide terminals |
| u | Toggle between provider usage and Workspace while browsing. Esc also returns from usage |
| r / Ctrl-R | Reload the list and desktop groups |
| q / Ctrl-Q | Quit |

Click a thread or group to open it. Wheel over the sidebar to navigate, over the conversation to read earlier text, or over the right panel to scroll details. The sidebar groups finished and idle threads first, running and waiting threads second, and settled threads last. Named T3 groups appear inside their respective sections across projects. A project argument filters ungrouped threads. Workflow runs, subagents and side chats are hidden from the main list by default. Side chats remain accessible through the workspace panel. Click **⋯** at the right of a thread or press **g** while browsing. Select an action with a click or the arrow keys and Enter. **New group** accepts a name of up to 80 characters. An existing name joins that group. **Remove from group** only unassigns this thread. **Mark as settled** moves the thread into Settled. Press **s** to expand that section, then use **Restore thread** to bring it back.

Live actions update T3. Demo actions are temporary. Settling uses the T3 CLI. Group changes require Thread groups enabled and T3 Code (Nightly) installed in /Applications. The bundled group.cjs helper uses that app’s Node runtime and T3 protocol v2 on loopback. It requests a one-minute orchestration session for each change and attempts to revoke it immediately afterward. Launch through veinwire to locate the helper.

### Select text and open side chats

Drag over visible conversation text. Click **Copy** or press **c** or **Ctrl+C** to copy the selection to the Mac clipboard. Click **Side chat** or press **v** to quote it. Esc clears a selection. Live updates to the main transcript pause during selection.

In browse mode **v** opens a blank side chat. The right panel replaces Workspace, or takes the center on narrow screens. Enter sends and Shift+Enter adds a line. On the first send Veinwire forks the parent at its latest stable point using group.cjs, then sends your quote and question to that child. It can inherit earlier context. The side panel shows the latest 100 records.

**Esc** returns to Workspace. The selected thread's running subagents and open side chats refresh every two seconds. Click a side chat to reopen it. Click **×** in the list or **Close ×** inside the chat (Ctrl+W), then confirm with **y** to settle it and discard any unsent draft. This keeps its T3 history. Closing does not cancel ongoing work.

### Watch a subagent

Click a name or progress line under **Running subagents** in Workspace. The right panel follows the task, latest activity and recent messages that T3 exposes. It stays open for the final result. Scroll with the mouse wheel, arrow keys or Page Up and Page Down. Press Esc or click × to return. The viewer is read-only and leaves the agent running.

### Multi-repository projects

The optional **veinwire-repo** skill guides agents around T3's single-repo PR tool. Copy the skills/veinwire-repo folder into your project's .claude/skills or .agents/skills directory. You can also run `skills/veinwire-repo/resolve /path/to/workspace head-branch` directly. It searches the workspace and its immediate children, groups linked worktrees, and reports ambiguity without creating a PR.

### Workspace

The workspace panel reads branch, pull request, ticket, parent and child data when available. Click **Open in Cursor**, an HTTPS issue or PR, or a related thread. Merge decisions stay on the PR page. Usage comes from `t3 usage limits` and may be unavailable for some accounts. CPU, memory and disk are approximate local readings sampled every ten seconds.

Veinwire renders common Markdown including headings, emphasis, bullets, quotes, inline and fenced code, links and wrapping tables. Click an underlined web link to open it in your browser. Terminals that support OSC 8 also offer a native shortcut, often Command-click. Very narrow tables switch to stacked fields. Complex nested markup and HTML are outside this renderer’s scope.

## Live replies

**LIVE** means Veinwire is following the selected local T3 thread. Active messages update about every 180 ms as T3 saves text. Idle threads are checked every 1.6 seconds. Status changes for other loaded threads are checked about every five seconds. Refresh to discover newly created threads. The view follows the latest output. Opening a thread loads the newest 100 message records. Scroll up with the mouse wheel or Page Up. Within one screen of the oldest loaded text, Veinwire fetches another 100 records. End jumps to the latest reply. Consecutive agent messages from the same run replace one another in the display. The latest tool update or outstanding wait appears above the composer while work is in progress. These filters leave T3 history intact. Veinwire skips internal reasoning and checkpoints. A pending background task keeps the thread in Working until T3 clears it.

Veinwire uses the system SQLite CLI in read-only mode with T3 Nightly’s internal v2 projection at `$T3CODE_HOME/userdata/statev2.sqlite` (default `~/.t3/userdata/statev2.sqlite`). Schema changes can affect live updates, metadata and pickers. Single-project mode can fall back to CLI message snapshots. If connection fails, check `t3 thread list --project /path/to/project --json` in the same terminal.

Sending may start real agent work or answer a pending question. The CLI receives prompts as arguments, so avoid secrets. Veinwire waits for CLI acknowledgement. Check T3 before retrying a timed-out send. Use Desktop for approvals, diffs and provider setup.

## Build

Blood 0.0.25 with the pinned tui and terminal packages in package.lock.

```sh
blood test
blood check
blood lint
blood build -o veinwire-ui
```
