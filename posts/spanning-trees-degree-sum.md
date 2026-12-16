In structural graph theory, a classical theme asks: *when does a degree-sum condition on non-adjacent vertices guarantee a spanning tree with a prescribed structure?* As a motivating special case, a Hamiltonian path is precisely a spanning tree with at most $2$ leaves (a $2$-ended spanning tree).

## 1. Background and Definitions

:::definition Definition ($k$-Ended Spanning Tree)
Let $k \ge 2$ be a positive integer. A spanning tree $T$ of a connected graph $G$ is called a **$k$-ended spanning tree** if the number of vertices of degree $1$ (leaves) in $T$ is at most $k$.
:::

For an integer $s \ge 2$, the $s$-vertex degree sum $\sigma_s(G)$ is defined over all independent sets of size $s$ in $G$:

$$
\sigma_s(G) = \min \left\{ \sum_{i=1}^{s} d_G(v_i) : \{v_1, \dots, v_s\} \text{ is an independent set of size } s \right\}.
$$

## 2. The Theorem of Broersma and Tuinstra

A clean and sharp generalization of Ore's theorem to spanning trees with bounded leaves is given by the following result:

:::theorem Theorem (Broersma–Tuinstra, 1998)
Let $G$ be a connected graph of order $n \ge 2$ and let $k$ be an integer with $2 \le k \le n - 1$. If for every pair of non-adjacent vertices $u, v \in V(G)$ we have
$$
d_G(u) + d_G(v) \ge n - k + 1,
$$
then $G$ contains a spanning tree with at most $k$ leaves.
:::

:::proof Proof Sketch (click to collapse/expand)
Suppose to the contrary that $G$ contains no spanning tree with at most $k$ leaves. Choose a spanning tree $T$ of $G$ minimizing its number of leaves $\ell(T)$; then $\ell(T) \ge k + 1$.

1. Let $L(T)$ denote the set of leaves of $T$. If two leaves $u, v \in L(T)$ are adjacent in $G$, adding the edge $uv$ to $T$ creates a unique cycle $C$. Whenever $C$ contains a branch vertex (a vertex of degree at least $3$ in $T$), deleting an edge on $C$ incident to that branch vertex produces a spanning tree with strictly fewer leaves, contradicting the minimality of $\ell(T)$.
2. Ruling out such leaf-reducing exchanges allows us to bound the neighborhoods of an appropriately chosen pair of leaves $u, v$ on distinct branches of $T$. Counting neighbors along the $u$–$v$ path and outside it yields
$$
d_G(u) + d_G(v) \le n - \ell(T) + 1 \le n - k,
$$
contradicting the hypothesis $d_G(u) + d_G(v) \ge n - k + 1$. $\blacksquare$
:::

## 3. Remarks on Sharpness (Extremal Graphs)

To see that the threshold $n - k + 1$ is best possible, consider the graph obtained by joining a single universal vertex $w$ to $k + 1$ vertex-disjoint cliques (or simply the star $K_{1, k+1}$ when $n = k + 2$). Every pair of leaves has degree sum $2 = n - k$, yet every spanning tree has at least $k + 1$ leaves.
