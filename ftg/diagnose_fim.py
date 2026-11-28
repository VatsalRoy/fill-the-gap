"""
Why is AR-FIM bad at infilling?  Three checks.

Check 1 -- look at its predictions (from results/infill/<name>.jsonl):
  * how often it copies the start of the suffix instead of writing the middle
  * how often it gets stuck repeating one token
  * a few side-by-side examples

Check 3 -- on the real test items, how well does each model predict the CORRECT middle
  (teacher forcing), split into the first middle token vs the rest? A weak first token
  is fatal for greedy infilling: one wrong start derails everything after it.

Check 2 -- did it learn FIM at all?  On val windows, cut a random middle and measure the
loss on the SAME middle tokens two ways:
     plain : left to right, seeing only what comes before   (normal AR)
     FIM   : <PRE> prefix <SUF> suffix <MID> middle          (prefix + suffix)
  If FIM was learned, the suffix helps, so FIM loss < plain loss.
  Plain AR never saw the FIM format, so for it FIM loss >> plain loss (the control).

    python -m ftg.diagnose_fim --preds results/infill/ar_fim_e004.jsonl \
        --ckpts checkpoints/ar/epoch004.pt checkpoints/ar_fim/epoch004.pt \
                checkpoints/ar_fim/epoch016.pt checkpoints/ar_fim/epoch128.pt
"""
import argparse, json, math, os, re
from collections import Counter
import numpy as np
import torch
import torch.nn.functional as F

from ftg.decode import load_model
from ftg.objectives import PRE, SUF, MID

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LN2 = math.log(2)


def check_predictions(pred_path, items_path, show=4):
    items = {it["id"]: it for it in map(json.loads, open(items_path))}
    rows = [json.loads(l) for l in open(pred_path)]
    copies, stuck = 0, 0
    for r in rows:
        it, p = items[r["id"]], r["pred_ids"]
        k = min(3, len(p), len(it["suffix_ids"]))
        copies += int(k > 0 and p[:k] == it["suffix_ids"][:k])
        stuck += int(len(p) >= 4 and Counter(p).most_common(1)[0][1] / len(p) > 0.5)
    print(f"\n== Check 1: {pred_path}  ({len(rows)} items)")
    print(f"  prediction starts by copying the suffix : {copies / len(rows):6.1%}")
    print(f"  prediction stuck repeating one token     : {stuck / len(rows):6.1%}")
    one = lambda s: re.sub(r"\n", "⏎", s)
    for r in rows[:: max(1, len(rows) // show)][:show]:
        it = items[r["id"]]
        print(f"  --- {r['id']}")
        print(f"    before : …{one(it['prefix'][-50:])}")
        print(f"    gold   : {one(it['middle'])}")
        print(f"    pred   : {one(r['pred'])}")
        print(f"    after  : {one(it['suffix'][:50])}…")


@torch.no_grad()
def fim_vs_plain(model, val, device, seed=0):
    """Return (plain bits/token, FIM bits/token) on the same middle tokens."""
    g = np.random.default_rng(seed)
    T = val.shape[1]
    n = T - 3
    plain_tot = fim_tot = count = 0.0
    for row in val:
        i, j = sorted(g.integers(0, n + 1, 2).tolist())
        i = max(i, 1)                       # token 0 has no left context in plain mode
        if j - i < 1:
            continue
        c = row[:n].astype(np.int64).tolist()
        # plain: loss of tokens i..j-1 given everything before them
        x = torch.tensor([c], device=device)
        ce = F.cross_entropy(model(x[:, :-1])[0].float(), x[0, 1:], reduction="none")
        plain = ce[i - 1:j - 1].sum().item()
        # FIM: same tokens, now after <PRE> prefix <SUF> suffix <MID>
        f = [PRE] + c[:i] + [SUF] + c[j:] + [MID] + c[i:j]
        y = torch.tensor([f], device=device)
        ce2 = F.cross_entropy(model(y[:, :-1])[0].float(), y[0, 1:], reduction="none")
        m = f.index(MID)
        fim = ce2[m:m + (j - i)].sum().item()
        plain_tot += plain; fim_tot += fim; count += j - i
    return plain_tot / count / LN2, fim_tot / count / LN2


@torch.no_grad()
def gold_middle_scores(model, items, fim, device):
    """
    Check 3: on the real test items, feed the CORRECT middle (teacher forcing) and ask how
    well the model predicts it. Split into the FIRST middle token vs the rest.
    Returns dict with bits/token and top-1 accuracy for first / rest / all.
    """
    s = dict(first_bits=0.0, first_acc=0, rest_bits=0.0, rest_acc=0, n_first=0, n_rest=0)
    for it in items:
        p, m, x = it["prefix_ids"], it["middle_ids"], it["suffix_ids"]
        ctx = [PRE] + p + [SUF] + x + [MID] if fim else p
        seq = torch.tensor([ctx + m], device=device)
        logits = model(seq[:, :-1])[0].float()
        lo = logits[len(ctx) - 1: len(ctx) - 1 + len(m)]          # predictions for middle
        tgt = torch.tensor(m, device=device)
        ce = F.cross_entropy(lo, tgt, reduction="none") / LN2
        hit = (lo.argmax(-1) == tgt).int()
        s["first_bits"] += ce[0].item(); s["first_acc"] += hit[0].item(); s["n_first"] += 1
        s["rest_bits"] += ce[1:].sum().item(); s["rest_acc"] += hit[1:].sum().item()
        s["n_rest"] += len(m) - 1
    return {"first_bits": s["first_bits"] / s["n_first"], "first_acc": s["first_acc"] / s["n_first"],
            "rest_bits": s["rest_bits"] / max(1, s["n_rest"]), "rest_acc": s["rest_acc"] / max(1, s["n_rest"])}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preds", nargs="*", default=[])
    ap.add_argument("--items", default=os.path.join(ROOT, "data/infill_test.jsonl"))
    ap.add_argument("--ckpts", nargs="*", default=[])
    ap.add_argument("--val-windows", type=int, default=300)
    ap.add_argument("--device", default="cuda" if torch.cuda.is_available() else "cpu")
    args = ap.parse_args()

    for p in args.preds:
        check_predictions(p, args.items)

    if args.ckpts:
        val = np.load(os.path.join(ROOT, "data/val.npy"))[: args.val_windows]
        print(f"\n== Check 2: loss on the same middle tokens, {len(val)} val windows (bits/token)")
        print(f"  {'checkpoint':45s} {'plain':>7s} {'FIM':>7s}  verdict")
        for ck in args.ckpts:
            model, cfg = load_model(ck, args.device)
            if not cfg.causal:
                print(f"  {ck:45s} (bidirectional model, skipped)")
                continue
            pl, fm = fim_vs_plain(model, val, args.device)
            verdict = "suffix HELPS -> FIM learned" if fm < pl - 0.05 else \
                      "no gain from suffix -> FIM NOT learned"
            print(f"  {ck:45s} {pl:7.3f} {fm:7.3f}  {verdict}")

        items = [json.loads(l) for l in open(args.items)]
        print(f"\n== Check 3: correct middle fed in (teacher forcing), {len(items)} test items")
        print(f"  {'checkpoint':38s} {'mode':6s} {'1st tok bits':>12s} {'1st acc':>8s} "
              f"{'rest bits':>10s} {'rest acc':>9s}")
        for ck in args.ckpts:
            model, cfg = load_model(ck, args.device)
            if not cfg.causal:
                continue
            for fim in ([False, True] if "fim" in ck else [False]):
                r = gold_middle_scores(model, items, fim, args.device)
                print(f"  {ck:38s} {'FIM' if fim else 'plain':6s} {r['first_bits']:12.3f} "
                      f"{r['first_acc']:8.1%} {r['rest_bits']:10.3f} {r['rest_acc']:9.1%}")


if __name__ == "__main__":
    main()