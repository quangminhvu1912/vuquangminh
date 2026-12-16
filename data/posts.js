// List of mathematical notes & articles.
// To add a new article: create a .md file inside posts/, then add an entry to the array below.
// On GitHub Pages (HTTPS), the site fetches the .md file directly; fallbackContent is only used when opening index.html locally via file://.
window.POSTS = [
  {
    "slug": "on-covering-geometric-sets-in-high-dimensional-spaces",
    "title": "On Covering Geometric Sets in High-Dimensional Spaces",
    "date": "2026-12-16",
    "readingTime": "6 min read",
    "tags": ["Discrete Geometry", "Combinatorics"],
    "excerpt": "Expository notes on covering geometric sets in high-dimensional spaces.",
    "markdownPath": "posts/on-covering-geometric-sets-in-high-dimensional-spaces.md",
    "fallbackContent": ""
  },
  {
    "slug": "spanning-trees-degree-sum",
    "title": "Degree-Sum Conditions and k-Ended Spanning Trees in Graph Theory",
    "date": "2026-12-15",
    "readingTime": "6 min read",
    "tags": [
      "Graph Theory",
      "Spanning Trees",
      "Proofs"
    ],
    "excerpt": "A concise overview of the Broersma–Tuinstra theorem, leaf-minimizing neighborhood counting, and sharpness via extremal graph constructions.",
    "markdownPath": "posts/spanning-trees-degree-sum.md",
    "fallbackContent": "In structural graph theory, a classical theme asks: *when does a degree-sum condition on non-adjacent vertices guarantee a spanning tree with a prescribed structure?* As a motivating special case, a Hamiltonian path is precisely a spanning tree with at most $2$ leaves (a $2$-ended spanning tree).\n\n## 1. Background and Definitions\n\n:::definition Definition ($k$-Ended Spanning Tree)\nLet $k \\ge 2$ be a positive integer. A spanning tree $T$ of a connected graph $G$ is called a **$k$-ended spanning tree** if the number of vertices of degree $1$ (leaves) in $T$ is at most $k$.\n:::\n\nFor an integer $s \\ge 2$, the $s$-vertex degree sum $\\sigma_s(G)$ is defined over all independent sets of size $s$ in $G$:\n\n$$\n\\sigma_s(G) = \\min \\left\\{ \\sum_{i=1}^{s} d_G(v_i) : \\{v_1, \\dots, v_s\\} \\text{ is an independent set of size } s \\right\\}.\n$$\n\n## 2. The Theorem of Broersma and Tuinstra\n\nA clean and sharp generalization of Ore's theorem to spanning trees with bounded leaves is given by the following result:\n\n:::theorem Theorem (Broersma–Tuinstra, 1998)\nLet $G$ be a connected graph of order $n \\ge 2$ and let $k$ be an integer with $2 \\le k \\le n - 1$. If for every pair of non-adjacent vertices $u, v \\in V(G)$ we have\n$$\nd_G(u) + d_G(v) \\ge n - k + 1,\n$$\nthen $G$ contains a spanning tree with at most $k$ leaves.\n:::\n\n:::proof Proof Sketch (click to collapse/expand)\nSuppose to the contrary that $G$ contains no spanning tree with at most $k$ leaves. Choose a spanning tree $T$ of $G$ minimizing its number of leaves $\\ell(T)$; then $\\ell(T) \\ge k + 1$.\n\n1. Let $L(T)$ denote the set of leaves of $T$. If two leaves $u, v \\in L(T)$ are adjacent in $G$, adding the edge $uv$ to $T$ creates a unique cycle $C$. Whenever $C$ contains a branch vertex (a vertex of degree at least $3$ in $T$), deleting an edge on $C$ incident to that branch vertex produces a spanning tree with strictly fewer leaves, contradicting the minimality of $\\ell(T)$.\n2. Ruling out such leaf-reducing exchanges allows us to bound the neighborhoods of an appropriately chosen pair of leaves $u, v$ on distinct branches of $T$. Counting neighbors along the $u$–$v$ path and outside it yields\n$$\nd_G(u) + d_G(v) \\le n - \\ell(T) + 1 \\le n - k,\n$$\ncontradicting the hypothesis $d_G(u) + d_G(v) \\ge n - k + 1$. $\\blacksquare$\n:::\n\n## 3. Remarks on Sharpness (Extremal Graphs)\n\nTo see that the threshold $n - k + 1$ is best possible, consider the graph obtained by joining a single universal vertex $w$ to $k + 1$ vertex-disjoint cliques (or simply the star $K_{1, k+1}$ when $n = k + 2$). Every pair of leaves has degree sum $2 = n - k$, yet every spanning tree has at least $k + 1$ leaves.\n"
  },
  {
    "slug": "martingales-concentration",
    "title": "Vertex-Exposure Martingales and the Azuma–Hoeffding Inequality in Random Graphs",
    "date": "2026-12-08",
    "readingTime": "5 min read",
    "tags": [
      "Random Graphs",
      "Probability",
      "Martingales"
    ],
    "excerpt": "Constructing edge- and vertex-exposure martingales, proving the Azuma–Hoeffding bound, and deriving concentration for the chromatic number of G(n,p).",
    "markdownPath": "posts/martingales-concentration.md",
    "fallbackContent": "In the study of the Erdős–Rényi random graph $G(n, p)$, many key graph parameters—such as the chromatic number $\\chi(G)$, the number of triangles, or the number of connected components—cannot be expressed as sums of independent random variables. To establish sharp concentration around their expectations, **martingales** and the **Azuma–Hoeffding inequality** serve as central tools.\n\n## 1. The Edge-Exposure Martingale\n\nFix an ordering $e_1, e_2, \\dots, e_m$ of all $m = \\binom{n}{2}$ vertex pairs of $K_n$. Given a graph functional $f: \\mathcal{G}_n \\to \\mathbb{R}$, define the sequence of random variables\n\n$$\nX_i = \\mathbb{E}\\big[ f(G) \\mid \\mathbf{1}_{e_1}, \\dots, \\mathbf{1}_{e_i} \\big], \\quad i = 0, 1, \\dots, m.\n$$\n\nThen $X_0 = \\mathbb{E}[f(G)]$, $X_m = f(G)$, and $(X_i)_{i=0}^m$ forms a martingale with respect to the natural filtration generated by the revealed edges.\n\n## 2. The Azuma–Hoeffding Inequality\n\n:::lemma Lemma (Azuma–Hoeffding Inequality)\nSuppose $(X_i)_{i=0}^m$ is a martingale satisfying $|X_i - X_{i-1}| \\le c_i$ almost surely for all $1 \\le i \\le m$. Then for every $t > 0$,\n$$\n\\mathbb{P}\\big(|X_m - X_0| \\ge t\\big) \\le 2 \\exp\\left( - \\frac{t^2}{2 \\sum_{i=1}^{m} c_i^2} \\right).\n$$\n:::\n\n:::proof Proof via Moment Generating Functions\nSet $Y_i = X_i - X_{i-1}$. For any $\\lambda > 0$, convexity of $y \\mapsto e^{\\lambda y}$ on $[-c_i, c_i]$ together with $\\mathbb{E}[Y_i \\mid \\mathcal{F}_{i-1}] = 0$ yields the conditional Hoeffding lemma:\n$$\n\\mathbb{E}\\big[ e^{\\lambda Y_i} \\mid \\mathcal{F}_{i-1} \\big] \\le \\cosh(\\lambda c_i) \\le \\exp\\left( \\frac{\\lambda^2 c_i^2}{2} \\right).\n$$\nIterating conditional expectations from $i = m$ down to $1$ bounds $\\mathbb{E}[e^{\\lambda (X_m - X_0)}]$. Applying Markov's inequality and optimizing at $\\lambda = t / \\sum_{i=1}^m c_i^2$ gives\n$$\n\\mathbb{P}(X_m - X_0 \\ge t) \\le \\exp\\left( -\\lambda t + \\frac{\\lambda^2}{2}\\sum_{i=1}^m c_i^2 \\right) = \\exp\\left( - \\frac{t^2}{2\\sum_{i=1}^m c_i^2} \\right).\n$$\nRepeating the argument for the negated martingale $(-X_i)$ and combining both tails completes the proof. $\\blacksquare$\n:::\n\n## 3. Application to the Chromatic Number $\\chi(G(n, p))$\n\nAltering the status of all edges incident to a *single vertex* changes the chromatic number $\\chi(G)$ by at most $1$. Applying Azuma–Hoeffding to the **vertex-exposure martingale** ($n$ steps with $c_i = 1$) immediately yields Shamir and Spencer's concentration bound:\n\n$$\n\\mathbb{P}\\Big(\\big|\\chi(G(n,p)) - \\mathbb{E}[\\chi(G(n,p))]\\big| \\ge \\lambda \\sqrt{n}\\Big) \\le 2 e^{-\\lambda^2 / 2}.\n$$\n"
  },
];
