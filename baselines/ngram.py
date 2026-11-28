"""
5-gram interpolated Kneser-Ney floor, on the same tokens the neural models see.

    python baselines/ngram.py                 -> prints bits/token, appends results/bpt_summary.csv

"If a neural model can't beat this, it isn't learning code." Pure Python (no kenlm build),
trained on data/train.npy (the 5M-token budget), scored exactly like the AR models:
predict tokens 1..255 of each 256-token val window from the tokens before it.

Interpolated Kneser-Ney (Chen & Goodman 1998), one discount D per order, D = n1/(n1+2*n2):
  highest order uses real counts, lower orders use CONTINUATION counts
  ("in how many different contexts does this word appear?"), base case = uniform over V.
Memory: about 2-3 GB for 5M tokens.
"""
import argparse, csv, math, os, time
from collections import Counter, defaultdict
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class KneserNey:
    def __init__(self, order=5, vocab=8000):
        self.N, self.V = order, vocab

    def fit(self, rows):
        N = self.N
        # 1. raw counts of every k-gram (k = 1..N), within rows (no n-gram crosses a row edge)
        raw = [None] + [Counter() for _ in range(N)]
        for r in rows:
            r = r.tolist()
            for k in range(1, N + 1):
                raw[k].update(zip(*[r[i:] for i in range(k)]))
        # 2. counts used at each order: real counts for the top order,
        #    continuation counts (# distinct left neighbours) for lower orders
        self.c = [None] * (N + 1)
        self.c[N] = raw[N]
        for k in range(1, N):
            cont = Counter()
            for g in raw[k + 1]:
                cont[g[1:]] += 1
            self.c[k] = cont
        del raw
        # 3. per-context totals, number of distinct followers, and the discount
        self.tot, self.types, self.D = [None] * (N + 1), [None] * (N + 1), [0.0] * (N + 1)
        for k in range(1, N + 1):
            tot, types, cc = defaultdict(int), defaultdict(int), Counter()
            for g, c in self.c[k].items():
                tot[g[:-1]] += c
                types[g[:-1]] += 1
                if c <= 2:
                    cc[c] += 1
            self.tot[k], self.types[k] = tot, types
            n1, n2 = cc[1], cc[2]
            self.D[k] = n1 / (n1 + 2 * n2) if n1 + n2 else 0.75
        return self

    def prob(self, hist, w):
        """P(w | hist) with hist a tuple of up to N-1 previous tokens."""
        p = 1.0 / self.V                                    # base: uniform
        for k in range(1, len(hist) + 2):                   # build up from unigram
            h = hist[len(hist) - (k - 1):] if k > 1 else ()
            tot = self.tot[k].get(h, 0)
            if tot == 0:
                continue                                    # unseen context: keep lower-order p
            c = self.c[k].get(h + (w,), 0)
            D = self.D[k]
            p = max(c - D, 0) / tot + D * self.types[k][h] / tot * p
        return p

    def bits_per_token(self, rows):
        total, n = 0.0, 0
        for r in rows:
            r = r.tolist()
            for i in range(1, len(r)):
                hist = tuple(r[max(0, i - self.N + 1):i])
                total -= math.log2(self.prob(hist, r[i]))
                n += 1
        return total / n


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--order", type=int, default=5)
    p.add_argument("--data-dir", default=os.path.join(ROOT, "data"))
    p.add_argument("--val-windows", type=int, default=4000)
    args = p.parse_args()
    train = np.load(os.path.join(args.data_dir, "train.npy"))
    val = np.load(os.path.join(args.data_dir, "val.npy"))[: args.val_windows]
    t0 = time.time()
    lm = KneserNey(args.order).fit(train)
    print(f"fit {args.order}-gram KN on {train.size:,} tokens in {time.time() - t0:.0f}s; "
          f"discounts {[round(d, 3) for d in lm.D[1:]]}")
    t0 = time.time()
    b = lm.bits_per_token(val)
    btr = lm.bits_per_token(train[: min(1000, len(train))])
    print(f"{args.order}-gram KN: val {b:.4f} bits/token | train {btr:.4f} | {time.time() - t0:.0f}s")
    path = os.path.join(ROOT, "results/bpt_summary.csv")
    new = not os.path.exists(path)
    with open(path, "a", newline="") as f:
        w = csv.writer(f)
        if new:
            w.writerow(["name", "ckpt", "bits_per_token", "kind", "val_windows", "mdlm_k"])
        w.writerow([f"{args.order}gram_kn", "-", round(b, 4), "exact", len(val), ""])


if __name__ == "__main__":
    main()