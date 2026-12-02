---
license: mit
language:
- code
tags:
- code
- python
- infilling
- fill-in-the-middle
- masked-diffusion
- mdlm
- research
datasets:
- codeparrot/codeparrot-clean-valid
library_name: pytorch
pipeline_tag: text-generation
---

<p align="center">
  <a href="https://fill-the-gap-roan.vercel.app"><img src="https://huggingface.co/vatsal-roy-29/fill-the-gap/resolve/main/assets/banner.png" alt="fill the gap: can an AI fill the gap in your code?" width="100%"></a>
</p>

<p align="center">
  <a href="https://fill-the-gap-roan.vercel.app"><b>▶ Live demo</b></a> ·
  <a href="https://github.com/VatsalRoy/fill-the-gap"><b>Code on GitHub</b></a> ·
  <a href="https://github.com/VatsalRoy/fill-the-gap/blob/main/paper/fill_the_gap.pdf"><b>📄 Research paper (PDF)</b></a>
</p>

# fill the gap: three tiny code-infilling models

Three **~14M-parameter Transformers**, trained **from scratch** on the same ~5M tokens of Python. They differ only in *how* they learn to write, so they can be compared fairly on one task: **filling a hidden gap in the middle of real code.**

<p align="center"><img src="https://huggingface.co/vatsal-roy-29/fill-the-gap/resolve/main/assets/objectives.png" alt="How each model is trained: AR predicts the next token; FIM cuts and reorders the code, then predicts; MDLM hides a random fraction of tokens and guesses them all." width="100%"></p>

| file in this repo | method | writes like | how it fills a gap |
|---|---|---|---|
| `checkpoints/ar/epoch004.pt` | **AR**: next-token prediction | ChatGPT | left to right, sees only the code *before* the gap |
| `checkpoints/ar_fim/epoch004.pt` | **AR-FIM**: fill-in-the-middle (PSM) | GitHub Copilot | left to right, after the code *after* the gap is moved in front |
| `checkpoints/mdlm/epoch128.pt` | **MDLM**: masked diffusion | Gemini Diffusion | sees both sides, fills the most confident blanks first, several per step |

Each file is that method's **best checkpoint** by validation loss. AR and AR-FIM peak at epoch 4 and then start memorizing; MDLM was still improving at epoch 128.

> ⚠️ **Research models, not coding assistants.** They are tiny, Python-only, and most of their answers are wrong. They share a *method* with the products named above, not their quality.

## Results on 600 held-out gaps

<p align="center"><img src="https://huggingface.co/vatsal-roy-29/fill-the-gap/resolve/main/assets/forest.png" alt="Diffusion's lead in exact match with 95% bootstrap ranges, all well above zero." width="100%"></p>

| model | exact match | parses as Python | edit similarity |
|---|---|---|---|
| **MDLM** | **8.7%** | **69.7%** | **0.448** |
| AR | 3.7% | 30.7% | 0.353 |
| AR-FIM (hybrid decoder) | 3.3% | 26.2% | 0.344 |

- The gaps are 200 single lines, 200 expressions and 200 blocks of 2–5 lines, from repositories none of the models saw in training.
- MDLM's lead is significant in a paired bootstrap (+5.0 points over AR, 95% CI +3.0 to +7.0).
- It held against two improved baselines: AR with dropout reached 4.3%, and AR-FIM trained on the SPM layout reached 3.8%.
- **It held across 3 training seeds per model:** MDLM 8.7% ± 0.3, AR 3.4% ± 0.3, AR-FIM 3.0% ± 0.3 exact match. MDLM's worst seed (8.3%) beats the others' best (3.7%). The files here are the seed-0 runs.
- Every model is told the gap length.

**Why the epochs differ:** on this small dataset, AR and AR-FIM reach their best validation loss after 4 passes and then start memorizing (AR: 4.12 → 8.25 bits/token by epoch 128). MDLM sees each snippet with a different random mask every pass and was still improving at epoch 128 (4.54).

<p align="center"><img src="https://huggingface.co/vatsal-roy-29/fill-the-gap/resolve/main/assets/memorize.png" alt="Why diffusion memorizes less: AR sees an identical snippet every pass; MDLM sees a different random mask each pass." width="100%"></p>

## How to use

The checkpoints use the model and decoders from the GitHub repo:

```bash
git clone https://github.com/VatsalRoy/fill-the-gap && cd fill-the-gap
python -m pip install torch tokenizers huggingface_hub
```

```python
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer
from ftg.decode import load_model, infill_mdlm

tok = Tokenizer.from_file("data/tokenizer/tokenizer.json")
model = load_model(hf_hub_download("vatsal-roy-29/fill-the-gap", "checkpoints/mdlm/epoch128.pt"), "cpu")[0]

prefix = "def __init__(self, val, id_type, book):\n   "
suffix = "\n    self.type = id_type\n    self.book = book"
n = 5                                    # gap length in tokens
ids, steps, trace = infill_mdlm(model, tok.encode(prefix).ids, tok.encode(suffix).ids, n)
print(tok.decode(ids))                   # -> " self.val = val"
```

- **AR:** use `infill_ar` with `checkpoints/ar/epoch004.pt`.
- **AR-FIM:** use `infill_ar_fim_hybrid` with `checkpoints/ar_fim/epoch004.pt`. It writes the first token in plain left-to-right mode and the rest in FIM mode.
- **Faster MDLM:** `infill_mdlm(..., steps=4)` fills the gap in at most 4 steps (8.2% exact match instead of 8.7%).

## Training details

| | |
|---|---|
| data | `codeparrot/codeparrot-clean-valid`: `.py` files under 50 KB, exact-deduplicated, split **by repository** into train / val / test; ~5M training tokens in 256-token windows |
| tokenizer | 8,000-token byte-level BPE, trained on the training split only (`data/tokenizer/tokenizer.json` in the GitHub repo) |
| model | d_model 384, 6 layers, 6 heads (~14M parameters); causal attention for AR / AR-FIM, bidirectional for MDLM |
| objectives | **AR:** next-token prediction · **AR-FIM:** the same, with 50% of rows in PSM layout · **MDLM:** masked diffusion with the 1/t-weighted ELBO (SUBS parameterization) |
| optimization | AdamW (β = 0.9, 0.95), lr 1e-3 constant after warmup, batch 64, weight decay 0.1 |
| compute | one Kaggle T4 per run: ~5 min to epoch 4 for AR/FIM, ~2.5 h for MDLM's 128 epochs |

## Limitations

- **Tiny, Python-only models trained on 5M tokens.** Results may not hold for bigger models, more data or other languages.
- **Every model is told the true gap length,** which a real autocomplete tool would not know.
- **MDLM's bits per token is an upper bound** (ELBO); infilling accuracy is exact for all three.
- **Trained on public GitHub code,** which may contain bugs, insecure patterns or licensed snippets. Don't use the outputs as-is.

## Paper

Full details (design, all experiments, bootstrap intervals, the FIM first-token analysis and limitations) are in the paper: **[Fill the Gap (IEEE format, PDF)](https://github.com/VatsalRoy/fill-the-gap/blob/main/paper/fill_the_gap.pdf)**.

## Citation

```bibtex
@misc{roy2026fillthegap,
  title  = {Fill the Gap: A Controlled Comparison of Autoregressive, Fill-in-the-Middle,
            and Masked Diffusion Language Models for Code Infilling Under Data Constraints},
  author = {Roy, Vatsal},
  year   = {2026},
  howpublished = {\url{https://github.com/VatsalRoy/fill-the-gap}},
  note   = {Code, checkpoints and demo: https://fill-the-gap-roan.vercel.app}
}
```

## References

- Sahoo et al., 2024. *Simple and Effective Masked Diffusion Language Models.*
- Bavarian et al., 2022. *Efficient Training of Language Models to Fill in the Middle.*

<p align="center"><a href="https://fill-the-gap-roan.vercel.app"><img src="https://huggingface.co/vatsal-roy-29/fill-the-gap/resolve/main/assets/footer.png" alt="Your turn. Hide some code. See who fills it." width="100%"></a></p>