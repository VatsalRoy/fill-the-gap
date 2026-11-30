"""
Phase 5: entropy spikes during MDLM decoding (H3) and the re-mask fix (H4).

  analyze : no model needed, reads the traces saved by ftg.evaluate
      python -m ftg.spikes analyze --preds results/infill/mdlm_e128.jsonl
  fix     : needs the checkpoint; re-masks spike tokens and decodes them again
      python -m ftg.spikes fix --preds results/infill/mdlm_e128.jsonl --ckpt checkpoints/mdlm/epoch128.pt

Definitions
  H_t        mean entropy over still-masked gap positions at step t (logged by the decoder)
  dH_t       H_t - H_{t-1}
  spike      dH_t > mean + std of dH over the previous w steps   (w = 4 by default)
  a token is "committed at a spike step" if the decoder chose it at a spike step
  a token is "wrong" if it differs from the gold token at that position (same length)

With the default steps = n (one token per step), every step commits exactly one token.
Only steps t >= w + 1 can be judged (they need w previous dH values), so short gaps
contribute no judged steps. Everything is reported on judged tokens only.

Controls (so a positive result means something):
  * confidence baseline: flag the SAME number of tokens, but pick the ones with the lowest
    commit-time confidence. If that catches errors as well as spikes do, spikes add nothing.
  * for the fix: re-mask the same number of RANDOM tokens (same extra compute, no signal).
"""
import argparse, json, math, os, random
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


# ------------------------------------------------------------------ spike detection
def spike_steps(H, w=4):
    """Return (judged_steps, spike_steps) as sets of step indices."""
    dH = [None] + [H[t] - H[t - 1] for t in range(1, len(H))]
    judged, spikes = set(), set()
    for t in range(w + 1, len(H)):
        prev = np.array(dH[t - w:t])
        judged.add(t)
        if dH[t] > prev.mean() + prev.std():
            spikes.add(t)
    return judged, spikes


def token_table(rows, items, w):
    """One record per judged gap token: item index, wrong?, at spike?, confidence."""
    recs = []
    for k, r in enumerate(rows):
        tr = r["trace"]
        judged, spikes = spike_steps(tr["step_entropy"], w)
        gold = items[r["id"]]["middle_ids"]
        for i, (p, g) in enumerate(zip(r["pred_ids"], gold)):
            t = tr["commit_step"][i]
            if t in judged:
                recs.append((k, int(p != g), int(t in spikes), tr["token_conf"][i]))
    return np.array(recs, dtype=float)    # columns: item, wrong, spike, conf


def stats(T):
    wrong, spike = T[:, 1], T[:, 2]
    p_spike = wrong[spike == 1].mean() if (spike == 1).any() else float("nan")
    p_norm = wrong[spike == 0].mean() if (spike == 0).any() else float("nan")
    share_err = (wrong * spike).sum() / max(1, wrong.sum())      # share of errors at spikes
    return p_spike, p_norm, p_spike / p_norm if p_norm else float("nan"), spike.mean(), share_err


def bootstrap_ratio(T, n_boot=2000, seed=0):
    """95% CI of P(wrong|spike)/P(wrong|normal), resampling ITEMS (tokens are not independent)."""
    rng = np.random.default_rng(seed)
    items = np.unique(T[:, 0])
    by_item = {i: T[T[:, 0] == i] for i in items}
    out = []
    for _ in range(n_boot):
        S = np.concatenate([by_item[i] for i in rng.choice(items, len(items))])
        r = stats(S)[2]
        if math.isfinite(r):
            out.append(r)
    return np.percentile(out, [2.5, 97.5]) if out else (float("nan"), float("nan"))


def analyze(args):
    items = {it["id"]: it for it in map(json.loads, open(args.items))}
    rows = [json.loads(l) for l in open(args.preds)]
    rows = [r for r in rows if "trace" in r]
    T = token_table(rows, items, args.w)
    if len(T) == 0:
        print("no judged tokens (gaps too short for the window)"); return
    p_s, p_n, ratio, frac_spike, share_err = stats(T)
    lo, hi = bootstrap_ratio(T)

    # confidence baseline at the same flag budget
    n_flag = int(T[:, 2].sum())
    order = np.argsort(T[:, 3])                         # lowest confidence first
    flag = np.zeros(len(T)); flag[order[:n_flag]] = 1
    p_conf = T[flag == 1, 1].mean() if n_flag else float("nan")

    print(f"\n== H3: entropy spikes vs errors   ({args.preds}, window w={args.w})")
    print(f"  items with a trace: {len(rows)} | judged tokens: {len(T)} | overall error rate {T[:, 1].mean():.1%}")
    print(f"  tokens committed at spike steps : {frac_spike:6.1%} of judged tokens")
    print(f"  P(wrong | spike step)           : {p_s:6.1%}")
    print(f"  P(wrong | normal step)          : {p_n:6.1%}")
    print(f"  ratio                           : {ratio:5.2f}x   (95% CI {lo:.2f}–{hi:.2f}, bootstrap over items)")
    print(f"  share of all errors at spikes   : {share_err:6.1%}")
    print(f"  -- control: flag the same {n_flag} tokens by LOWEST CONFIDENCE instead")
    print(f"  P(wrong | low-confidence flag)  : {p_conf:6.1%}")
    verdict = ("H3 supported" if ratio >= 1.5 and lo > 1 else "H3 not supported")
    better = "spikes beat" if p_s > p_conf else "confidence beats"
    print(f"  verdict: {verdict} (pre-registered bar: ratio >= 1.5); {better} the confidence baseline")

    os.makedirs(os.path.join(ROOT, "results"), exist_ok=True)
    with open(os.path.join(ROOT, "results/spikes_summary.json"), "w") as f:
        json.dump(dict(preds=args.preds, w=args.w, judged_tokens=len(T), p_wrong_spike=p_s,
                       p_wrong_normal=p_n, ratio=ratio, ratio_ci=[lo, hi], frac_spike=frac_spike,
                       share_errors_at_spikes=share_err, p_wrong_lowconf=p_conf), f, indent=2)
    plot4(rows, items, T, args)


def plot4(rows, items, T, args):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    INK, MUTED, GRID, BLUE, RED = "#1f1f1f", "#6b6b6b", "#e6e6e6", "#257de0", "#d63b3b"
    # pick a readable example: long gap, at least one spike, some errors
    best = None
    for r in rows:
        H = r["trace"]["step_entropy"]
        _, sp = spike_steps(H, args.w)
        if 12 <= len(H) <= 40 and sp and 0 < r["tok_acc"] < 1:
            best = r; break
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.2), dpi=160,
                             gridspec_kw={"width_ratios": [2.2, 1]})
    ax = axes[0]
    if best:
        H = best["trace"]["step_entropy"]
        _, sp = spike_steps(H, args.w)
        gold = items[best["id"]]["middle_ids"]
        wrong_at = {best["trace"]["commit_step"][i] for i, (p, g) in
                    enumerate(zip(best["pred_ids"], gold)) if p != g}
        ax.plot(range(len(H)), H, color=BLUE, lw=2, zorder=2)
        ax.scatter([t for t in range(len(H)) if t in wrong_at], [H[t] for t in range(len(H)) if t in wrong_at],
                   marker="x", s=40, color=INK, zorder=3, label="token committed here is wrong")
        ax.scatter(sorted(sp), [H[t] for t in sorted(sp)], s=140, facecolor="none", edgecolor=RED,
                   lw=2, zorder=4, label="entropy spike")
        ax.set_title(f"One gap ({best['id']}): mean entropy of still-masked tokens per step",
                     loc="left", fontsize=11, color=INK)
        ax.set_xlabel("denoising step", color=MUTED); ax.set_ylabel("entropy (nats)", color=MUTED)
        ax.legend(frameon=False, fontsize=9)
    bx = axes[1]
    p_s, p_n = stats(T)[:2]
    n_flag = int(T[:, 2].sum())
    flag = np.zeros(len(T)); flag[np.argsort(T[:, 3])[:n_flag]] = 1
    p_c = T[flag == 1, 1].mean() if n_flag else 0
    vals, labels = [p_n, p_s, p_c], ["normal\nsteps", "spike\nsteps", "lowest-\nconfidence\n(control)"]
    bars = bx.bar(range(3), vals, color=[GRID, RED, BLUE], width=0.6)
    for b_, v in zip(bars, vals):
        bx.annotate(f"{v:.0%}", (b_.get_x() + b_.get_width() / 2, v), xytext=(0, 3),
                    textcoords="offset points", ha="center", fontsize=10, color=INK)
    bx.set_xticks(range(3)); bx.set_xticklabels(labels, fontsize=9)
    bx.set_ylabel("share of tokens that are wrong", color=MUTED)
    bx.set_title("Error rate by step type", loc="left", fontsize=11, color=INK)
    for a in axes:
        a.grid(True, color=GRID, lw=0.8); a.set_axisbelow(True)
        for s in ("top", "right"): a.spines[s].set_visible(False)
        for s in ("left", "bottom"): a.spines[s].set_color(GRID)
        a.tick_params(colors=MUTED, length=0)
    fig.tight_layout()
    out = os.path.join(ROOT, "results/plot4_spikes.png")
    fig.savefig(out); print(f"  saved {out}")


# ------------------------------------------------------------------ the re-mask fix
def fix(args):
    import torch
    from tokenizers import Tokenizer
    from ftg.decode import load_model, infill_mdlm
    from ftg.objectives import MASK
    from ftg.evaluate import score
    tok = Tokenizer.from_file(os.path.join(ROOT, "data/tokenizer/tokenizer.json"))
    items = {it["id"]: it for it in map(json.loads, open(args.items))}
    rows = [json.loads(l) for l in open(args.preds)]
    model, _ = load_model(args.ckpt, args.device)
    rng = random.Random(0)
    res = {m: dict(em=[], ast=[], tok=[], extra=[]) for m in ["original", "spike", "random", "lowconf"]}
    for r in rows:
        it = items[r["id"]]
        p, s, n = it["prefix_ids"], it["suffix_ids"], len(it["middle_ids"])
        tr = r["trace"]
        _, sp = spike_steps(tr["step_entropy"], args.w)
        spike_pos = [i for i in range(n) if tr["commit_step"][i] in sp]
        k = len(spike_pos)
        choices = {
            "original": [],
            "spike": spike_pos,
            "random": rng.sample(range(n), k),
            "lowconf": sorted(range(n), key=lambda i: tr["token_conf"][i])[:k],
        }
        for mode, pos in choices.items():
            ids, extra = list(r["pred_ids"]), 0
            for _ in range(args.rounds if pos else 0):
                x = torch.tensor([p + ids + s], device=args.device)
                todo = torch.zeros(n, dtype=torch.bool, device=args.device)
                for i in pos:
                    x[0, len(p) + i] = MASK
                    todo[i] = True
                ids, passes, _ = infill_mdlm(model, p, s, n, device=args.device, x_init=x, todo=todo)
                extra += passes
            sc = score(it, ids, tok)
            res[mode]["em"].append(sc["em"]); res[mode]["ast"].append(sc["ast_ok"])
            res[mode]["tok"].append(sc["tok_acc"]); res[mode]["extra"].append(extra)
    base_passes = np.mean([r["passes"] for r in rows])
    print(f"\n== H4: re-mask fix ({args.rounds} round(s), w={args.w}) on {len(rows)} items")
    print(f"  {'re-mask which tokens':22s} {'EM':>6s} {'ast':>6s} {'tok acc':>8s} {'extra passes':>13s}")
    summary = {}
    for mode, label in [("original", "none (original)"), ("spike", "spike-step tokens"),
                        ("random", "random (control)"), ("lowconf", "lowest-conf (control)")]:
        m = {key: float(np.mean(v)) for key, v in res[mode].items()}
        summary[mode] = m
        print(f"  {label:22s} {m['em']:6.3f} {m['ast']:6.3f} {m['tok']:8.3f} "
              f"{m['extra']:7.2f} (+{m['extra'] / base_passes:.0%})")
    with open(os.path.join(ROOT, "results/remask_fix.json"), "w") as f:
        json.dump(dict(ckpt=args.ckpt, rounds=args.rounds, w=args.w, base_passes=base_passes,
                       results=summary), f, indent=2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["analyze", "fix"])
    ap.add_argument("--preds", required=True)
    ap.add_argument("--items", default=os.path.join(ROOT, "data/infill_test.jsonl"))
    ap.add_argument("--ckpt")
    ap.add_argument("--w", type=int, default=4)
    ap.add_argument("--rounds", type=int, default=1)
    ap.add_argument("--device", default="cpu")
    args = ap.parse_args()
    analyze(args) if args.mode == "analyze" else fix(args)


if __name__ == "__main__":
    main()