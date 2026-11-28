"""
Phase 4 check: do the decoders work?
Each model memorizes 8 functions from the infill set, then must fill their gaps.
(AR-FIM memorizes them in its <PRE> p <SUF> s <MID> m layout.)
A correct decoder recovers (almost) every gap; a buggy one (wrong FIM format, off-by-one,
wrong mask positions) scores near zero.   Run:  python tests/test_phase4.py   (~3 min CPU)
"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import torch
from tokenizers import Tokenizer
from ftg.model import Config, Transformer
from ftg.objectives import LOSSES, EOS, PRE, SUF, MID, ar_loss, fim_transform, fim_inverse
from ftg.decode import DECODERS
from ftg.evaluate import score

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tok = Tokenizer.from_file(os.path.join(ROOT, "data/tokenizer/tokenizer.json"))
items = [json.loads(l) for l in open(os.path.join(ROOT, "data/infill_test.jsonl"))]
items = [it for it in items if len(it["prefix_ids"] + it["middle_ids"] + it["suffix_ids"]) <= 120][:8]
rows = torch.full((len(items), 128), EOS)
for i, it in enumerate(items):
    ids = it["prefix_ids"] + it["middle_ids"] + it["suffix_ids"]
    rows[i, :len(ids)] = torch.tensor(ids)

# AR-FIM: random FIM cuts almost never hit the exact test cut in a short test, so we
# train directly on the test cuts in the training format <PRE> p <SUF> s <MID> m.
# First confirm fim_transform really produces that format (same token layout).
g = torch.Generator().manual_seed(0)
y = fim_transform(rows, rate=1.0, generator=g)
for a, b in zip(rows, y):
    r = b.tolist()
    assert r[0] == PRE and SUF in r and MID in r and fim_inverse(b) == a[:125].tolist()
psm = torch.full((len(items), 128), EOS)
for i, it in enumerate(items):
    ids = [PRE] + it["prefix_ids"] + [SUF] + it["suffix_ids"] + [MID] + it["middle_ids"]
    psm[i, :len(ids)] = torch.tensor(ids)

for obj, steps, lr in [("ar", 400, 3e-3), ("ar_fim", 400, 3e-3), ("mdlm", 2500, 1e-3)]:
    torch.manual_seed(0)
    m = Transformer(Config(seq_len=128, d_model=128, n_layers=2, n_heads=4, causal=obj != "mdlm"))
    opt = torch.optim.AdamW(m.parameters(), lr=lr)
    for s in range(steps):
        loss = ar_loss(m, psm) if obj == "ar_fim" else LOSSES[obj](m, rows)
        opt.zero_grad(); loss.backward()
        torch.nn.utils.clip_grad_norm_(m.parameters(), 1.0); opt.step()
    m.eval()
    ems = []
    for it in items:
        suffix = it["suffix_ids"]
        if obj == "mdlm":
            # A bidirectional model also reads what comes AFTER the gap. It memorized rows
            # padded with <EOS> to 128, so give it the same padding here.
            n_pad = 128 - len(it["prefix_ids"]) - len(it["middle_ids"]) - len(suffix)
            suffix = suffix + [EOS] * n_pad
        out = DECODERS[obj](m, it["prefix_ids"], suffix, len(it["middle_ids"]))
        ems.append(score(it, out[0], tok)["em"])
    print(f"{obj:7s} memorized-gap EM {sum(ems)}/{len(ems)}")
    assert sum(ems) >= 6, f"{obj} decoder looks broken"
print("decoders ok")