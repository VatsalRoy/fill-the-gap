"""
Summarize repeat runs (different random seeds) as mean ± spread.

    python -m ftg.seeds --group "ChatGPT-style (AR)" ar_e004 ar_s1 ar_s2 \
                        --group "Copilot-style (FIM)" ar_fim_hybrid_e004 fim_s1 fim_s2 \
                        --group "Diffusion (MDLM)" mdlm_e128 mdlm_s1 mdlm_s2

Reads results/infill_summary.csv (the "all" rows; if a name appears more than once, the last
row wins) and prints mean, standard deviation and min-max for exact match, parses and edit
similarity, plus a markdown table you can paste into notes.md / the README.
"""
import argparse
import csv
import os
import statistics as st

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
METRICS = [("em", "exact match", 100), ("ast_ok", "parses", 100), ("edit_sim", "edit sim", 1)]


def load(path):
    rows = {}
    with open(path) as f:
        for r in csv.DictReader(f):
            if r["type"] == "all":
                rows[r["name"]] = r
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--group", nargs="+", action="append", required=True, metavar=("LABEL", "RUN"),
                    help="a label followed by the run names (one per seed)")
    ap.add_argument("--csv", default=os.path.join(ROOT, "results/infill_summary.csv"))
    args = ap.parse_args()
    rows = load(args.csv)

    table = ["| Model | seeds | " + " | ".join(m[1] for m in METRICS) + " |",
             "|---|---|" + "---|" * len(METRICS)]
    for label, *names in args.group:
        missing = [n for n in names if n not in rows]
        if missing:
            raise SystemExit(f"not in {args.csv}: {', '.join(missing)}")
        cells = []
        print(f"\n{label}  ({len(names)} seeds: {', '.join(names)})")
        for key, title, scale in METRICS:
            vals = [float(rows[n][key]) * scale for n in names]
            mean = st.mean(vals)
            sd = st.stdev(vals) if len(vals) > 1 else 0.0
            fmt = "{:.1f}" if scale == 100 else "{:.3f}"
            unit = "%" if scale == 100 else ""
            print(f"  {title:12s} mean {fmt.format(mean)}{unit}  ± {fmt.format(sd)}  "
                  f"(min {fmt.format(min(vals))}, max {fmt.format(max(vals))})   per seed: "
                  + ", ".join(fmt.format(v) for v in vals))
            cells.append(f"{fmt.format(mean)}{unit} ± {fmt.format(sd)}")
        table.append(f"| {label} | {len(names)} | " + " | ".join(cells) + " |")
    print("\nMarkdown (mean ± standard deviation across seeds):\n")
    print("\n".join(table))


if __name__ == "__main__":
    main()