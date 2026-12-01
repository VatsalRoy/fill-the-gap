"""
Draws the README / model-card images in the style of the live demo (black, aurora glow,
cyan = ChatGPT-style AR, pink = Copilot-style FIM, green = Gemini Diffusion-style MDLM).

    python docs/make_assets.py          -> docs/assets/*.svg

The numbers below are the same ones the website shows (web/src/App.jsx).
"""
import math
import os
from html import escape

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
os.makedirs(OUT, exist_ok=True)

AR, FIM, MD, BTN, MASK = "#2DE1FC", "#EF476F", "#7AC74F", "#CBEEF3", "#2B3742"
SANS = "Urbanist, 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif"
MONO = "'JetBrains Mono', SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace"
W = 1200


def esc(s):
    return escape(s, quote=False)


def svg(h, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{h}" viewBox="0 0 {W} {h}" role="img">'
            f"<title>{esc(title)}</title>"
            "<defs>"
            f'<radialGradient id="gC"><stop offset="0" stop-color="{AR}" stop-opacity=".55"/><stop offset="1" stop-color="{AR}" stop-opacity="0"/></radialGradient>'
            f'<radialGradient id="gG"><stop offset="0" stop-color="{MD}" stop-opacity=".5"/><stop offset="1" stop-color="{MD}" stop-opacity="0"/></radialGradient>'
            f'<radialGradient id="gP"><stop offset="0" stop-color="{FIM}" stop-opacity=".45"/><stop offset="1" stop-color="{FIM}" stop-opacity="0"/></radialGradient>'
            '<filter id="blur"><feGaussianBlur stdDeviation="3.2"/></filter>'
            "</defs>"
            f'<rect width="{W}" height="{h}" rx="28" fill="#000"/>{body}</svg>')


def aurora(h, a=1.0):
    return (f'<g opacity="{a}">'
            f'<ellipse cx="230" cy="40" rx="460" ry="260" fill="url(#gC)"><animate attributeName="cx" values="230;330;230" dur="14s" repeatCount="indefinite"/></ellipse>'
            f'<ellipse cx="900" cy="20" rx="420" ry="240" fill="url(#gG)"><animate attributeName="cx" values="900;800;900" dur="17s" repeatCount="indefinite"/></ellipse>'
            f'<ellipse cx="1100" cy="{h}" rx="380" ry="220" fill="url(#gP)" opacity=".6"><animate attributeName="cy" values="{h};{h - 60};{h}" dur="19s" repeatCount="indefinite"/></ellipse>'
            "</g>")


def card(x, y, w, h, stroke="rgba(255,255,255,0.12)", fill="rgba(8,12,17,0.92)", r=20):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}"/>'


def t(x, y, s, size=20, fill="#FFFFFF", weight=400, anchor="start", font=SANS, extra=""):
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" {extra}>{s}</text>')


def eyebrow(x, y, s, color, anchor="start", size=13):
    return t(x, y, esc(s), size, color, 500, anchor, MONO, 'letter-spacing="2"')


def logo(x, y, scale=1.0, word=True, size=26):
    g = (f'<g transform="translate({x},{y}) scale({scale})">'
         '<circle cx="32" cy="32" r="22" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-dasharray="104 34.2" transform="rotate(42 32 32)"/>'
         f'<circle cx="32" cy="32" r="22" fill="none" stroke="{MD}" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 124.2" stroke-dashoffset="-114" transform="rotate(42 32 32)">'
         '<animate attributeName="opacity" values="1;.45;1" dur="2.4s" repeatCount="indefinite"/></circle></g>')
    if word:
        g += t(x + 72 * scale, y + 32 * scale + size * 0.36, f'fill the <tspan fill="{MD}">gap</tspan>', size, "#FFFFFF", 500)
    return g


def save(name, content):
    with open(os.path.join(OUT, name), "w") as f:
        f.write(content)
    print("wrote", name)


# ---------------------------------------------------------------- 1. banner (animated)
def banner():
    h = 560
    b = aurora(h)
    b += logo(48, 34, 0.75)
    b += (f'<g><rect x="886" y="40" width="268" height="44" rx="22" fill="rgba(5,8,12,0.75)" stroke="rgba(255,255,255,0.14)"/>'
          f'<circle cx="910" cy="62" r="5" fill="{MD}"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></circle>'
          + t(926, 68, "live demo on Vercel", 17, "#D1D5DB", 500) + "</g>")
    # headline with the animated gap box
    b += t(752, 252, "Can an AI fill the", 66, "#FFFFFF", 300, "end")
    bx, by, bw, bh = 770, 194, 176, 80
    cyc = "7s"
    b += (f'<rect x="{bx}" y="{by}" width="{bw}" height="{bh}" rx="14" fill="{MASK}" stroke="{MD}" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="8 7">'
          f'<animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.42;.48;.97;1" dur="{cyc}" repeatCount="indefinite"/></rect>'
          f'<rect x="{bx}" y="{by}" width="{bw}" height="{bh}" rx="14" fill="rgba(122,199,79,0.16)" stroke="{MD}" stroke-opacity=".65" stroke-width="2.5" opacity="0">'
          f'<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.42;.48;.97;1" dur="{cyc}" repeatCount="indefinite"/></rect>')
    for txt, col, key in (("░░░", "#6B7280", "1;1;0;0;0;1"), ("#%&amp;", "#9CA3AF", "0;0;1;0;0;0"), ("g&lt;p", "#9CA3AF", "0;0;0;1;0;0"), ("gap", MD, "0;0;0;0;1;0")):
        b += (t(bx + bw / 2, by + 57, txt, 54, col, 600, "middle", MONO, 'opacity="0"')[:-7]
              + f'<animate attributeName="opacity" values="{key}" keyTimes="0;.28;.34;.40;.48;1" calcMode="discrete" dur="{cyc}" repeatCount="indefinite"/></text>')
    b += t(600, 344, "in your code?", 66, "#FFFFFF", 300, "middle")
    b += t(600, 410, f'Three tiny AI coding models, trained from scratch the way <tspan fill="{AR}" font-weight="600">ChatGPT</tspan>,', 23, "#D1D5DB", 300, "middle")
    b += t(600, 442, f'<tspan fill="{FIM}" font-weight="600">Copilot</tspan> and <tspan fill="{MD}" font-weight="600">Gemini Diffusion</tspan> write code, racing to fill hidden lines of Python.', 23, "#D1D5DB", 300, "middle")
    x = 600 - (236 + 250 + 356 + 32) / 2
    for label, col, w in (("ChatGPT-style · AR", AR, 236), ("Copilot-style · FIM", FIM, 250), ("Gemini Diffusion-style · MDLM", MD, 356)):
        b += f'<rect x="{x}" y="482" width="{w}" height="42" rx="21" fill="rgba(5,8,12,0.8)" stroke="{col}" stroke-opacity=".55"/>'
        b += f'<circle cx="{x + 22}" cy="503" r="5" fill="{col}"/>' + t(x + 36, 509, label, 17, "#E5E7EB", 600)
        x += w + 16
    save("banner.svg", svg(h, b, "fill the gap: can an AI fill the gap in your code?"))


# ---------------------------------------------------------------- shared helpers for the diagrams
PUR, AMB = "#B794F4", "#F5C542"
CW = 10.8   # approx. width of one monospace character at 18px


def head(x, y, kicker, title, color=BTN, sub=None):
    s = eyebrow(x, y, kicker, color, size=13) + t(x, y + 36, esc(title), 28, "#FFFFFF", 500)
    if sub:
        s += t(x, y + 66, esc(sub), 17, "#9CA3AF")
    return s


def tok(x, y, label, style="plain", color="#FFFFFF", size=18, h=36):
    """One token box. style: plain | mask | sentinel | outline | ghost. Returns (svg, width)."""
    w = 20 + CW * size / 18 * max(1, len(label))
    if style == "mask":
        box = f'<rect x="{x:.1f}" y="{y}" width="{w:.1f}" height="{h}" rx="7" fill="#3A4856"/>'
        txt = t(x + w / 2, y + h / 2 + size * 0.35, "?", size, "#9CA3AF", 600, "middle", MONO)
    elif style == "sentinel":
        box = f'<rect x="{x:.1f}" y="{y}" width="{w:.1f}" height="{h}" rx="7" fill="{color}"/>'
        txt = t(x + w / 2, y + h / 2 + size * 0.35, esc(label), size * 0.8, "#10070A", 700, "middle", MONO)
    elif style == "outline":
        box = f'<rect x="{x:.1f}" y="{y}" width="{w:.1f}" height="{h}" rx="7" fill="none" stroke="{color}" stroke-width="2"/>'
        txt = t(x + w / 2, y + h / 2 + size * 0.35, esc(label), size, color, 600, "middle", MONO)
    elif style == "ghost":
        box = f'<rect x="{x:.1f}" y="{y}" width="{w:.1f}" height="{h}" rx="7" fill="none" stroke="rgba(255,255,255,0.18)" stroke-dasharray="4 4"/>'
        txt = t(x + w / 2, y + h / 2 + size * 0.35, esc(label), size, "#6B7280", 500, "middle", MONO)
    else:
        box = f'<rect x="{x:.1f}" y="{y}" width="{w:.1f}" height="{h}" rx="7" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.12)"/>'
        txt = t(x + w / 2, y + h / 2 + size * 0.35, esc(label), size, color, 500, "middle", MONO)
    return box + txt, w


def strip(x, y, items, gap=8, size=18, h=36):
    """items: list of (label, style, color). Returns (svg, centers, end_x)."""
    out, centers = "", []
    for label, style, color in items:
        s, w = tok(x, y, label, style, color, size, h)
        out += s
        centers.append(x + w / 2)
        x += w + gap
    return out, centers, x


def arrow(x1, y1, x2, y2, color="#6B7280", width=1.6, head_size=7):
    ang = math.atan2(y2 - y1, x2 - x1)
    hx1, hy1 = x2 - head_size * math.cos(ang - 0.45), y2 - head_size * math.sin(ang - 0.45)
    hx2, hy2 = x2 - head_size * math.cos(ang + 0.45), y2 - head_size * math.sin(ang + 0.45)
    return (f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{color}" stroke-width="{width}"/>'
            f'<polygon points="{x2:.1f},{y2:.1f} {hx1:.1f},{hy1:.1f} {hx2:.1f},{hy2:.1f}" fill="{color}"/>')


TOKS = ["total", "=", "sum", "(", "values", ")"]


# ---------------------------------------------------------------- 2. how each model is trained
def objectives():
    h = 860
    b = aurora(h, 0.22) + card(24, 24, 1152, h - 48)
    b += head(60, 72, "HOW EACH MODEL IS TRAINED", "One training example, three ways to learn from it",
              sub="Every model reads the same code. What differs is the question it is asked about it.")
    bands = [(170, AR, "CHATGPT-STYLE · AR", "Next-token prediction"),
             (400, FIM, "COPILOT-STYLE · FIM", "Cut, reorder, then predict"),
             (630, MD, "DIFFUSION · MDLM", "Hide some, guess them")]
    for y, col, tag, name in bands:
        b += f'<rect x="48" y="{y}" width="1104" height="{200}" rx="16" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.06)"/>'
        b += f'<rect x="48" y="{y + 18}" width="4" height="{164}" rx="2" fill="{col}"/>'
        b += eyebrow(72, y + 40, tag, col, size=12) + t(72, y + 70, esc(name), 20, "#FFFFFF", 600)
    X0 = 430
    # --- AR: input row, then each position predicts the next token
    y = 170
    s1, c1, _ = strip(X0, y + 26, [(w, "plain", "#FFFFFF") for w in TOKS])
    targets = [(w, "outline", AR) for w in TOKS[1:]] + [("…", "outline", AR)]
    s2, c2, _ = strip(X0 + 0, y + 126, targets)
    b += s1 + s2
    for i in range(len(TOKS)):
        b += arrow(c1[i], y + 66, c2[i], y + 122, AR, 1.4)
    b += t(72, y + 104, "Each token learns to predict", 15, "#9CA3AF") + t(72, y + 124, "the one right after it.", 15, "#9CA3AF")
    b += t(72, y + 160, "It only ever looks left.", 15, "#D1D5DB", 600)
    b += t(X0 - 14, y + 50, "input", 13, "#6B7280", 500, "end") + t(X0 - 14, y + 150, "predict", 13, AR, 600, "end")
    # --- FIM: original split into prefix / middle / suffix, then reordered with sentinels
    y = 400
    orig = [("total", "plain", "#FFFFFF"), ("=", "plain", "#FFFFFF"), ("sum", "outline", FIM), ("(", "outline", FIM), ("values", "outline", FIM), (")", "plain", "#FFFFFF")]
    s1, c1, end1 = strip(X0, y + 26, orig)
    b += s1
    b += t(c1[0] + 18, y + 18, "before", 12, "#9CA3AF", 500, "middle") + t(c1[3], y + 18, "middle", 12, FIM, 600, "middle") + t(c1[5], y + 18, "after", 12, "#9CA3AF", 500, "middle")
    re = [("<PRE>", "sentinel", FIM), ("total", "plain", "#FFFFFF"), ("=", "plain", "#FFFFFF"), ("<SUF>", "sentinel", FIM), (")", "plain", "#FFFFFF"),
          ("<MID>", "sentinel", FIM), ("sum", "outline", FIM), ("(", "outline", FIM), ("values", "outline", FIM)]
    s2, c2, _ = strip(X0, y + 126, re)
    b += s2 + arrow(X0 + 120, y + 70, X0 + 120, y + 120, FIM, 1.6)
    b += t(X0 + 134, y + 100, "cut into three parts and reorder (half of all rows)", 14, "#D1D5DB")
    b += t(X0 - 14, y + 50, "code", 13, "#6B7280", 500, "end") + t(X0 - 14, y + 150, "trained on", 13, FIM, 600, "end")
    b += t(72, y + 104, "Then plain next-token", 15, "#9CA3AF") + t(72, y + 124, "prediction on the new order.", 15, "#9CA3AF")
    b += t(72, y + 160, "Middle comes after the end.", 15, "#D1D5DB", 600)
    # --- MDLM: two different random masks of the same code
    y = 630
    m1 = [("total", "plain", "#FFFFFF"), ("=", "mask", ""), ("sum", "plain", "#FFFFFF"), ("(", "plain", "#FFFFFF"), ("values", "mask", ""), (")", "plain", "#FFFFFF")]
    m2 = [("total", "mask", ""), ("=", "plain", "#FFFFFF"), ("sum", "mask", ""), ("(", "mask", ""), ("values", "plain", "#FFFFFF"), (")", "mask", "")]
    s1, c1, e1 = strip(X0, y + 26, m1)
    s2, c2, e2 = strip(X0, y + 126, m2)
    b += s1 + s2
    b += t(X0 - 14, y + 50, "t = 0.3", 13, MD, 600, "end") + t(X0 - 14, y + 150, "t = 0.7", 13, MD, 600, "end")
    b += t(e1 + 16, y + 50, "← one pass: about 30% hidden", 14, "#D1D5DB") + t(e2 + 16, y + 150, "← another pass: about 70% hidden", 14, "#D1D5DB")
    b += t(X0, y + 96, "guess every ? at once, using the tokens on both sides · mistakes on lightly-masked rows count more (×1/t)", 14, "#9CA3AF")
    b += t(72, y + 104, "A new fraction t and a new", 15, "#9CA3AF") + t(72, y + 124, "random mask every time.", 15, "#9CA3AF")
    b += t(72, y + 160, "It looks both ways.", 15, "#D1D5DB", 600)
    save("objectives.svg", svg(h, b, "How each model is trained"))


# ---------------------------------------------------------------- 3. data pipeline
def pipeline():
    h = 470
    b = aurora(h, 0.22) + card(24, 24, 1152, h - 48)
    b += head(60, 72, "THE DATA", "From raw GitHub files to 5M training tokens",
              sub="Every model trains on exactly the same tokens, in the same order.")
    steps = [("1", "Download", ["a Hugging Face set of", "Python files from GitHub"]),
             ("2", "Filter", [".py files only", "under 50 KB each"]),
             ("3", "Deduplicate", ["exact copies removed", "(ignoring spacing)"]),
             ("4", "Split by repo", ["whole projects go to", "train / val / test"]),
             ("5", "Tokenize", ["8k byte-level BPE,", "learned on train only"]),
             ("6", "Cut windows", ["256 tokens each;", "~5M tokens to train"])]
    x, w, gap, y = 54, 162, 25, 190
    for i, (n, title, lines) in enumerate(steps):
        hl = i == 3
        b += f'<rect x="{x}" y="{y}" width="{w}" height="150" rx="14" fill="{"rgba(203,238,243,0.07)" if hl else "rgba(255,255,255,0.03)"}" stroke="{BTN if hl else "rgba(255,255,255,0.12)"}" stroke-opacity="{0.6 if hl else 1}"/>'
        b += f'<circle cx="{x + 24}" cy="{y + 28}" r="13" fill="none" stroke="{BTN}" stroke-opacity=".6"/>' + t(x + 24, y + 33, n, 13, BTN, 700, "middle", MONO)
        b += t(x + 16, y + 74, esc(title), 19, "#FFFFFF", 600)
        b += t(x + 16, y + 102, esc(lines[0]), 13.5, "#D1D5DB") + t(x + 16, y + 122, esc(lines[1]), 13.5, "#9CA3AF")
        if i < len(steps) - 1:
            b += arrow(x + w + 3, y + 75, x + w + gap - 3, y + 75, "#6B7280")
        x += w + gap
    # split detail under step 4
    sx = 54 + 3 * (162 + 25)
    b += t(sx, 372, "split of repositories", 12, "#9CA3AF", 500)
    for k, (lab, frac, col) in enumerate((("train 90%", 0.9, "#6B7280"), ("val 5%", 0.05, AMB), ("test 5%", 0.05, PUR))):
        pass
    b += f'<rect x="{sx}" y="382" width="146" height="14" rx="4" fill="#4B5563"/><rect x="{sx + 132}" y="382" width="7" height="14" fill="{AMB}"/><rect x="{sx + 139}" y="382" width="7" height="14" rx="2" fill="{PUR}"/>'
    b += t(sx, 416, "train", 12, "#9CA3AF") + t(sx + 100, 416, "val", 12, AMB) + t(sx + 146, 416, "test", 12, PUR, 400, "end")
    b += t(54, 372, "Why split by repository?", 15, "#FFFFFF", 600)
    b += t(54, 396, "Files from one project share names and style.", 14, "#9CA3AF")
    b += t(54, 418, "Splitting by project means test code is truly new.", 14, "#9CA3AF")
    b += t(800, 372, "What the splits are used for", 15, "#FFFFFF", 600)
    b += t(800, 396, "train → learning · val → choosing the best epoch", 14, "#9CA3AF")
    b += t(800, 418, f'<tspan fill="{PUR}">test</tspan> → the 600 gap puzzles (never seen)', 14, "#9CA3AF")
    save("pipeline.svg", svg(h, b, "The data pipeline"))


# ---------------------------------------------------------------- 4. how the test gaps are built
def testset():
    h = 600
    b = aurora(h, 0.22) + card(24, 24, 1152, h - 48)
    b += head(60, 72, "THE TEST", "600 gaps, three kinds", sub="Each puzzle is one function from a project the models never saw, with one part hidden.")
    # code panel
    b += f'<rect x="56" y="176" width="620" height="330" rx="14" fill="#070B10" stroke="rgba(255,255,255,0.08)"/>'
    lines = ["def mean_and_count(values):", "    if not values:", "        return 0.0, 0", "    total = sum(values)", "    count = len(values)", "    mean = total / count", "    return mean, count"]
    y0, lh = 216, 40
    for i, line in enumerate(lines):
        yy = y0 + i * lh
        b += t(92, yy, str(i + 1), 13, "#4B5563", 400, "end", MONO) + t(110, yy, esc(line), 18, "#D1D5DB", 400, "start", MONO, 'xml:space="preserve"')
    def hl(line_i, col_from, n_chars, col, extra_lines=0, dash=""):
        x = 110 + CW * col_from - 5
        y = y0 + line_i * lh - 25
        return (f'<rect x="{x:.1f}" y="{y}" width="{CW * n_chars + 10:.1f}" height="{34 + extra_lines * lh}" rx="7" '
                f'fill="{col}" fill-opacity=".12" stroke="{col}" stroke-width="2" {dash}/>')
    b += hl(3, len("    total = "), len("sum(values)"), AMB)                                  # expression
    b += hl(4, 4, len("count = len(values)"), BTN, dash='stroke-dasharray="7 5"')             # line
    b += hl(5, 4, max(len("mean = total / count"), len("return mean, count")), PUR, extra_lines=1)  # block
    b += t(110, 492, "(one example function; each real puzzle hides only one of these)", 13, "#6B7280")
    # legend
    lx = 716
    items = [(AMB, "solid", "EXPRESSION · 200", ["a call's arguments, an if-condition,", "a return value, or the right-hand side"]),
             (BTN, "dashed", "LINE · 200", ["one full line of the", "function body"]),
             (PUR, "solid", "BLOCK · 200", ["2 to 5 consecutive lines", "(nobody got these exactly right)"])]
    for k, (col, sty, tag, desc) in enumerate(items):
        yy = 200 + k * 96
        dash = 'stroke-dasharray="6 4"' if sty == "dashed" else ""
        b += f'<rect x="{lx}" y="{yy - 4}" width="30" height="22" rx="5" fill="{col}" fill-opacity=".14" stroke="{col}" stroke-width="2" {dash}/>'
        b += eyebrow(lx + 44, yy + 12, tag, col, size=13)
        b += t(lx + 44, yy + 40, esc(desc[0]), 15, "#D1D5DB") + t(lx + 44, yy + 62, esc(desc[1]), 15, "#9CA3AF")
    b += f'<line x1="{lx}" y1="482" x2="1140" y2="482" stroke="rgba(255,255,255,0.08)"/>'
    b += t(lx, 510, "Fair-test rules", 15, "#FFFFFF", 600)
    b += t(lx, 534, "held-out projects only · at most 3 per project", 14, "#9CA3AF")
    b += t(lx, 556, "the cut falls between tokens, so no model sees odd pieces", 14, "#9CA3AF")
    save("testset.svg", svg(h, b, "How the 600 test gaps are built"))


# ---------------------------------------------------------------- 5. how each model writes at test time
def decoding():
    h = 640
    b = aurora(h, 0.22) + card(24, 24, 1152, h - 48)
    b += head(60, 72, "AT TEST TIME", "How each model fills the gap", sub="Same gap: total = ? ? ? ?   (the answer is sum(values), 4 tokens)")
    # left panel: AR / FIM
    px, pw = 48, 540
    b += f'<rect x="{px}" y="176" width="{pw}" height="420" rx="16" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.08)"/>'
    b += eyebrow(px + 24, 210, "CHATGPT-STYLE & COPILOT-STYLE", AR, size=12) + t(px + 24, 242, "One token per step, left to right", 20, "#FFFFFF", 600)
    rows = [["sum"], ["sum", "("], ["sum", "(", "values"], ["sum", "(", "values", ")"]]
    for i, r in enumerate(rows):
        yy = 280 + i * 62
        b += t(px + 24, yy + 24, f"step {i + 1}", 14, "#9CA3AF", 500, "start", MONO)
        items = [(w, "outline" if k == len(r) - 1 else "plain", AR if k == len(r) - 1 else "#FFFFFF") for k, w in enumerate(r)]
        items += [("?", "mask", "")] * (4 - len(r))
        s, _, _ = strip(px + 110, yy, items)
        b += s
    b += t(px + 24, 560, "4 tokens → 4 steps. Each choice is final, and the", 15, "#D1D5DB")
    b += t(px + 24, 582, "hardest one (sum) comes first.", 15, "#D1D5DB")
    # right panel: MDLM
    px = 612
    b += f'<rect x="{px}" y="176" width="{pw}" height="420" rx="16" fill="rgba(122,199,79,0.04)" stroke="{MD}" stroke-opacity=".35"/>'
    b += eyebrow(px + 24, 210, "DIFFUSION · MDLM", MD, size=12) + t(px + 24, 242, "Most confident blanks first", 20, "#FFFFFF", 600)
    rows = [(["?", "(", "?", ")"], [1, 3]), (["?", "(", "values", ")"], [2]), (["sum", "(", "values", ")"], [0])]
    for i, (r, new) in enumerate(rows):
        yy = 280 + i * 62
        b += t(px + 24, yy + 24, f"step {i + 1}", 14, "#9CA3AF", 500, "start", MONO)
        items = [(w, "mask", "") if w == "?" else (w, "outline" if k in new else "plain", MD if k in new else "#FFFFFF") for k, w in enumerate(r)]
        s, _, end = strip(px + 110, yy, items)
        b += s + t(end + 8, yy + 24, f"+{len(new)}", 14, MD, 700, "start", MONO)
    b += t(px + 24, 486, "Each step the model guesses every blank, then keeps", 15, "#D1D5DB")
    b += t(px + 24, 508, "only the ones it is most sure of. A setting caps the steps:", 15, "#D1D5DB")
    b += t(px + 24, 540, "one token per step  ·  up to 4  ·  1 (all at once)", 15, MD, 600, "start", MONO)
    b += t(px + 24, 582, "(the order shown is an illustration)", 13, "#6B7280")
    save("decoding.svg", svg(h, b, "How each model fills the gap at test time"))


# ---------------------------------------------------------------- 6. why diffusion doesn't memorize
def memorize():
    h = 560
    b = aurora(h, 0.22) + card(24, 24, 1152, h - 48)
    b += head(60, 72, "WHY", "Why diffusion keeps learning when the others memorize",
              sub="The same training snippet, as each model sees it on three passes over the data.")
    cols = [330, 600, 870]
    for k, cx in enumerate(cols):
        b += t(cx + 115, 196, f"pass {k + 1}", 14, "#9CA3AF", 600, "middle", MONO)
    b += t(1128, 196, "…", 18, "#9CA3AF", 600, "end")
    masks = [[1, 0, 0, 1, 0, 0], [0, 1, 1, 0, 1, 1], [1, 1, 0, 1, 1, 0]]
    small = ["tot", "=", "sum", "(", "val", ")"]
    for r, (tag, col, desc1, desc2) in enumerate((("CHATGPT-STYLE · AR", AR, "identical every pass:", "easy to memorize"),
                                                  ("DIFFUSION · MDLM", MD, "a new puzzle every pass:", "hard to memorize"))):
        y = 222 + r * 118
        b += f'<rect x="48" y="{y - 10}" width="1104" height="100" rx="14" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.06)"/>'
        b += f'<rect x="48" y="{y + 8}" width="4" height="64" rx="2" fill="{col}"/>'
        b += eyebrow(72, y + 22, tag, col, size=12) + t(72, y + 50, desc1, 15, "#D1D5DB") + t(72, y + 72, desc2, 15, col, 600)
        for k, cx in enumerate(cols):
            items = [(w, "mask" if (r == 1 and masks[k][i]) else "plain", "#FFFFFF") for i, w in enumerate(small)]
            s_, _, _ = strip(cx, y + 22, items, gap=5, size=13, h=32)
            b += s_
    b += f'<line x1="72" y1="456" x2="1128" y2="456" stroke="rgba(255,255,255,0.08)"/>'
    b += t(72, 488, "On this small dataset AR was best after 4 passes; by pass 128 its error on new code had doubled (4.12 → 8.25 bits/token).", 15, "#D1D5DB")
    b += t(72, 514, "Diffusion was still improving at pass 128 (4.54). Random masking works like free data augmentation: a likely reason, not a proof.", 15, "#9CA3AF")
    save("memorize.svg", svg(h, b, "Why diffusion doesn't memorize as fast"))


# ---------------------------------------------------------------- 7. how sure are we (forest plot)
def forest():
    rows = [("Diffusion vs ChatGPT-style (AR)", 5.0, 3.0, 7.0, MD),
            ("Diffusion vs Copilot-style (FIM)", 5.3, 3.5, 7.2, MD),
            ("Diffusion vs AR + dropout", 4.3, 2.3, 6.3, MD),
            ("Diffusion vs Copilot-style + SPM", 4.8, 2.8, 6.8, MD),
            ("AR + dropout vs AR", 0.7, -0.8, 2.2, "#9CA3AF")]
    h = 570
    b = aurora(h, 0.22) + card(24, 24, 1152, h - 48)
    b += head(60, 72, "HOW SURE ARE WE?", "Lead in gaps exactly right, with its 95% range",
              sub="Paired bootstrap: the 600 gaps resampled 10,000 times. A range that stays right of 0 is very unlikely to be luck.")
    x0, x1, vmin, vmax = 470, 1000, -2, 8
    X = lambda v: x0 + (v - vmin) / (vmax - vmin) * (x1 - x0)
    top, step = 200, 52
    bottom = top + step * len(rows) + 16
    for v in range(vmin, vmax + 1, 2):
        dash = 'stroke-dasharray="5 5"' if v == 0 else ""
        b += f'<line x1="{X(v):.1f}" y1="{top - 14}" x2="{X(v):.1f}" y2="{bottom}" stroke="rgba(255,255,255,{0.25 if v == 0 else 0.06})" {dash}/>'
        b += t(X(v), bottom + 24, f"{v:+d}" if v else "0", 13, "#9CA3AF", 400, "middle")
    b += t((x0 + x1) / 2, bottom + 48, "difference in exact match (percentage points)", 13, "#9CA3AF", 400, "middle")
    for i, (name, est, lo, hi, col) in enumerate(rows):
        y = top + i * step + (16 if i == len(rows) - 1 else 0)
        if i == len(rows) - 1:
            b += f'<line x1="60" y1="{y - 30}" x2="1140" y2="{y - 30}" stroke="rgba(255,255,255,0.08)"/>'
        b += t(60, y + 6, esc(name), 16, "#FFFFFF" if col == MD else "#9CA3AF", 600)
        b += f'<line x1="{X(lo):.1f}" y1="{y}" x2="{X(hi):.1f}" y2="{y}" stroke="{col}" stroke-width="5" stroke-linecap="round" stroke-opacity=".55"/>'
        b += f'<circle cx="{X(est):.1f}" cy="{y}" r="8" fill="{col}" stroke="#000" stroke-width="2"/>'
        b += t(1020, y + 6, f"{est:+.1f}", 16, col, 700, "start", MONO) + t(1076, y + 6, f"{lo:+.1f}…{hi:+.1f}", 12, "#9CA3AF", 400, "start", MONO)
    b += t(60, bottom + 2, "the dropout gain crosses 0: it could be luck", 13, "#9CA3AF")
    save("forest.svg", svg(h, b, "Bootstrap confidence intervals"))

# ---------------------------------------------------------------- 10. footer
def footer():
    h = 260
    b = aurora(h, 0.25)
    b += t(600, 92, f'Your turn. Hide some code. <tspan fill="{AR}">See who fills it.</tspan>', 34, "#FFFFFF", 300, "middle")
    b += t(600, 132, "fill-the-gap-roan.vercel.app", 18, BTN, 600, "middle", MONO)
    b += (f'<text x="600" y="300" font-family="{SANS}" font-size="190" font-weight="600" text-anchor="middle" letter-spacing="-8" '
          f'fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.2">fill the <tspan stroke="{MD}" stroke-opacity=".75" fill="rgba(122,199,79,0.08)">gap</tspan></text>')
    save("footer.svg", svg(h, b, "Try the live demo"))


for fn in (banner, objectives, pipeline, testset, decoding, memorize, forest, footer):
    fn()
