<p align="center">
  <a href="https://fill-the-gap-roan.vercel.app"><img src="docs/assets/banner.svg" alt="fill the gap: can an AI fill the gap in your code?" width="100%"></a>
</p>

<p align="center">
  <a href="https://fill-the-gap-roan.vercel.app"><img alt="Live demo" src="https://img.shields.io/badge/live%20demo-try%20it-7AC74F?style=for-the-badge&labelColor=05080C"></a>
  <a href="https://huggingface.co/vatsal-roy-29/fill-the-gap"><img alt="Model weights" src="https://img.shields.io/badge/weights-hugging%20face-2DE1FC?style=for-the-badge&labelColor=05080C"></a>
  <a href="paper/fill_the_gap.pdf"><img alt="Research paper" src="https://img.shields.io/badge/paper-IEEE%20PDF-F5C542?style=for-the-badge&labelColor=05080C"></a>
  <a href="notes.md"><img alt="Lab notebook" src="https://img.shields.io/badge/lab%20notebook-notes.md-EF476F?style=for-the-badge&labelColor=05080C"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-CBEEF3?style=for-the-badge&labelColor=05080C"></a>
</p>

> **In one sentence:** I trained three small code models from scratch, the way ChatGPT, GitHub Copilot and Gemini Diffusion learn to write, on identical data, and the diffusion model filled **about twice as many hidden gaps exactly right** (8.7% vs 3.7–4.3%), while the other two started memorizing after just 4 passes over the data.

The [live demo](https://fill-the-gap-roan.vercel.app) lets you race the three models. This page explains **how the experiment works, why it's fair, and what the results do and don't mean.**

> 📄 **Prefer the formal version?** The full write-up is a research paper in IEEE conference format, with the method, every experiment, statistics and references: **[read the paper (PDF)](paper/fill_the_gap.pdf)** · [LaTeX source](paper/fill_the_gap.tex).

**Contents**
1. [The question](#1-the-question)
2. [Three ways to learn to write code](#2-three-ways-to-learn-to-write-code)
3. [The data](#3-the-data)
4. [The test: 600 hidden gaps](#4-the-test-600-hidden-gaps)
5. [How each model fills a gap](#5-how-each-model-fills-a-gap)
6. [Results](#6-results)
7. [Why the difference?](#7-why-the-difference)
8. [How sure are we?](#8-how-sure-are-we)
9. [What this can and can't tell you](#9-what-this-can-and-cant-tell-you)
10. [Glossary](#10-glossary)
11. [Reproduce it](#11-reproduce-it)
12. [Paper and citation](#12-paper-and-citation)

---

## 1. The question

Most coding isn't writing from top to bottom. You go back into a function and change the middle: a condition, an argument, a missing line. An AI that helps with that needs to **fill a gap**, using the code before it *and* after it.

Today's popular language models learn to write in different ways, and those ways should matter for this task:

- **ChatGPT-style models** write strictly left to right. They never see what comes after the gap.
- **Copilot-style models** use a training trick to see the end before writing the middle.
- **Diffusion models** (like Gemini Diffusion) see everything at once and can fill the gap in any order.

The products differ in size, data and many other choices, so comparing *them* says little about the methods. Here **only the method changes**: same model size, same data, same budget, same test.

## 2. Three ways to learn to write code

<p align="center"><img src="docs/assets/objectives.svg" alt="Diagram: one training example (total = sum(values)) used three ways. AR predicts each next token. FIM cuts the code into before/middle/after, reorders it with PRE/SUF/MID markers, then predicts next tokens. MDLM hides a random fraction of tokens and guesses all of them at once." width="100%"></p>

A model reads code as **tokens**: small pieces such as `total`, `=`, `sum`, `(`. All three models share the same network; the only difference is *the question each one is trained to answer* about a piece of code.

**ChatGPT-style: autoregressive (AR).** For every position, predict the next token. Repeat this over millions of positions and you get a model that can continue any text. It's simple and powerful, but it only ever looks **left**: when it fills a gap, the code after the gap is invisible to it.

**Copilot-style: fill-in-the-middle (FIM)** ([Bavarian et al., 2022](https://arxiv.org/abs/2207.14255)). Take the same next-token model, but for half of the training rows, cut the code into *before / middle / after* and reorder it: `<PRE> before <SUF> after <MID> middle`. The model is still predicting the next token, but by the time it reaches the middle it has already read the end. That's how code assistants complete code in the middle of a file. The trade-off: the start of the middle now sits far from the code it continues, which turned out to matter a lot for a small model.

**Diffusion: masked diffusion language model (MDLM)** ([Sahoo et al., 2024](https://arxiv.org/abs/2406.07524)). Pick a random fraction *t* between 0 and 1, hide that fraction of the tokens, and guess *all* the hidden ones at once, using everything around them. Each training row gets a fresh *t* and a fresh random mask. Lightly-masked rows count more in the loss (weight 1/*t*), which makes the training objective a proper bound on the model's likelihood. A gap in code is simply a run of hidden tokens: **exactly the situation this model trains on.**

## 3. The data

<p align="center"><img src="docs/assets/pipeline.svg" alt="Diagram: the data pipeline: download, filter, deduplicate, split by repository (train 90%, val 5%, test 5%), train an 8k BPE tokenizer on train only, cut 256-token windows (~5M training tokens)." width="100%"></p>

The pipeline lives in [`data/prepare.py`](data/prepare.py). Two decisions matter most:

- **Split by repository, not by file.** Files in the same project share names, helpers and style. If one file of a project were in training and another in the test, the test would be partly memorization. Splitting whole projects means every test function comes from code the models have truly never seen.
- **Small on purpose.** ~5M training tokens and ~14M-parameter models fit on a free Kaggle GPU, so anyone can re-run everything. It also creates the situation this project ends up being about: **a small dataset read many times over.**

## 4. The test: 600 hidden gaps

<p align="center"><img src="docs/assets/testset.svg" alt="Diagram: an example function with the three gap types highlighted: an expression (sum(values)), a full line (count = len(values)), and a block of 2–5 lines." width="100%"></p>

[`data/build_infill.py`](data/build_infill.py) takes functions from the held-out projects and hides one part of each: **200 expressions, 200 single lines and 200 blocks of 2–5 lines.** A detail that turned out to matter: the cut is made **between tokens**, not between characters. Cutting the text first can create token pieces that never occur in normal code, such as a newline separated from its indentation, and that unfairly hurts some models more than others.

**How an answer is scored:**

| score | question it answers | strictness |
|---|---|---|
| **exact match** | Is it the original code (ignoring spacing)? | strict: the headline number |
| **parses** | Is the whole function, with the gap filled, valid Python? | lenient: "at least nothing is broken" |
| **edit similarity** | How close is it to the original, from 0 to 1? | partial credit |

Every model is told **how many tokens** the gap holds. The diffusion model needs this (it fills a fixed number of blanks), so the others get it too.

## 5. How each model fills a gap

<p align="center"><img src="docs/assets/decoding.svg" alt="Diagram: AR and FIM fill sum(values) one token per step, left to right, in 4 steps. MDLM guesses every blank each step and keeps the most confident: brackets first, then values, then sum, in 3 steps." width="100%"></p>

At test time all three models are **greedy**: they always pick their most likely answer, so the results are repeatable.

- **AR and FIM** write one token per step, left to right. Each token is final, and the first one, often the hardest, must be chosen before anything after it is known.
- **MDLM** guesses *every* blank at each step but only **keeps the ones it's most confident about**, then repeats with those filled in ([`ftg/decode.py`](ftg/decode.py)). A setting caps the number of steps, which trades accuracy for speed (see [Finding 3](#finding-3-diffusion-can-trade-a-little-accuracy-for-far-fewer-steps)).

One fix along the way: the FIM model almost never got the *first* token right in its middle-filling mode. The version reported here writes that first token in plain left-to-right mode and the rest in FIM mode (`infill_ar_fim_hybrid`). It's the same model with the same number of steps, and it's a fairer baseline.

## 6. Results

Each model is evaluated at its **own best point**, chosen on the validation set: epoch 4 for AR and FIM, epoch 128 for MDLM.

### Finding 1: the left-to-right models start memorizing after 4 passes

Error on validation code the models never trained on, in bits per token (lower is better):

| passes over the data (epoch) | 1 | 4 | 16 | 64 | 128 |
|---|---|---|---|---|---|
| ChatGPT-style (AR) | 6.18 | **4.12** | 5.28 | 7.77 | 8.25 |
| Copilot-style (FIM) | 6.19 | **4.11** | 5.00 | 7.16 | 7.62 |
| Diffusion (MDLM) | 7.90 | 6.55 | 5.44 | 4.63 | **4.54** |
| 5-gram counting baseline | 6.69 | | | | |

AR and FIM are best after **4** passes. From then on they fit the training files better and new code worse, and by epoch 64 they are worse than a simple n-gram counter. MDLM learns more slowly but is **still improving at 128**. (Its number is an upper bound, so its true error is, if anything, lower.)

### Finding 2: about twice as many gaps filled exactly right

| model | all 600 | lines | expressions | blocks | parses | edit sim. |
|---|---|---|---|---|---|---|
| **Diffusion (MDLM)** | **8.7%** | **13.5%** | **12.5%** | 0% | **69.7%** | **0.448** |
| ChatGPT-style (AR) | 3.7% | 5.5% | 5.5% | 0% | 30.7% | 0.353 |
| Copilot-style (FIM) | 3.3% | 4.0% | 6.0% | 0% | 26.2% | 0.344 |

The diffusion model leads on lines and expressions and leaves **valid Python more than twice as often**. Seeing the code after the gap keeps brackets, indentation and variable names consistent. **No model got a multi-line block exactly right**: at this size, five lines in a row is too much.

The absolute numbers are low. That's expected for models this small, trained on this little data. What matters is the gap between methods trained identically.

**An example from the test set** (real outputs; the gap is line 2):

```python
def __init__(self, val, id_type, book):
    ▒▒▒▒▒▒▒▒▒▒▒▒▒▒            # hidden: self.val = val
    self.type = id_type
    self.book = book
```

| model | answer | |
|---|---|---|
| ChatGPT-style | `"""` + newline + `Sets the` | ✗ starts a docstring |
| Copilot-style | `"""` + newline + `if id_` | ✗ starts a docstring |
| Diffusion | `self.val = val` | ✓ follows the pattern *below* the gap |

### Finding 3: diffusion can trade a little accuracy for far fewer steps

| MDLM steps per gap | exact match | parses |
|---|---|---|
| one token per step (~19 on average) | 8.7% | 70% |
| up to 8 | 8.7% | 57% |
| up to 4 | 8.2% | 46% |
| up to 2 | 7.5% | 36% |
| 1 (everything at once) | 6.3% | 26% |
| *ChatGPT-style, ~19 steps, for reference* | *3.7%* | *31%* |

With **4 steps** the diffusion model keeps almost all of its accuracy. Even with **one step**, filling the whole gap at once, it beats the ChatGPT-style model. One caveat: **steps aren't seconds.** My AR decoder doesn't use a KV cache, the standard trick that makes each left-to-right step much cheaper, so step counts overstate the real speed gap.

## 7. Why the difference?

<p align="center"><img src="docs/assets/memorize.svg" alt="Diagram: across three passes, AR sees the identical snippet every time, while MDLM sees it with a different random set of tokens hidden each pass." width="100%"></p>

**Memorization.** An AR model sees each training file the same way on every pass, so with a small dataset it can simply memorize it. The diffusion model sees each file with a different random set of tokens hidden on every pass, so each pass is a new puzzle. That works like free data augmentation. This is a likely explanation that fits the curves in Finding 1, not something this project proves.

**Seeing both sides.** In the example above, the strongest clue (`self.type = id_type`, `self.book = book`) is *below* the gap. AR can't see it. FIM can, but in its reordered layout the middle starts far from the code it continues, and this small model struggled with that first token. Diffusion sees the clue in its natural place.

**Filling in any order.** Diffusion can commit the easy tokens first and decide the hard ones last, with more context. AR must commit to the hardest token first.

### Could the other two be fixed?

A fair question is whether the baselines were just set up badly. I tried the most obvious fix for each:

| fix | what it targets | effect |
|---|---|---|
| **dropout 0.1** on ChatGPT-style | memorization | best epoch 4 → 8, error at epoch 64 7.77 → 4.83; exact match 3.7% → **4.3%** |
| **SPM layout** for Copilot-style: `<PRE><SUF> after <MID> before + middle` | its trouble starting the middle | exact match 3.3% → **3.8%** |

Both helped a little. Neither came close to diffusion's 8.7%.

### Does it hold across training runs?

Training involves randomness: the starting weights and the order the data is shown. One lucky run could explain a result, so I trained **every model three times** with different random seeds (`notebooks/phase6b_seeds.ipynb`, summarized by `python -m ftg.seeds`):

| model | exact match (3 seeds) | per seed | parses | edit sim. | best val. error |
|---|---|---|---|---|---|
| **Diffusion (MDLM)** | **8.7% ± 0.3** | 8.7 · 9.0 · 8.3 | **72.1% ± 2.1** | **0.451** | 4.54 (epoch 128) |
| ChatGPT-style (AR) | 3.4% ± 0.3 | 3.7 · 3.5 · 3.2 | 33.4% ± 2.5 | 0.358 | 4.12 (epoch 4) |
| Copilot-style (FIM) | 3.0% ± 0.3 | 3.3 · 3.0 · 2.7 | 24.5% ± 2.3 | 0.343 | 4.11 (epoch 4) |

(± is the standard deviation across seeds.)

- **Diffusion's worst seed (8.3%) beats the other models' best seed (3.7%) by more than 2×.**
- **The memorization pattern repeats every time:** each AR and FIM run peaks at epoch 4; each diffusion run is still improving at epoch 128.
- All four new paired comparisons are significant on their own (diffusion's lead: +5.2 to +6.0 points).

If anything, seed 0, which the rest of this page uses, was the *best* run for AR and FIM, so the headline "about twice as good" is conservative: averaged over seeds it is 2.6× AR and 2.9× FIM.

### A published result that did *not* hold here

A recent paper reports that sudden **spikes in a diffusion model's uncertainty** during decoding predict its mistakes. In this small model they didn't; simply knowing *how long the gap is* predicted failures better. See [`ftg/spikes.py`](ftg/spikes.py) and `results/spikes_summary.json`.

## 8. How sure are we?

<p align="center"><img src="docs/assets/forest.svg" alt="Chart: diffusion's lead in exact match with 95% ranges: +5.0 vs AR, +5.3 vs FIM, +4.3 vs AR with dropout, +4.8 vs FIM with SPM, all well above zero; the dropout gain over AR, +0.7, crosses zero." width="100%"></p>

600 gaps is a modest sample, so any difference could partly be luck. A **paired bootstrap** ([`ftg/compare.py`](ftg/compare.py)) checks this:

1. Draw 600 gaps at random, with replacement, from the 600.
2. Score both models on that same draw and record the difference.
3. Repeat 10,000 times and look at the middle 95% of the differences.

If that range stays above zero, luck is a very unlikely explanation. **Every diffusion comparison stays well above zero**; the best baseline is still 2.3–6.3 points behind. The dropout gain over plain AR (+0.7) does cross zero, so that improvement could be luck.

The bootstrap covers luck in *which test gaps* were drawn. Luck in *training* is covered by the three-seed repeat [above](#does-it-hold-across-training-runs): the result held in every run.

## 9. What this can and can't tell you

| ✅ it shows | ❌ it doesn't show |
|---|---|
| Under identical conditions, masked diffusion filled hidden code about twice as often as AR and FIM, including improved versions of both | that ChatGPT, Copilot or Gemini Diffusion themselves would rank the same way |
| On a small, repeated dataset, AR and FIM begin memorizing after ~4 passes while diffusion keeps improving | that diffusion is faster in real seconds, not just in steps |
| The lead survives a paired bootstrap and three independent training runs per model | that it holds for bigger models, more data or other languages |

<details>
<summary><b>Are these ChatGPT, Copilot or Gemini Diffusion?</b></summary>
<br>No. They're ~14M-parameter models trained only on Python, thousands of times smaller than those products, and most of their answers are wrong. They share a <i>training method</i> with them, not their quality.
</details>

<details>
<summary><b>Isn't knowing the gap length an unfair hint?</b></summary>
<br>It's a hint, but every model gets it, so the comparison stays fair. A real autocomplete tool wouldn't know the length, so absolute numbers would be lower in practice.
</details>

<details>
<summary><b>Is the diffusion model's error number comparable?</b></summary>
<br>Its bits per token is an upper bound (the ELBO); AR's is exact. That puts diffusion at a slight <i>disadvantage</i> in Finding 1. The gap-filling scores are exact for all three.
</details>

<details>
<summary><b>Would more data change the result?</b></summary>
<br>Possibly. With far more data, AR and FIM would memorize less and could close some of the gap. This project deliberately studies the small-data case.
</details>

## 10. Glossary

<details>
<summary>Open the glossary</summary>
<br>

| term | meaning |
|---|---|
| **token** | a small piece of text the model reads and writes. `sum(values)` is 4 tokens |
| **epoch / pass** | one full read-through of the training data |
| **overfitting / memorizing** | getting better on the training data while getting worse on new data |
| **bits per token** | how surprised the model is by real code it hasn't seen; lower is better |
| **ELBO** | the quantity diffusion models train on; an upper bound on bits per token |
| **greedy decoding** | always choosing the single most likely token |
| **PSM / SPM** | two orders for fill-in-the-middle training: Prefix-Suffix-Middle and Suffix-Prefix-Middle |
| **KV cache** | an optimization that makes each step of a left-to-right model cheaper |
| **dropout** | randomly switching off parts of the network during training, to discourage memorizing |
| **paired bootstrap** | resampling the same test items to see whether a difference could be luck |

</details>

## 11. Reproduce it

Everything runs on a free Kaggle T4 GPU (MDLM's 128 epochs take about 2.5 hours; AR and FIM peak within 5 minutes).

```bash
python -m venv .venv && source .venv/bin/activate
python -m pip install torch tokenizers datasets numpy matplotlib

python data/prepare.py                 # download, filter, dedupe, split by repo, tokenizer, windows
python data/build_infill.py            # the 600 test gaps

python -m ftg.train --objective ar     --epochs 16  --out checkpoints/ar
python -m ftg.train --objective ar_fim --epochs 16  --out checkpoints/ar_fim
python -m ftg.train --objective mdlm   --epochs 128 --out checkpoints/mdlm

python -m ftg.evaluate infill --ckpt checkpoints/ar/epoch004.pt     --name ar_e004
python -m ftg.evaluate infill --ckpt checkpoints/ar_fim/epoch004.pt --objective ar_fim_hybrid --name ar_fim_hybrid_e004
python -m ftg.evaluate infill --ckpt checkpoints/mdlm/epoch128.pt   --name mdlm_e128
python -m ftg.compare --a mdlm_e128 --b ar_e004 ar_fim_hybrid_e004
```

Trained weights: [huggingface.co/vatsal-roy-29/fill-the-gap](https://huggingface.co/vatsal-roy-29/fill-the-gap). The full lab notebook, including everything that went wrong, is in [`notes.md`](notes.md).

<details>
<summary><b>Run the website locally</b></summary>
<br>

```bash
python -m pip install fastapi "uvicorn[standard]" huggingface_hub
python -m uvicorn server.main:app --reload --port 8000     # the three models
cd web && npm install && npm run dev                        # http://localhost:5173
```

- **Frontend:** React + Vite (`web/`), deployed on Vercel.
- **API:** FastAPI (`server/`), deployed on Google Cloud Run from the `Dockerfile`.
- **Visitor counter:** a single number in Upstash Redis; no cookies, no IP addresses, no code is stored.

</details>

<details>
<summary><b>What's where</b></summary>
<br>

```
data/        prepare.py · build_infill.py · tokenizer/
ftg/         model · objectives · train · decode · evaluate · compare · seeds · spikes · diagnose_fim
baselines/   5-gram Kneser-Ney (a non-neural reference point)
results/     training logs, summaries and plots
server/      FastAPI API · visitor counter · demo-puzzle picker
web/         the website (React + Vite)
docs/        the README diagrams (python docs/make_assets.py)
notebooks/   Kaggle notebooks
notes.md     the full lab notebook
```

</details>

## 12. Paper and citation

The research paper covers everything on this page in more depth: the experimental design, all results with confidence intervals, the FIM first-token analysis, the uncertainty-spike replication, limitations and related work.

- **PDF:** [paper/fill_the_gap.pdf](paper/fill_the_gap.pdf)
- **LaTeX source** (IEEE `IEEEtran` class, compiles as-is on Overleaf): [paper/fill_the_gap.tex](paper/fill_the_gap.tex)

If you use this code, data split or checkpoints, please cite:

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

<p align="center"><a href="https://fill-the-gap-roan.vercel.app"><img src="docs/assets/footer.svg" alt="Your turn. Hide some code. See who fills it." width="100%"></a></p>

<p align="center">Built by <a href="https://vatsal-roy-portfolio.vercel.app">Vatsal Roy</a> · MIT license · references: <a href="https://arxiv.org/abs/2406.07524">MDLM</a>, <a href="https://arxiv.org/abs/2207.14255">FIM</a>, <a href="https://huggingface.co/datasets/codeparrot/codeparrot-clean-valid">codeparrot</a></p>