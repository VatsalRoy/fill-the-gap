"""
Decoders: how each model fills a gap.

All three models are told the TRUE length of the gap (n = len(middle_ids)) and generate
exactly n tokens. That is the same information MDLM gets from its n mask tokens, so the
comparison is fair. (None of the models was trained to decide where a gap ends.)

  AR       : sees only the prefix, writes n tokens left to right (greedy).
  AR-FIM   : sees  <PRE> prefix <SUF> suffix <MID>  and writes n tokens (greedy).
  MDLM     : sees  prefix [MASK]*n suffix  and unmasks over S steps; at each step it
             commits the k most confident positions (k = remaining / steps left).
             Logs the entropy trace needed for the spike study (Phase 5).
"""
import math
import torch
import torch.nn.functional as F

from ftg.model import Config, Transformer
from ftg.objectives import MASK, PRE, SUF, MID, mdlm_logits


def load_model(path, device="cpu"):
    ck = torch.load(path, map_location=device)
    cfg = Config(**ck["config"])
    model = Transformer(cfg).to(device).eval()
    model.load_state_dict(ck["model"])
    return model, cfg


@torch.inference_mode()
def greedy(model, context, n, device="cpu"):
    """Append n tokens to `context` one at a time. Returns (tokens, forward_passes)."""
    x = torch.tensor([context], device=device)
    out = []
    for _ in range(n):
        nxt = model(x)[0, -1].argmax().item()
        out.append(nxt)
        x = torch.cat([x, torch.tensor([[nxt]], device=device)], dim=1)
    return out, n


def infill_ar(model, prefix, suffix, n, device="cpu"):
    return greedy(model, prefix, n, device)                      # suffix is ignored


def infill_ar_fim(model, prefix, suffix, n, device="cpu"):
    return greedy(model, [PRE] + prefix + [SUF] + suffix + [MID], n, device)

def infill_ar_spm(model, prefix, suffix, n, device="cpu"):
    """SPM layout: <PRE> <SUF> suffix <MID> prefix -> the gap continues the prefix directly."""
    return greedy(model, [PRE, SUF] + suffix + [MID] + prefix, n, device)

def infill_ar_fim_hybrid(model, prefix, suffix, n, device="cpu"):
    """
    AR-FIM with a plain-mode first token. Diagnosis (ftg/diagnose_fim.py, Check 3) showed
    AR-FIM uses the suffix well for the rest of the gap but almost never gets the FIRST
    token right in FIM mode (it must look back across the whole suffix to where the prefix
    ended). So: token 1 from prefix-only mode, tokens 2..n in FIM mode. Same model, same
    number of forward passes; only the decoding changes. Report it as a separate row.
    """
    first, _ = greedy(model, prefix, 1, device)
    if n == 1:
        return first, 1
    rest, _ = greedy(model, [PRE] + prefix + [SUF] + suffix + [MID] + first, n - 1, device)
    return first + rest, n

@torch.inference_mode()
def infill_mdlm(model, prefix, suffix, n, steps=None, device="cpu", x_init=None, todo=None):
    """
    Confidence-based unmasking.
      steps  : number of denoising steps S (default: n, i.e. one token per step)
      x_init / todo : used by the spike re-mask fix (Phase 5) to restart from a
                      partially filled sequence; normally leave as None.
    Returns (tokens, forward_passes, trace) where trace has
      step_entropy[t]   mean entropy (nats) over positions still masked at step t
      commit_step[i]    step at which middle position i was committed
      token_entropy[i]  entropy of position i at the moment it was committed
      token_conf[i]     probability of the chosen token at commit time
    """
    a = len(prefix)
    if x_init is None:
        x = torch.tensor([prefix + [MASK] * n + suffix], device=device)
    else:
        x = x_init.clone()
    masked = (x[0, a:a + n] == MASK) if todo is None else todo.clone()
    S = min(steps or n, int(masked.sum()))
    trace = {"step_entropy": [], "commit_step": [-1] * n,
             "token_entropy": [0.0] * n, "token_conf": [0.0] * n}
    for t in range(S):
        remaining = int(masked.sum())
        if remaining == 0:
            break
        logits = mdlm_logits(model, x)[0, a:a + n].float()
        p = F.softmax(logits, -1)
        # entr(p) = -p*log(p), defined as 0 when p = 0 (the banned <MASK> token has p = 0;
        # the naive formula gives 0 * -inf = nan there).
        ent = torch.special.entr(p).sum(-1)                         # per-position entropy
        conf, tok = p.max(-1)
        trace["step_entropy"].append(ent[masked].mean().item())
        k = math.ceil(remaining / (S - t))                          # spread evenly
        conf = torch.where(masked, conf, torch.full_like(conf, -1.0))
        pick = conf.topk(k).indices
        for i in pick.tolist():
            x[0, a + i] = tok[i]
            trace["commit_step"][i] = t
            trace["token_entropy"][i] = ent[i].item()
            trace["token_conf"][i] = conf[i].item()
        masked[pick] = False
    return x[0, a:a + n].tolist(), len(trace["step_entropy"]), trace


DECODERS = {"ar": infill_ar, "ar_fim": infill_ar_fim, "ar_fim_hybrid": infill_ar_fim_hybrid,
            "ar_spm": infill_ar_spm, "mdlm": infill_mdlm}