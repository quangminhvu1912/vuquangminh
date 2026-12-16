# Academic Mathematics Website — GitHub Pages (Nord + KaTeX)

A lightweight, build-free static academic website designed for sharing mathematics research, expository notes, and LaTeX-typeset PDFs on **GitHub Pages**.

## 1. Project Structure

```text
vuquangminh-github-io/
├── index.html                      # Main shell loading KaTeX, Marked.js, and fonts
├── .nojekyll                       # Disables default Jekyll processing on GitHub Pages
├── CNAME.example                   # Optional custom domain configuration template
├── assets/
│   ├── css/style.css               # Nord Light/Dark theme and theorem/proof styling
│   ├── js/app.js                   # Hash router, interactive Petersen graph (hero), Markdown + LaTeX parser
│   ├── pdf/                        # Store CV, preprints, Beamer slides, and problem sets here
│   └── images/                     # og-image.png (link preview), portrait, TikZ diagrams (SVG)
├── data/
│   ├── site-config.js              # Profile info, affiliation, ORCID / arXiv / GitHub links, news
│   ├── publications.js             # Papers, abstracts, PDF links, and BibTeX entries
│   ├── posts.js                    # Notes & articles index
│   └── resources.js                # Downloadable PDF catalog
└── posts/
    ├── spanning-trees-degree-sum.md
    └── martingales-concentration.md
```

## 2. Deploying to GitHub Pages

1. Sign in to [GitHub](https://github.com/) and create a public repository named **`<username>.github.io`** (matching your GitHub username).
2. Upload all files inside this folder to the `main` branch (via Git CLI or the web **Upload files** button).
3. Go to **Settings → Pages**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)` → click **Save**.
4. Wait 1–2 minutes and visit `https://<username>.github.io`.

## 3. Writing New Mathematical Articles

1. Create a new Markdown file in `posts/`, e.g. `posts/lovasz-local-lemma.md`.
2. Write using standard Markdown with inline (`$...$`) and display (`$$...$$`) LaTeX math. Custom math environments are built in:

```markdown
:::theorem Theorem (Lovász Local Lemma)
If there exist $x_i \in [0,1)$ such that $\mathbb{P}(A_i) \le x_i \prod_{j \in \Gamma(i)} (1 - x_j)$...
:::

:::proof Proof
By induction on the size of the index set... $\blacksquare$
:::
```

3. Register the article by adding an entry to `window.POSTS` in `data/posts.js`.

## 4. Optional homepage fields (`data/site-config.js`)

All of these are optional; the homepage simply hides what is missing.

```js
photo: "assets/images/portrait.jpg",      // square image, at least 300 px
photoAlt: "Portrait of Vu Quang Minh",
currently: "Writing notes on k-ended spanning trees.",
lastUpdated: "2026-12-16",                // default: date of the newest note
```

## 5. After editing `style.css` or `app.js`

Browsers cache these files. When you change one of them, bump the version number in `index.html`
(for example `style.css?v=20261216` → `style.css?v=20261217`, and the same for `app.js`) so that
visitors always receive the newest copy.

## 6. Interface features (v2)

- **Interactive Petersen graph** on the homepage: drag a vertex; hover (or tab to) one to see a BFS/DFS spanning tree rooted there and its number of leaves.
- **Page transitions**, staggered list entrance, animated mobile menu, sliding nav underline, animated Abstract/BibTeX drawers. All motion is disabled for visitors who prefer reduced motion.
- **Filters live in the URL**, so a filtered view can be shared: `#notes?tag=Graph%20Theory&q=azuma`, `#research?cat=Random%20Graphs`, `#resources?cat=...`. Tag chips on any card filter the notes list.
- **Search**: press `/` anywhere to jump to the notes search; matches are highlighted; `Esc` clears.
- **Articles**: reading-progress bar, numbered Theorem / Lemma / Definition boxes (shared counter), an automatic right-aligned ∎ at the end of proofs (a hand-typed `$\blacksquare$` at the very end is replaced), "Collapse all proofs", copy-link buttons on headings, deep links such as `#notes/<slug>/<section-id>`, and a collapsible table of contents on small screens.
- **Missing files are handled gracefully**: a CV / PDF / slides link whose file is not in `assets/pdf/` is shown as a dashed "soon" label instead of a broken link (checked with a HEAD request on http/https; skipped when the page is opened from disk). Once you upload the file, the link switches on by itself and its size appears on the Resources page.
- **Homepage "Selected research"**: set `featured: true` on up to two entries in `data/publications.js` (otherwise the two newest are used).
- **Monogram** is shown in the hero when `photo` is not set. Replace `assets/images/og-image.png` (1200×630) to change the link-preview picture.
