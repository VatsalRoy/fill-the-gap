"""
Paired bootstrap: is model A really better than model B on the same infill items?

    python -m ftg.compare --a mdlm_e128 --b ar_e004 ar_fim_hybrid_e004

Both runs scored the SAME 600 items, so we compare them item by item ("paired"):
resample the 600 items with replacement 10,000 times, recompute the difference each time,
and take the middle 95% of those differences as the confidence interval.
If the interval excludes 0, the difference is unlikely to be luck of the item draw.
"""
import argparse, json, os
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
METRICS = [("em", "exact match"), ("ast_ok", "parses"), ("edit_sim", "edit sim")]


def load(name):
    rows = [json.loads(l) for l in open(os.path.join(ROOT, f"results/infill/{name}.jsonl"))]
    return {r["id"]: r for r in rows}


def paired(a, b, ids, key, n_boot=10000, seed=0):
    x = np.array([a[i][key] for i in ids], float)
    y = np.array([b[i][key] for i in ids], float)
    d = x - y
    rng = np.random.default_rng(seed)
    boots = d[rng.integers(0, len(d), (n_boot, len(d)))].mean(1)
    lo, hi = np.percentile(boots, [2.5, 97.5])
    return x.mean(), y.mean(), d.mean(), lo, hi


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--a", required=True, help="run name, e.g. mdlm_e128")
    ap.add_argument("--b", nargs="+", required=True, help="one or more run names to compare against")
    ap.add_argument("--by-type", action="store_true")
    args = ap.parse_args()
    A = load(args.a)
    out = []
    for bname in args.b:
        B = load(bname)
        ids = sorted(set(A) & set(B))
        groups = [("all", ids)]
        if args.by_type:
            groups += [(t, [i for i in ids if A[i]["type"] == t]) for t in ["line", "expr", "block"]]
        print(f"\n{args.a}  vs  {bname}   ({len(ids)} paired items, 10,000 bootstrap resamples)")
        print(f"  {'subset':6s} {'metric':12s} {args.a[:12]:>12s} {bname[:12]:>12s} {'diff':>8s}   95% CI")
        for gname, gids in groups:
            if not gids:
                continue
            for key, label in METRICS:
                ma, mb, d, lo, hi = paired(A, B, gids, key)
                star = "  *" if lo > 0 or hi < 0 else ""
                print(f"  {gname:6s} {label:12s} {ma:12.3f} {mb:12.3f} {d:+8.3f}   [{lo:+.3f}, {hi:+.3f}]{star}")
                out.append(dict(a=args.a, b=bname, subset=gname, metric=key, a_mean=ma, b_mean=mb,
                                diff=d, ci_low=lo, ci_high=hi))
    print("\n  * = 95% CI excludes 0")
    path = os.path.join(ROOT, "results/paired_bootstrap.json")
    old = json.load(open(path)) if os.path.exists(path) else []
    keep = [o for o in old if not (o["a"] == args.a and o["b"] in args.b)]
    json.dump(keep + out, open(path, "w"), indent=2)


if __name__ == "__main__":
    main()