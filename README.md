# Folio skills

A folio sets a paper beside a sequence of short scenes that explain it. Each scene points to the passage it comes from. This repository holds two skills:

- [create-folio](skills/create-folio/SKILL.md) makes a folio from a PDF, a manuscript or an arXiv link. For Claude Code and Codex.
- [improve-folio](skills/improve-folio/SKILL.md) improves an existing folio. It checks the explanation against the paper, works through small examples, writes the opening page and leaves the rest of the layout alone. For Claude Code.

## Install

Paste this into Claude Code:

> Install the skills create-folio and improve-folio from https://github.com/isabeldahlgren/folio-skills as personal skills, so that I can use them in any folder. They are in the skills folder of that repository. Copy each one in full, including its scripts and assets. Also check that uv is installed, and install it if it is missing. Tell me what you did and whether I need to restart.

Or paste this into Codex:

> Install the skill create-folio from https://github.com/isabeldahlgren/folio-skills as a personal skill, so that I can use it in any folder. It is in the skills folder of that repository. Copy it in full, including its scripts and assets. Also check that uv is installed, and install it if it is missing. Tell me what you did and whether I need to restart.

To install by hand on macOS or Linux, clone the repository:

```sh
git clone https://github.com/isabeldahlgren/folio-skills.git
```

For Claude Code:

```sh
mkdir -p ~/.claude/skills
cp -R folio-skills/skills/create-folio folio-skills/skills/improve-folio ~/.claude/skills/
```

For Codex:

```sh
mkdir -p ~/.agents/skills
cp -R folio-skills/skills/create-folio ~/.agents/skills/
```

Then [install uv](https://docs.astral.sh/uv/getting-started/installation/), which create-folio uses to run its build script.

## Update

Pull the latest version, then repeat the `cp` command for Claude Code or Codex. This overwrites any changes you have made to the installed skills.

```sh
git -C folio-skills pull
```

## Make a folio

Open the folder containing your paper in Claude Code or Codex and ask:

> Use the create-folio skill to turn paper.pdf into a folio.

The result is a new folder. Open `folio.html` inside it in a browser. It works offline, as long as the folder stays together.

The opening page sets the paper's abstract beside three panes that you scroll or swipe through. They give the main point of the paper on one small example. If you only want the gist, stop there. Some scenes offer a question or a toy example that opens in place.

Choose **Original** to read the paper full screen, and **Close** or Escape to return. You can also click an orange highlight to return to the matching scene. The paper slides back into place, keeping that passage in view.

Open **Dependencies** to see which results each proof cites. Papers whose results do not build on one another do not have this entry.

Read every scene against the paper before you share it. The assistant can make mistakes in formulas, hypotheses and examples.

If you keep several folios beside a shared `index.html`, ask for a back arrow to add a link to that page.

## Improve a folio

In Claude Code, open the folio's folder and ask:

> Use the improve-folio skill on this folio. Check the equations against the PDF, and work through a small example before each general result.

The skill can also open every scene in a browser to look for layout problems. That needs Node.js, playwright-core and Chrome or Chromium. Text extraction uses `pdftotext` from Poppler. See the [check instructions](skills/improve-folio/SKILL.md#4-check).

## Before you publish a folio

A folio contains the full PDF and an image of every page, so publishing one republishes the paper. Check that the paper's licence allows this, or ask the authors.
