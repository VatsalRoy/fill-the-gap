"""
Find good demo puzzles for the website from the real test set.

Runs all three models on the short, readable gaps in data/infill_test.jsonl (same decoders and
settings as the website) and prints the ones where the models disagree, ready to paste into
web/src/puzzles.js.

    python -m server.pick_puzzles                      # from the repo root
    python -m server.pick_puzzles --max-lines 12 --show 8

Categories printed:
    DIFFUSION ONLY  diffusion exactly right, both others wrong    <- best for the demo
    BOTH-SIDES      diffusion and Copilot-style right, ChatGPT-style wrong
    OTHERS          any other disagreement (so you can also show an honest loss)
"""
import argparse
import json
import os
import random

import torch

from ftg.decode import infill_ar, infill_ar_fim_hybrid, infill_mdlm
from server.main import ROOT, get_model, tok

LABEL = {"line": ("Missing line", "line"), "expr": ("Missing expression", "expression"), "block": ("Missing block", "block")}


def readable(it, max_lines, max_width):
    code = it["prefix"] + it["middle"] + it["suffix"]
    lines = code.strip("\n").split("\n")
    return (it["type"] in ("line", "expr") and "\n" not in it["middle"].strip()
            and len(it["middle"].strip()) <= 40 and len(lines) <= max_lines
            and max(len(l) for l in lines) <= max_width)


def same(a, b):
    return " ".join(a.split()) == " ".join(b.split())


def as_puzzle(it, ar, fim, md):
    prefix, gold = it["prefix"], it["middle"]
    if gold.startswith(" "):                 # the page shows the space before the gap
        prefix, gold = prefix + " ", gold[1:]
    prefix = prefix.lstrip("\n")
    suffix = it["suffix"].rstrip()
    gold = gold.rstrip()
    choices = [gold]
    for c in (fim.strip(), ar.strip(), md.strip()):
        if c and "\n" not in c and c not in choices and len(choices) < 3:
            choices.append(c)
    random.Random(it["id"]).shuffle(choices)
    label, kind = LABEL[it["type"]]
    return ("  {\n"
            f"    label: {json.dumps(label)}, type: {json.dumps(kind)}, n: {len(it['middle_ids'])},\n"
            f"    prefix: {json.dumps(prefix)},\n"
            f"    suffix: {json.dumps(suffix)},\n"
            f"    gold: {json.dumps(gold)},\n"
            f"    choices: {json.dumps(choices)},\n"
            "  },")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--items", default=os.path.join(ROOT, "data/infill_test.jsonl"))
    ap.add_argument("--max-lines", type=int, default=10)
    ap.add_argument("--max-width", type=int, default=64)
    ap.add_argument("--show", type=int, default=5, help="puzzles to print per category")
    args = ap.parse_args()

    items = [json.loads(l) for l in open(args.items)]
    pool = [it for it in items if readable(it, args.max_lines, args.max_width)]
    print(f"{len(pool)} of {len(items)} test gaps are short enough for the page. Running the models...\n")

    found = {"DIFFUSION ONLY": [], "BOTH-SIDES": [], "OTHERS": []}
    with torch.inference_mode():
        for k, it in enumerate(pool, 1):
            p, s, n = it["prefix_ids"], it["suffix_ids"], len(it["middle_ids"])
            ar = tok.decode(infill_ar(get_model("ar"), p, s, n)[0])
            fim = tok.decode(infill_ar_fim_hybrid(get_model("fim"), p, s, n)[0])
            md = tok.decode(infill_mdlm(get_model("mdlm"), p, s, n)[0])
            ok = [same(x, it["middle"]) for x in (ar, fim, md)]
            if ok[2] and not ok[0] and not ok[1]:
                found["DIFFUSION ONLY"].append((it, ar, fim, md))
            elif ok[2] and ok[1] and not ok[0]:
                found["BOTH-SIDES"].append((it, ar, fim, md))
            elif len(set(ok)) > 1:
                found["OTHERS"].append((it, ar, fim, md))
            if k % 25 == 0:
                print(f"  {k}/{len(pool)} checked")

    for cat, rows in found.items():
        print(f"\n// ===== {cat}: {len(rows)} found" + (f", showing {min(len(rows), args.show)}" if rows else ""))
        for it, ar, fim, md in rows[: args.show]:
            print(f"// {it['id']}  ChatGPT-style: {ar.strip()!r}  Copilot-style: {fim.strip()!r}  Diffusion: {md.strip()!r}")
            print(as_puzzle(it, ar, fim, md))


if __name__ == "__main__":
    main()