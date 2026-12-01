"""
Evaluation.

1) Infill: every model fills all items in data/infill_test.jsonl.
     python -m ftg.evaluate infill --ckpt checkpoints/mdlm/epoch128.pt --name mdlm_e128
     python -m ftg.evaluate infill --ckpt checkpoints/mdlm/epoch128.pt --name mdlm_e128_s8 --steps 8
   -> results/infill/<name>.jsonl   (one line per item: prediction, scores, MDLM trace)
   -> results/infill_summary.csv    (one row per run, broken down by gap type)

2) Final bits/token on a larger val slice (more noise levels for the MDLM bound):
     python -m ftg.evaluate bpt --ckpt checkpoints/ar/epoch004.pt --name ar_e4
   -> results/bpt_summary.csv

Metrics
  em        exact match of the gap text, after collapsing whitespace runs + strip
  em_raw    exact match of the raw text
  edit_sim  character-level similarity, difflib ratio in [0, 1]
  ast_ok    the whole function parses after the gap is filled
  tok_acc   share of gap tokens that are correct (position by position)
  passes    forward passes used;  sec  wall-clock seconds
"""
import argparse, ast, csv, difflib, json, os, re, time, warnings
from collections import defaultdict
import numpy as np
import torch
from tokenizers import Tokenizer

from ftg.decode import load_model, DECODERS
from ftg.objectives import EOS
from ftg.train import eval_bits_per_token

warnings.filterwarnings("ignore", category=SyntaxWarning)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
norm = lambda s: re.sub(r"\s+", " ", s).strip()


def parses(code):
    try:
        ast.parse(code)
        return True
    except (SyntaxError, ValueError, RecursionError, MemoryError):
        return False


def score(item, pred_ids, tok):
    pred = tok.decode(pred_ids)
    gold = item["middle"]
    return dict(
        pred=pred,
        em=int(norm(pred) == norm(gold)),
        em_raw=int(pred == gold),
        edit_sim=round(difflib.SequenceMatcher(None, pred, gold).ratio(), 4),
        ast_ok=int(parses(item["prefix"] + pred + item["suffix"])),
        tok_acc=round(float(np.mean([p == g for p, g in zip(pred_ids, item["middle_ids"])])), 4),
    )


def append_csv(path, row):
    new = not os.path.exists(path)
    with open(path, "a", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(row))
        if new:
            w.writeheader()
        w.writerow(row)


def run_infill(args, device):
    tok = Tokenizer.from_file(os.path.join(ROOT, "data/tokenizer/tokenizer.json"))
    items = [json.loads(l) for l in open(args.items)]
    if args.limit:
        items = items[: args.limit]
    model, cfg = load_model(args.ckpt, device)
    objective = args.objective or ("mdlm" if not cfg.causal else
                                   "ar_spm" if "spm" in args.ckpt else
                                   "ar_fim" if "fim" in args.ckpt else "ar")
    dec = DECODERS[objective]
    os.makedirs(os.path.join(ROOT, "results/infill"), exist_ok=True)
    out_path = os.path.join(ROOT, f"results/infill/{args.name}.jsonl")
    rows = []
    t_all = time.time()
    with open(out_path, "w") as fh:
        for j, it in enumerate(items):
            n = len(it["middle_ids"])
            suffix = it["suffix_ids"] + ([EOS] if args.suffix_eos else [])
            t0 = time.time()
            if objective == "mdlm":
                ids, passes, trace = dec(model, it["prefix_ids"], suffix, n,
                                         steps=args.steps, device=device)
            else:
                (ids, passes), trace = dec(model, it["prefix_ids"], suffix, n,
                                           device=device), None
            r = dict(id=it["id"], type=it["type"], n=n, passes=passes,
                     sec=round(time.time() - t0, 4), **score(it, ids, tok), pred_ids=ids)
            if trace:
                r["trace"] = trace
            fh.write(json.dumps(r) + "\n")
            rows.append(r)
            if (j + 1) % 100 == 0:
                print(f"  {j + 1}/{len(items)}  EM so far {np.mean([x['em'] for x in rows]):.3f}")

    groups = defaultdict(list)
    for r in rows:
        groups[r["type"]].append(r)
        groups["all"].append(r)
    print(f"\n{args.name}  ({objective}, {args.ckpt})  {time.time() - t_all:.0f}s")
    print(f"{'type':6s} {'n':>4s} {'EM':>6s} {'edit':>6s} {'ast':>6s} {'tokacc':>7s} {'passes':>7s} {'ms/item':>8s}")
    for k in ["line", "block", "expr", "all"]:
        g = groups.get(k)
        if not g:
            continue
        m = {key: float(np.mean([x[key] for x in g])) for key in
             ["em", "em_raw", "edit_sim", "ast_ok", "tok_acc", "passes", "sec"]}
        print(f"{k:6s} {len(g):4d} {m['em']:6.3f} {m['edit_sim']:6.3f} {m['ast_ok']:6.3f} "
              f"{m['tok_acc']:7.3f} {m['passes']:7.1f} {1000 * m['sec']:8.1f}")
        append_csv(os.path.join(ROOT, "results/infill_summary.csv"),
                   dict(name=args.name, objective=objective, ckpt=args.ckpt,
                        steps=args.steps or "n", suffix_eos=int(args.suffix_eos), type=k, n_items=len(g),
                        **{key: round(v, 4) for key, v in m.items()}))


def run_bpt(args, device):
    model, cfg = load_model(args.ckpt, device)
    objective = "mdlm" if not cfg.causal else "ar"     # AR-FIM is scored left-to-right
    val = np.load(os.path.join(ROOT, "data/val.npy"))[: args.val_windows]
    t0 = time.time()
    b = eval_bits_per_token(model, val, objective, device, mdlm_k=args.mdlm_k,
                            amp=device.startswith("cuda"))
    kind = "upper bound (ELBO)" if objective == "mdlm" else "exact"
    print(f"{args.name}: {b:.4f} bits/token  [{kind}]  on {len(val)} windows, {time.time() - t0:.0f}s")
    append_csv(os.path.join(ROOT, "results/bpt_summary.csv"),
               dict(name=args.name, ckpt=args.ckpt, bits_per_token=round(b, 4), kind=kind,
                    val_windows=len(val), mdlm_k=args.mdlm_k if objective == "mdlm" else ""))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("mode", choices=["infill", "bpt"])
    p.add_argument("--ckpt", required=True)
    p.add_argument("--name", required=True)
    p.add_argument("--objective", choices=list(DECODERS), help="default: inferred")
    p.add_argument("--items", default=os.path.join(ROOT, "data/infill_test.jsonl"))
    p.add_argument("--limit", type=int, default=0, help="only the first N items (quick tests)")
    p.add_argument("--steps", type=int, default=None, help="MDLM denoising steps (default: n)")
    p.add_argument("--suffix-eos", action="store_true",
                   help="robustness check: put <EOS> after the suffix (\"file ends here\")")
    p.add_argument("--val-windows", type=int, default=4000)
    p.add_argument("--mdlm-k", type=int, default=16)
    p.add_argument("--device", default="cuda" if torch.cuda.is_available() else "cpu")
    args = p.parse_args()
    torch.manual_seed(0)
    torch.set_num_threads(max(1, os.cpu_count() or 1))
    (run_infill if args.mode == "infill" else run_bpt)(args, args.device)


if __name__ == "__main__":
    main()