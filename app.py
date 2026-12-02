"""
fill-the-gap demo: paste Python code, mark a gap with <FILL>, compare three models.

    pip install gradio pillow
    python app.py                                   # opens http://127.0.0.1:7860

Checkpoints (override with environment variables):
    FTG_AR      checkpoints/ar/epoch004.pt          plain AR, best epoch
    FTG_ARFIM   checkpoints/ar_fim/epoch004.pt      AR-FIM, decoded with the hybrid decoder
    FTG_MDLM    checkpoints/mdlm/epoch128.pt        masked diffusion, best epoch

The MDLM panel shows the unmasking step by step, and saves the animation as a GIF.
Tokens committed at entropy-spike steps are drawn in red (Phase 5 found that, at this model
size, spikes do NOT predict errors -- the demo shows them so you can see that for yourself).
"""
import html, os, tempfile
import torch
from tokenizers import Tokenizer

from ftg.decode import load_model, infill_ar, infill_ar_fim_hybrid, infill_mdlm
from ftg.spikes import spike_steps

ROOT = os.path.dirname(os.path.abspath(__file__))
CKPTS = {
    "AR": os.environ.get("FTG_AR", os.path.join(ROOT, "checkpoints/ar/epoch004.pt")),
    "AR-FIM": os.environ.get("FTG_ARFIM", os.path.join(ROOT, "checkpoints/ar_fim/epoch004.pt")),
    "MDLM": os.environ.get("FTG_MDLM", os.path.join(ROOT, "checkpoints/mdlm/epoch128.pt")),
}
MAX_CTX = 240                       # prefix + gap + suffix must fit (models trained on 256)
EXAMPLE = '''def average(values):
    """Return the mean of a list of numbers."""
    if not values:
        return 0.0
    total = <FILL>
    return total / len(values)
'''

_tok, _models = None, {}


def tok():
    global _tok
    if _tok is None:
        _tok = Tokenizer.from_file(os.path.join(ROOT, "data/tokenizer/tokenizer.json"))
    return _tok


def model(name):
    if name not in _models:
        _models[name] = load_model(CKPTS[name], "cpu")[0]
    return _models[name]


def split(code, n):
    """Text around <FILL> -> token ids, trimmed so prefix + n + suffix fits the window."""
    if code.count("<FILL>") != 1:
        raise ValueError("Put exactly one <FILL> marker in the code.")
    pre_txt, suf_txt = code.split("<FILL>")
    p, s = tok().encode(pre_txt).ids, tok().encode(suf_txt).ids
    room = MAX_CTX - n
    if len(p) + len(s) > room:              # keep the code closest to the gap
        keep_s = min(len(s), room // 2)
        keep_p = room - keep_s
        p, s = p[-keep_p:], s[:keep_s]
    return p, s


# ---------------------------------------------------------------- rendering the MDLM steps
def mdlm_frames(p, s, ids, trace, w=4):
    """One frame per step: list of (text, kind) segments; kind in ctx/mask/new/done/spike."""
    T = tok()
    _, spikes = spike_steps(trace["step_entropy"], w)
    n = len(ids)
    ctx_pre = T.decode(p).split("\n")[-6:]          # a few lines of context each side
    ctx_suf = T.decode(s).split("\n")[:6]
    frames = []
    for step in range(-1, len(trace["step_entropy"])):
        segs = [("\n".join(ctx_pre), "ctx")]
        for i in range(n):
            c = trace["commit_step"][i]
            if c == -1 or c > step:
                segs.append(("▒▒", "mask"))
            else:
                kind = "spike" if c in spikes else ("new" if c == step else "done")
                segs.append((T.decode([ids[i]]), kind))
        segs.append(("\n".join(ctx_suf), "ctx"))
        frames.append((step, segs))
    return frames, spikes


COLORS = {"ctx": "#6b6b6b", "mask": "#b8b8b8", "done": "#1f1f1f", "new": "#00866b", "spike": "#d63b3b"}


def frames_html(frames):
    rows = []
    for step, segs in frames:
        body = "".join(
            f'<span style="color:{COLORS[k]};{"font-weight:700;" if k in ("new", "spike") else ""}">'
            f"{html.escape(t)}</span>" for t, k in segs[1:-1])
        label = "start" if step < 0 else f"step {step + 1}"
        rows.append(f'<tr><td style="color:#6b6b6b;padding-right:12px;white-space:nowrap">{label}</td>'
                    f'<td><pre style="margin:0;white-space:pre-wrap">{body}</pre></td></tr>')
    legend = ('<p style="font-size:13px">▒▒ still masked · <b style="color:#00866b">green</b> = '
              'committed this step · <b style="color:#d63b3b">red</b> = committed at an entropy-spike '
              'step · black = committed earlier</p>')
    return legend + '<table style="font-family:monospace;font-size:13px">' + "".join(rows) + "</table>"


def _font(size=18):
    from PIL import ImageFont
    for f in ["DejaVuSansMono.ttf", "/System/Library/Fonts/Menlo.ttc",
              "/System/Library/Fonts/Monaco.ttf", "/Library/Fonts/Courier New.ttf"]:
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            continue
    return ImageFont.load_default(size=size)


def frames_gif(frames, path):
    """Render each frame as an image (whole context, colored gap) and save an animated GIF."""
    from PIL import Image, ImageDraw
    font = _font(18)
    cw = font.getbbox("M")[2]
    lh = int(font.size * 1.45)
    pad = 24
    # layout size from the longest frame
    def lines_of(segs):
        text = "".join(t for t, _ in segs).replace("\t", "    ")
        return text.split("\n")
    max_cols = max(max(len(l) for l in lines_of(segs)) for _, segs in frames)
    max_rows = max(len(lines_of(segs)) for _, segs in frames)
    W, H = pad * 2 + cw * min(max_cols, 100), pad * 2 + lh * (max_rows + 1)
    images = []
    for step, segs in frames:
        im = Image.new("RGB", (W, H), "white")
        d = ImageDraw.Draw(im)
        x, y = pad, pad
        for text, kind in segs:
            text = text.replace("\t", "    ")
            for j, part in enumerate(text.split("\n")):
                if j > 0:
                    x, y = pad, y + lh
                if part:
                    if kind == "mask":
                        d.rectangle([x, y + 3, x + cw * len(part) - 2, y + lh - 6], fill="#e3e3e3")
                    else:
                        d.text((x, y), part, font=font, fill=COLORS[kind])
                    x += cw * len(part)
        label = "start: gap fully masked" if step < 0 else f"step {step + 1}"
        d.text((pad, H - lh), label, font=font, fill="#6b6b6b")
        images.append(im)
    images += [images[-1]] * 4                      # pause on the final frame
    images[0].save(path, save_all=True, append_images=images[1:], duration=450, loop=0)
    return path


# ---------------------------------------------------------------- one request
def fill(code, n, steps):
    n, steps = int(n), int(steps)
    p, s = split(code, n)
    T = tok()
    pre_txt, suf_txt = T.decode(p), T.decode(s)
    out = {}
    with torch.inference_mode():
        out["AR"] = infill_ar(model("AR"), p, s, n)[0]
        out["AR-FIM"] = infill_ar_fim_hybrid(model("AR-FIM"), p, s, n)[0]
        ids, passes, trace = infill_mdlm(model("MDLM"), p, s, n, steps=steps or None)
    out["MDLM"] = ids
    texts = {k: pre_txt + T.decode(v) + suf_txt for k, v in out.items()}
    frames, _ = mdlm_frames(p, s, ids, trace)
    gif = frames_gif(frames, os.path.join(tempfile.gettempdir(), "ftg_unmasking.gif"))
    return texts["AR"], texts["AR-FIM"], texts["MDLM"], frames_html(frames), gif


def ui():
    import gradio as gr
    with gr.Blocks(title="fill-the-gap") as demo:
        gr.Markdown(
            "# fill-the-gap\nThree ~14M-parameter code models trained from scratch on the same "
            "5M tokens of Python. Mark one gap with `<FILL>`.\n\n"
            "*Research toy, not a coding assistant: expect wrong answers.* All models are told the "
            "gap length in tokens (the same information MDLM gets from its mask tokens).")
        with gr.Row():
            code = gr.Code(value=EXAMPLE, language="python", label="Your code (one <FILL>)", lines=12)
            with gr.Column(scale=0, min_width=260):
                n = gr.Slider(1, 64, value=6, step=1, label="Gap length (tokens)")
                steps = gr.Slider(0, 64, value=0, step=1,
                                  label="MDLM steps (0 = one token per step)")
                go = gr.Button("Fill the gap", variant="primary")
        with gr.Row():
            a = gr.Code(language="python", label="AR (sees only the code before the gap)")
            b = gr.Code(language="python", label="AR-FIM (before + after, hybrid decoding)")
            c = gr.Code(language="python", label="MDLM (masked diffusion)")
        with gr.Row():
            steps_html = gr.HTML(label="MDLM unmasking, step by step")
            gif = gr.Image(label="Unmasking animation (GIF)", type="filepath")
        go.click(fill, [code, n, steps], [a, b, c, steps_html, gif])
    return demo


if __name__ == "__main__":
    ui().launch()