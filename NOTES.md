# NOTES — fill-the-gap

## Problem statement

Companies often have a small private codebase and need to train or adapt a model on it.
With little data, the same tokens must be repeated for many epochs, and models start to
memorize instead of generalize. I train one transformer three ways (next-token, next-token
with fill-in-the-middle, and masked diffusion) on the same fixed 5M tokens of Python, and
measure (1) which objective keeps generalizing longer as epochs grow, (2) which fills a
missing span of code most correctly, and (3) whether the diffusion model's own uncertainty
during decoding can flag wrong infills.

## Papers

### Homebrewed SLMs — Brom, arXiv 2610.40533 (Oct 29, 2026)

- Trains ~11–12M-parameter models from scratch on one consumer GPU, with its own tokenizer.
- Data: Brazilian Portuguese prose and federal laws.
- AR and masked-diffusion generation share one network.
- Preregistered protocol: hypotheses and minimum effect fixed before training.
- Floor: a 6-gram Kneser-Ney model. Yardsticks: public 160M and 630M models.
- Key result: AR peaks at 64 epochs then memorizes; masked diffusion keeps improving up to 256.
- At best checkpoints, the diffusion *bound* is 0.06 bits/byte worse than AR's exact
likelihood, which they report as within their preregistered minimum effect.
- **Copying:** the one-backbone design, preregistration, an n-gram floor, epoch sweep.
- **Different:** code instead of prose/law; I add AR-FIM so diffusion doesn't get a free
win on infilling; I report bits per *token* (they use bits per *byte*); I add an
entropy-spike study.

### MDLM — Sahoo et al., NeurIPS 2024 (kuleshov-group/mdlm)

- Masked diffusion = hide a random fraction t of tokens, predict them all at once.
- Training loss: cross-entropy on masked positions only, weighted by 1/t. This makes the
loss a valid upper bound (ELBO) on negative log-likelihood.
- "SUBS" parametrization: the model never predicts ; unmasked tokens are kept as-is.
- Low-discrepancy sampling of t across the batch reduces loss variance.
- Generation: start fully masked, unmask over S steps.
- Their perplexity numbers are bounds, not exact values. I must label mine the same way.

### Rethinking in Spikes / StepRefine — Xu et al., arXiv 2611.12901 (Nov 2026)

- Observation: during diffusion decoding, mask entropy generally falls step by step, but a
few steps show localized entropy *spikes* that are closely linked to hallucinations.
- Detection: a step is anomalous when its entropy deviates from its neighbouring window.
- Their explanation: committing a discrete token throws away the probability mass on the
other candidates, which hurts exactly at uncertain steps.
- StepRefine: at spike steps, switch to continuous refinement with probability-weighted
embeddings; a controller returns to normal decoding when stable.
- Studied large multimodal MDLMs, not small code models.
- **Copying:** spike detection rule (ΔH_t > mean + std over previous w steps).
- **Different:** a *discrete* fix (re-mask spike tokens and decode again), not their
continuous refinement — continuous refinement is future work.
- ⚠️ My project brief says "~80% of hallucinated tokens fall in spike regions." This is NOT
in the abstract. Check the paper body before quoting it; if I can't find it, don't cite it.

### FIM — Bavarian et al., 2022, arXiv 2207.14255

- Standard trick to let left-to-right models infill: reorder a document as
  ```
   prefix  suffix  middle and train with normal next-token loss.
  ```
- With FIM rate ~0.5, left-to-right ability is barely hurt ("FIM for free").
- This is how production code completion models (Codex-style) infill.
- **Different:** I apply FIM per 256-token window, not per document.

## Hypotheses (written before training)

- **H1 (repetition):** AR and AR-FIM validation loss stop improving earlier (somewhere in
16–64 epochs) than MDLM. MDLM either keeps improving to 128 epochs or degrades more slowly.
Code is more repetitive than prose, so the AR peak could come even earlier than 64.
- **H2 (infilling):** MDLM beats plain AR (which can't see the suffix) on exact match and
ast.parse validity. MDLM roughly ties AR-FIM overall. AR-FIM may still win on single lines.
- **H3 (spikes):** Tokens committed at entropy-spike steps are wrong more often than tokens
committed at normal steps.
- **H4 (fix):** Re-masking spike-step tokens and decoding them again raises infill exact
match, at the cost of a few extra forward passes.

## Minimum meaningful effect (fixed before training)

- Bits/token: a difference < 0.05 counts as "no real difference."
(MDLM is an upper bound, so a small MDLM deficit may not be a real deficit.)
- Infill exact match: a difference < 3 percentage points counts as "no real difference."
- H3: spike-step error rate must be at least 1.5× the normal-step error rate.
- H4: the fix must gain ≥ 2 EM points to be worth its extra cost.

## Dataset (from data/stats.json)

- Source: codeparrot/codeparrot-clean-valid — 61,373 Python files.
- After .py + <50 KB filter: 59,656. After exact dedup: 59,655.
- After MinHash near-dedup (threshold 0.85, 5-word shingles): 58,994 (661 removed).
Small because the "clean" dataset was already deduplicated by its authors.
- Split by repository hash (90/5/5), no repo in two splits (asserted in code):
  - train pool: 53,172 files / 35,970 repos
  - val: 2,963 files / 2,038 repos — 6.2M tokens
  - test: 2,859 files / 1,920 repos
- Train budget: 4,999,936 tokens (19,531 windows × 256). Fresh-data control: same size.
- Tokenizer: byte-level BPE, 8,000 vocab, trained on train split only.
Special ids: PAD 0, EOS 1, MASK 2, PRE 3, SUF 4, MID 5.

## Decisions log

- Model: pre-norm transformer, RMSNorm, RoPE, SwiGLU, tied embeddings.
d_model 384, 6 layers, 6 heads → 10.6M non-embedding params (13.7M total).
- One flag switches attention: causal (AR, AR-FIM) vs bidirectional (MDLM).
- MDLM: no time conditioning (MDLM works without it).
- FIM: rate 0.5, PSM format, applied per window.
- Learning rate: AR / AR-FIM 3e-3 and MDLM 1e-3 in the tiny overfit test. MDLM would not
overfit at 3e-3 — its loss is noisier because each step hides a different random share of
tokens. Gradient clipping 1.0 for all. (Full-run lr to be set in Phase 3.)
- Validation during training: fixed 2,000-window slice; full 6.2M-token val at the end.
- I report bits per token. MDLM's number is always labelled as an upper bound.
- Compute matched by tokens seen, not FLOPs.
- Infill set: 600 items (200 line / 200 block / 200 expr) from held-out test repos,
≤3 items per repo, one item per function, functions ≤240 tokens.
Comment, docstring, blank and def lines never hidden. Split in token space
(whole function tokenized once) to avoid seam tokens. MDLM gets len(middle_ids) masks.

## Open questions / to check

- [ ] Find the "80% of hallucinated tokens" claim in the Spikes paper body, or drop it.
- [ ] Check that no file in train contains literal "", "", etc. (count of ids 0, 2–5 in train.npy should be 0).
- [ ] Decide checkpoint-selection rule before looking at test results (use val loss only).

## Results — training curves (seed 0, val = 1,000 windows; MDLM = 4-level bound)

| Model  | Best val bits/token | at epoch | val @ epoch 128 | train−val gap @ 128 |
|--------|--------------------:|---------:|----------------:|--------------------:|
| AR     | 4.12                | 4        | 8.25            | 7.8                 |
| AR-FIM | 4.11                | 4        | 7.62            | 7.2                 |
| MDLM   | 4.54 (upper bound)  | 128      | 4.54            | 1.1                 |

- H1 direction confirmed, timing not: AR peaked at epoch 4 (predicted 16–64; paper: 64 on prose).
MDLM improved monotonically to 128 and was still improving.
- Best-vs-best, AR-FIM beats the MDLM bound by 0.43 bits/token (> 0.05 minimum effect).
The bound is loose, but unlikely by 0.4 bits. Robust ≠ better on likelihood.
- FIM was free: AR-FIM ≈ AR at the best checkpoint, slightly less overfitting.
- Likely causes of early AR peak: 5M tokens, repetitive code, 14M params, no dropout,
constant lr. Ablation planned: AR + dropout 0.1.
- Eval checkpoints are coarse (2, 4, 8); true AR minimum is somewhere in 2–8.

## Finding — why AR-FIM failed at infilling (diagnose_fim.py)

- No bug: on val windows the suffix helps AR-FIM (3.86 → 3.75 bits/token on the same
middle tokens); plain AR (control) gets worse in FIM format (3.87 → 3.95).
- Not suffix-copying (0.3%) or degenerate repetition (0.8%).
- The FIRST gap token is the failure: teacher-forced on the 600 test items, AR-FIM @ e4
gets the first token right 2.0% of the time in FIM mode vs 27.0% in plain mode
(9.41 vs 5.85 bits), while the REST of the gap is better in FIM mode (3.66 vs 3.78 bits).
- Interpretation: with ~10M FIM tokens before overfitting, AR-FIM learned to use the suffix
but not the long-range look-back (across the whole suffix) needed to start the middle.
Greedy decoding turns one bad first token into a bad infill.
- MDLM has no such weak point: every position sees both sides at every step.
- Fix tested: hybrid decoding (first token in plain mode, rest in FIM mode), reported as a
separate row. Alternative not yet tried: retrain with SPM ordering (Bavarian et al. 2022),
which puts the prefix directly before the middle.
  ## Results — Phase 5 (MDLM e128, 600 gaps, steps = n)
- H3 (pre-registered): NOT supported. P(wrong | spike) 94.0% vs P(wrong | normal) 94.4%,
ratio 1.00x (95% CI 0.98–1.01, item bootstrap). Same at w=6 (1.01x).
- Ceiling effect: at judged steps 94% of tokens are wrong, so the ratio could not exceed
1.06x. The 1.5x bar was unreachable for a model this weak. Bar kept as pre-registered.
- Pattern: confidence-ordered decoding commits easy tokens first (mostly right), then
the rest are mostly wrong (Plot 4) -- there is no "normal" baseline for a spike to stand out from.
- H4: NOT supported. EM 8.7% before and after re-masking spike tokens (+22% passes, 1 round;
+44%, 2 rounds). Random re-masking did as well (ast 0.710 vs 0.700). Greedy re-decoding
mostly reproduces the same tokens: errors are knowledge gaps, not local slips.
- Exploratory (after seeing the ceiling; not pre-registered), AUROC for "infill is wrong":
token level: spike 0.56, low confidence 0.61, entropy 0.60, committed-late 0.68.
gap level: spike share 0.81, mean conf 0.86, MIN conf 0.92, mean entropy 0.87 —
BUT gap length alone scores 0.94, and within line / expr gaps min-confidence ≈ length
(0.941 vs 0.948; 0.859 vs 0.861). No uncertainty signal adds information beyond length.
- Error rate rises with decoding order: 69% in the first tenth of steps → 97% in the last.
When a token is committed predicts errors better than any uncertainty measure.
- Takeaway: at 14M params / 5M tokens, entropy spikes are not a usable hallucination
signal; the published effect (large multimodal MDLMs) may need a model that is mostly right.
- Difference from the paper: they studied large multimodal MDLMs where most tokens are
right; spikes may only become informative once a model is good enough.

## Results — Phase 6 part 1 (paired bootstrap, 600 items, 10k resamples)

- MDLM e128 vs AR e4: EM +5.0 pts [+3.0, +7.0]; parses +39 pts [+34, +44]; edit +0.095 [+0.076, +0.114].
- MDLM e128 vs AR-FIM hybrid e4: EM +5.3 [+3.5, +7.2]; parses +44 [+39, +48]; edit +0.103 [+0.085, +0.122].
- All CIs exclude 0 for every gap type and metric, except block EM (0 for all models).
- H2 final (seed 0): MDLM > AR (confirmed); MDLM ≈ AR-FIM (WRONG — MDLM clearly better);
AR-FIM better on single lines (WRONG — MDLM 13.5% vs 4.0%).

## Results — steps sweep (Plot 3, MDLM e128)

| steps S | passes/gap | EM    | parses |
|---------|-----------:|------:|-------:|
| 1       | 1.0        | 6.3%  | 26%    |
| 2       | 2.0        | 7.5%  | 36%    |
| 4       | 3.8        | 8.2%  | 46%    |
| 8       | 6.9        | 8.7%  | 57%    |
| n       | 18.7       | 8.7%  | 70%    |

- One pass beats AR's ~19 passes on EM (6.3% vs 3.7%). S=4 keeps ~95% of EM with 5x fewer passes.
- Fewer steps hurt syntax far more than EM: tokens committed together can't see each other.
- Caveat: my AR decoder has no KV cache; with one, AR passes are much cheaper, so
"fewer passes" ≠ proportional wall-clock speedup.

## Phase 6b: Can the baselines be fixed? (dropout + SPM)

**Question.** Is diffusion only winning because the two left-to-right models were set up badly? I tried the most obvious fix for each one:

| Run          | What changed                                                                               | Why                                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ar_drop0.1` | ChatGPT-style (AR) with residual dropout 0.1, 64 epochs                                    | AR peaked at epoch 4 and then memorized. Does regularization delay that and help infilling?                                                        |
| `ar_spm`     | Copilot-style trained on the SPM layout `<PRE><SUF> suffix <MID> prefix middle`, 32 epochs | The PSM model fumbled the first token of the gap. In SPM the prefix sits right before the middle, so the first gap token follows straight from it. |

Everything else is the same as the main runs: same data (5M tokens), same model size, constant LR 1e-3 after warmup, Kaggle T4.

### Training curves (val bits/token, lower is better)

| Epoch | AR (original) | AR + dropout 0.1 | AR-SPM          |
| ----- | ------------- | ---------------- | --------------- |
| 4     | **4.118**     | 4.091            | **4.111**       |
| 8     | 4.352         | **4.022**        | 4.245           |
| 16    | 5.285         | 4.231            | 5.001           |
| 32    | 6.737         | 4.533            | 6.261           |
| 64    | 7.769         | 4.826            | (stopped at 32) |

- Dropout moves the best epoch from 4 to 8, improves the best val by ~0.1 bits, and slows memorization a lot (7.77 → 4.83 at epoch 64). It still overfits after epoch 8, just slowly.
- SPM peaks at epoch 4 like the others, then overfits faster than plain AR.

### Infilling (600 test gaps)

| Run                                              | Exact match | Edit sim  | Parses    |
| ------------------------------------------------ | ----------- | --------- | --------- |
| **MDLM e128**                                    | **8.7%**    | **0.448** | **69.7%** |
| AR + dropout, `best.pt` (epoch 8, chosen by val) | 4.3%        | 0.373     | 34.7%     |
| AR-SPM, `best.pt` (epoch 4)                      | 3.8%        | 0.369     | 29.8%     |
| AR e004 (original)                               | 3.7%        | 0.353     | 30.7%     |
| AR-FIM (PSM) hybrid e004                         | 3.3%        | 0.344     | 26.2%     |

Per epoch, for the record (exact match): dropout 3.5% (e4), 4.2% (e16), 4.5% (e32), 3.8% (e64). SPM 3.8% (e4), 2.2% (e16), 3.7% (e32). I report `best.pt` (chosen by validation loss), NOT dropout e32 (4.5%), because e32 was picked by looking at the test set.

### Paired bootstrap (600 items, 10,000 resamples, 95% CI)

| A vs B                | Exact match diff        | Parses diff            | Edit sim diff             |
| --------------------- | ----------------------- | ---------------------- | ------------------------- |
| MDLM vs AR + dropout  | **+4.3** [+2.3, +6.3] * | +35.0 [+30.5, +39.7] * | +0.075 [+0.056, +0.094] * |
| MDLM vs AR-SPM        | **+4.8** [+2.8, +6.8] * | +39.8 [+35.2, +44.5] * | +0.078 [+0.060, +0.097] * |
| MDLM vs AR            | +5.0 [+3.0, +7.0] *     | +39.0 [+34.3, +43.7] * | +0.095 [+0.076, +0.114] * |
| MDLM vs AR-FIM hybrid | +5.3 [+3.5, +7.2] *     | +43.5 [+38.8, +48.2] * | +0.103 [+0.085, +0.122] * |
| AR + dropout vs AR    | +0.7 [−0.8, +2.2]       | +4.0 [−0.3, +8.3]      | +0.020 [+0.005, +0.035] * |

(points; * = CI excludes 0)

### What I take from it

1. **Diffusion's lead survives both fixes.** It beats every variant on all three metrics, and no CI comes close to 0.
2. **Dropout is a real but small help for AR.** It clearly delays memorization, but the exact-match gain (3.7 → 4.3%) is within noise; only edit similarity improves significantly, and only slightly.
3. **SPM fixes part of the Copilot-style problem.** 3.3 → 3.8% brings it level with plain AR, but not close to diffusion. So the first-token issue was real but was not the main reason it lost.
4. **Val loss ≠ infilling skill.** For dropout, val loss is best at epoch 8 but exact match is highest at epoch 32. Worth one sentence in the write-up.

### Claims to update

- "More than twice as good" → **"about twice as many gaps exactly right, even against improved versions of the others"**. Against the strongest baseline it is 8.7 vs 4.3%: almost exactly 2×, not more.
- New result: *stronger baselines didn't close the gap.*
- Limitations: "Did you try to make the others better?" → yes, dropout + SPM, neither closed more than a fraction of the gap. Still tiny models / 5M tokens; more tuning could narrow it.

### Gotcha I hit

`ftg/evaluate.py` guessed the decoder from the checkpoint path and only knew about `fim`, so `checkpoints/ar_spm/...` was silently decoded as plain AR (the summary line said `(ar, ...)`). Fixed by adding `"ar_spm" if "spm" in args.ckpt` to the guess. For safety I also passed `--objective ar_spm` explicitly, and removed the wrong `spm_` rows from `results/infill_summary.csv`. **Lesson:** always check that the objective printed in the summary line matches the run.

## Phase 6c: Repeat runs (seeds 1 and 2)

**Question.** Was seed 0 a lucky run? The paired bootstrap covers *which test gaps* were drawn, not *training* randomness (initial weights + data order). So every model was retrained twice more, changing only `--seed`.

**Setup.** `notebooks/phase6b_seeds.ipynb` on Kaggle (T4 x2, ~2.5 h, both GPUs in parallel). Same data files as seed 0 (uploaded as a private Kaggle dataset, so the tokenizer and the 600 test gaps are identical), same hyperparameters, same best epochs: AR / FIM at epoch 4, MDLM at epoch 128. FIM is decoded with `ar_fim_hybrid`, as for seed 0.

### Infilling (600 test gaps), mean ± std over 3 seeds

| model | exact match | per seed (0 · 1 · 2) | parses | edit sim |
|---|---|---|---|---|
| **MDLM** | **8.7% ± 0.3** | 8.7 · 9.0 · 8.3 | **72.1% ± 2.1** | **0.451 ± 0.004** |
| AR | 3.4% ± 0.3 | 3.7 · 3.5 · 3.2 | 33.4% ± 2.5 | 0.358 ± 0.006 |
| FIM (hybrid) | 3.0% ± 0.3 | 3.3 · 3.0 · 2.7 | 24.5% ± 2.3 | 0.343 ± 0.002 |

### Per-seed paired bootstrap (10,000 resamples, exact match, points)

| comparison | diff | 95% CI |
|---|---|---|
| mdlm_s1 vs ar_s1 | +5.5 | [+3.3, +7.8] * |
| mdlm_s1 vs fim_s1 | +6.0 | [+4.0, +8.2] * |
| mdlm_s2 vs ar_s2 | +5.2 | [+3.2, +7.2] * |
| mdlm_s2 vs fim_s2 | +5.7 | [+3.8, +7.7] * |

Parse rate and edit similarity are significant in all four comparisons too (parses +38 to +52 points; edit sim +0.091 to +0.112).

### Training curves (val bits/token)

| run | epoch 4 | epoch 16 | epoch 128 | best |
|---|---|---|---|---|
| AR s1 / s2 | 4.122 / 4.116 | 5.263 / 5.279 | (stopped at 16) | epoch 4 |
| FIM s1 / s2 | 4.115 / 4.116 | 4.990 / 4.969 | (stopped at 16) | epoch 4 |
| MDLM s1 / s2 | 6.528 / 6.507 | 5.064 / 5.134 | **4.556 / 4.530** | epoch 128 |

### What I take from it

1. **The result is not a lucky seed.** MDLM's *worst* seed (8.3%) beats the *best* seed of AR or FIM (3.7%) by more than 2×. The between-method gap (~5 points) is ~17× the seed std (0.3).
2. **The learning dynamics replicate exactly.** Every AR and FIM run peaks at epoch 4 (4.12 ± 0.003 BPT) and then overfits; both new MDLM runs are still at their lowest at epoch 128.
3. **Seed 0 was the best run for AR and FIM**, so the single-seed numbers used elsewhere are, if anything, conservative. Averaged over seeds: MDLM / AR = 2.6×, MDLM / FIM = 2.9×.
4. The dropout and SPM ablations (Phase 6b) are still single-seed; worth noting in limitations.

### Updated everywhere
- README: new "Does it hold across training runs?" table; limitation bullet updated.
- Paper: new §"Variance across training seeds" + Table; abstract, contributions, limitations and conclusion updated.
- Model card: one line with the 3-seed numbers.
- Site: Limitations FAQ "Would this hold…" now cites the 3-seed range.
- Caught and fixed: parse-rate typos in the README/paper table (AR 33.4, FIM ±2.3) and "six" → "four" new comparisons.

### Commands
```bash
# on Kaggle: notebooks/phase6b_seeds.ipynb (Save & Run All)
# on the Mac, after downloading results:
grep -E "^(ar_s|fim_s|mdlm_s)[12]," ~/Downloads/infill_summary.csv >> results/infill_summary.csv
python -m ftg.seeds --group "ChatGPT-style (AR)" ar_e004 ar_s1 ar_s2 \
                    --group "Copilot-style (FIM)" ar_fim_hybrid_e004 fim_s1 fim_s2 \
                    --group "Diffusion (MDLM)" mdlm_e128 mdlm_s1 mdlm_s2
```