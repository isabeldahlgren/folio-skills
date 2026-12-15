# Edition format

Author UTF-8 JSON. The following miniature illustrates the fields with invented data. Replace every field using the paper.

```json
{
 "margins":[70,542],
 "cover":{"title":"Window lengths","authors":"A. Writer","source":"Test edition","page":1,"from":142,"to":158,"question":"How much does the estimate vary?","context":"A short window includes fewer observations.","answer":"A longer window reduces variability.","display":"1/n"},
 "groups":[[0,"Prelude"],[1,"Estimates"]],
 "scenes":[{"key":"window","page":2,"from":169,"to":188,"bounds":[80,360],"label":"Variability","takeaway":"Longer windows reduce variability.","location":"Results · Finding 1","title":"Why average more observations?","intro":"Each window contains $n$ observations [1].","answer":"Finding 1 concerns the variability across windows.","result":"w","layout":"theorem"}],
 "results":[{"id":"d","label":"Definition 1","name":"Window","page":1,"from":300,"to":320,"formal":"A window is a block of $n$ consecutive observations.","plain":"A stretch of observations in a row."},
  {"id":"v","label":"Lemma 1","name":"Variance of a mean","page":2,"from":100,"to":130,"formal":"The mean of $n$ independent observations has variance $\\sigma^2/n$.","plain":"Averaging more observations reduces the variance."},
  {"id":"w","label":"Finding 1","name":"Longer windows are steadier","page":2,"from":169,"to":188,"bounds":[80,360],"formal":"Longer windows reduce variability.","plain":"The estimates vary less from window to window.","uses":["v"],"terms":["d"]}],
 "definitions":{"window|windows":"A block of consecutive observations."},
 "symbols":{"n":"Window length."},
 "references":[{"a":"A. Author","t":"Example","v":"Test series, 2020","role":"Defines the window."}],
 "links":[[1,156,142,14,16,1]]
}
```

- Set margins to the typical left and right text edges across pages. Each passage uses page, from and to for the first and last vertical edges. Optional bounds narrow the highlighted region and result preview to one column. Use the page index in the PDF even when printed numbering differs. For image-only pages measure positions on a rendering scaled to 612 pixels wide.
- Cover source is the identifier or publication line. Separate authors with · and optionally balance the title with a newline. Use display for bare TeX or center for brief prose. Keep question, context and answer short enough to fit the same space.
- Groups are pairs of starting scene index and short name. Zero is the cover. Scenes start at one. Keep labels and takeaways brief for spine tooltips.
- Each scene has a unique key. Location splits on “ · ” into a section and optional detail. Layout defaults to stack. Use theorem for a linked formal statement, hero for a leading equation, lede for a drop cap, finale for the closing question or figfirst for a diagram. Optional formula takes bare TeX and is hidden by theorem. Optional result points to a result id with formal text.
- Results use unique string ids made of letters, digits, dots, hyphens or underscores. Exact label mentions become live links. In formal or plain, a new line starting with @ sets a display equation. Use dollar delimiters for inline math in prose and double dollars for displays. Escape backslashes in JSON. Use plain text for headings and labels. HTML-escape literal markup from the source. Author only trusted formatting, such as a span with class key for an important inference, or an ordered list with class steps in answer.
- The Results panel offers a graph beside the list once any result has uses. In uses, list the ids of the results that the proof or argument of this one cites. In terms, list the ids of definitions its statement is phrased in. Leave either out when empty. Every result joined by uses needs a name of at most 28 characters, such as "Degree comparison", shown under its label. The reader computes the layout. Uses may not be circular.
- Definitions use pipe-separated aliases, headword first. Symbols map individual displayed glyphs to explanations. Scene symbols override global symbols.
- References are one-based in array order. Preserve numeric order, or assign numbers in bibliography order for author-year works and explain that convention in the reading. Use a for authors, t for title, v for venue and date, role for use, and optional arxiv for the identifier. Write [1], [2, 3] or [4, Sec. 2] in intro and answer. Links are printed citation hit areas in the form [page, left, top, width, height, reference number]. Use PDF text boxes or link annotations, verifying each target. Omit uncertain hit areas. Empty reference or result arrays are valid when appropriate.
- For custom visuals edit the generated figures.js. Assign figuresByKey.window = (section, reduce) => { ... } using the actual scene key. For a static diagram append a figure with class diagram and a caption to section and hide the unused canvas container. For motion use the existing .figure canvas and .controls. On cover replace .engraving contents. Return an object with optional resize(), activate(forward) and paint(now, progress) methods. The reader calls paint only while visible. Progress is supplied on cover only, from 0 to 1. Label axes and controls, use the paper's quantities, allow pausing automatic changes and show a meaningful still when reduce is true. Save custom code before rebuilding into a new directory.
