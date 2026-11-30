"""
Plot 3: MDLM speed-quality trade-off. Fewer denoising steps = more tokens committed per
step = fewer forward passes (faster), usually at some cost in quality.

    python results/plot_steps.py --mdlm mdlm_e128 --refs ar_e004 ar_fim_hybrid_e004

Reads results/infill_summary.csv: the MDLM run with default steps (= gap length, one token
per step) plus runs named <mdlm>_s1, _s2, _s4, ... made with  ftg.evaluate --steps S.
AR models always need one pass per token; they are drawn as reference points.
"""
import argparse, csv, os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = os.path.dirname(os.path.abspath(__file__))
INK, MUTED, GRID = "#1f1f1f", "#6b6b6b", "#e6e6e6"
MDLM_C, REF_C = "#00b894", ["#257de0", "#f47230", "#8e6bd8"]   # same hues as Plot 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mdlm", default="mdlm_e128")
    ap.add_argument("--refs", nargs="*", default=["ar_e004", "ar_fim_hybrid_e004"])
    args = ap.parse_args()
    rows = [r for r in csv.DictReader(open(os.path.join(HERE, "infill_summary.csv"))) if r["type"] == "all"]
    last = {r["name"]: r for r in rows}                  # latest row per run name

    pts = []
    for name, r in last.items():
        if name == args.mdlm or name.startswith(args.mdlm + "_s"):
            label = "S = n" if name == args.mdlm else f"S = {name.rsplit('_s', 1)[1]}"
            pts.append((float(r["passes"]), float(r["em"]), float(r["ast_ok"]),
                        1000 * float(r["sec"]), label))
    pts.sort()
    if not pts:
        raise SystemExit(f"no rows for {args.mdlm} in infill_summary.csv")

    fig, axes = plt.subplots(1, 2, figsize=(11, 4.3), dpi=160)
    for ax, col, ylabel in [(axes[0], 1, "exact match"), (axes[1], 2, "fills that parse (ast)")]:
        ax.plot([p[0] for p in pts], [p[col] for p in pts], color=MDLM_C, lw=2, marker="^", ms=7,
                markeredgecolor="white", markeredgewidth=1.5, label="MDLM (vary steps S)", zorder=3)
        for p in pts:
            ax.annotate(p[4], (p[0], p[col]), xytext=(0, 9), textcoords="offset points",
                        ha="center", fontsize=8, color=MUTED)
        for k, ref in enumerate(args.refs):
            if ref in last:
                r = last[ref]
                ax.scatter([float(r["passes"])], [float(r["em" if col == 1 else "ast_ok"])],
                           s=70, marker="o", color=REF_C[k % 3], edgecolor="white", lw=1.5,
                           zorder=4, label=ref)
        ax.set_xscale("log", base=2)
        ticks = [t for t in [1, 2, 4, 8, 16, 32, 64] if t <= 1.5 * max(p[0] for p in pts + [(30,)])]
        ax.set_xticks(ticks); ax.set_xticklabels([str(t) for t in ticks])
        ax.set_xlabel("forward passes per gap (log scale; fewer = faster)", color=MUTED)
        ax.set_ylabel(ylabel, color=MUTED)
        ax.set_ylim(bottom=0, top=max(0.05, ax.get_ylim()[1] * 1.12))
        ax.grid(True, color=GRID, lw=0.8); ax.set_axisbelow(True)
        for s in ("top", "right"): ax.spines[s].set_visible(False)
        for s in ("left", "bottom"): ax.spines[s].set_color(GRID)
        ax.tick_params(colors=MUTED, length=0)
    axes[0].legend(frameon=False, fontsize=9, loc="upper left")
    axes[0].set_title("Speed vs exact match", loc="left", fontsize=11, color=INK)
    axes[1].set_title("Speed vs syntactic validity", loc="left", fontsize=11, color=INK)
    fig.tight_layout()
    out = os.path.join(HERE, "plot3_steps.png")
    fig.savefig(out)
    print(f"saved {out}")
    print(f"{'setting':8s} {'passes':>7s} {'EM':>6s} {'ast':>6s} {'ms/gap':>7s}")
    for p in pts:
        print(f"{p[4]:8s} {p[0]:7.1f} {p[1]:6.3f} {p[2]:6.3f} {p[3]:7.1f}")


if __name__ == "__main__":
    main()