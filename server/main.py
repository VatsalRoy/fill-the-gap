"""
fill the gap: API + website server.

    uvicorn server.main:app --port 8000          (run from the repo root)

Endpoints
    GET  /api/health        which models are loaded
    POST /api/fill          run all three models on one gap
    GET  /api/count         how many people have filled a gap
    POST /api/count/hit     +1 (the website calls this once per browser)
    /                       the built React site (web/dist), if it exists

Checkpoints (environment variables, same defaults as app.py):
    FTG_AR     checkpoints/ar/epoch004.pt
    FTG_ARFIM  checkpoints/ar_fim/epoch004.pt
    FTG_MDLM   checkpoints/mdlm/epoch128.pt
    FTG_HF_REPO  optional, e.g. "VatsalRoy/fill-the-gap": missing checkpoints are downloaded
                 from this Hugging Face model repo (same relative paths).
    FTG_CORS_ORIGINS  websites allowed to call the API, e.g. "https://fill-the-gap.vercel.app"
"""
import os
import threading
from collections import OrderedDict
from typing import Optional

import torch
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool
from tokenizers import Tokenizer

from ftg.decode import infill_ar, infill_ar_fim_hybrid, infill_mdlm, load_model
from server.counter import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CKPTS = {
    "ar": os.environ.get("FTG_AR", "checkpoints/ar/epoch004.pt"),
    "fim": os.environ.get("FTG_ARFIM", "checkpoints/ar_fim/epoch004.pt"),
    "mdlm": os.environ.get("FTG_MDLM", "checkpoints/mdlm/epoch128.pt"),
}
MAX_CTX = 240          # prefix + gap + suffix must fit (the models were trained on 256 tokens)
MAX_GAP = 32

torch.set_num_threads(int(os.environ.get("FTG_THREADS", "2")))
tok = Tokenizer.from_file(os.path.join(ROOT, "data/tokenizer/tokenizer.json"))
models = {}
model_lock = threading.Lock()          # small CPU box: run one request at a time
cache = OrderedDict()                  # same puzzle + same speed -> same (greedy) answer
counter = Counter()


def _path(rel):
    p = rel if os.path.isabs(rel) else os.path.join(ROOT, rel)
    if os.path.exists(p):
        return p
    repo = os.environ.get("FTG_HF_REPO")
    if not repo:
        raise FileNotFoundError(f"{p} not found (set FTG_HF_REPO to download it)")
    from huggingface_hub import hf_hub_download
    return hf_hub_download(repo, rel)


def get_model(name):
    if name not in models:
        models[name] = load_model(_path(CKPTS[name]), "cpu")[0]
    return models[name]


class FillRequest(BaseModel):
    prefix: str = Field(..., max_length=4000)
    suffix: str = Field("", max_length=4000)
    gold: Optional[str] = Field(None, max_length=400)   # the hidden code, for the ready-made puzzles
    n: Optional[int] = Field(None, ge=1, le=MAX_GAP)    # gap length in tokens, for your own code
    steps: Optional[int] = Field(None, ge=1, le=MAX_GAP)  # MDLM steps; None = one token per step


def _same(a, b):
    return " ".join(a.split()) == " ".join(b.split())


def _fill(req: FillRequest):
    prefix, lead = req.prefix, ""
    # Byte-level BPE attaches a space to the NEXT word ("total =" + " sum"), so a trailing space
    # belongs to the gap. This matches how the code was tokenized during training.
    if prefix.endswith(" "):
        prefix, lead = prefix[:-1], " "
    if req.gold is not None:
        gap_ids = tok.encode(lead + req.gold).ids
        n = len(gap_ids)
        if n > MAX_GAP:
            raise HTTPException(400, "That gap is too long for these tiny models.")
    elif req.n:
        n = req.n
    else:
        raise HTTPException(400, "Send either gold or n.")

    p, s = tok.encode(prefix).ids, tok.encode(req.suffix).ids
    if not p:
        # gap at the very start of the code: the left-to-right models need at least one token to
        # start from, so give them a line break (what sits before most code in the training files)
        p = tok.encode("\n").ids
    room = MAX_CTX - n
    if len(p) + len(s) > room:                     # keep the code closest to the gap
        keep_s = min(len(s), room // 2)
        p, s = p[-(room - keep_s):], s[:keep_s]

    key = (tuple(p), tuple(s), n, req.steps)
    with model_lock:
        if key in cache:
            out = cache[key]
            cache.move_to_end(key)
        else:
            try:
                with torch.inference_mode():
                    ar = infill_ar(get_model("ar"), p, s, n)[0]
                    fim = infill_ar_fim_hybrid(get_model("fim"), p, s, n)[0]
                    md, passes, trace = infill_mdlm(get_model("mdlm"), p, s, n, steps=req.steps)
            except Exception as e:                 # an HTTPException keeps the CORS headers, a crash doesn't
                print("fill failed:", repr(e), flush=True)
                raise HTTPException(500, "The models could not fill this gap. Try moving <FILL> or changing the code.")
            out = (ar, fim, md, passes, trace["commit_step"])
            cache[key] = out
            if len(cache) > 256:
                cache.popitem(last=False)
    ar, fim, md, passes, commit = out

    def pieces(ids):
        parts = [tok.decode([i]) for i in ids]
        if lead and parts and parts[0].startswith(lead):
            parts[0] = parts[0][len(lead):]       # the page already shows that space
        return parts

    res = {"n": n, "steps": passes, "ar": pieces(ar), "fim": pieces(fim), "mdlm": pieces(md),
           "commit": commit, "ar_ok": None, "fim_ok": None, "mdlm_ok": None}
    if req.gold is not None:
        for k in ("ar", "fim", "mdlm"):
            res[k + "_ok"] = _same("".join(res[k]), req.gold)
    return res


app = FastAPI(title="fill the gap")

# The website may live on another domain (e.g. Vercel) and call this API from the browser.
# FTG_CORS_ORIGINS = comma-separated list, e.g. "https://fill-the-gap.vercel.app"
ORIGINS = [o.strip() for o in os.environ.get("FTG_CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])


@app.get("/api/health")
def health():
    return {"ok": True, "loaded": sorted(models), "counter": counter.backend}


@app.post("/api/fill")
async def fill(req: FillRequest):
    try:
        return await run_in_threadpool(_fill, req)
    except FileNotFoundError as e:
        raise HTTPException(503, f"Model checkpoint missing: {e}")


@app.get("/api/count")
def count():
    return {"count": counter.get()}


@app.post("/api/count/hit")
def hit():
    return {"count": counter.incr()}


# ---- the website (after `npm run build` in web/)
DIST = os.path.join(ROOT, "web", "dist")
if os.path.isdir(DIST):
    app.mount("/assets", StaticFiles(directory=os.path.join(DIST, "assets")), name="assets")

    @app.get("/{path:path}")
    def site(path: str):
        f = os.path.join(DIST, path)
        if path and os.path.isfile(f) and os.path.realpath(f).startswith(os.path.realpath(DIST)):
            return FileResponse(f)
        return FileResponse(os.path.join(DIST, "index.html"))


@app.on_event("startup")
def warm_up():
    # load the models in the background so the first visitor doesn't wait
    def load():
        for name in CKPTS:
            try:
                get_model(name)
            except Exception as e:  # noqa: BLE001
                print("could not load", name, "->", e)
    threading.Thread(target=load, daemon=True).start()