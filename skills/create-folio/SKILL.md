---
name: create-folio
description: Convert a research paper, PDF, manuscript or arXiv link into an interactive Folio reading with the original typography, synchronized source passages, results, definitions and references. Use for requests to make a Folio or a guided interactive paper reader.
---

# Create Folio

Create a complete local edition. Use the bundled reader, fonts, KaTeX and stylesheet unchanged for the layout. Keep the cover, header order, split view, vermilion thread, overlays, keyboard navigation and grouped progress bar. The original paper and earlier editions stay intact.

Use the navigation’s sans serif for author names, labels, table headings and figure labels that previously used small caps. Set the entire location line above each scene title (for example, “§2.1 · Equation (14)”) in regular, upright sans serif. Keep titles and body text in serif and preserve the math fonts.

## Read and map the source

Resolve the requested version. Use the supplied PDF or obtain the corresponding PDF. For editable manuscripts, compile or print a faithful PDF when necessary and identify generated pagination. Read the entire paper, including figures, appendices and bibliography. Verify notation and data against the rendered pages. OCR scanned pages when necessary, keeping the original images for display.

Set S to the absolute directory containing this SKILL.md. Use Python with PyMuPDF, or run the helper through uv as below. Keep working files outside the output folder.

```sh
uv run --with pymupdf python "$S/scripts/folio.py" paper.pdf > lines.txt
uv run --with pymupdf python "$S/scripts/folio.py" paper.pdf edition.json activation-thresholds
```

The first command gives one-based page indices and line rectangles from the upper left, scaled to width 612 on every page. Use these coordinates throughout. For the second command, replace `activation-thresholds` with a short, descriptive folder name based on the paper title. Use lowercase words separated by hyphens. The builder creates that folder with `folio.html` and all its assets. If the folder exists, choose a fresh name, for example by appending the paper version. [Read the edition format](edition.md) before writing the JSON.

## Back arrow

If the user asks for a back arrow, append `--back-arrow` to the build command. This adds a top-left ← linking to `../index.html`, the collection page one folder above the folio. Check that the link opens the collection. Omit the arrow by default or use `--no-back-arrow` when the user asks to leave it out.

## Write the reading

- Open with the paper's question, what makes it hard, and the qualified answer. Choose a central equation, short observation or useful static figure for the cover.
- Reconstruct the argument in an order a reader can discover it. Group scenes into short named parts. Give each scene one job, a source location, a descriptive headline and a one-sentence takeaway. Explain what prompted the step, show the decisive evidence or calculation, then say what follows and why. Split long proofs at useful intermediate claims. Cover methods, assumptions, main results, limits and consequential appendices at the depth the paper warrants.
- Follow the project’s writing guide when available. Define notation before use, recall distant definitions, use := for definitions and `\mathrm` for named functions. Preserve the source's meaning, numbering, hypotheses, units and uncertainty. Distinguish an illustrative example from reported evidence. Never promote an association to a causal claim.
- Populate Results with precise statements and plain explanations in source order. For empirical or qualitative papers use actual findings with their scope and evidence. Keep unnumbered findings descriptive. Populate Definitions with the paper's meanings and useful aliases. Map symbols locally when their meaning changes.
- Include the complete bibliography. Explain how each work enters this paper and link citations where used. Use the actual printed passage for each scene and result. For multi-page arguments anchor the decisive lines and cover separate steps in further scenes.

## Record how the results depend on each other

The Results panel switches between a list and a graph. An arrow runs from a result to each result whose proof cites it. Fill in `name`, `uses` and `terms` for the results as described in the edition format.

- Take the arrows from the printed proofs. Read every proof on the rendered page, including proofs placed later or in an appendix, because text extraction drops citations inside or next to displays. Record what the proof cites, also when it only adapts another proof ("the proof of Lemma 3 applies"). Do not add arrows for shared themes, order of presentation, or remarks that compare two results.
- List direct citations only. The reader traces indirect ones.
- Use `terms` for definitions that a statement is phrased in. These links appear only for the selected result.
- If a proof goes through a lemma missing from Results, add that lemma, so that the chain has no gaps.
- For papers without proofs, use arrows only where the paper explicitly derives one finding from another. If it never does, leave `uses` out and the panel stays a list.

## Choose figures sparingly

Default to text, including on the cover. Use motion only when the reader learns something specific by watching a quantity change, a construction unfold or an invariant persist. Identify the varying quantity and the inference first. If prose, a formula, a table or a still communicates it equally well, use that. Keep the argument understandable without motion. Avoid decorative loops and unrelated examples.

## Verify and deliver

Keep the bundled scrolling and scene transitions. Scroll over each pane and reverse direction mid-glide. Check that the paper, passage highlight and red line move together, that the line points toward an offscreen passage, and that a long scene can scroll to its end. With reduced motion enabled, jumps should be immediate.

Open **Original** and click the orange highlight. The paper should shrink back into its pane over 420 ms, keeping the passage in view beside its scene. Scroll to another passage and repeat. Check that dragging scrolls the paper and that reduced motion makes the return instant.

Open the new folder’s `folio.html` in a browser. Check the cover sequence, each scene and highlighted passage, spine, back navigation, Results previews and jumps, Definitions, References, Original and PDF. The menu has no Outline entry. Original must also work from the cover, where it opens the paper at page 1 and a second click returns to the cover. Open the results graph, compare every arrow with the proof it comes from, and check that no name is cut off. Verify that Results, Definitions and References each have a working Close button in the original muted monospace style, with no border or background. Escape should leave these panels open. Check math, loaded fonts, narrow screens, reduced motion and console errors. Compare numbers and citations to the source. Fix issues before delivery. Link the entry page and keep the entire folder together for offline use. When a portable artifact is needed, zip the folder. State any source or verification limitations.
