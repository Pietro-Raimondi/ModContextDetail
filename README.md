# contesto

**English** · [Italiano](README.it.md)

A mod for [Claude Code](https://claude.com/claude-code) that adds a side panel showing what fills the session's context window: how much is used, how much is left and what is using it.

> [!IMPORTANT]
> **Requires Claude Code 2.1.337 or later.** Check your version from a terminal:
>
> ```
> claude --version
> ```
>
> If it is older, update with `claude update` and reopen Claude Code. With an older version the mod does not work (the panel does not appear, or appears incomplete), but Claude Code itself keeps working normally.

<img src="docs/screenshot-en.png" alt="The Context panel: percentage used, categories, agents at work, MCP servers, skills, conversation and memory files" width="360">

> Personal project, unofficial and not affiliated with Anthropic.

## What it shows

- **Context**: percentage used, tokens used out of the total and a bar colored by category, with free space and the autocompact buffer.
- **By category**: system prompt, system tools, MCP tools, skills, memory, messages.
- **Agents at work**: the subagents and teammates busy right now, with task, type, model, elapsed time and tokens used. It refreshes every 2 seconds.
- **MCP servers**: for each server, the tokens it takes and how many of its tools are loaded or deferred (deferred tools take no space).
- **Skills**: the skills loaded in the session, how many times and roughly how many tokens.
- **Conversation**: how much tool results and calls, Claude's replies, your messages and attachments weigh.
- **Memory files**: the `CLAUDE.md` files and other memory files that are loaded.

Click a section title to collapse or expand it (from the keyboard: focus the panel, move to the title with **tab** and press **Enter**). Every session starts with all sections expanded; collapsed sections show their total in the title line.

The numbers refresh on their own after every reply. They are estimates computed locally: the mod uses no tokens and sends no data anywhere.

The version number is shown at the bottom of the panel.

The panel is in English or Italian: you pick the language when you install it (see [Language](#language)).

## Installation

Pick **one** method only: installing it twice would load it twice.

### Inside Claude Code (recommended)

In a Claude Code session in the terminal, type:

```
/plugin install contesto --marketplace Pietro-Raimondi/ModContextDetail
```

1. When asked `Add marketplace?`, answer `y`.
2. Choose where to install it: press **Enter** for the first option (for your user, so it applies to every project).
3. Choose the panel language: `en` (English) or `it` (Italian).
4. You will see `Installed contesto. Plugin is now active.`: the mod is already running.

The same from a terminal, outside Claude Code:

```
claude plugin install contesto --marketplace Pietro-Raimondi/ModContextDetail
```

(add `--config language=it` for the Italian panel)

In the desktop app, where `/plugin` is not available: press **+** next to the message box → **Plugins** → **Add marketplace** with `Pietro-Raimondi/ModContextDetail` → **Add plugin**.

### Manually, with git

The mod goes in the `~/.claude/skills/contesto` folder. If it already exists (for example from an earlier install), delete it first.

**Windows (PowerShell):**

```
git clone https://github.com/Pietro-Raimondi/ModContextDetail.git "$HOME\.claude\skills\contesto"
```

**macOS / Linux (or Git Bash on Windows):**

```
git clone https://github.com/Pietro-Raimondi/ModContextDetail.git ~/.claude/skills/contesto
```

> On Windows, do not use `~` in PowerShell or the Command Prompt: git does not understand it and would create a folder literally named `~` where you are.

Then **close and reopen Claude Code**.

### Manually, without git

1. On GitHub press **Code → Download ZIP**.
2. Extract the ZIP: you get a `ModContextDetail-main` folder.
3. Rename it to `contesto` and move it into `~/.claude/skills/` (create the `skills` folder if it does not exist).
4. Close and reopen Claude Code.

To check a manual install:

```
claude plugin validate "$HOME\.claude\skills\contesto"   # Windows (PowerShell)
claude plugin validate ~/.claude/skills/contesto          # macOS / Linux
```

## Usage

- The panel opens on its own at the start of every session, if the terminal has enough room.
- Type **`/ctx-detail`** to open it (or bring it to the front) whenever you like.
- Press **`r`** or the **Refresh** button to recompute the numbers right away.

> The `r` key works only while the panel has the focus: after `/ctx-detail`, with **ctrl+x** then **tab**, or after clicking the panel. While you are typing in the message box, `r` just types an "r". Press **Esc** to go back to the message box.

## Language

The panel is in English (`en`, the default) or Italian (`it`). If you installed it with `/plugin install`, you picked the language during the install.

To change it later, type this in a Claude Code session:

```
/plugin configure contesto@pietro-raimondi
```

Pick `en` or `it` for **Language**, then type `/reload-plugins` (or restart Claude Code) to apply it.

From a terminal (macOS, Linux or Git Bash on Windows; it does not work in PowerShell), replacing `it` with `en` for English:

```
echo '{"language":"it"}' | claude plugin configure contesto@pietro-raimondi --values-stdin
```

If you installed it manually (git or ZIP), the install asks nothing and the panel starts in English. To change the language use the same commands with `contesto@skills-dir` instead of `contesto@pietro-raimondi`.

> The full name to use is the one `claude plugin list` shows.

## Updating

- **Installed inside Claude Code:** from a terminal

  ```
  claude plugin update contesto
  ```

  then `/reload-plugins` in Claude Code (or restart it).
- **Installed with git:** `git pull` in the `~/.claude/skills/contesto` folder, then restart Claude Code.
- **Installed from the ZIP:** delete the folder and install again.

What changed in each version: [Changelog](CHANGELOG.md).

## Uninstalling

- **Installed inside Claude Code:** `claude plugin uninstall contesto`.
- **Installed manually:** delete the `~/.claude/skills/contesto` folder.

Then restart Claude Code.

## Troubleshooting

- **The panel does not appear:** check your version with `claude --version` (2.1.337 or later is required), then try `/ctx-detail`.
- **Narrow terminal:** the panel opens on its own only if there is enough room. Widen the window or use `/ctx-detail`.
- **Work account:** your organization may not allow plugins.
- The Claude Code mod system is new: a future update may require changes to the mod.

To report a problem, open an [Issue](https://github.com/Pietro-Raimondi/ModContextDetail/issues).

## License

[MIT](LICENSE): free, you may use, modify and redistribute it.
