# Folio

Read a paper alongside a guided explanation. Each scene points to the passage it explains.

## Polish a reading with Claude Code

[folio-polish](skills/folio-polish/SKILL.md) checks the explanation against the paper, works through examples and keeps figures that help explain the argument. It preserves the reader layout and navigation.

Install in a fresh directory with Git and a shell on macOS or Linux.

```sh
git clone https://github.com/isabeldahlgren/folio.git
mkdir -p ~/.claude/skills
cp -R folio/skills/folio-polish ~/.claude/skills/
```

Open Claude Code in a trusted Folio folder and try this prompt.

> Use folio-polish on this reading. Check the equations against the PDF and work through a small example before the general result.

The checker needs Node.js, playwright-core and Chrome or Chromium. For PDF text extraction, install Poppler for pdftotext. See the [check instructions](skills/folio-polish/SKILL.md#4-check) for setup and screenshots.
