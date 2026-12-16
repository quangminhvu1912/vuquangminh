**Author:** Vũ Quang Minh (K73A4, `quangminhvu.nckh@gmail.com`)<br> **Source:** *Internal Journal of the Faculty of Mathematics and Informatics* 38 (2026), Student Scientific Research Club, Faculty of Mathematics and Informatics, Hanoi National University of Education.<br> **Article History:** Received 11/10/2026<br> **Keywords:** Approximate Carathéodory's theorem, covering problem, volume of polytopes.

> **Abstract:** In three-dimensional space, we often rely on geometric intuition to visualize the position and size of objects—but does this intuition still hold as the dimension grows? In the unit Euclidean ball, a surprising "counterintuitive" phenomenon emerges: when the dimension is sufficiently large, more than $99\%$ of the ball's volume lies in a very thin shell near its surface. Consequently, a convex polytope whose number of vertices $N$ is small relative to an exponential in the dimension $n$ (for instance, $\log N = o(n)$) may occupy only an infinitesimally small fraction of the volume of the ball containing it, even when all of its vertices lie on the unit sphere. These seemingly unbelievable phenomena suggest a different approach to high-dimensional geometry: instead of computing volumes directly, we can study sets through suitable coverings. This article presents the connection between covering problems, the volume of polytopes, and the probabilistic method, with the approximate Carathéodory's theorem as the central tool. Through this, it illustrates how a relatively simple probabilistic idea can lead to striking geometric results, while highlighting the gap between low-dimensional intuition and the characteristic phenomena of high-dimensional spaces.

---

## 1. The Approximate Carathéodory Theorem

A **convex combination** of points $z_1, z_2, \dots, z_m \in \mathbb{R}^n$ is a linear combination with non-negative coefficients that sum to $1$, that is, an expression of the form

$$
\sum_{i=1}^{m} \lambda_i z_i \quad \text{with } \lambda_i \ge 0 \text{ and } \sum_{i=1}^{m} \lambda_i = 1.
$$

The **convex hull** of a set $T \subset \mathbb{R}^n$ is the set of all convex combinations of finitely many points in $T$:

$$
\operatorname{conv}(T) = \left\{ \sum_{i=1}^{m} \lambda_i x_i \;\middle|\; x_i \in T,\; \lambda_i \ge 0,\; \sum_{i=1}^{m} \lambda_i = 1,\; m \in \mathbb{N} \right\}.
$$

In other words, a point belongs to $\operatorname{conv}(T)$ if it can be written as a weighted average of some points in $T$ with non-negative weights summing to $1$. One point to note from the outset is that the definition of the convex hull places no restriction on the number of points $m$ used in the combination; a point in the convex hull of a large finite set might be represented using thousands of points. A natural question therefore arises: are so many points really necessary? In classical geometry, the answer is given by Carathéodory's theorem \[3\].

:::theorem Carathéodory's Theorem Every point in the convex hull of a set $T \subset \mathbb{R}^n$ can be represented as a convex combination of at most $n + 1$ points in $T$. :::

Accordingly, in the plane ($n = 2$), every point in the convex hull of a set $T \subset \mathbb{R}^2$ can be expressed as a convex combination of at most three points from $T$. Similarly, in three-dimensional space ($n = 3$), at most four points are needed. More generally, in $\mathbb{R}^n$, the required number of points does not exceed $n + 1$. Moreover, the upper bound $n + 1$ is optimal: for a simplex with $n + 1$ vertices, its centroid requires all $n + 1$ vertices for an exact representation.

The issue, however, is that $n + 1$ depends on the dimension of the ambient space—specifically, it grows linearly with $n$. For example, with $10{,}000$-dimensional data, we might need up to $10{,}001$ points, which is a very large number. The following theorem provides a dimension-free result that completely resolves this issue. The trade-off is that we sacrifice exactness in the representation, settling for an error at an "acceptable" level.

:::theorem Approximate Carathéodory Theorem Consider a set $T \subset \mathbb{R}^n$ contained in the unit Euclidean ball. Then, for every point $x$ in the convex hull of $T$ and every $k \in \mathbb{N}$, there exist points $x_1, x_2, \dots, x_k \in T$ such that

$$
\left\| x - \frac{1}{k} \sum_{j=1}^{k} x_j \right\|_2 \le \frac{1}{\sqrt{k}}.
$$

:::

This result is surprising and remarkable in two respects. First, the number of points $k$ needed for the approximation is independent of the dimension $n$. To achieve an error of at most $0.1$, we only need $k = 100$ points, regardless of whether we are in $\mathbb{R}^3$ or $\mathbb{R}^{100000}$. Many other results in combinatorial geometry can likewise be made dimension-free if we allow them to be approximate rather than exact.

Second, the weights of all points $x_j$ are equal, each being $1/k$. Note that the points $x_j$ are allowed to be repeated in the representation. Thus, we can simulate (approximate) unequal weights by allowing points with larger weights to appear multiple times. While the statement of the theorem is intriguing, its proof contains an even subtler idea: turning each weight into a probability. This technique is known as B. Maurey's *empirical method* (see \[7\]). More broadly, ideas that use randomness to prove the existence of an object belong to the probabilistic method (see \[1\]).

:::proof Proof of the Approximate Carathéodory Theorem Fix $x \in \operatorname{conv}(T)$ and write it as a convex combination of $m$ points $z_1, z_2, \dots, z_m \in T$:

$$
x = \sum_{i=1}^{m} \lambda_i z_i \quad \text{with } \lambda_i \ge 0 \text{ and } \sum_{i=1}^{m} \lambda_i = 1.
$$

Since the coefficients $\lambda_i$ are non-negative and sum to $1$, we can define a random vector $Z$ that takes the value $z_i$ with probability $\lambda_i$:

$$
\mathbb{P}\{Z = z_i\} = \lambda_i, \quad i = 1, 2, \dots, m.
$$

It is immediate that the expectation of $Z$ is

$$
\mathbb{E}Z = \sum_{i=1}^{m} \lambda_i z_i = x.
$$

This is the key insight of the proof: a convex combination and the expectation of a discrete probability distribution are essentially the same object viewed from two perspectives. Here, $x$ is simply the mean of a random selection from $T$. Now consider independent random vectors $Z_1, Z_2, \dots$ identically distributed as $Z$. By the Law of Large Numbers,

$$
\frac{1}{k} \sum_{j=1}^{k} Z_j \to \mathbb{E}Z = x \quad \text{almost surely as } k \to \infty.
$$

However, we need a quantitative bound for finite $k$. We therefore compute the mean squared error<sup>1</sup>:

$$
\mathbb{E}\left\| x - \frac{1}{k} \sum_{j=1}^{k} Z_j \right\|_2^2 = \frac{1}{k^2} \mathbb{E}\left\| \sum_{j=1}^{k} (Z_j - x) \right\|_2^2 = \frac{1}{k^2} \sum_{j=1}^{k} \mathbb{E}\|Z_j - x\|_2^2.
$$

The second equality holds because the vectors $Z_j - x$ are independent and have zero mean (since $\mathbb{E}Z_j = x$). When expanding the squared norm of the sum, all cross inner products $\langle Z_i - x, Z_j - x \rangle$ for $i \ne j$ have zero expectation, leaving only the sum of the squared terms. To bound the variance in the expression above, we estimate:

$$
\mathbb{E}\|Z_j - x\|_2^2 = \mathbb{E}\|Z - \mathbb{E}Z\|_2^2 = \mathbb{E}\|Z\|_2^2 - \|\mathbb{E}Z\|_2^2 \le \mathbb{E}\|Z\|_2^2 \le 1.
$$

The last inequality holds because $Z$ always takes values in $T$, and $T$ is contained in the unit ball. Consequently, we have shown that

$$
\mathbb{E}\left\| x - \frac{1}{k} \sum_{j=1}^{k} Z_j \right\|_2^2 \le \frac{1}{k}.
$$

Since $Z$ takes only finitely many values, the tuple $(Z_1, \dots, Z_k)$ also has only finitely many possible outcomes. If every outcome yielded a squared error strictly greater than $1/k$, then the expectation would also be strictly greater than $1/k$, a contradiction. Therefore, there must exist a specific realization of $Z_1, Z_2, \dots, Z_k$ such that

$$
\left\| x - \frac{1}{k} \sum_{j=1}^{k} Z_j \right\|_2^2 \le \frac{1}{k}.
$$

Taking square roots of both sides gives $\left\| x - \frac{1}{k} \sum_{j=1}^{k} Z_j \right\|_2 \le 1/\sqrt{k}$. By construction, each $Z_j$ takes values in $T$, so taking $x_1, x_2, \dots, x_k$ to be these realized values completes the proof. Note that we have not specified how to find these points; we have only shown that they exist. :::

> **Remark 1.** A natural question is whether the upper bound $1/\sqrt{k}$ on the error in the approximate Carathéodory theorem can be improved. In general, the answer is no, in the sense that we cannot replace $1/\sqrt{k}$ by a significantly smaller bound that holds uniformly across all dimensions $n$. To see this, consider the following example.

### Example 1

Let $n, k \in \mathbb{N}$ satisfy $1 \le k \le n$. Consider the set $T = \{e_1, \dots, e_n\} \subset \mathbb{R}^n$, where $e_1, \dots, e_n$ are the standard basis vectors, and set

$$
x = \frac{1}{n} \sum_{i=1}^{n} e_i.
$$

Then, for any $x_1, \dots, x_k \in T$ and any coefficients $\lambda_1, \dots, \lambda_k \ge 0$ satisfying $\sum_{j=1}^{k} \lambda_j = 1$, each $x_j \in T$ is a standard basis vector. Thus, we can write

$$
y = \sum_{j=1}^{k} \lambda_j x_j = \sum_{i=1}^{n} a_i e_i,
$$

where $a_i \ge 0$, $\sum_{i=1}^{n} a_i = 1$, and at most $k$ of the coefficients $a_i$ are non-zero. Let $S = \{i \in \{1, \dots, n\} : a_i > 0\}$ and $s = |S| \le k$. The Cauchy–Schwarz inequality gives

$$
1 = \left( \sum_{i \in S} a_i \right)^2 \le s \sum_{i \in S} a_i^2.
$$

Hence,

$$
\sum_{i=1}^{n} a_i^2 \ge \frac{1}{s} \ge \frac{1}{k}.
$$

On the other hand, since the vectors $e_i$ are orthonormal and $x = (1/n, \dots, 1/n)$, we have

$$
\|x - y\|_2^2 = \sum_{i=1}^{n} \left( \frac{1}{n} - a_i \right)^2 = \sum_{i=1}^{n} a_i^2 - \frac{2}{n} \sum_{i=1}^{n} a_i + \frac{1}{n} = \sum_{i=1}^{n} a_i^2 - \frac{1}{n} \ge \frac{1}{k} - \frac{1}{n}.
$$

Taking square roots of both sides yields

$$
\left\| x - \sum_{j=1}^{k} \lambda_j x_j \right\|_2 = \|x - y\|_2 \ge \sqrt{\frac{1}{k} - \frac{1}{n}}.
$$

Now, choose $x_j = e_j$ and $\lambda_j = 1/k$ for $j = 1, \dots, k$. Then

$$
\left\| x - \frac{1}{k} \sum_{j=1}^{k} e_j \right\|_2 = \sqrt{\frac{1}{k} - \frac{1}{n}}.
$$

This result shows that the error bound in the approximate Carathéodory theorem is asymptotically optimal. Indeed, fixing $k$ and letting $n \to \infty$, we have

$$
\sqrt{\frac{1}{k} - \frac{1}{n}} \to \frac{1}{\sqrt{k}}.
$$

Thus, when the dimension is sufficiently large, even in this concrete example, the smallest possible error approaches $1/\sqrt{k}$. This demonstrates that the convergence rate $k^{-1/2}$ in the approximate Carathéodory theorem is not merely an artifact of the proof method, but reflects an intrinsic limit of the problem.

---

## 2. Covering Geometric Sets in High-Dimensional Spaces

Given a set $P \subset \mathbb{R}^n$, what is the minimum number of balls of radius $r > 0$ required to cover $P$? This question not only arises in geometry but also plays a vital role in many other fields. However, finding the exact minimum is generally very difficult, even for polygons in the plane. The approximate Carathéodory theorem gives us a way to construct a covering when $P$ is a convex polytope in a high-dimensional space.

<div class="math-box definition"> <div class="math-box-title">Definition 1</div>

The **covering number** $N(T, \epsilon)$ of a set $T \subset \mathbb{R}^n$ at scale $\epsilon > 0$ is the minimum number of balls of radius $\epsilon$ required to cover $T$.

</div>

<figure style="margin: 1.75rem 0; text-align: center;"> <svg viewBox="0 0 460 320" width="420" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" role="img" aria-label="Covering of a set T in R^2 by 10 balls of radius epsilon"> <defs> <marker id="arrow-eps" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"> <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" /> </marker> </defs> <!-- 10 covering balls (3 top, 4 middle, 3 bottom) --> <g fill="rgba(180, 70, 70, 0.06)" stroke="#9b2226" stroke-width="1.6"> <!-- Top row --> <circle cx="130" cy="78" r="60" /> <circle cx="230" cy="78" r="60" /> <circle cx="330" cy="78" r="60" /> <!-- Middle row --> <circle cx="80" cy="162" r="60" /> <circle cx="180" cy="162" r="60" /> <circle cx="280" cy="162" r="60" /> <circle cx="380" cy="162" r="60" /> <!-- Bottom row --> <circle cx="130" cy="246" r="60" /> <circle cx="230" cy="246" r="60" /> <circle cx="330" cy="246" r="60" /> </g> <!-- Center dots --> <g fill="#9b2226"> <circle cx="130" cy="78" r="3" /> <circle cx="230" cy="78" r="3" /> <circle cx="330" cy="78" r="3" /> <circle cx="80" cy="162" r="3" /> <circle cx="180" cy="162" r="3" /> <circle cx="280" cy="162" r="3" /> <circle cx="380" cy="162" r="3" /> <circle cx="130" cy="246" r="3" /> <circle cx="230" cy="246" r="3" /> <circle cx="330" cy="246" r="3" /> </g> <!-- Ellipse T --> <ellipse cx="230" cy="134" rx="152" ry="86" fill="rgba(76, 108, 148, 0.16)" stroke="#243b82" stroke-width="2.2" /> <text x="230" y="143" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-style="italic" font-size="24" fill="#243b82">T</text> <!-- Radius epsilon arrow --> <line x1="383" y1="162" x2="437" y2="162" stroke="currentColor" stroke-width="1.5" marker-end="url(#arrow-eps)" /> <text x="410" y="153" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-style="italic" font-size="18" fill="currentColor">ε</text> </svg> <figcaption style="font-size: 0.9rem; color: var(--text-muted); margin-top: 0.65rem;"> <strong>Figure 1:</strong> A covering of a set $T \subset \mathbb{R}^2$ by $10$ balls of radius $\epsilon$. The covering number $N(T, \epsilon)$ is the smallest number of balls needed among all such coverings. </figcaption> </figure>

<div class="math-box lemma"> <div class="math-box-title">Proposition 1</div>

If $B$ is the unit ball in $\mathbb{R}^n$, then $N\left(B, \frac{1}{2}\right) \ge 2^n$.

</div>

:::proof Proof Suppose $B$ is covered by $N$ balls of radius $\frac{1}{2}$. Each such ball is a translate of $\frac{1}{2}B$ and therefore has volume $\left(\frac{1}{2}\right)^n \operatorname{Vol}(B)$, regardless of its center. Then

$$
\operatorname{Vol}(B) \le N \operatorname{Vol}\left(\frac{1}{2}B\right) = N \left(\frac{1}{2}\right)^n \operatorname{Vol}(B).
$$

It follows that $N \ge 2^n$. :::

> **Remark 2.** The covering number grows exponentially with the dimension $n$.

The approximate Carathéodory theorem yields the following result, showing how to obtain a covering number independent of the dimension $n$.

<div class="math-box lemma"> <div class="math-box-title">Corollary 1</div>

Let $P$ be a polytope with $m$ vertices in $\mathbb{R}^n$ such that $\operatorname{diam}(P) \le 1$. Then $N(P, \epsilon) \le m^{1/(2\epsilon^2)}$.

</div>

For convenience in the subsequent sections, we will use an equivalent formulation of this corollary.

<div class="math-box lemma"> <div class="math-box-title">Corollary 2</div>

Let $P$ be a convex polytope with $N$ vertices in $\mathbb{R}^n$, contained in the unit ball. Then, for every $k \in \mathbb{N}$, the polytope $P$ can be covered by at most $N^k$ Euclidean balls of radius $1/\sqrt{k}$.

</div>

:::proof Proof Let $T$ be the set of vertices of the polytope $P$. Define the set of centers as

$$
\mathcal{N} := \left\{ \frac{1}{k} \sum_{j=1}^{k} x_j \;\middle|\; x_j \text{ are vertices of } P \right\}.
$$

For any point $x \in P$, we have $x \in \operatorname{conv}(P) = \operatorname{conv}(T)$ (since a convex polytope is the convex hull of its vertices). Applying the approximate Carathéodory theorem, there exist $k$ vertices whose average lies within distance $1/\sqrt{k}$ of $x$; that is, $x$ lies in the ball of radius $1/\sqrt{k}$ centered at some element of $\mathcal{N}$. Thus, these balls cover $P$. As for the cardinality, there are $N$ choices for each vertex across $k$ selections (since vertices may be repeated), so $|\mathcal{N}| \le N^k$. This completes the proof. :::

> **Remark 3.** What makes the corollary above so powerful is that the number of balls depends only on the number of vertices $N$ and $k$, and not on the dimension $n$. For instance, a polytope with $1000$ vertices, whether in $\mathbb{R}^{100}$ or $\mathbb{R}^{100000}$, can be covered by the exact same number of balls. To appreciate the difference, compare this with Proposition 1: choosing $k = 4$, Corollary 2 gives a radius of $1/\sqrt{k} = 1/2$, so a convex polytope with $N$ vertices in the unit ball requires at most $N^4$ balls of radius $1/2$, whereas by Proposition 1 the unit ball itself requires at least $2^n$ such balls. For fixed $N$ and large $n$, $N^4 \ll 2^n$. The idea of using Maurey's method to estimate covering numbers originates from \[4\].

While we know volume formulas for certain special shapes such as boxes or prisms, computing the volume of a general polytope is usually difficult, especially in high dimensions. Nevertheless, coverings provide a very neat upper bound. We only need a basic scaling property: if the radius of a ball is scaled by a factor of $r$, its volume scales by $r^n$. Hence, each ball of radius $1/\sqrt{k}$ has volume $(1/\sqrt{k})^n \operatorname{Vol}(B)$, where $B$ is the unit ball.

:::theorem Volume of a Polytope Let $P$ be a convex polytope with $N \ge 2$ vertices, contained in the unit ball $B$ of $\mathbb{R}^n$. Then

$$
\frac{\operatorname{Vol}(P)}{\operatorname{Vol}(B)} \le \left( 3 \sqrt{\frac{\log N}{n}} \right)^n.
$$

:::

:::proof Proof Since $P$ is covered by $N^k$ balls of radius $1/\sqrt{k}$, the sum of the volumes of these balls bounds the volume of $P$ from above:

$$
\operatorname{Vol}(P) \le N^k \left( \frac{1}{\sqrt{k}} \right)^n \operatorname{Vol}(B),
$$

which means

$$
\frac{\operatorname{Vol}(P)}{\operatorname{Vol}(B)} \le \frac{N^k}{k^{n/2}}. \tag{*}
$$

This inequality holds for all $k$, so we choose $k$ to minimize the right-hand side. Taking the logarithm of the right-hand side gives $k \log N - \frac{n}{2} \log k$. Differentiating with respect to $k$ and setting the derivative to $0$ yields $\log N - \frac{n}{2k} = 0$, i.e., $k_0 = \frac{n}{2 \log N}$. Substituting $k = k_0$ into $(*)$ and noting that $N^{k_0} = e^{k_0 \log N} = e^{n/2}$, we obtain

$$
\frac{\operatorname{Vol}(P)}{\operatorname{Vol}(B)} \le \frac{e^{n/2}}{k_0^{n/2}} = \left( \sqrt{\frac{2e \log N}{n}} \right)^n.
$$

Notice that this upper bound is even sharper than the one stated in the theorem. However, there is a slight gap in this argument: $k_0$ is generally not an integer, whereas $k$ in Corollary 2 must be a natural number! To fix this, we set $k = \lceil k_0 \rceil$, so that $k_0 \le k \le k_0 + 1$. From $(*)$, since $N^k \le N^{k_0 + 1} = N \cdot N^{k_0}$ and $k^{n/2} \ge k_0^{n/2}$, we have

$$
\frac{\operatorname{Vol}(P)}{\operatorname{Vol}(B)} \le N \left( \sqrt{\frac{2e \log N}{n}} \right)^n.
$$

The extra factor of $N$ is the price we pay. To handle it, we consider two cases:

* If $N \le e^{n/9}$, then $N = (N^{2/n})^{n/2} \le (e^{2/9})^{n/2}$. The right-hand side is then at most

  $$
  \left( \sqrt{\frac{2 e^{11/9} \log N}{n}} \right)^n < \left( 3 \sqrt{\frac{\log N}{n}} \right)^n,
  $$

  because $2 e^{11/9} \approx 6.79 < 9$. This gives the desired result.

* If $N > e^{n/9}$, then $\log N / n > 1/9$, so $3 \sqrt{\log N / n} > 1$, making the right-hand side of the bound greater than $1$. The inequality holds trivially since $P \subset B$, so the volume ratio is always at most $1$.

In both cases, the theorem holds. :::

> **Remark 4.** The bound $3 \sqrt{\log N / n}$ becomes vacuous when the right-hand side exceeds $1$, i.e., when $\log N \ge n/9$. This is why the end of the proof splits into two cases. Outside the regime $N \le e^{n/9}$, the trivial bound $\operatorname{Vol}(P) \le \operatorname{Vol}(B)$ already suffices. Thus, the real message of the theorem lies in the regime where $N$ is small compared to an exponential in $n$.

Furthermore, the upper bound in Theorem 3 can be improved, as established by the Carl–Pajor theorem (see \[5\]). Specifically, for an absolute constant $C > 0$, we have

$$
\frac{\operatorname{Vol}(P)}{\operatorname{Vol}(B)} \le \left( C \sqrt{\frac{\log(eN/n)}{n}} \right)^n \quad \text{for } N \ge n.
$$

Replacing $N$ with $N/n$ inside the logarithm may seem minor, yet it makes a significant difference. Consider, for example, the cross-polytope<sup>2</sup> $P = \operatorname{conv}\{\pm e_1, \dots, \pm e_n\}$, which has $N = 2n$ vertices.

<figure style="margin: 1.75rem 0; text-align: center;"> <svg viewBox="0 0 380 280" width="330" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" role="img" aria-label="Regular octahedron (cross-polytope) in R^3"> <!-- Hidden (back) edges --> <g stroke="currentColor" stroke-width="1.3" stroke-dasharray="5,4" opacity="0.65"> <line x1="190" y1="35" x2="146" y2="112" /> <line x1="190" y1="245" x2="146" y2="112" /> <line x1="78" y1="140" x2="146" y2="112" /> <line x1="302" y1="140" x2="146" y2="112" /> </g> <!-- Visible (front) edges --> <g stroke="currentColor" stroke-width="1.6" fill="none"> <line x1="190" y1="35" x2="78" y2="140" /> <line x1="190" y1="35" x2="302" y2="140" /> <line x1="190" y1="35" x2="234" y2="168" /> <line x1="190" y1="245" x2="78" y2="140" /> <line x1="190" y1="245" x2="302" y2="140" /> <line x1="190" y1="245" x2="234" y2="168" /> <line x1="78" y1="140" x2="234" y2="168" /> <line x1="302" y1="140" x2="234" y2="168" /> </g> <!-- Vertices --> <g fill="currentColor"> <circle cx="190" cy="35" r="4" /> <circle cx="190" cy="245" r="4" /> <circle cx="78" cy="140" r="4" /> <circle cx="302" cy="140" r="4" /> <circle cx="234" cy="168" r="4" /> <circle cx="146" cy="112" r="4" /> </g> <!-- Coordinate Labels --> <g font-family="Newsreader, Georgia, serif" font-size="14" fill="currentColor"> <text x="190" y="22" text-anchor="middle">(0, 0, 1)</text> <text x="190" y="268" text-anchor="middle">(0, 0, −1)</text> <text x="68" y="145" text-anchor="end">(−1, 0, 0)</text> <text x="312" y="145" text-anchor="start">(1, 0, 0)</text> <text x="242" y="186" text-anchor="start">(0, 1, 0)</text> <text x="136" y="102" text-anchor="end">(0, −1, 0)</text> </g> </svg> <figcaption style="font-size: 0.9rem; color: var(--text-muted); margin-top: 0.45rem;"> The cross-polytope in $\mathbb{R}^3$ is a regular octahedron. </figcaption> </figure>

In this case, $\log(eN/n) = \log(2e)$ is a constant, so the Carl–Pajor bound takes the form $(C'/\sqrt{n})^n$ for an absolute constant $C' > 0$. By contrast, the bound in Theorem 3 has the form $\left(3\sqrt{\log(2n)/n}\right)^n$, which still carries an extra $\sqrt{\log n}$ factor in the equivalent radius. A result of Dafnis, Giannopoulos, and Tsolomitis (see \[6\]) shows that the Carl–Pajor bound is optimal in order of magnitude for $n \le N \le e^n$. In other words, within this range, the dependence on $N$ and $n$ is of the exact right order, with any remaining discrepancy lying only in the absolute constants. This progression from an easily established upper bound to an optimal one also illustrates a familiar feature of mathematics: a simple idea can quickly yield a result of roughly the right order, while sharpening the constants and refining the parameter dependence often requires deeper techniques.

---

## 3. The Thin Shell Phenomenon

Theorem 3 tells us that the volume of the polytope $P$ is no larger than the volume of a ball of radius $3\sqrt{\log N / n}$. If $\log N = o(n)$, this radius shrinks to $0$ as $n$ grows, meaning that $P$ occupies an infinitesimally small fraction of the unit ball. More concretely, if $N \le e^{cn}$ for some constant $c < 1/9$, then the radius is at most $3\sqrt{c} < 1$, and the volume ratio decays exponentially in $n$. Let us look at a few numbers computed directly from this formula:

| Dimension $n$ | Number of vertices $N$ | Bound $3\sqrt{\log N / n}$ | Maximum $\operatorname{Vol}(P)/\operatorname{Vol}(B)$ |
| :---: | :---: | :---: | :---: |
| $100$ | $100$ | $\approx 0.64$ | $\approx 10^{-19}$ |
| $100$ | $1000$ | $\approx 0.79$ | $\approx 10^{-10}$ |

This means that a $100$-dimensional polytope with a thousand vertices—even if all of them lie on the unit sphere—still occupies less than one ten-billionth of the ball! Our two- and three-dimensional intuition (that connecting many vertices on the sphere will fill nearly the entire ball) completely breaks down in high dimensions. For a polytope to occupy a non-negligible fraction of the volume, its number of vertices $N$ must be exponential in $n$. Even this is only a necessary condition, not a sufficient one, as shown by the hypercube example below: the hypercube $[-1/\sqrt{n}, 1/\sqrt{n}]^n$ has $2^n$ vertices—large enough to render the upper bound vacuous (greater than $1$)—yet its volume still occupies only a tiny fraction of the ball.

### Example 2

Consider the hypercube

$$
P_n = \left[ -\frac{1}{\sqrt{n}}, \frac{1}{\sqrt{n}} \right]^n \subset \mathbb{R}^n.
$$

<figure style="margin: 1.5rem 0; text-align: center;"> <svg viewBox="0 0 240 200" width="210" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" role="img" aria-label="Cube in R^3 with 8 vertices"> <!-- Top face --> <polygon points="35,60 80,25 205,25 160,60" fill="rgba(76, 108, 148, 0.22)" /> <!-- Front face --> <polygon points="35,60 160,60 160,175 35,175" fill="rgba(76, 108, 148, 0.12)" /> <!-- Right face --> <polygon points="160,60 205,25 205,140 160,175" fill="rgba(76, 108, 148, 0.08)" /> <!-- Edges --> <g stroke="currentColor" stroke-width="1.6" fill="none"> <!-- Front square --> <rect x="35" y="60" width="125" height="115" /> <!-- Back square --> <rect x="80" y="25" width="125" height="115" /> <!-- Connecting edges --> <line x1="35" y1="60" x2="80" y2="25" /> <line x1="160" y1="60" x2="205" y2="25" /> <line x1="35" y1="175" x2="80" y2="140" /> <line x1="160" y1="175" x2="205" y2="140" /> </g> <!-- 8 Vertices --> <g fill="currentColor"> <circle cx="35" cy="60" r="4" /> <circle cx="160" cy="60" r="4" /> <circle cx="35" cy="175" r="4" /> <circle cx="160" cy="175" r="4" /> <circle cx="80" cy="25" r="4" /> <circle cx="205" cy="25" r="4" /> <circle cx="80" cy="140" r="4" /> <circle cx="205" cy="140" r="4" /> </g> </svg> <figcaption style="font-size: 0.9rem; color: var(--text-muted); margin-top: 0.45rem;"> <strong>Figure 2:</strong> The cube in $\mathbb{R}^3$ has $8$ vertices. </figcaption> </figure>

Each vertex of $P_n$ has the form $v = \left( \frac{\epsilon_1}{\sqrt{n}}, \dots, \frac{\epsilon_n}{\sqrt{n}} \right)$ with $\epsilon_i \in \{-1, 1\}$, so $P_n$ has $2^n$ vertices. Moreover, every vertex lies on the unit sphere, since

$$
\|v\|_2^2 = \sum_{i=1}^{n} \frac{\epsilon_i^2}{n} = 1.
$$

On the other hand, because every coordinate of a point in $P_n$ has absolute value at most $1/\sqrt{n}$, we have $P_n \subset B_2^n = \{x \in \mathbb{R}^n \mid \|x\|_2 \le 1\}$. Even though all vertices of the hypercube lie on the unit sphere, the volume of $P_n$ accounts for only a small fraction of the volume of the containing ball, and this fraction shrinks as the dimension increases. Indeed,

$$
\operatorname{Vol}(P_n) = \left( \frac{2}{\sqrt{n}} \right)^n, \qquad \operatorname{Vol}(B_2^n) = \frac{\pi^{n/2}}{\Gamma(n/2 + 1)}.
$$

Therefore,

$$
\frac{\operatorname{Vol}(P_n)}{\operatorname{Vol}(B_2^n)} = \left( \frac{2}{\sqrt{n}} \right)^n \frac{\Gamma(n/2 + 1)}{\pi^{n/2}}.
$$

Applying Stirling's formula (see \[1\]):

$$
\Gamma\left( \frac{n}{2} + 1 \right) \sim \sqrt{\pi n} \left( \frac{n}{2e} \right)^{n/2},
$$

we obtain

$$
\frac{\operatorname{Vol}(P_n)}{\operatorname{Vol}(B_2^n)} \sim \sqrt{\pi n} \left( \sqrt{\frac{2}{e\pi}} \right)^n.
$$

Since $\sqrt{2/(e\pi)} \approx 0.484 < 1$, this volume ratio tends to $0$ as $n \to \infty$. For example, the ratio is approximately $36.8\%$ when $n = 3$, $0.402\%$ when $n = 10$, and $5.35 \times 10^{-31}$ when $n = 100$.

This example highlights a striking phenomenon in high-dimensional geometry: even when all vertices of a hypercube lie on the unit sphere, the hypercube still occupies an exceedingly small fraction of the ball's volume in high dimensions. In other words, placing vertices on the sphere does not imply that the polytope captures a substantial portion of the volume of the enclosing ball.

Explaining this phenomenon is the main goal of this article. In high-dimensional spaces, almost the entire volume of a ball is concentrated in a thin shell near its surface, whereas the line segments connecting vertices cut deep into the interior, passing through regions that contain virtually no volume. Since a polytope is formed from such segments, it can hardly capture much of the volume residing in the shell. This is known as the **Thin Shell Phenomenon**. Rather than relying solely on this heuristic explanation, we verify it quantitatively through the following propositions.

<div class="math-box lemma"> <div class="math-box-title">Proposition 2 (Thin Shell Phenomenon)</div>

For every $n > 5$, more than $99\%$ of the volume of the unit Euclidean ball in $\mathbb{R}^n$ lies in the shell of thickness $5/n$ adjacent to its surface.

</div>

<figure style="margin: 1.75rem 0; text-align: center;"> <svg viewBox="0 0 260 220" width="230" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" role="img" aria-label="Thin shell of thickness 5/n on the unit ball"> <defs> <marker id="arrow-shell" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"> <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" /> </marker> </defs> <!-- Outer unit ball (shaded shell) --> <circle cx="130" cy="112" r="88" fill="rgba(148, 163, 184, 0.45)" /> <!-- Inner ball (hollow interior) --> <circle cx="130" cy="112" r="68" fill="var(--bg, #fcfcfd)" /> <!-- Thickness arrows at 45 degrees --> <line x1="215" y1="27" x2="195" y2="47" stroke="currentColor" stroke-width="1.5" marker-end="url(#arrow-shell)" /> <line x1="156" y1="86" x2="176" y2="66" stroke="currentColor" stroke-width="1.5" marker-end="url(#arrow-shell)" /> <text x="142" y="74" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-style="italic" font-size="18" fill="currentColor">5/n</text> </svg> <figcaption style="font-size: 0.9rem; color: var(--text-muted); margin-top: 0.45rem;"> <strong>Figure 3:</strong> More than $99\%$ of the volume of the unit ball in $\mathbb{R}^n$ lies in a shell of thickness $5/n$ from the surface. </figcaption> </figure>

:::proof Proof Let $B$ be the unit Euclidean ball in $\mathbb{R}^n$. Since the distance from a point $x \in B$ to the boundary sphere $\partial B$ is $1 - \|x\|_2$, the shell under consideration is

$$
S = \left\{ x \in B : \|x\|_2 \ge 1 - \frac{5}{n} \right\}.
$$

Ignoring boundary surfaces of volume zero, we have

$$
\operatorname{Vol}(S) = \operatorname{Vol}(B) - \operatorname{Vol}\left( \left(1 - \frac{5}{n}\right) B \right) = \operatorname{Vol}(B) - \left( 1 - \frac{5}{n} \right)^n \operatorname{Vol}(B).
$$

Since $1 - t \le e^{-t}$ for $t \ge 0$, it follows that

$$
\frac{\operatorname{Vol}(S)}{\operatorname{Vol}(B)} = 1 - \left( 1 - \frac{5}{n} \right)^n \ge 1 - e^{-5} \approx 0.9933.
$$

Thus, more than $99.3\%$ of the ball's volume lies in this shell for all $n > 5$. :::

This result shows that the phenomenon is already pronounced in moderate dimensions. For example, when $n = 10$, the fraction of volume in the shell of thickness $0.5$ is $99.90\%$; when $n = 100$ and the shell has thickness $0.05$, it is $99.41\%$.

<div class="math-box lemma"> <div class="math-box-title">Proposition 3 (Thin Shell Phenomenon, continued)</div>

If a random vector $X$ is uniformly distributed in the unit ball $B \subset \mathbb{R}^n$<sup>3</sup>, then

$$
\mathbb{E}\|X\|_2 = \frac{n}{n + 1}.
$$

</div>

:::proof Proof For every $t \in [0, 1]$,

$$
\mathbb{P}\{\|X\|_2 \le t\} = \frac{\operatorname{Vol}(tB)}{\operatorname{Vol}(B)} = t^n.
$$

Therefore,

$$
\mathbb{E}\|X\|_2 = \int_{0}^{1} \mathbb{P}\{\|X\|_2 > t\}\,dt = \int_{0}^{1} (1 - t^n)\,dt = 1 - \frac{1}{n + 1} = \frac{n}{n + 1}.
$$

:::

For instance, in $100$-dimensional space, the average distance from a uniformly random point in the ball to the center is $100/101 \approx 0.990$, whereas in three-dimensional space this average distance is only $3/4$. This shows that as the dimension grows, the average distance to the center approaches the radius of the ball—intuitively, points tend to concentrate near the outer shell of the ball.

Now we connect the thin shell phenomenon with Theorem 3. For $n > 5$, let $S = B \setminus \left(1 - \frac{5}{n}\right) B$. By what we just proved, $\operatorname{Vol}(S) > 0.99 \operatorname{Vol}(B)$. On the other hand, Theorem 3 gives $\operatorname{Vol}(P) \le r^n \operatorname{Vol}(B)$ with $r = 3\sqrt{\frac{\log N}{n}}$. Hence,

$$
\frac{\operatorname{Vol}(P \cap S)}{\operatorname{Vol}(S)} \le \frac{\operatorname{Vol}(P)}{\operatorname{Vol}(S)} < \frac{r^n}{0.99}.
$$

When $r^n$ is very small, this inequality shows that the polytope $P$ occupies only a tiny fraction of the shell's volume, even though the shell contains more than $99\%$ of the volume of the unit ball. Even when the vertices of $P$ lie on the unit sphere, the portion of volume that the polytope captures inside the thin shell can still be negligible. This vividly illustrates the disconnect between the placement of vertices and the distribution of volume in high-dimensional spaces.

---

## References

1. Noga Alon and Joel H. Spencer. *The Probabilistic Method*. Wiley, 4th edition, 2016.
2. Keith Ball. An elementary introduction to modern convex geometry. In Silvio Levy, editor, *Flavors of Geometry*, volume 31 of Mathematical Sciences Research Institute Publications, pages 1–58. Cambridge University Press, 1997.
3. Constantin Carathéodory. Über den Variabilitätsbereich der Koeffizienten von Potenzreihen, die gegebene Werte nicht annehmen. *Mathematische Annalen*, 64(1):95–115, 1907.
4. Bernd Carl. Inequalities of Bernstein-Jackson-type and the degree of compactness of operators in Banach spaces. *Annales de l'Institut Fourier*, 35(3):79–118, 1985.
5. Bernd Carl and Alain Pajor. Gelfand numbers of operators with values in a Hilbert space. *Inventiones Mathematicae*, 94(3):479–504, 1988.
6. Nikos Dafnis, Apostolos Giannopoulos, and Antonis Tsolomitis. Asymptotic shape of a random polytope in a convex body. *Journal of Functional Analysis*, 257(9):2820–2839, 2009.
7. Gilles Pisier. Remarques sur un résultat non publié de B. Maurey. In *Séminaire d'Analyse Fonctionnelle 1980–1981*. École Polytechnique, Palaiseau, 1981. Exposé V.
8. Roman Vershynin. *High-Dimensional Probability: An Introduction with Applications in Data Science*. Cambridge Series in Statistical and Probabilistic Mathematics. Cambridge University Press, 2018.
9. Roman Vershynin. *High-Dimensional Probability: An Introduction with Applications in Data Science*. Cambridge University Press, 2nd edition, 2026.

---

## Footnotes

1. Throughout this article, $\|u\|_2$ denotes the Euclidean norm of a vector $u \in \mathbb{R}^n$, i.e., $\|u\|_2^2 = u_1^2 + u_2^2 + \dots + u_n^2$.
2. The cross-polytope is a high-dimensional generalization of the regular octahedron. It can also be written as $P = \left\{x \in \mathbb{R}^n \;\middle|\; \sum_{i=1}^{n} |x_i| \le 1\right\}$.
3. This means $X$ is a random vector taking values in the unit ball $B$ such that $\mathbb{P}\{X \in A\} = \operatorname{Vol}(A \cap B)/\operatorname{Vol}(B)$ for every measurable subset $A \subseteq B$.