---
name: create-folio
description: Convert a research paper, PDF, manuscript or arXiv link into an interactive Folio reading with the original typography, synchronized source passages, results, definitions and references. Use for requests to make a Folio or a guided interactive paper reader.
---

# Create Folio

Create a complete local edition. Use the bundled reader, fonts, KaTeX and stylesheet unchanged for the layout. Keep the cover, header order, split view, vermilion thread, overlays, keyboard navigation and grouped progress bar. The original paper and earlier editions stay intact.

Use the navigation’s sans serif for author names, the “Abstract” heading, scroll hints, labels, table headings and figure labels that previously used small caps. Set the entire location line above each scene title (for example, “§2.1 · Equation (14)”) in regular, upright sans serif. Keep titles and body text in serif and preserve the math fonts.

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

- Write the prelude as described below. A reader who stops there should know what the paper proves.
- Reconstruct the argument in an order a reader can discover it. Group scenes into short named parts. Give each scene one job, a source location, a descriptive headline and a one-sentence takeaway. Explain what prompted the step, show the decisive evidence or calculation, then say what follows and why. Cover methods, assumptions, main results, limits and consequential appendices at the depth the paper warrants.
- Use at most 20 scenes. Merge small steps and allow a little more text in a scene when that makes it easier to follow.
- State a result before you explain its proof, also when the highlighted passage is only the proof.
- Make the folio self-contained. A reader should understand it without opening the paper, so explain each notion when it first appears and restate technical results in the notation of the folio. Single scenes may build on earlier ones.
- Write proofs as ordinary paragraphs. Keep numbered steps for one or two scenes at most, where the stages are really separate.
- Follow the project’s writing guide when available. Define notation before use, recall distant definitions, use := for definitions and `\mathrm` for named functions. Preserve the source's meaning, numbering, hypotheses, units and uncertainty. Distinguish an illustrative example from reported evidence. Never promote an association to a causal claim.
- Populate `results` with precise statements and plain explanations in source order. For empirical or qualitative papers use actual findings with their scope and evidence. Keep unnumbered findings descriptive. Populate Definitions with the paper's meanings and useful aliases. Map symbols locally when their meaning changes.
- Include the complete bibliography. Explain how each work enters this paper and link citations where used. Use the actual printed passage for each scene and result. For multi-page arguments anchor the decisive lines.

## Record how the results depend on each other

The Dependencies panel shows the results as a graph, with no list beside it. An arrow runs from a result to each result whose proof cites it. Fill in `name`, `uses` and `terms` for the results as described in the edition format.

- Take the arrows from the printed proofs. Read every proof on the rendered page, including proofs placed later or in an appendix, because text extraction drops citations inside or next to displays. Record what the proof cites, also when it only adapts another proof ("the proof of Lemma 3 applies"). Do not add arrows for shared themes, order of presentation, or remarks that compare two results.
- List direct citations only. The reader traces indirect ones.
- Use `terms` for definitions that a statement is phrased in. These links appear only for the selected result.
- If a proof goes through a lemma missing from `results`, add that lemma, so that the chain has no gaps.
- For papers without proofs, use arrows only where the paper explicitly derives one finding from another. If it never does, leave `uses` out and the menu has no Dependencies entry.

## Make the prelude

The prelude is the gist of the paper and the invitation to read it: an intuitive way into the abstract. On the left are the title, the authors and the abstract, which stay in view. On the right are three panes that the reader scrolls or swipes through, with one thought on each.

**Abstract.** Copy the paper's abstract word for word into `cover.abstract`. Check it against the rendered page and undo line-break hyphens. If the paper has none, write a short summary and say so in the report.

**Panes.** Put their titles and texts in `cover.story`. Write for a curious reader who is new to the subject, with the paper's own terms and formulas. Use two to four sentences a pane and do not repeat the abstract. Build all three on one concrete example. A good order is the question, the idea the paper turns on, and the answer with the main theorem and its number. If the example is a special case, do not claim that the main theorem covers it when another result does.

**What a pane shows.** Between the title and the text, a pane can hold a plot, an animation, a formula, a small table or nothing. Choose what makes the point best for this paper. A plot or animation is welcome where it fits naturally, but never required. Do not invent a quantity or a side plot to have something to draw, and do not add a second small visual in the corner.

- Compute every plot from the paper's formulas, and check that its labels are true whenever they are shown.
- Nothing moves by itself. Motion follows the scroll or a choice the reader makes, one thing at a time.
- Each pane must look finished at rest, with reduced motion, on a phone and without a pointer.
- Follow “Make figures look professional” below.

Write the panes as `figuresByKey.cover` in `figures.js`. [One worked example](examples/panes.js) has the sliding, swiping and dots, with a formula and two small tables as contents. Reuse the mechanics and choose contents that belong to your paper.

## Offer a few questions

An `aside` is a short question in the text that opens its answer in place. Use it for the step a careful reader would stop at, and above all for a toy example worked out with small numbers.

- At most one in a scene, and in no more than about a third of the scenes. Most scenes should have none.
- Ask what a curious reader would ask: “What goes wrong at degree four?”, “Can two small networks agree?”, “What does a wrong guess look like?”. Avoid “More details” or “Proof”.
- Keep the answer to two to four sentences and at most one display. It must stand alone, since nobody has to open the others. Mark invented examples with `toy`.
- The scene must read completely without it. Never hide a hypothesis or a needed step there.
- Compute every number in a toy example with a script.

## Choose figures sparingly

Inside the scenes, default to text. Use motion only when the reader learns something specific by watching a quantity change, a construction unfold or an invariant persist. Identify the varying quantity and the inference first. If prose, a formula, a table or a still communicates it equally well, use that. Keep the argument understandable without motion. Avoid decorative loops and unrelated examples. A figure that repeats what the text already says is redundant, so leave it out. One good figure in a folio is enough, and none is better than an awkward one.

### Make figures look professional

A figure should look as if it came from a well-made textbook, not from a generated web page. `figuresByKey.roots` in the [worked example](examples/panes.js) shows the style.

- Draw in SVG with thin lines, faint axes and red for the one thing to look at. No boxes, gradients, shadows or glow.
- Set mathematical labels with KaTeX, close to what they name and clear of every line. Scope the label styles so that they do not reach inside the KaTeX markup.
- Choose example values with simple names, and open on a state that already shows the idea.
- For choices, use a quiet row of words or numbers instead of a browser slider or boxed buttons. Put the result in a one-line serif caption, never in a monospace readout.

## Verify and deliver

Keep the bundled scrolling, scene transitions and red line. The reader changes scenes when a passage comes level with the title of its scene, so the line between them starts out straight:

- Every passage is a stop. Scrolling down, the paper is caught as the first line of a passage nears the height of its title, glides to rest there and brings in the scene. Scrolling up, it is caught at the end of the previous passage. Until then the present scene stays, even across long unmarked stretches.
- A stop cannot be scrolled past. It holds until the scene has arrived and the line is drawn, and it absorbs the leftover momentum of a flick, so one flick moves at most one passage. Original has no stops.
- Arrow keys, clicks and the progress bar bring the paper to rest with the passage level with the title, so the line is straight there too.
- Between neighbouring passages the line glides along with the highlight. When the old line points up or down to a passage that has left the pane, or the next passage is far off, the old line first fades away slowly and only then is the new one drawn. The two never overlap.
- The pace is set by `HOLD`, `DRAW` and `FADE` at the top of `folio.js`, in milliseconds. Keep them at 1000 unless the user asks for another pace.

Check this by scrolling through the whole paper in both directions, over each pane, with slow scrolls and hard flicks, and by reversing direction between stops. Every scene should appear, in the order of its passages in the paper. A bend of a few lines is normal where passages are very short or close together. Where it is larger, or a scene flashes by, look for passages that overlap or anchor too much text, and mark the decisive lines instead. Check also that the line points toward an offscreen passage and that a long scene can scroll to its end. With reduced motion enabled, jumps should be immediate.

Open **Original**. Only the paper and a small Close button in the top right corner should be visible, with no top or bottom bar. Check that Close and Escape both return to the reading with a brief fade. Open it again and click the orange highlight. The paper should shrink back into its pane over 420 ms, keeping the passage in view beside its scene. Scroll to another passage and repeat. Check that dragging scrolls the paper and that reduced motion makes the return instant.

Open the new folder’s `folio.html` in a browser. Check the three panes of the prelude by scrolling, swiping, arrow keys and dots, that the abstract matches the paper and can be read in full (a very long one scrolls by itself), that nothing moves until the reader scrolls, points or chooses, and that the text and figure fit at 1440×900, 1512×860, 1280×720 and 390×844, every question that opens in place, each scene and highlighted passage, spine, back navigation, previews and jumps from result labels, Dependencies, Definitions, References, Original and PDF. The menu has no Outline entry. Original must also work from the cover, where it opens the paper at page 1 and Close returns to the cover. Open Dependencies, compare every arrow with the proof it comes from, and check that no name is cut off. Verify that Dependencies, Definitions and References each have a working Close button in the original muted monospace style, with no border or background, and fade briefly back to the reading when closed, or close at once with reduced motion. Escape should leave these panels open. Check math, loaded fonts, narrow screens, reduced motion and console errors. Compare numbers and citations to the source. Fix issues before delivery. Link the entry page and keep the entire folder together for offline use. When a portable artifact is needed, zip the folder. State any source or verification limitations.
