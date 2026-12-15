# Folio skills

A folio sets a paper beside a sequence of short scenes that explain it. Each scene points to the passage it comes from. This repository holds two skills:

- [paper-to-folio](skills/paper-to-folio/SKILL.md) makes a folio from a PDF, a manuscript or an arXiv link. For Claude Code and Codex.
- [folio-polish](skills/folio-polish/SKILL.md) improves an existing folio. It checks the explanation against the paper, works through small examples and leaves the layout alone. For Claude Code.

## Install

Paste this into Claude Code:

> Install the skills paper-to-folio and folio-polish from https://github.com/isabeldahlgren/folio-skills as personal skills, so that I can use them in any folder. They are in the skills folder of that repository. Copy each one in full, including its scripts and assets. Also check that uv is installed, and install it if it is missing. Tell me what you did and whether I need to restart.

Or paste this into Codex:

> Install the skill paper-to-folio from https://github.com/isabeldahlgren/folio-skills as a personal skill, so that I can use it in any folder. It is in the skills folder of that repository. Copy it in full, including its scripts and assets. Also check that uv is installed, and install it if it is missing. Tell me what you did and whether I need to restart.

To install by hand on macOS or Linux, clone the repository:

```sh
git clone https://github.com/isabeldahlgren/folio-skills.git
```

For Claude Code:

```sh
mkdir -p ~/.claude/skills
cp -R folio-skills/skills/paper-to-folio folio-skills/skills/folio-polish ~/.claude/skills/
```

For Codex:

```sh
mkdir -p ~/.agents/skills
cp -R folio-skills/skills/paper-to-folio ~/.agents/skills/
```

Then [install uv](https://docs.astral.sh/uv/getting-started/installation/), which paper-to-folio uses to run its build script.

## Update

Pull the latest version, then repeat the `cp` command for Claude Code or Codex. This overwrites any changes you have made to the installed skills.

```sh
git -C folio-skills pull
```

## Make a folio

Open the folder containing your paper in Claude Code or Codex and ask:

> Use the paper-to-folio skill to turn paper.pdf into a folio.

The result is a new folder. Open `folio.html` inside it in a browser. It works offline, as long as the folder stays together.

Read every scene against the paper before you share it. The assistant can make mistakes in formulas, hypotheses and examples.

If you keep several folios beside a shared `index.html`, ask for a back arrow to add a link to that page.

## Improve a folio

In Claude Code, open the folio's folder and ask:

> Use the folio-polish skill on this folio. Check the equations against the PDF, and work through a small example before each general result.

The skill can also open every scene in a browser to look for layout problems. That needs Node.js, playwright-core and Chrome or Chromium. Text extraction uses `pdftotext` from Poppler. See the [check instructions](skills/folio-polish/SKILL.md#4-check).

## Before you publish a folio

A folio contains the full PDF and an image of every page, so publishing one republishes the paper. Check that the paper's licence allows this, or ask the authors.
