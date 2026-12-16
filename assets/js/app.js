/* ==========================================================================
   Academic mathematics website — controller (v2)
   Data model is unchanged: SITE_CONFIG, PUBLICATIONS, POSTS, RESOURCES.
   Optional SITE_CONFIG fields: photo, photoAlt, currently, lastUpdated.
   Optional PUBLICATIONS field: featured (true) — shown on the homepage.
   ========================================================================== */

(function () {
  "use strict";

  const root = document.getElementById("app-root");
  const header = document.querySelector(".site-header");
  const nav = document.getElementById("site-nav");
  const navIndicator = document.getElementById("nav-indicator");
  const progressBar = document.getElementById("read-progress");
  const mobileMenuBtn = document.getElementById("mobile-menu-toggle");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const toastEl = document.getElementById("toast");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const KNOWN_ROUTES = ["about", "research", "notes", "resources"];

  /* ------------------------------------------------------------------------
     Icons (inline SVG, stroke = currentColor)
     ------------------------------------------------------------------------ */
  const ARROW =
    '<svg class="ext-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l5-5M4 3.5h4.5V8"/></svg>';

  const icon = (paths) =>
    `<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  const ICON = {
    pdf: icon('<path d="M4 1.75h5l3 3v9.5H4z"/><path d="M9 1.75v3h3"/>'),
    slides: icon('<rect x="1.75" y="2.5" width="12.5" height="8.5" rx="1"/><path d="M8 11v3M5.5 14h5"/>'),
    external: icon('<path d="M9 3h4v4M13 3L7 9M12 9.5V13H3V4h3.5"/>'),
    abstract: icon('<path d="M3 4h10M3 8h10M3 12h6"/>'),
    bibtex: icon('<path d="M3 4.5h4v4H4.5A1.5 1.5 0 0 0 6 10M9 4.5h4v4h-2.5A1.5 1.5 0 0 0 12 10"/>'),
    copy: icon('<rect x="5.5" y="5.5" width="8" height="8" rx="1.2"/><path d="M10.5 3.5v-1h-8v8h1"/>'),
    download: icon('<path d="M8 2v8M4.75 7L8 10.25 11.25 7M3 13.5h10"/>'),
    check: icon('<path d="M3.5 8.5l3 3 6-7"/>'),
    link: icon('<path d="M6.5 9.5l3-3M7 4.5l.9-.9a2.5 2.5 0 0 1 3.5 3.5l-.9.9M9 11.5l-.9.9a2.5 2.5 0 0 1-3.5-3.5l.9-.9"/>'),
    close: icon('<path d="M4 4l8 8M12 4l-8 8"/>')
  };

  /* Remembered UI state; filters are mirrored in the URL so they can be shared */
  const ui = { pubCat: "All", resCat: "All", notesTag: "All", notesQuery: "", treeMode: "bfs" };

  let toastTimer = null;
  let routeToken = 0;
  let spy = null;
  let currentKey = null; // path of the current view, without ?query
  let renderedPost = null; // slug of the note currently on screen
  let pendingSearchFocus = false;
  const scrollMem = new Map();

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  const site = () => window.SITE_CONFIG || {};
  const list = (x) => (Array.isArray(x) ? x : []);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const toTime = (d) => {
    const t = Date.parse(d);
    return Number.isNaN(t) ? 0 : t;
  };
  const postsNewestFirst = () => [...list(window.POSTS)].sort((a, b) => toTime(b.date) - toTime(a.date));

  function plainText(html) {
    const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    return (doc.body.textContent || "").replace(/\$/g, "").replace(/\s+/g, " ").trim();
  }

  function slugify(text) {
    return String(text || "")
      .replace(/đ/gi, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
      .replace(/-+$/g, "");
  }

  function initials(name) {
    const parts = String(name || "").split(/\s+/).filter(Boolean);
    if (!parts.length) return "";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function statusClass(status) {
    const s = String(status || "").toLowerCase();
    if (/submitted|review/.test(s)) return "is-purple";
    if (/conference|talk|poster|published|accepted/.test(s)) return "is-teal";
    if (/preprint|manuscript|draft/.test(s)) return "";
    return "is-neutral";
  }

  function setTitle(part) {
    const name = site().name || "";
    document.title = part ? `${part} — ${name}` : `${name} — Mathematics`;
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  async function copyText(text, okMsg, failMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return true;
    } catch {
      showToast(failMsg);
      return false;
    }
  }

  /* Briefly swap a button's label for a "Copied" confirmation */
  function flashLabel(btn, html) {
    if (!btn.dataset.orig) btn.dataset.orig = btn.innerHTML;
    btn.innerHTML = html;
    clearTimeout(btn._flash);
    btn._flash = setTimeout(() => {
      btn.innerHTML = btn.dataset.orig;
      delete btn.dataset.orig;
    }, 1600);
  }

  const tagsHtml = (tags) =>
    list(tags).length
      ? `<ul class="tags">${list(tags)
          .map(
            (t) =>
              `<li><button type="button" class="tag tag-btn" data-tag-filter="${esc(t)}" title="Show notes tagged “${esc(t)}”">${t}</button></li>`
          )
          .join("")}</ul>`
      : "";

  /* Keep "k-ended", "d-regular" … on one line: no break after a one-letter prefix.
     Text nodes that contain math delimiters are skipped on purpose. */
  function keepShortPrefixesTogether(container) {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const v = node.nodeValue;
        if (!v.includes("-")) return NodeFilter.FILTER_REJECT;
        if (v.includes("$") || v.includes("\\(") || v.includes("\\[")) return NodeFilter.FILTER_REJECT;
        if (node.parentElement && node.parentElement.closest("code, pre, script, style, .katex")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      n.nodeValue = n.nodeValue.replace(/\b([A-Za-z])-(?=[A-Za-z]{2})/g, "$1-\u2060");
    });
  }

  /* Wrap matches of the search query in <mark>, skipping rendered math */
  function highlightMatches(container, query) {
    const q = query.trim();
    if (!q) return;
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    container.querySelectorAll(".note-title a, .note-excerpt").forEach((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.parentElement && n.parentElement.closest(".katex") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const text = node.nodeValue;
        re.lastIndex = 0;
        if (!re.test(text)) return;
        re.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let last = 0;
        let m;
        while ((m = re.exec(text))) {
          if (m[0].length === 0) {
            re.lastIndex += 1;
            continue;
          }
          if (m.index > last) frag.append(text.slice(last, m.index));
          const mk = document.createElement("mark");
          mk.textContent = m[0];
          frag.append(mk);
          last = m.index + m[0].length;
        }
        frag.append(text.slice(last));
        node.replaceWith(frag);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Local files: hide links to PDFs that are not uploaded yet, show file size
     (only checked over http/https; skipped when opened from disk)
     ------------------------------------------------------------------------ */
  const fileCache = new Map();
  const isLocal = (u) => !!u && !/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(u) && !/^mailto:/i.test(u);
  const fileAttrs = (url, label, ic = "") =>
    isLocal(url) ? `data-file="${esc(url)}" data-soon="${esc(label)}" data-icon="${ic}"` : "";

  function fileInfo(url) {
    if (!fileCache.has(url)) {
      fileCache.set(
        url,
        fetch(url, { method: "HEAD" })
          .then((r) => ({ ok: r.ok, size: Number(r.headers.get("content-length")) || 0 }))
          .catch(() => ({ ok: true, size: 0 })) // network trouble: leave the link alone
      );
    }
    return fileCache.get(url);
  }

  function formatSize(n) {
    if (n < 1024) return `${n} B`;
    if (n < 1048576) return `${Math.round(n / 1024)} KB`;
    return `${(n / 1048576).toFixed(1)} MB`;
  }

  function guardFiles(container) {
    if (window.location.protocol === "file:") return;
    container.querySelectorAll("[data-file]").forEach((el) => {
      fileInfo(el.dataset.file).then(({ ok, size }) => {
        if (!el.isConnected) return;
        if (!ok) {
          const soon = document.createElement("span");
          soon.className = `${el.className} is-soon`.trim();
          soon.title = "Not uploaded yet";
          soon.innerHTML = `${ICON[el.dataset.icon] || ""}<span>${el.dataset.soon || "Coming soon"}</span><span class="soon-tag">soon</span>`;
          el.replaceWith(soon);
        } else if (size) {
          const target = el.closest("[data-size-scope]");
          const sizeEl = target && target.querySelector(".file-size");
          if (sizeEl) sizeEl.textContent = ` · ${formatSize(size)}`;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     URL state for filters  (#notes?tag=Graph%20Theory&q=azuma)
     ------------------------------------------------------------------------ */
  function parseHash() {
    const raw = window.location.hash.replace(/^#/, "");
    const [pathPart, query = ""] = raw.split("?");
    const [section = "about", ...rest] = (pathPart || "about").split("/");
    return { section: section || "about", rest, params: new URLSearchParams(query) };
  }

  function queryString(entries) {
    const qs = new URLSearchParams();
    Object.entries(entries).forEach(([k, v]) => {
      if (v && v !== "All") qs.set(k, v);
    });
    const s = qs.toString();
    return s ? `?${s}` : "";
  }

  function syncUrl(section, entries) {
    try {
      history.replaceState(null, "", `#${section}${queryString(entries)}`);
    } catch {
      /* some embedded contexts forbid it; the page still works */
    }
  }

  const notesHash = () => `#notes${queryString({ tag: ui.notesTag, q: ui.notesQuery.trim() })}`;

  /* ------------------------------------------------------------------------
     Theme + mobile menu
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const next = theme === "dark" ? "light" : "dark";
    themeToggleBtn.setAttribute("aria-label", `Switch to ${next} theme`);
    themeLabel.textContent = next === "light" ? "Light mode" : "Dark mode";
  }

  function readSavedTheme() {
    try {
      const v = localStorage.getItem("theme");
      return v === "dark" || v === "light" ? v : null;
    } catch {
      return null;
    }
  }

  function initTheme() {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    applyTheme(readSavedTheme() || (mq.matches ? "dark" : "light"));
    if (mq.addEventListener) {
      mq.addEventListener("change", (e) => {
        if (!readSavedTheme()) applyTheme(e.matches ? "dark" : "light");
      });
    }
  }

  themeToggleBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* storage unavailable: the choice just lasts for this visit */
    }
  });

  function closeMenu() {
    nav.classList.remove("open");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  /* Sliding underline under the active nav link (desktop) */
  let indicatorPlaced = false;
  function moveIndicator() {
    if (!navIndicator) return;
    const active = nav.querySelector(".nav-link.active");
    if (!active || window.matchMedia("(max-width: 640px)").matches) {
      navIndicator.classList.remove("on");
      nav.classList.remove("has-indicator");
      return;
    }
    navIndicator.style.width = `${active.offsetWidth}px`;
    navIndicator.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop + active.offsetHeight - 2}px)`;
    navIndicator.classList.add("on");
    nav.classList.add("has-indicator");
    if (!indicatorPlaced) {
      indicatorPlaced = true;
      requestAnimationFrame(() => navIndicator.classList.add("animate"));
    }
  }

  /* Header shadow + reading progress, throttled to one update per frame */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      header.classList.toggle("scrolled", window.scrollY > 4);
      if (document.body.classList.contains("on-article") && progressBar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
        progressBar.style.transform = `scaleX(${p})`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Chrome (header name, footer)
     ------------------------------------------------------------------------ */
  function initChrome() {
    const cfg = site();
    const name = cfg.name || "";
    document.getElementById("header-name").innerHTML =
      `<span class="brand-mark" aria-hidden="true">${esc(initials(name))}</span><span>${esc(name)}</span>`;
    document.getElementById("footer-copy").textContent = `© ${new Date().getFullYear()} ${name}`;

    const latest = postsNewestFirst()[0];
    const updated = cfg.lastUpdated || (latest && latest.date);
    const social = list(cfg.links)
      .map((l) => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label}</a>`)
      .join("");
    const mail = cfg.email ? `<a href="mailto:${cfg.email}">Email</a>` : "";
    document.getElementById("footer-links").innerHTML = `
      ${social}${mail}
      ${updated ? `<span>Last updated ${updated}</span>` : ""}
      <button type="button" class="footer-top" data-top>Back to top ↑</button>
    `;
    document.querySelector("[data-top]").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     KaTeX
     ------------------------------------------------------------------------ */
  function renderMath(container, attempt = 0) {
    const options = {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false },
        { left: "\\[", right: "\\]", display: true }
      ],
      throwOnError: false
    };

    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(container, options);
    } else if (attempt < 20) {
      setTimeout(() => renderMath(container, attempt + 1), 250);
    }
  }

  /* ------------------------------------------------------------------------
     Markdown + math protection + numbered theorem / lemma / definition / proof
     ------------------------------------------------------------------------ */
  function parseMathMarkdown(mdText) {
    const mathStore = [];
    const stash = (match) => {
      const idx = mathStore.length;
      mathStore.push(match);
      return `@@MATH_TOKEN_${idx}@@`;
    };

    let safe = mdText
      .replace(/\$\$[\s\S]*?\$\$/g, stash)
      .replace(/\\\[[\s\S]*?\\\]/g, stash)
      .replace(/(?<!\\)\$(?!\$)(?:\\.|[^$\\\n])+?\$/g, stash)
      .replace(/\\\([\s\S]*?\\\)/g, stash);

    const numbered = { theorem: "Theorem", lemma: "Lemma", definition: "Definition" };
    const isQed = (s) => /^\$\\(blacksquare|qed|square|Box)\$$/.test(s || "");
    let counter = 0; // one shared counter, as in the amsthm default

    const blockRegex = /^:::(theorem|lemma|definition|proof)(?:[ \t]+([^\n]*))?\n([\s\S]*?)^:::[ \t]*$/gm;
    safe = safe.replace(blockRegex, (_, type, title, innerMd) => {
      let body = innerMd.trim();

      // A trailing ■ typed by hand is replaced by the automatic, right-aligned one
      if (type === "proof") {
        body = body.replace(/\s*@@MATH_TOKEN_(\d+)@@\s*$/, (m, idx) => (isQed(mathStore[Number(idx)]) ? "" : m));
      }

      const parsedInner = typeof window.marked !== "undefined" ? window.marked.parse(body) : body;

      let heading;
      if (numbered[type]) {
        counter += 1;
        const label = numbered[type];
        const t = (title || "").trim();
        const lead = new RegExp(`^${label}\\b`, "i");
        if (!t) heading = `${label} ${counter}`;
        else if (lead.test(t)) heading = t.replace(lead, `${label} ${counter}`);
        else heading = `${label} ${counter} (${t})`;
      } else {
        heading = (title && title.trim()) || "Proof";
      }

      if (type === "proof") {
        return `<details class="math-proof" open><summary>${heading}</summary><div class="proof-content">${parsedInner}</div></details>\n`;
      }
      return `<div class="math-box ${type}"><div class="math-box-title">${heading}</div>${parsedInner}</div>\n`;
    });

    let html = typeof window.marked !== "undefined" ? window.marked.parse(safe) : safe;
    html = html.replace(/@@MATH_TOKEN_(\d+)@@/g, (_, idx) => mathStore[Number(idx)] || "");
    return html;
  }

  /* ------------------------------------------------------------------------
     Interactive Petersen graph (hero): drag vertices, hover one for a
     spanning tree rooted there, count its leaves (BFS or DFS).
     ------------------------------------------------------------------------ */
  function mountGraph(host) {
    if (!host) return;
    const N = 10;
    const C = 120;
    const home = [];
    [92, 48].forEach((radius) => {
      for (let i = 0; i < 5; i++) {
        const a = ((-90 + 72 * i) * Math.PI) / 180;
        home.push({ x: C + radius * Math.cos(a), y: C + radius * Math.sin(a) });
      }
    });
    const edges = [];
    for (let i = 0; i < 5; i++) {
      edges.push([i, (i + 1) % 5]); // outer cycle
      edges.push([i, i + 5]); // spokes
      edges.push([5 + i, 5 + ((i + 2) % 5)]); // inner pentagram
    }
    const adj = Array.from({ length: N }, () => []);
    edges.forEach(([a, b], idx) => {
      adj[a].push([b, idx]);
      adj[b].push([a, idx]);
    });

    host.innerHTML = `
      <figure class="graph-figure">
        <svg class="graph" viewBox="0 0 240 240" role="group" aria-label="Interactive Petersen graph. Drag a vertex, or hover or focus one to see a spanning tree.">
          ${edges.map((_, i) => `<line class="g-edge"/>`).join("")}
          ${home.map((_, i) => `<circle class="g-node" r="7.5" tabindex="0" role="img" aria-label="Vertex ${i + 1}"/>`).join("")}
        </svg>
        <figcaption>
          <div class="graph-toggle" role="group" aria-label="Spanning tree type">
            <button type="button" class="seg" data-mode="bfs" aria-pressed="${ui.treeMode === "bfs"}">BFS</button>
            <button type="button" class="seg" data-mode="dfs" aria-pressed="${ui.treeMode === "dfs"}">DFS</button>
          </div>
          <p class="graph-caption muted"></p>
        </figcaption>
      </figure>`;

    const svg = host.querySelector("svg");
    const edgeEls = [...svg.querySelectorAll(".g-edge")];
    const nodeEls = [...svg.querySelectorAll(".g-node")];
    const caption = host.querySelector(".graph-caption");
    const segs = [...host.querySelectorAll(".seg")];
    const pos = home.map((p) => ({ ...p }));
    const idle = "Petersen graph. Drag a vertex, or hover one to see a spanning tree and count its leaves.";

    let selected = -1;
    let dragging = null;
    let raf = 0;

    function place() {
      edges.forEach(([a, b], i) => {
        edgeEls[i].setAttribute("x1", pos[a].x.toFixed(1));
        edgeEls[i].setAttribute("y1", pos[a].y.toFixed(1));
        edgeEls[i].setAttribute("x2", pos[b].x.toFixed(1));
        edgeEls[i].setAttribute("y2", pos[b].y.toFixed(1));
      });
      nodeEls.forEach((n, i) => {
        n.setAttribute("cx", pos[i].x.toFixed(1));
        n.setAttribute("cy", pos[i].y.toFixed(1));
      });
    }

    function spanningTree(rootV, mode) {
      const seen = new Set([rootV]);
      const used = new Set();
      const deg = new Array(N).fill(0);
      const take = (u, v, idx) => {
        used.add(idx);
        deg[u] += 1;
        deg[v] += 1;
      };
      if (mode === "bfs") {
        const queue = [rootV];
        while (queue.length) {
          const u = queue.shift();
          adj[u].forEach(([v, idx]) => {
            if (!seen.has(v)) {
              seen.add(v);
              take(u, v, idx);
              queue.push(v);
            }
          });
        }
      } else {
        (function dfs(u) {
          adj[u].forEach(([v, idx]) => {
            if (!seen.has(v)) {
              seen.add(v);
              take(u, v, idx);
              dfs(v);
            }
          });
        })(rootV);
      }
      return { used, deg, leaves: deg.filter((d) => d === 1).length };
    }

    function paint() {
      if (selected < 0) {
        edgeEls.forEach((e) => e.setAttribute("class", "g-edge"));
        nodeEls.forEach((n) => n.setAttribute("class", "g-node"));
        caption.textContent = idle;
        return;
      }
      const t = spanningTree(selected, ui.treeMode);
      edgeEls.forEach((e, i) => e.setAttribute("class", t.used.has(i) ? "g-edge tree" : "g-edge dim"));
      nodeEls.forEach((n, i) =>
        n.setAttribute("class", `g-node${t.deg[i] === 1 ? " leaf" : ""}${i === selected ? " root" : ""}`)
      );
      caption.textContent = `${ui.treeMode.toUpperCase()} spanning tree rooted at vertex ${selected + 1}: ${t.used.size} edges, ${t.leaves} leaves.`;
    }

    function select(i) {
      if (selected === i) return;
      selected = i;
      paint();
    }

    function toSvg(e) {
      const r = svg.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * 240, y: ((e.clientY - r.top) / r.height) * 240 };
    }

    function springBack() {
      cancelAnimationFrame(raf);
      if (reduceMotion.matches) {
        pos.forEach((p, i) => Object.assign(p, home[i]));
        place();
        return;
      }
      const step = () => {
        if (!svg.isConnected) return;
        let moving = false;
        pos.forEach((p, i) => {
          if (dragging && dragging.i === i) return;
          const dx = home[i].x - p.x;
          const dy = home[i].y - p.y;
          if (Math.abs(dx) + Math.abs(dy) > 0.2) {
            p.x += dx * 0.16;
            p.y += dy * 0.16;
            moving = true;
          } else {
            p.x = home[i].x;
            p.y = home[i].y;
          }
        });
        place();
        if (moving) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    nodeEls.forEach((node, i) => {
      node.addEventListener("pointerenter", () => {
        if (!dragging) select(i);
      });
      node.addEventListener("focus", () => select(i));
      node.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        select(i);
        dragging = { i, id: e.pointerId };
        cancelAnimationFrame(raf);
        try {
          node.setPointerCapture(e.pointerId);
        } catch {
          /* capture is a nicety, not a requirement */
        }
      });
      node.addEventListener("pointermove", (e) => {
        if (!dragging || dragging.i !== i) return;
        const p = toSvg(e);
        pos[i].x = clamp(p.x, 10, 230);
        pos[i].y = clamp(p.y, 10, 230);
        place();
      });
      const release = () => {
        if (!dragging || dragging.i !== i) return;
        dragging = null;
        springBack();
      };
      node.addEventListener("pointerup", release);
      node.addEventListener("pointercancel", release);
    });

    svg.addEventListener("pointerleave", (e) => {
      if (e.pointerType !== "touch" && !dragging) select(-1);
    });
    svg.addEventListener("pointerdown", (e) => {
      if (e.target === svg) select(-1);
    });
    svg.addEventListener("focusout", (e) => {
      if (!svg.contains(e.relatedTarget)) select(-1);
    });

    segs.forEach((btn) =>
      btn.addEventListener("click", () => {
        ui.treeMode = btn.dataset.mode;
        segs.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        if (selected < 0) selected = 0;
        paint();
      })
    );

    place();
    paint();
  }

  /* ------------------------------------------------------------------------
     View: About
     ------------------------------------------------------------------------ */
  function featuredPubs() {
    const pubs = list(window.PUBLICATIONS);
    const flagged = pubs.filter((p) => p.featured);
    return (flagged.length ? flagged : [...pubs].sort((a, b) => b.year - a.year)).slice(0, 2);
  }

  function renderAbout() {
    const cfg = site();
    const posts = postsNewestFirst().slice(0, 4);
    const featured = featuredPubs();

    // "Graph Theory: spanning trees…" -> bold the lead-in before the first colon
    const withLead = (html) => html.replace(/^([^:<$]{2,60}):(\s)/, "<strong>$1</strong>:$2");

    const rows = [];
    if (cfg.cvUrl) {
      rows.push(
        `<li><a class="link-row" href="${cfg.cvUrl}" target="_blank" rel="noopener" ${fileAttrs(cfg.cvUrl, "Curriculum Vitae (PDF)")}><span>Curriculum Vitae (PDF)</span>${ARROW}</a></li>`
      );
    }
    if (cfg.email) {
      rows.push(
        `<li class="link-email"><a href="mailto:${cfg.email}"><span>Email</span><span class="link-value">${cfg.email}</span></a><button type="button" class="text-action" data-copy-email>Copy</button></li>`
      );
    }
    list(cfg.links).forEach((l) => {
      rows.push(
        `<li><a href="${l.url}" target="_blank" rel="noopener noreferrer"><span>${l.label}</span>${ARROW}</a></li>`
      );
    });

    const notesSection = posts.length
      ? `
        <section aria-labelledby="notes-heading">
          <div class="section-head">
            <h2 id="notes-heading">Recent notes</h2>
            <a href="#notes">All notes</a>
          </div>
          <ul class="note-list">
            ${posts
              .map(
                (p) => `
              <li class="post-item">
                <div class="meta">${p.date}${p.readingTime ? ` · ${p.readingTime}` : ""}</div>
                <h3 class="note-title"><a class="stretched" href="#notes/${p.slug}">${p.title}</a></h3>
                ${p.excerpt ? `<p class="note-excerpt">${p.excerpt}</p>` : ""}
                ${tagsHtml(p.tags)}
                <span class="card-arrow" aria-hidden="true">→</span>
              </li>`
              )
              .join("")}
          </ul>
        </section>`
      : "";

    const featuredSection = featured.length
      ? `
          <section aria-labelledby="featured-heading">
            <div class="section-head">
              <h2 id="featured-heading">Selected research</h2>
              <a href="#research">All research</a>
            </div>
            <ul class="sel-list">
              ${featured
                .map(
                  (p) => `
                <li class="sel-item">
                  <div class="meta"><span class="badge ${statusClass(p.status)}">${p.status}</span> <span>${p.year}</span></div>
                  <h3 class="sel-title"><a href="#research${queryString({ cat: p.category })}">${p.title}</a></h3>
                  <p class="entry-meta">${p.venue}</p>
                </li>`
                )
                .join("")}
            </ul>
          </section>`
      : "";

    root.innerHTML = `
      <section class="hero" aria-label="Introduction">
        <div class="hero-main">
          ${
            cfg.photo
              ? `<img class="avatar" src="${cfg.photo}" alt="${esc(cfg.photoAlt || `Portrait of ${cfg.name}`)}" width="144" height="144" />`
              : `<div class="avatar monogram" aria-hidden="true">${esc(initials(cfg.name))}</div>`
          }
          <div class="hero-text">
            ${cfg.eyebrow ? `<p class="eyebrow">${cfg.eyebrow}</p>` : ""}
            <h1>${cfg.name}</h1>
            <p class="affiliation">${cfg.affiliation || ""}</p>
            <p class="hero-bio">${cfg.bio || ""}</p>
            ${cfg.currently ? `<p class="currently"><span class="currently-label">Currently</span>${cfg.currently}</p>` : ""}
          </div>
        </div>

        <aside class="hero-aside" aria-labelledby="links-heading">
          <div class="graph-host" id="graph-host"></div>
          <h2 class="aside-label" id="links-heading">Links and contact</h2>
          <ul class="link-stack">${rows.join("")}</ul>
        </aside>
      </section>

      <div class="home-grid">
        ${notesSection}

        <div class="home-side">
          ${featuredSection}

          <section aria-labelledby="interests-heading">
            <h2 id="interests-heading">Research interests</h2>
            <ul class="interest-list">
              ${list(cfg.researchInterests).map((item) => `<li>${withLead(item)}</li>`).join("")}
            </ul>
          </section>

          <section aria-labelledby="updates-heading">
            <h2 id="updates-heading">Updates</h2>
            <ul class="timeline">
              ${list(cfg.news)
                .map((n) => `<li><span class="timeline-date">${n.date}</span><span>${n.text}</span></li>`)
                .join("")}
            </ul>
          </section>
        </div>
      </div>
    `;

    const copyBtn = root.querySelector("[data-copy-email]");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const ok = await copyText(cfg.email, "Email address copied.", "Couldn't copy. Please select the address manually.");
        if (ok) flashLabel(copyBtn, "Copied ✓");
      });
    }

    mountGraph(document.getElementById("graph-host"));
    guardFiles(root);
    keepShortPrefixesTogether(root);
    renderMath(root);
  }

  /* ------------------------------------------------------------------------
     View: Research
     ------------------------------------------------------------------------ */
  function renderResearch() {
    const pubs = list(window.PUBLICATIONS);
    const categories = ["All", ...new Set(pubs.map((p) => p.category))];
    if (!categories.includes(ui.pubCat)) ui.pubCat = "All";

    function drawList() {
      const listEl = document.getElementById("pub-list");
      const filtered = ui.pubCat === "All" ? pubs : pubs.filter((p) => p.category === ui.pubCat);

      listEl.innerHTML = filtered
        .map(
          (pub) => `
        <article class="pub-row">
          <div class="pub-left">
            <span class="pub-year">${pub.year}</span>
            <span>${pub.category}</span>
            <span class="badge ${statusClass(pub.status)}">${pub.status}</span>
          </div>

          <div class="pub-main">
            <h2 class="entry-title">${pub.title}</h2>
            <p class="entry-meta">${pub.authors} · <em>${pub.venue}</em></p>

            <div class="pub-actions">
              ${pub.abstract ? `<button type="button" class="pill" aria-expanded="false" aria-controls="abs-${pub.id}" data-toggle-drawer="abs-${pub.id}">${ICON.abstract}Abstract</button>` : ""}
              ${pub.bibtex ? `<button type="button" class="pill" aria-expanded="false" aria-controls="bib-${pub.id}" data-toggle-drawer="bib-${pub.id}">${ICON.bibtex}BibTeX</button>` : ""}
              ${pub.bibtex ? `<button type="button" class="pill" data-copy-bib="${esc(pub.id)}">${ICON.copy}Copy BibTeX</button>` : ""}
              ${pub.pdfUrl ? `<a class="pill" href="${pub.pdfUrl}" target="_blank" rel="noopener" ${fileAttrs(pub.pdfUrl, "PDF", "pdf")}>${ICON.pdf}PDF</a>` : ""}
              ${pub.slidesUrl ? `<a class="pill" href="${pub.slidesUrl}" target="_blank" rel="noopener" ${fileAttrs(pub.slidesUrl, "Slides", "slides")}>${ICON.slides}Slides</a>` : ""}
              ${pub.arxivUrl ? `<a class="pill" href="${pub.arxivUrl}" target="_blank" rel="noopener">${ICON.external}arXiv</a>` : ""}
            </div>

            ${pub.abstract ? `<div class="drawer" id="abs-${pub.id}"><div class="drawer-inner"><div class="drawer-body">${pub.abstract}</div></div></div>` : ""}
            ${pub.bibtex ? `<div class="drawer" id="bib-${pub.id}"><div class="drawer-inner"><div class="drawer-body"><pre class="bibtex-pre">${esc(pub.bibtex)}</pre></div></div></div>` : ""}
          </div>
        </article>
      `
        )
        .join("");

      listEl.querySelectorAll("[data-toggle-drawer]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = document.getElementById(btn.dataset.toggleDrawer);
          if (!target) return;
          const open = target.classList.toggle("open");
          btn.setAttribute("aria-expanded", String(open));
        });
      });

      listEl.querySelectorAll("[data-copy-bib]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const item = pubs.find((x) => String(x.id) === btn.dataset.copyBib);
          if (!item) return;
          const ok = await copyText(item.bibtex, "BibTeX copied.", "Couldn't copy. Open BibTeX and select it manually.");
          if (ok) flashLabel(btn, `${ICON.check}Copied`);
        });
      });

      guardFiles(listEl);
      renderMath(listEl);
    }

    root.innerHTML = `
      <header class="page-header">
        <h1>Research</h1>
        <p class="page-desc">Preprints, manuscripts, and conference studies.</p>
      </header>
      <div class="filter-bar">
        <div class="filter-tabs" id="pub-filters" role="group" aria-label="Filter by category">
          ${categories
            .map(
              (c) =>
                `<button type="button" class="filter-tab ${c === ui.pubCat ? "active" : ""}" aria-pressed="${c === ui.pubCat}" data-cat="${esc(c)}">${c}</button>`
            )
            .join("")}
        </div>
      </div>
      <div id="pub-list"></div>
    `;

    root.querySelectorAll("#pub-filters .filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        ui.pubCat = tab.dataset.cat;
        syncUrl("research", { cat: ui.pubCat });
        root.querySelectorAll("#pub-filters .filter-tab").forEach((t) => {
          t.classList.toggle("active", t === tab);
          t.setAttribute("aria-pressed", String(t === tab));
        });
        drawList();
      });
    });

    drawList();
  }

  /* ------------------------------------------------------------------------
     View: Notes list
     ------------------------------------------------------------------------ */
  function renderNotesList() {
    const posts = postsNewestFirst();
    const allTags = ["All", ...new Set(posts.flatMap((p) => list(p.tags)))];
    if (!allTags.includes(ui.notesTag)) ui.notesTag = "All";

    function drawPosts() {
      const listEl = document.getElementById("posts-list");
      const q = ui.notesQuery.trim().toLowerCase();
      const filtered = posts.filter((p) => {
        const matchTag = ui.notesTag === "All" || list(p.tags).includes(ui.notesTag);
        const matchQuery =
          !q ||
          String(p.title).toLowerCase().includes(q) ||
          String(p.excerpt || "").toLowerCase().includes(q) ||
          list(p.tags).some((t) => t.toLowerCase().includes(q));
        return matchTag && matchQuery;
      });

      if (!filtered.length) {
        listEl.innerHTML = `<p class="empty-state" role="status">No notes match your search. <button type="button" class="text-action" data-reset-filters>Reset filters</button></p>`;
        listEl.querySelector("[data-reset-filters]").addEventListener("click", () => {
          ui.notesTag = "All";
          ui.notesQuery = "";
          syncUrl("notes", {});
          renderNotesList();
        });
        return;
      }

      listEl.innerHTML = filtered
        .map(
          (p) => `
        <article class="post-item">
          <div class="meta">${p.date}${p.readingTime ? ` · ${p.readingTime}` : ""}</div>
          <h2 class="note-title"><a class="stretched" href="#notes/${p.slug}">${p.title}</a></h2>
          ${p.excerpt ? `<p class="note-excerpt">${p.excerpt}</p>` : ""}
          ${tagsHtml(p.tags)}
          <span class="card-arrow" aria-hidden="true">→</span>
        </article>
      `
        )
        .join("");

      renderMath(listEl);
      highlightMatches(listEl, q);
    }

    root.innerHTML = `
      <header class="page-header">
        <h1>Notes and articles</h1>
        <p class="page-desc">Expository notes, proofs, and mathematical writing.</p>
      </header>
      <div class="filter-bar">
        <div class="filter-tabs" id="post-filters" role="group" aria-label="Filter by tag">
          ${allTags
            .map(
              (t) =>
                `<button type="button" class="filter-tab ${t === ui.notesTag ? "active" : ""}" aria-pressed="${t === ui.notesTag}" data-tag="${esc(t)}">${t}</button>`
            )
            .join("")}
        </div>
        <div class="search-wrap ${ui.notesQuery ? "has-value" : ""}">
          <label class="sr-only" for="post-search">Search notes</label>
          <input type="search" id="post-search" class="search-input" placeholder="Search notes" autocomplete="off" />
          <kbd class="kbd" aria-hidden="true">/</kbd>
          <button type="button" class="search-clear" aria-label="Clear search">${ICON.close}</button>
        </div>
      </div>
      <div class="notes-grid" id="posts-list"></div>
    `;

    const searchEl = document.getElementById("post-search");
    const wrap = root.querySelector(".search-wrap");
    searchEl.value = ui.notesQuery;

    root.querySelectorAll("#post-filters .filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        ui.notesTag = tab.dataset.tag;
        syncUrl("notes", { tag: ui.notesTag, q: ui.notesQuery.trim() });
        root.querySelectorAll("#post-filters .filter-tab").forEach((t) => {
          t.classList.toggle("active", t === tab);
          t.setAttribute("aria-pressed", String(t === tab));
        });
        drawPosts();
      });
    });

    const setQuery = (value) => {
      ui.notesQuery = value;
      searchEl.value = value;
      wrap.classList.toggle("has-value", !!value);
      syncUrl("notes", { tag: ui.notesTag, q: value.trim() });
      drawPosts();
    };

    searchEl.addEventListener("input", (e) => setQuery(e.target.value));
    searchEl.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (searchEl.value) setQuery("");
      else searchEl.blur();
    });
    wrap.querySelector(".search-clear").addEventListener("click", () => {
      setQuery("");
      searchEl.focus();
    });

    drawPosts();
  }

  /* ------------------------------------------------------------------------
     View: Note detail
     ------------------------------------------------------------------------ */
  function scrollToHeading(id) {
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
  }

  async function renderPostDetail(slug, sectionId) {
    const token = routeToken;
    const posts = postsNewestFirst();
    const index = posts.findIndex((p) => p.slug === slug);
    const post = posts[index];

    if (!post) {
      setTitle("Note not found");
      root.innerHTML = `
        <a href="${notesHash()}" class="back-link">← Back to notes</a>
        <h1>Note not found</h1>
        <p class="muted">There is no note called <code>${esc(slug)}</code>. It may have been renamed or removed.</p>
      `;
      return;
    }

    renderedPost = slug;
    setTitle(plainText(post.title));

    const newer = index > 0 ? posts[index - 1] : null;
    const older = index < posts.length - 1 ? posts[index + 1] : null;

    root.innerHTML = `
      <div class="article-layout">
        <aside class="article-sidebar" aria-label="About this note">
          <a href="${notesHash()}" class="back-link">← Back to notes</a>
          <div class="sidebar-meta">
            <span class="meta">${post.date}${post.readingTime ? ` · ${post.readingTime}` : ""}</span>
            ${tagsHtml(post.tags)}
            <button type="button" class="text-action" id="proofs-toggle" hidden></button>
          </div>
          <nav id="article-toc-wrap" aria-label="Contents"></nav>
        </aside>

        <article class="article-main">
          <header class="article-header">
            <h1>${post.title}</h1>
          </header>
          <div class="article-body" id="article-body" aria-busy="true">
            <div class="skeleton" aria-hidden="true"><span></span><span></span><span class="w70"></span><span></span><span class="w50"></span></div>
            <p class="sr-only" role="status">Loading…</p>
          </div>

          ${
            newer || older
              ? `<nav class="post-nav" aria-label="Other notes">
                  ${newer ? `<a class="newer" href="#notes/${newer.slug}"><span class="post-nav-label">Newer note</span><span>${newer.title}</span></a>` : ""}
                  ${older ? `<a class="older" href="#notes/${older.slug}"><span class="post-nav-label">Older note</span><span>${older.title}</span></a>` : ""}
                </nav>`
              : ""
          }
        </article>
      </div>
    `;

    let mdContent = post.fallbackContent || "";
    if (post.markdownPath && window.location.protocol !== "file:") {
      try {
        const res = await fetch(post.markdownPath);
        if (res.ok) mdContent = await res.text();
      } catch {
        /* fall back to the embedded content */
      }
    }

    // The visitor may have navigated elsewhere while the file was loading
    if (token !== routeToken) return;

    const bodyEl = document.getElementById("article-body");
    bodyEl.innerHTML = parseMathMarkdown(mdContent);
    bodyEl.removeAttribute("aria-busy");
    bodyEl.classList.add("loaded");

    // Table of contents (collapsible) + stable heading ids
    const headings = bodyEl.querySelectorAll("h2, h3");
    const tocWrap = document.getElementById("article-toc-wrap");
    const articleUrl = (id) => `${window.location.origin}${window.location.pathname}${window.location.search}#notes/${post.slug}/${id}`;

    if (headings.length) {
      const used = new Set();
      const items = [];
      headings.forEach((h, idx) => {
        let id = slugify(h.textContent) || `sec-${idx + 1}`;
        const base = id;
        let n = 2;
        while (used.has(id)) id = `${base}-${n++}`;
        used.add(id);
        h.id = id;
        const cls = h.tagName === "H3" ? ' class="toc-sub"' : "";
        items.push(`<li${cls}><a href="#notes/${post.slug}/${id}" data-scroll-id="${id}">${h.innerHTML}</a></li>`);
      });
      const wide = window.matchMedia("(min-width: 901px)").matches;
      tocWrap.innerHTML = `<details class="toc-details" ${wide ? "open" : ""}><summary class="toc-title">Contents</summary><ul class="toc-list">${items.join("")}</ul></details>`;

      // Copy-link buttons on headings (added after the TOC copied the heading HTML)
      headings.forEach((h) => {
        h.insertAdjacentHTML(
          "beforeend",
          `<button type="button" class="anchor-btn" data-anchor="${h.id}" aria-label="Copy link to this section">${ICON.link}</button>`
        );
      });

      const links = [...tocWrap.querySelectorAll("[data-scroll-id]")];
      links.forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          scrollToHeading(a.dataset.scrollId);
          try {
            history.replaceState(null, "", `#notes/${post.slug}/${a.dataset.scrollId}`);
          } catch {
            /* ignore */
          }
        });
      });

      if ("IntersectionObserver" in window) {
        const byId = new Map(links.map((a) => [a.dataset.scrollId, a]));
        spy = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              links.forEach((a) => {
                a.classList.remove("active");
                a.removeAttribute("aria-current");
              });
              const active = byId.get(entry.target.id);
              if (active) {
                active.classList.add("active");
                active.setAttribute("aria-current", "location");
              }
            });
          },
          { rootMargin: "-90px 0px -70% 0px" }
        );
        headings.forEach((h) => spy.observe(h));
      }
    } else {
      tocWrap.remove();
    }

    bodyEl.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-anchor]");
      if (!btn) return;
      const url = articleUrl(btn.dataset.anchor);
      try {
        history.replaceState(null, "", `#notes/${post.slug}/${btn.dataset.anchor}`);
      } catch {
        /* ignore */
      }
      await copyText(url, "Link to this section copied.", "Couldn't copy the link.");
    });

    // Collapse / expand all proofs
    const proofs = [...bodyEl.querySelectorAll("details.math-proof")];
    const proofBtn = document.getElementById("proofs-toggle");
    if (proofs.length && proofBtn) {
      const label = () => {
        proofBtn.textContent = proofs.every((d) => d.open) ? "Collapse all proofs" : "Expand all proofs";
      };
      proofBtn.hidden = false;
      label();
      proofBtn.addEventListener("click", () => {
        const open = !proofs.every((d) => d.open);
        proofs.forEach((d) => (d.open = open));
        label();
      });
      proofs.forEach((d) => d.addEventListener("toggle", label));
    }

    renderMath(root);

    if (sectionId) setTimeout(() => scrollToHeading(sectionId), 60);
  }

  /* ------------------------------------------------------------------------
     View: Resources
     ------------------------------------------------------------------------ */
  function renderResources() {
    const items = list(window.RESOURCES);
    const categories = ["All", ...new Set(items.map((r) => r.category))];
    if (!categories.includes(ui.resCat)) ui.resCat = "All";

    function drawList() {
      const listEl = document.getElementById("resource-list");
      const filtered = ui.resCat === "All" ? items : items.filter((r) => r.category === ui.resCat);

      listEl.innerHTML = filtered
        .map(
          (r) => `
        <article class="resource-row" data-size-scope>
          <div class="pub-left">
            <span class="pub-year">${r.updated}</span>
            <span>${r.category}</span>
          </div>

          <div>
            <h2 class="entry-title">${r.title}</h2>
            <p class="resource-desc">${r.description}</p>
          </div>

          <div class="resource-right">
            <span class="meta">${r.format || ""}<span class="file-size"></span></span>
            ${r.fileUrl ? `<a class="pill pill-accent resource-link" href="${r.fileUrl}" target="_blank" rel="noopener" ${fileAttrs(r.fileUrl, "Download PDF", "download")}>${ICON.download}Download PDF</a>` : ""}
          </div>
        </article>
      `
        )
        .join("");

      guardFiles(listEl);
      renderMath(listEl);
    }

    root.innerHTML = `
      <header class="page-header">
        <h1>Resources</h1>
        <p class="page-desc">Beamer slides, lecture notes, and teaching materials.</p>
      </header>
      <div class="filter-bar">
        <div class="filter-tabs" id="res-filters" role="group" aria-label="Filter by category">
          ${categories
            .map(
              (c) =>
                `<button type="button" class="filter-tab ${c === ui.resCat ? "active" : ""}" aria-pressed="${c === ui.resCat}" data-cat="${esc(c)}">${c}</button>`
            )
            .join("")}
        </div>
      </div>
      <div id="resource-list"></div>
    `;

    root.querySelectorAll("#res-filters .filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        ui.resCat = tab.dataset.cat;
        syncUrl("resources", { cat: ui.resCat });
        root.querySelectorAll("#res-filters .filter-tab").forEach((t) => {
          t.classList.toggle("active", t === tab);
          t.setAttribute("aria-pressed", String(t === tab));
        });
        drawList();
      });
    });

    drawList();
  }

  /* ------------------------------------------------------------------------
     Hash router
     ------------------------------------------------------------------------ */
  function route(isInitialLoad) {
    const parsed = parseHash();
    const section = KNOWN_ROUTES.includes(parsed.section) ? parsed.section : "about";
    const param = parsed.rest[0] || "";
    const sectionId = parsed.rest.slice(1).join("/");
    const key = [section, ...parsed.rest].join("/");

    // Same note, only the in-page anchor changed: just scroll
    if (section === "notes" && param && param === renderedPost) {
      currentKey = key;
      if (sectionId) scrollToHeading(sectionId);
      else window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
      return;
    }

    if (currentKey !== null) scrollMem.set(currentKey, window.scrollY);
    const prevKey = currentKey;
    currentKey = key;

    routeToken += 1;
    renderedPost = null;
    if (spy) {
      spy.disconnect();
      spy = null;
    }

    closeMenu();

    document.querySelectorAll(".nav-link").forEach((link) => {
      const active = link.dataset.route === section;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    moveIndicator();

    document.body.classList.toggle("on-article", section === "notes" && !!param);
    if (progressBar) progressBar.style.transform = "scaleX(0)";

    window.scrollTo({ top: 0, behavior: "instant" });

    // Restart the page-enter animation
    root.classList.remove("page-enter");
    void root.offsetWidth;
    root.classList.add("page-enter");

    if (section === "research") {
      ui.pubCat = parsed.params.get("cat") || "All";
      setTitle("Research");
      renderResearch();
    } else if (section === "notes" && param) {
      renderPostDetail(param, sectionId);
    } else if (section === "notes") {
      ui.notesTag = parsed.params.get("tag") || "All";
      ui.notesQuery = parsed.params.get("q") || "";
      setTitle("Notes");
      renderNotesList();
    } else if (section === "resources") {
      ui.resCat = parsed.params.get("cat") || "All";
      setTitle("Resources");
      renderResources();
    } else {
      setTitle("");
      renderAbout();
    }

    // Coming back from a note: return to where the visitor was in the list
    if (prevKey && prevKey.startsWith(`${key}/`) && scrollMem.has(key)) {
      window.scrollTo({ top: scrollMem.get(key), behavior: "instant" });
    }

    // Move keyboard / screen-reader focus to the new content (not on first load)
    if (!isInitialLoad) root.focus({ preventScroll: true });

    if (pendingSearchFocus) {
      pendingSearchFocus = false;
      const s = document.getElementById("post-search");
      if (s) s.focus();
    }
    onScroll();
  }

  /* Tag chips anywhere on the site filter the notes list */
  root.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-tag-filter]");
    if (!chip) return;
    ui.notesTag = chip.dataset.tagFilter;
    ui.notesQuery = "";
    const { section, rest } = parseHash();
    if (section === "notes" && !rest.length) {
      syncUrl("notes", { tag: ui.notesTag });
      renderNotesList();
    } else {
      window.location.hash = `#notes${queryString({ tag: ui.notesTag })}`;
    }
  });

  function focusSearch() {
    const el = document.getElementById("post-search");
    if (el) {
      el.focus();
      el.select();
      return;
    }
    pendingSearchFocus = true;
    window.location.hash = "#notes";
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      closeMenu();
      mobileMenuBtn.focus();
      return;
    }
    const a = document.activeElement;
    const typing = a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
    if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      focusSearch();
    }
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", moveIndicator);
  window.addEventListener("hashchange", () => route(false));
  window.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initChrome();
    route(true);
    onScroll();
  });
  window.addEventListener("load", moveIndicator);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
})();
