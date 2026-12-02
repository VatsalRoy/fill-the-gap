// fill the gap: the whole page. State + animation logic lives here (ported from the approved
// design); each section's markup lives in src/sections and reads its values from `v`.
import React from "react";
import { css } from "./css.js";
import { fillGap, getCount, hitCount } from "./api.js";
import { EX, OWN_DEFAULT, splitOwn } from "./puzzles.js";
import Background from "./sections/Background.jsx";
import Nav from "./sections/Nav.jsx";
import Hero from "./sections/Hero.jsx";
import KeyNumbers from "./sections/KeyNumbers.jsx";
import HowItWorks from "./sections/HowItWorks.jsx";
import FillTheGap from "./sections/FillTheGap.jsx";
import Results from "./sections/Results.jsx";
import Limitations from "./sections/Limitations.jsx";
import Footer from "./sections/Footer.jsx";

// answers are shown on one line: a line break inside an answer becomes a visible ↵
const shownText = (x) => x.replace(/\n\s*/g, "↵ ");

const ROOT_STYLE = "font-family: Urbanist, system-ui, sans-serif; color: #FFFFFF; background: #000000; min-height: 100vh; position: relative; overflow-x: clip";

export default class App extends React.Component {
  constructor(props) {
    super(props);
    this.state = { visitors: null, res: null, loading: false, err: "", own: false, ownCode: OWN_DEFAULT, ownN: 6, heroRes: null, ex: 0, mode: 0, t: -1, runs: 0, dec: 0, count: 0, hero: 0, faq: 0, rtab: 0, rIdx: 2, metric: "em", speed: 2, guess: -1, how: 0, hs: 0, hp: false, nav: "top", menu: false };
  }
  componentDidMount() {
    getCount().then((n) => this.setState({ visitors: n })).catch(() => {});
    fillGap({ prefix: EX[0].prefix, suffix: EX[0].suffix, gold: EX[0].gold, steps: null })
      .then((r) => this.setState({ heroRes: r })).catch(() => {});
    this.calm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (this.calm) { this.setState({ dec: 99, count: 1, hero: 5 }); return; }
    this.decT = setInterval(() => {                         // DecryptedText
      const d = this.state.dec + 1;
      this.setState({ dec: d });
      if (d > 16) clearInterval(this.decT);
    }, 110);
    this.cntT = setInterval(() => {                         // CountUp
      const c = Math.min(1, this.state.count + 0.035);
      this.setState({ count: c });
      if (c >= 1) clearInterval(this.cntT);
    }, 30);
    this.heroT = setInterval(() => this.setState({ hero: (this.state.hero + 1) % 8 }), 1300);
    try {                                                   // nav progress, active section, explainer autoplay (looked up fresh each time)
      const root = document.documentElement, IDS = ["top", "how", "play", "results", "honest"];
      this.onScroll = () => {
        if (this.rafP) return;
        this.rafP = requestAnimationFrame(() => {
          this.rafP = 0;
          const max = Math.max(1, root.scrollHeight - innerHeight);
          root.style.setProperty("--ftg-prog", Math.min(1, scrollY / max).toFixed(4));
          let cur = "top";
          IDS.forEach((id) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= innerHeight * 0.45) cur = id; });
          if (cur !== this.state.nav) this.setState({ nav: cur });
          if (!this.howSeen) {
            const h = document.getElementById("how");
            if (h) { const r = h.getBoundingClientRect(); if (r.top < innerHeight * 0.65 && r.bottom > 0) { this.howSeen = true; if (this.state.hs === 0) this.howStart(); } }
          }
        });
      };
      addEventListener("scroll", this.onScroll, { passive: true }); addEventListener("resize", this.onScroll); this.onScroll();
    } catch (e) {}
  }
  countOnce() {
    // one anonymous +1 per browser, on the first fill (no cookies, nothing about you is stored)
    try { if (localStorage.getItem("ftg_counted")) return; localStorage.setItem("ftg_counted", "1"); } catch (e) { return; }
    hitCount().then((n) => this.setState({ visitors: n })).catch(() => {});
  }
  howMax(m) { return [4, 5, 3][m]; }
  howStop() { clearInterval(this.howT); this.howT = null; if (this.state.hp) this.setState({ hp: false }); }
  howStart() {
    clearInterval(this.howT);
    if (this.calm) { this.setState({ hs: this.howMax(this.state.how), hp: false }); return; }
    if (this.state.hs >= this.howMax(this.state.how)) this.setState({ hs: 0 });
    this.setState({ hp: true });
    this.howT = setInterval(() => {
      const n = this.state.hs + 1;
      if (n >= this.howMax(this.state.how)) { this.setState({ hs: this.howMax(this.state.how) }); this.howStop(); }
      else this.setState({ hs: n });
    }, 1900);
  }
  componentWillUnmount() { [this.decT, this.cntT, this.heroT, this.runT, this.howT].forEach((x) => clearInterval(x)); if (this.onScroll) { removeEventListener("scroll", this.onScroll); removeEventListener("resize", this.onScroll); } }
  renderVals() {
    const s = this.state;
    const MASK = "background: #2B3742; color: #2B3742; border-radius: 4px";
    const NEW = "color: #04130A; background: #7AC74F; border-radius: 4px; font-weight: 600; animation: pop .35s ease-out";
    // ---- hero: DecryptedText on "gap" + one gap, three answers
    const TITLE = "gap", GL = "░▒#%&@01<>{}";
    const tDone = s.dec >= 14;
    const titleText = tDone ? TITLE : (s.dec < 6 ? "░░░" : TITLE.split("").map((c, i) => (i < s.dec - 10) ? c : GL[(i * 7 + s.dec * 3) % GL.length]).join(""));
    const titleBox = "display: inline-block; padding: 0 .18em; margin: 0 .04em; border-radius: .16em; font-family: 'JetBrains Mono', monospace; font-weight: 500; letter-spacing: -0.04em; transition: background .4s, color .4s, border-color .4s; " +
      (tDone ? "color: #7AC74F; background: rgba(122,199,79,0.14); border: 2px solid rgba(122,199,79,0.55)" : "color: #6B7280; background: #2B3742; border: 2px dashed rgba(122,199,79,0.55); animation: glow 2s ease-in-out infinite");
    const hx = s.hero; // 0 gap, 1 AR, 2 FIM, 3 MDLM, 4-6 reveal
    const hr = s.heroRes;
    const HA = hr ? [["CHATGPT-STYLE · AR", "#2DE1FC", shownText(hr.ar.join("")).trim(), hr.ar_ok], ["COPILOT-STYLE · FIM", "#EF476F", shownText(hr.fim.join("")).trim(), hr.fim_ok], ["GEMINI DIFFUSION-STYLE · MDLM", "#7AC74F", shownText(hr.mdlm.join("")).trim(), hr.mdlm_ok]]
      : [["CHATGPT-STYLE · AR", "#2DE1FC", "…", false], ["COPILOT-STYLE · FIM", "#EF476F", "…", false], ["GEMINI DIFFUSION-STYLE · MDLM", "#7AC74F", "…", false]];
    const heroAns = HA.map((h, i) => {
      const on = hx >= i + 1, win = h[3] && hx >= 4;
      return { name: h[0], color: h[1], ans: on ? h[2] : "thinking…",
        ansStyle: "font-family: 'JetBrains Mono', monospace; font-size: 20px; font-weight: 600; " + (on ? "color: #FFFFFF; animation: pop .35s ease-out" : "color: #4B5563"),
        verdict: on && hr ? (h[3] ? "✓ Exactly right" : "✗ Not the original code") : " ",
        verdictStyle: "font-size: 13px; min-height: 18px; color: " + (h[3] ? "#7AC74F" : "#9CA3AF"),
        cardStyle: "display: flex; flex-direction: column; gap: 8px; padding: 18px 22px; transition: background .4s, box-shadow .4s; " + (i ? "border-left: 1px solid rgba(255,255,255,0.06); " : "") +
          (win ? "background: rgba(122,199,79,0.10); box-shadow: inset 0 3px 0 #7AC74F" : "background: transparent; box-shadow: inset 0 3px 0 " + (on ? h[1] + "55" : "transparent")) };
    });
    // the hero shows the first puzzle (web/src/puzzles.js)
    const H0 = EX[0], hPre = H0.prefix.split("\n"), hPost = H0.suffix.split("\n"), hGapNo = hPre.length;
    const heroLines = hPre.slice(0, -1).map((x, i) => ({ n: String(i + 1), pre: x, post: "", gap: false }))
      .concat([{ n: String(hGapNo), pre: hPre[hPre.length - 1], post: hPost[0], gap: true }])
      .concat(hPost.slice(1).map((x, i) => ({ n: String(hGapNo + 1 + i), pre: x, post: "", gap: false })));
    const heroGapText = hx >= 4 ? H0.gold : "░".repeat(Math.max(4, H0.gold.length));
    const heroGapStyle = "padding: 2px 6px; border-radius: 6px; " + (hx >= 4 ? "color: #04130A; background: #7AC74F; font-weight: 600; animation: pop .4s ease-out" : "color: #2B3742; background: #2B3742; outline: 1.5px dashed rgba(122,199,79,0.6); outline-offset: 2px");
    const winners = HA.filter((h) => h[3]).map((h) => h[0].split("-STYLE")[0].replace("GEMINI DIFFUSION", "diffusion").replace("CHATGPT", "ChatGPT-style").replace("COPILOT", "Copilot-style"));
    const heroCaption = hx >= 4 ? (!hr ? "Live answers from the three models appear here." : winners.length === 0 ? "None of the three got this one exactly right. Try more gaps yourself below."
        : winners.length === 3 ? "All three got this one. Try harder gaps below." : "Only the " + winners.join(" and the ") + " model" + (winners.length > 1 ? "s" : "") + " got this one exactly right. Try more gaps yourself below.")
      : (hx === 0 ? "Line " + hGapNo + " is hidden from all three models. What goes in the gap?" : "Each model sees the same code and fills the same gap…");
    // ---- key numbers: CountUp
    const k = s.count;
    const card = (accent) => "border: 1px solid " + (accent ? "rgba(122,199,79,0.35)" : "rgba(255,255,255,0.1)") +
      "; border-radius: 16px; background: rgba(5,8,12,0.82); padding: 24px; display: flex; flex-direction: column; gap: 8px";
    const num = (c) => "margin: 0; font-size: 44px; font-weight: 300; font-family: Urbanist, sans-serif; color: " + c;
    const stats = [
      { value: (8.7 * k).toFixed(1) + "%", vs: " vs 3.7%", text: "Gaps filled exactly right: the diffusion model (MDLM) vs the ChatGPT-style model (AR), on 600 gaps from code neither had seen.", cardStyle: card(true), numStyle: num("#7AC74F") },
      { value: Math.round(70 * k) + "%", vs: " vs 31%", text: "Filled-in code that still runs through Python without a syntax error.", cardStyle: card(true), numStyle: num("#7AC74F") },
      { value: "Epoch " + Math.max(1, Math.round(4 * k)), vs: "", text: "Read-throughs of the data before the ChatGPT-style models started memorizing instead of learning. The diffusion model was still improving after 128.", cardStyle: card(false), numStyle: num("#2DE1FC") },
      { value: Math.max(1, Math.round(19 - 18 * k)) + (k >= 1 ? " step" : " steps"), vs: "", text: "Filling the whole gap in a single step, the diffusion model still beat the ChatGPT-style model working word by word in ~19 steps (6.3% vs 3.7%).", cardStyle: card(false), numStyle: num("#2DE1FC") }
    ];
    // ---- NAV
    const NAV = [["#how", "how", "How it works", "#2DE1FC"], ["#play", "play", "Fill the gap", "#7AC74F"], ["#results", "results", "Results", "#2DE1FC"], ["#honest", "honest", "Limitations", "#EF476F"]];
    const navLinks = NAV.map((n) => { const on = s.nav === n[1];
      return { href: n[0], label: n[2], cur: on ? "true" : "false",
        dot: "width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; transition: background .25s, transform .25s; background: " + n[3] + "; transform: scale(" + (on ? 1 : 0) + ")",
        style: "display: inline-flex; align-items: center; gap: " + (on ? "8px" : "0px") + "; height: 36px; padding: 0 16px; border-radius: 999px; font-size: 14px; font-weight: 500; text-decoration: none; white-space: nowrap; transition: background .25s, color .25s, gap .25s; " +
          (on ? "background: rgba(255,255,255,0.1); color: #FFFFFF; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08)" : "background: transparent; color: #9CA3AF"),
        sheetStyle: "display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-radius: 14px; font-size: 16px; font-weight: 500; text-decoration: none; " + (on ? "background: rgba(255,255,255,0.08); color: #FFFFFF" : "color: #D1D5DB") };
    });
    const navVals = { navLinks, menuOpen: s.menu, menuIcon: s.menu ? "✕" : "☰",
      toggleMenu: () => this.setState({ menu: !s.menu }), closeMenu: () => this.setState({ menu: false }) };
    // ---- HOW IT WORKS: three writers, stepped
    const HC = ["#2DE1FC", "#EF476F", "#7AC74F"];
    const hm = s.how, hc = HC[hm], hmax = this.howMax(hm), hs = Math.min(s.hs, hmax);
    const HOWT = [
      ["CHATGPT-STYLE · AR", "Types left to right", "Like texting: one word after another, no peeking ahead."],
      ["COPILOT-STYLE · FIM", "Reads the ending first", "Like reading the last page, then writing the middle."],
      ["GEMINI DIFFUSION-STYLE · MDLM", "Solves it like a crossword", "Sees the whole grid and fills the easiest squares first."]
    ];
    const howTabs = HOWT.map((t, i) => ({ eyebrow: t[0], title: t[1], like: t[2], color: HC[i], sel: String(i === hm),
      pick: () => { this.setState({ how: i, hs: 0 }); setTimeout(() => this.howStart(), 450); },
      style: "display: flex; flex-direction: column; gap: 6px; text-align: left; padding: 20px 24px; cursor: pointer; font-family: Urbanist, sans-serif; border: none; transition: background .25s, box-shadow .25s; " +
        (i === hm ? "background: rgba(255,255,255,0.045); box-shadow: inset 0 -3px 0 " + HC[i] : "background: transparent; box-shadow: inset 0 -3px 0 transparent") }));
    const TOK = ["sum", "(", "values", ")"];
    const fresh = (c) => "color: #04130A; background: " + c + "; border-radius: 4px; font-weight: 600; animation: pop .35s ease-out";
    const MK = "background: #2B3742; color: #2B3742; border-radius: 4px";
    let shown = [0, 0, 0, 0], newest = [];
    if (hm === 0 || hm === 1) {
      const w = hm === 0 ? hs : Math.max(0, hs - 1);
      shown = TOK.map((_, i) => i < w ? 1 : 0); if (w > 0) newest = [w - 1];
    } else {
      const R = [[], [1, 3], [2], [0]];
      for (let k = 1; k <= hs; k++) R[k].forEach((i) => { shown[i] = 1; });
      newest = R[hs] || [];
    }
    const gapSegs = (masked) => {
      const out = [];
      TOK.forEach((t, i) => {
        if (shown[i]) out.push({ text: t, style: newest.indexOf(i) >= 0 ? fresh(hc) : "color: #FFFFFF" });
        else if (masked) out.push({ text: t.replace(/./g, "░"), style: MK });
      });
      if (!masked && hs < hmax) out.push({ text: "▌", style: "color: " + hc + "; animation: blink 1s steps(1) infinite" });
      return out;
    };
    const row = "display: flex; align-items: center; gap: 0; padding: 0 18px 0 0; white-space: pre; transition: background .3s";
    const gut = (c) => "flex-shrink: 0; width: 64px; padding-right: 14px; text-align: right; font-size: 11px; letter-spacing: 0.08em; color: " + (c || "#4B5563");
    const tagGut = (c) => "flex-shrink: 0; width: 64px; margin-right: 14px; text-align: center; font-size: 10px; letter-spacing: 0.08em; font-weight: 700; border-radius: 0 6px 6px 0; background: " + c + "; color: #1A0710";
    const plain = "color: #E5E7EB; transition: filter .4s, opacity .4s";
    const hidden = "color: #E5E7EB; filter: blur(4px); opacity: .45; transition: filter .4s, opacity .4s";
    const noNote = "display: none";
    const note = (c) => "margin-left: 14px; flex-shrink: 0; font-family: Urbanist, sans-serif; font-size: 12px; padding: 2px 10px; border-radius: 999px; border: 1px solid " + c + "; color: " + c;
    const L1 = { text: "def average(values):", style: "" }, L2 = { text: "    total = ", style: "" }, L3 = { text: "    return total / len(values)", style: "" };
    let howLines;
    if (hm === 1 && hs >= 1) {
      howLines = [
        { gut: "BEFORE", gutStyle: tagGut("#9CA3AF"), codeStyle: plain, segs: [L1], note: "", noteStyle: noNote, rowStyle: row },
        { gut: "", gutStyle: gut(), codeStyle: plain, segs: [L2], note: "", noteStyle: noNote, rowStyle: row },
        { gut: "AFTER", gutStyle: tagGut("#EF476F"), codeStyle: plain, segs: [L3], note: hs === 1 ? "moved up front" : "", noteStyle: hs === 1 ? note("#EF476F") : noNote, rowStyle: row + (hs === 1 ? "; background: rgba(239,71,111,0.08); animation: pop .45s ease-out" : "") },
        { gut: "GAP", gutStyle: tagGut("#FFFFFF"), codeStyle: plain, segs: [{ text: "    ", style: "" }].concat(gapSegs(false)), note: "", noteStyle: noNote, rowStyle: row }
      ];
    } else {
      const blindAfter = hm === 0;
      howLines = [
        { gut: "1", gutStyle: gut(), codeStyle: plain, segs: [L1], note: "", noteStyle: noNote, rowStyle: row },
        { gut: "2", gutStyle: gut(), codeStyle: plain, segs: [L2].concat(gapSegs(hm === 2)), note: "", noteStyle: noNote, rowStyle: row + "; background: rgba(255,255,255,0.03)" },
        { gut: "3", gutStyle: gut(), codeStyle: blindAfter ? hidden : plain, segs: [L3], note: blindAfter ? "it can't see this" : "", noteStyle: blindAfter ? note("#6B7280") : noNote, rowStyle: row }
      ];
    }
    const CAP = [
      [["What it can see", "It reads everything above the gap. The line below is invisible to it, so it has no idea how the code is supposed to end."],
       ["One piece per step", "It guesses the next piece, sum, and moves on. Each step adds exactly one piece, always on the right-hand end."],
       ["No going back", "Next comes (. Once a piece is written it stays; there is no way to revise it later."],
       ["Still guessing blind", "values. Here the guess happens to fit, but nothing it wrote was checked against the line below."],
       ["Done in 4 steps", "sum(values). It got this easy one right. On harder gaps, not seeing the ending is a real handicap: overall it got 3.7% of gaps exactly right."]],
      [["Same code, same gap", "A left-to-right writer would normally miss the last line. Copilot-style models use a trick to get around that."],
       ["Move the ending up front", "The code is cut into three parts and re-ordered: before, then after, then the gap. Little labels tell the model which part is which."],
       ["Now it writes the gap", "It still writes left to right, one piece per step, but it has already read how the code ends. First piece: sum."],
       ["Same writer, better view", "Next comes (. Nothing changed about how it writes; only what it read first."],
       ["One more piece", "values, which it has seen both above and below the gap."],
       ["Done in 4 steps", "sum(values). With so little training data it often fumbled the very first piece, a big part of why it only scored 3.3%."]],
      [["It sees everything", "The whole snippet is visible, above and below. The gap is four hidden blanks waiting to be filled."],
       ["Easiest blanks first", "The brackets ( and ) are the safest guesses, so they are filled first: two blanks in a single step."],
       ["Clues from both sides", "values appears in the line above and the line below, so that blank comes next."],
       ["Done in 3 steps", "Last, the hardest blank: which function? sum. Seeing both sides and filling in any order helped it score highest: 8.7% exactly right, about twice the others."]]
    ];
    const cap = CAP[hm][hs];
    const howDots = Array.from({ length: hmax + 1 }, (_, i) => ({ label: "Step " + i, go: () => { this.howStop(); this.setState({ hs: i }); },
      style: "height: 8px; border-radius: 4px; border: none; padding: 0; cursor: pointer; transition: width .3s, background .3s; width: " + (i === hs ? "28px" : "8px") + "; background: " + (i <= hs ? hc : "rgba(255,255,255,0.18)") }));
    const btn = "flex: 1 1 0; min-width: 0; white-space: nowrap; display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 44px; padding: 0 12px; border-radius: 999px; font-family: Urbanist, sans-serif; font-size: 15px; font-weight: 600; cursor: pointer; ";
    const passes = [["4", "steps, one piece each, left to right"], ["4", "steps, one piece each, after re-arranging"], ["3", "steps: it can fill several blanks at once"]][hm];
    const GH = ["ChatGPT-style", "Copilot-style", "Diffusion"];
    const glanceHeads = GH.map((n, i) => ({ name: n, color: HC[i],
      style: "display: flex; align-items: center; gap: 8px; padding: 14px 20px; font-size: 14px; font-weight: 600; color: #FFFFFF; transition: background .25s; background: " + (i === hm ? "rgba(255,255,255,0.05)" : "transparent") }));
    const GLN = [
      ["Sees the code before the gap", [["Yes", 1], ["Yes", 1], ["Yes", 1]]],
      ["Sees the code after the gap", [["No", 0], ["Yes, moved up front", 1], ["Yes, all at once", 1]]],
      ["Order it writes in", [["Left to right", 2], ["Left to right", 2], ["Easiest first", 1]]],
      ["Pieces per step", [["One", 2], ["One", 2], ["Several", 1]]],
      ["Where you've seen it", [["ChatGPT, most chatbots", 2], ["GitHub Copilot autocomplete", 2], ["Gemini Diffusion, Mercury Coder", 2]]]
    ];
    const glance = GLN.map((r, ri) => ({ q: r[0],
      rowStyle: "display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); " + (ri ? "border-top: 1px solid rgba(255,255,255,0.06)" : ""),
      cells: r[1].map((c, i) => ({ text: (c[1] === 1 ? "✓ " : c[1] === 0 ? "✗ " : "") + c[0],
        style: "margin: 0; padding: 6px 20px 14px; font-size: 15px; line-height: 1.4; transition: opacity .25s; opacity: " + (i === hm ? "1" : "0.7") + "; color: " + (c[1] === 1 ? "#7AC74F" : c[1] === 0 ? "#EF476F" : "#E5E7EB") })) }));
    const howVals = { howTabs, howLines, howDots, howColor: hc, howFile: hm === 1 && hs >= 1 ? "what the model reads" : "average.py",
      howView: hm === 1 && hs >= 1 ? "re-arranged" : (hm === 0 ? "sees: above only" : "sees: above + below"),
      howStepLabel: hs === 0 ? "START" : (hs === hmax ? "DONE ✓" : "STEP " + hs + " OF " + hmax),
      howCapTitle: cap[0], howCapBody: cap[1],
      howBack: () => { this.howStop(); this.setState({ hs: Math.max(0, hs - 1) }); },
      howNext: () => { this.howStop(); this.setState({ hs: Math.min(hmax, hs + 1) }); },
      howPlay: () => { if (s.hp) this.howStop(); else this.howStart(); },
      howPlayLabel: s.hp ? "❚❚ Pause" : (hs === hmax ? "↻ Replay" : "▶ Play"),
      howBtnMain: btn + "border: none; background: #CBEEF3; color: #04130A",
      howBtnGhost: btn + "border: 1px solid rgba(255,255,255,0.18); background: transparent; color: #E5E7EB",
      howPasses: passes[0], howPassesText: passes[1], glanceHeads, glance };
    // ---- FILL THE GAP: puzzles, speed modes, the race
    // ---- FILL THE GAP: real model outputs from the API, animated as a race inside the code
    const MODES = [
      { label: "Careful", steps: null, passes: "18.7", em: "8.7%", ast: "70%", desc: "One piece per step. Most accurate." },
      { label: "Fast", steps: 4, passes: "3.8", em: "8.2%", ast: "46%", desc: "Up to 4 steps. Almost as accurate, far fewer steps." },
      { label: "One shot", steps: 1, passes: "1.0", em: "6.3%", ast: "26%", desc: "Everything in a single step. Still beats ChatGPT-style." }
    ];
    const own = s.own, ex = own ? null : EX[s.ex], md = MODES[s.mode], res = s.res;
    const n = res ? res.n : (own ? s.ownN : ex.n);
    const S = res ? res.steps : Math.max(1, md.steps ? Math.min(md.steps, n) : n);
    const TICK = 3, total = Math.max(n, S) * TICK + 3;
    const idle = s.t < 0 || !res, t = idle ? 0 : s.t;
    const tab = (on) => "min-height: 40px; padding: 0 16px; border-radius: 9px; border: none; font: 600 14px Urbanist, sans-serif; cursor: pointer; transition: background .25s, color .25s; " +
      (on ? "background: #CBEEF3; color: #04161A" : "background: transparent; color: #D1D5DB");
    // stop the animation AND forget any request still in flight, so a late answer for the old
    // puzzle / speed can never land on the new one
    const stop = () => { clearInterval(this.runT); this.reqId = (this.reqId || 0) + 1; if (this.state.loading) this.setState({ loading: false }); };
    const examples = EX.map((e, i) => ({ label: e.label, sel: String(!own && i === s.ex), tabStyle: tab(!own && i === s.ex),
      pick: () => { stop(); this.setState({ own: false, ex: i, t: -1, res: null, guess: -1, err: "" }); } }));
    const modes = MODES.map((m, i) => ({ label: m.label, pick: () => { stop(); this.setState({ mode: i, t: -1, res: null }); },
      style: "flex: 1 1 0; min-height: 40px; padding: 0 10px; border-radius: 9px; border: none; font: 600 13px Urbanist, sans-serif; cursor: pointer; transition: background .25s, color .25s; " +
        (i === s.mode ? "background: #7AC74F; color: #04130A" : "background: transparent; color: #9CA3AF") }));
    // AR / FIM: one piece per TICK, left to right
    const typed = Math.min(n, Math.floor(t / TICK));
    const arSegs = (toks) => idle ? [{ text: "  · · ·  ", style: "color: #4B5563" }]
      : toks.slice(0, typed).map((x, k) => ({ text: shownText(x), style: k === typed - 1 && typed < n ? "color: #FFFFFF; animation: pop .3s ease-out" : "color: #FFFFFF" }));
    // MDLM: each piece appears at the step the model actually committed it
    const mStep = Math.min(S, Math.floor(t / TICK));
    const mdSegs = idle ? Array.from({ length: Math.min(n, 12) }, () => ({ text: "░░", style: MASK }))
      : res.mdlm.map((x, i) => {
        const g = res.commit[i] + 1;
        if (g > mStep) return { text: shownText(x).replace(/./g, "░") || "░", style: MASK };
        if (g === mStep && t < total) return { text: shownText(x), style: NEW };
        return { text: shownText(x), style: "color: #FFFFFF" };
      });
    const done = !idle && t >= total;
    const arDone = !idle && typed >= n, mdDone = !idle && mStep >= S;
    // the hidden line, split around the gap
    const parts = own ? splitOwn(s.ownCode) : { prefix: ex.prefix, suffix: ex.suffix };
    const preAll = (parts.prefix || "").split("\n"), postAll = (parts.suffix || "").split("\n");
    const linePre = preAll[preAll.length - 1], linePost = postAll[0];
    const gapNo = preAll.length;
    const preLines = preAll.slice(0, -1).map((x, i) => ({ n: String(i + 1), text: x }));
    const postLines = postAll.slice(1).map((x, i) => ({ n: String(gapNo + 1 + i), text: x }));
    const chip = (label, c) => "box-sizing: border-box; flex-shrink: 0; width: 92px; margin-right: 12px; display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px; padding-right: 10px; font-family: Urbanist, sans-serif; font-size: 12px; font-weight: 700; color: " + c + "; box-shadow: inset 3px 0 0 " + c;
    const stat = (txt, kind) => ({ statusIcon: kind === "ok" ? "✓ " : kind === "bad" ? "✗ " : "", status: txt, statusStyle: "margin-left: auto; padding: 0 16px 0 18px; flex-shrink: 0; font-family: Urbanist, sans-serif; font-size: 12px; font-weight: 700; white-space: nowrap; " +
      (kind === "ok" ? "color: #7AC74F; animation: pop .4s ease-out" : kind === "bad" ? "color: #EF476F; animation: pop .4s ease-out" : "color: #6B7280") });
    const rowBase = (hl) => "display: flex; align-items: center; min-height: 36px; transition: background .4s; " + (hl ? "background: rgba(122,199,79,0.10)" : "");
    const hasKey = !own;                                   // your own code has no answer key
    const gapRows = [];
    const guessTxt = !own && s.guess >= 0 ? ex.choices[s.guess] : "";
    if (guessTxt) {
      const ok = guessTxt === ex.gold;
      gapRows.push(Object.assign({ chip: "You", chipStyle: chip("You", "#CBEEF3"), pre: linePre, post: linePost, segs: [{ text: guessTxt, style: "color: #CBEEF3; font-weight: 600" }], caretStyle: "display: none", rowStyle: rowBase(done && ok) },
        stat(done ? (ok ? "right" : "not quite") : "your guess", done ? (ok ? "ok" : "bad") : "")));
    }
    const LN = res ? [["ChatGPT", "#2DE1FC", arSegs(res.ar), res.ar_ok, arDone, typed + "/" + n + " steps"], ["Copilot", "#EF476F", arSegs(res.fim), res.fim_ok, arDone, typed + "/" + n + " steps"], ["Diffusion", "#7AC74F", mdSegs, res.mdlm_ok, mdDone, mStep + "/" + S + " steps"]]
      : [["ChatGPT", "#2DE1FC", arSegs([]), null, false, ""], ["Copilot", "#EF476F", arSegs([]), null, false, ""], ["Diffusion", "#7AC74F", mdSegs, null, false, ""]];
    LN.forEach((l, k) => {
      const fin = l[4], ok = l[3];
      const kind = fin && hasKey ? (ok ? "ok" : "bad") : "";
      const label = idle ? (s.loading ? "thinking…" : "") : (fin ? (hasKey ? (ok ? "right" : "wrong") : "done") + (k === 2 ? " · " + S + (S === 1 ? " step" : " steps") : "") : l[5]);
      gapRows.push(Object.assign({ chip: l[0], chipStyle: chip(l[0], l[1]), pre: linePre, post: linePost, segs: l[2],
        caretStyle: (!idle && !fin && k < 2) ? "color: " + l[1] + "; animation: blink 1s steps(1) infinite" : "display: none",
        rowStyle: rowBase(fin && ok && done && hasKey) }, stat(label, kind)));
    });
    const guesses = own ? [] : ex.choices.map((c, i) => ({ text: c, on: String(i === s.guess),
      pick: () => { clearInterval(this.runT); this.setState({ guess: s.guess === i ? -1 : i, t: -1 }); },
      style: "min-height: 42px; padding: 0 14px; border-radius: 10px; cursor: pointer; font: 500 14px 'JetBrains Mono', monospace; transition: all .2s; " +
        (i === s.guess ? "background: rgba(203,238,243,0.14); border: 1.5px solid #CBEEF3; color: #FFFFFF" : "background: transparent; border: 1px solid rgba(255,255,255,0.16); color: #D1D5DB") }));
    const vSpan = (txt, c) => ({ text: txt, style: "font-size: 14px; font-weight: 600; color: " + c });
    const mark = (ok) => hasKey ? (ok ? " ✓" : " ✗") : "";
    const verdict = [];
    if (done) {
      if (guessTxt) verdict.push(vSpan(guessTxt === ex.gold ? "You ✓" : "You ✗", guessTxt === ex.gold ? "#CBEEF3" : "#9CA3AF"));
      verdict.push(vSpan("Diffusion" + mark(res.mdlm_ok) + " in " + S + (S === 1 ? " step" : " steps"), "#7AC74F"), vSpan("Copilot" + mark(res.fim_ok), "#EF476F"), vSpan("ChatGPT" + mark(res.ar_ok), "#2DE1FC"));
      verdict.push({ text: hasKey ? "Answer: " + ex.gold : "Your own code: no answer key", style: "margin-left: auto; font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #9CA3AF" });
    }
    const verdictStyle = done ? "display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; padding: 14px 22px; border-top: 1px solid rgba(122,199,79,0.25); background: rgba(122,199,79,0.06); animation: rise .4s ease-out" : "display: none";
    const animate = () => {
      clearInterval(this.runT);
      if (this.calm) { this.setState({ t: total }); return; }
      this.setState({ t: 0 });
      this.runT = setInterval(() => {
        const nt = this.state.t + 1;
        this.setState({ t: nt });
        if (nt >= total + 1) stop();
      }, 160);
    };
    const run = () => {
      if (s.loading) return;
      stop();
      // same request as before (same puzzle and speed)? just replay the animation
      if (res && !own) { animate(); return; }
      if (own && !parts.ok) { this.setState({ err: parts.error }); return; }
      const id = this.reqId;                               // stop() above gave this request a fresh id
      this.setState({ loading: true, err: "", t: -1, res: null });
      const body = own ? { prefix: parts.prefix, suffix: parts.suffix, n: Number(s.ownN), steps: md.steps }
        : { prefix: ex.prefix, suffix: ex.suffix, gold: ex.gold, steps: md.steps };
      fillGap(body)
        .then((r) => { if (id !== this.reqId) return; this.setState((p) => ({ res: r, loading: false, runs: p.runs + 1 })); this.countOnce(); setTimeout(() => { if (id === this.reqId) animate(); }, 30); })
        .catch((e) => { if (id !== this.reqId) return; this.setState({ loading: false, err: e.message || "The models are waking up. Try again in a few seconds." }); });
    };
    const runLabel = s.loading ? "Asking the models…" : (idle ? "Fill the gap →" : (done ? "↻ Run again" : "Filling…"));
    const ownVals = { ownMode: own, notOwn: !own, ownCode: s.ownCode, ownN: s.ownN, fillErr: s.err, hasGuess: !own,
      ownCodeChange: (e) => { stop(); this.setState({ ownCode: e.target.value, res: null, t: -1, err: "" }); },
      ownNChange: (e) => { stop(); this.setState({ ownN: e.target.value, res: null, t: -1 }); },
      openOwn: () => { stop(); this.setState({ own: true, res: null, t: -1, guess: -1, err: "" }); },
      ownBtnStyle: "min-height: 40px; padding: 0 14px; border-radius: 10px; font: 500 14px Urbanist, sans-serif; cursor: pointer; " + (own ? "border: 1px solid #CBEEF3; background: rgba(203,238,243,0.12); color: #FFFFFF" : "border: 1px dashed rgba(255,255,255,0.25); background: transparent; color: #D1D5DB"), puzzleInfo: own ? "your code · " + s.ownN + " hidden pieces" : ex.type + " · " + n + " hidden pieces",
      visitorsOne: s.visitors === 1, visitors: s.visitors == null ? "…" : s.visitors.toLocaleString(), visitorsNext: s.visitors == null ? "the next" : (s.visitors + 1).toLocaleString() };
    // ---- results chart (real numbers from the training logs)
    const E = [1, 2, 4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 112, 128];
    const AR = [6.18, 4.54, 4.12, 4.35, 4.83, 5.28, 6.13, 6.74, 7.44, 7.77, 7.95, 8.08, 8.14, 8.25];
    const FIM = [6.19, 4.56, 4.11, 4.26, 4.62, 5.00, 5.66, 6.20, 6.81, 7.16, 7.34, 7.43, 7.53, 7.62];
    const MD = [7.90, 7.07, 6.55, 6.11, 5.79, 5.44, 4.99, 4.84, 4.71, 4.63, 4.59, 4.56, 4.55, 4.54];
    const X = (e) => 56 + (Math.log2(e) / 7) * 430;   // leaves room for end-of-line labels
    const Y = (v) => 250 - ((v - 3.5) / 5) * 220;
    const pts = (vals) => vals.map((v, i) => X(E[i]).toFixed(1) + "," + Y(v).toFixed(1)).join(" ");
    // ---- results: finding tabs
    const RT = [["FINDING 1", "They memorize, it keeps learning", "#2DE1FC"],
                ["FINDING 2", "Twice as many gaps filled", "#7AC74F"],
                ["FINDING 3", "Faster, at a cost", "#EF476F"]];
    const rtabs = RT.map((t, i) => ({ kick: t[0], title: t[1], sel: String(s.rtab === i),
      pick: () => this.setState({ rtab: i }),
      kickStyle: "font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.14em; color: " + (s.rtab === i ? t[2] : "#9CA3AF"),
      style: "display: flex; flex-direction: column; align-items: flex-start; gap: 6px; min-height: 76px; padding: 16px 22px; border: none; cursor: pointer; text-align: left; font-family: Urbanist, sans-serif; transition: background .25s; " +
        (s.rtab === i ? "background: rgba(255,255,255,0.05); box-shadow: inset 0 -3px 0 " + t[2] : "background: transparent; box-shadow: inset 0 -3px 0 transparent") }));
    // finding 1: scrubber over the logged read-throughs
    const ri = s.rIdx, sx = X(E[ri]).toFixed(1);
    const fmt = (v) => v.toFixed(2);
    const best = (arr) => arr.indexOf(Math.min(...arr)) === ri;
    const ro = (name, color, v, isBest) => ({ name, val: fmt(v) + (isBest ? "  · its best" : ""),
      style: "display: flex; flex-direction: column; gap: 4px; padding: 10px 12px; border-radius: 10px; background: rgba(255,255,255,0.03); border: 1px solid " + (isBest ? color : "rgba(255,255,255,0.08)"),
      valStyle: "font-family: 'JetBrains Mono', monospace; font-size: 18px; color: " + color });
    const readout = [ro("ChatGPT-style · AR", "#2DE1FC", AR[ri], best(AR)),
                     ro("Copilot-style · FIM", "#EF476F", FIM[ri], best(FIM)),
                     ro("Diffusion · MDLM", "#7AC74F", MD[ri], best(MD))];
    // finding 2: per gap type (real numbers from the paired bootstrap run)
    const em = s.metric === "em";
    const G2 = [["All 600 gaps", "", [3.7, 3.3, 8.7], [31, 26, 70]],
                ["One line", "200 gaps", [5.5, 4.0, 13.5], [28, 28, 79]],
                ["Expression", "200 gaps", [5.5, 6.0, 12.5], [40.5, 33, 78.5]],
                ["Block of 2–5 lines", "200 gaps · nobody got one exactly right", [0, 0, 0], [23.5, 17.5, 51.5]]];
    const MC = [["ChatGPT · AR", "#2DE1FC"], ["Copilot · FIM", "#EF476F"], ["Diffusion · MDLM", "#7AC74F"]];
    const groups = G2.map((g, gi) => ({ name: g[0], sub: g[1],
      style: "display: flex; flex-direction: column; gap: 9px; padding: 14px 16px; border-radius: 14px; " + (gi === 0 ? "background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1)" : "border: 1px solid rgba(255,255,255,0.05)"),
      bars: MC.map((m, k) => { const v = (em ? g[2] : g[3])[k];
        return { name: m[0], val: (em ? v.toFixed(1) : (v % 1 ? v.toFixed(1) : String(v))) + "%",
          nameStyle: "font-family: 'JetBrains Mono', monospace; font-size: 12px; color: " + m[1],
          fill: "display: block; height: 100%; border-radius: 5px; background: " + m[1] + "; width: " + Math.min(100, v / (em ? 15 : 100) * 100).toFixed(1) + "%; transform-origin: left; animation: grow 1.1s " + (0.08 * k + 0.05 * gi).toFixed(2) + "s cubic-bezier(.2,.7,.2,1) both" }; }) }));
    const metricPills = [["em", "Exactly right"], ["ast", "Valid Python"]].map((m) => ({ label: m[1], pick: () => this.setState({ metric: m[0] }),
      style: "min-height: 36px; padding: 0 14px; border-radius: 8px; border: none; font: 600 13px Urbanist, sans-serif; cursor: pointer; " + (s.metric === m[0] ? "background: #CBEEF3; color: #04161A" : "background: transparent; color: #D1D5DB") }));
    // finding 3: diffusion steps vs quality (real numbers from the steps sweep)
    const SP = [["One shot", "1 step", 6.3, 26, "1", "step", "One step already beats the ChatGPT-style model.", "Filling every hidden piece at once, in a single step, it still got the exact answer more often than the ChatGPT-style model did in about 19 word-by-word steps (6.3% vs 3.7%). But only 26% of its answers were valid Python: pieces chosen in the same step can't see each other, so brackets and commas clash."],
                ["Quick", "2 steps", 7.5, 36, "2", "steps", "Two steps fix some of the clashes.", "Splitting the work in two lets the second half see the first, so more answers fit together (36% valid Python, 7.5% exactly right)."],
                ["Fast", "≈4 steps (up to 4)", 8.2, 46, "≈4", "steps", "Nearly full accuracy with 5× fewer steps.", "With about four steps it is almost as accurate as the careful setting (8.2% vs 8.7%), using roughly 5 times fewer steps than the ChatGPT-style model. Valid Python climbs to 46%."],
                ["Balanced", "≈7 steps (up to 8)", 8.7, 57, "≈7", "steps", "Full accuracy; syntax still improving.", "Exact matches have caught up with the careful setting; what still improves with more steps is whether the code parses (57%)."],
                ["Careful", "≈19 steps (one per piece)", 8.7, 70, "≈19", "steps", "Same number of steps as ChatGPT-style, far better results.", "Revealing one piece per step takes about as many steps as the ChatGPT-style model, but gets 8.7% exactly right and 70% valid Python, against 3.7% and 31%."]];
    const sel = SP[s.speed];
    const speeds = SP.map((x, i) => ({ label: x[0], steps: x[1], em: x[2] + "%", ast: x[3] + "%", pressed: String(i === s.speed),
      pick: () => this.setState({ speed: i }),
      emFill: "display: block; height: 100%; border-radius: 4px; background: #7AC74F; width: " + (x[2] / 10 * 100).toFixed(0) + "%",
      astFill: "display: block; height: 100%; border-radius: 4px; background: #7AC74F; opacity: .7; width: " + x[3] + "%",
      style: "display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; width: 100%; padding: 12px 16px; border-radius: 12px; cursor: pointer; font-family: Urbanist, sans-serif; transition: border-color .2s, background .2s; " +
        (i === s.speed ? "background: rgba(122,199,79,0.08); border: 1px solid rgba(122,199,79,0.55)" : "background: transparent; border: 1px solid rgba(255,255,255,0.08)") }));
    speeds.push({ label: "ChatGPT-style · AR", steps: "≈19 steps, for comparison", em: "3.7%", ast: "31%", pressed: "false", pick: () => {},
      emFill: "display: block; height: 100%; border-radius: 4px; background: #2DE1FC; width: 37%",
      astFill: "display: block; height: 100%; border-radius: 4px; background: #2DE1FC; opacity: .7; width: 31%",
      style: "display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; width: 100%; padding: 12px 16px; border-radius: 12px; cursor: default; font-family: Urbanist, sans-serif; background: transparent; border: 1px dashed rgba(45,225,252,0.4)" });
    const spSel = { big: sel[4], bigSub: sel[5], head: sel[6], body: sel[7] };
    const shows = [
      "On the same small set of Python code, the diffusion model (MDLM) filled in hidden code about twice as often as the ChatGPT-style (AR) and Copilot-style (FIM) models, even after I tried to improve both.",
      "It kept improving through 128 read-throughs of the data, while the other two started memorizing after just 4.",
      "The lead held up when re-tested on 10,000 reshuffled sets of puzzles."
    ];
    const notShows = [
      "That ChatGPT, Copilot or Gemini Diffusion themselves would rank the same way.",
      "That diffusion is faster in real seconds, not just in steps.",
      "That the result holds for other languages, bigger models or more data."
    ];
    const FAQ = [
      ["Is this ChatGPT, Copilot or Gemini Diffusion?", "No", "#2DE1FC",
       "These are three tiny (~14M-parameter) models I trained myself on Python only. They use the same methods as those products, but they are far smaller, and most of their answers are wrong."],
      ["Isn't it easier when the model knows how long the gap is?", "Yes, for all three", "#7AC74F",
       "The diffusion model has to know how many blanks to fill, so every model gets the same hint. That keeps the comparison fair, but a real autocomplete tool would not know the length."],
      ["So diffusion is 19 times faster?", "Not exactly", "#2DE1FC",
       "It needs far fewer steps, but my ChatGPT-style (AR) decoder skips a standard speed-up called a KV cache. With it, each of its steps gets much cheaper, so step counts overstate the real-world speed gap."],
      ["Are all the scores exact?", "One is an estimate", "#7AC74F",
       "The prediction score for the diffusion model (MDLM) is a cautious estimate, an upper bound; the ChatGPT-style and Copilot-style scores are exact. Gap-filling accuracy is exact for all three."],
      ["Did the published 'uncertainty spike' finding hold up?", "No, not here", "#7AC74F",
       "A recent paper found that sudden jumps in a diffusion model's uncertainty predict its mistakes. In my tiny model they did not, and simply checking how long the gap was predicted failures better."],
      ["Why did the Copilot-style model (FIM) do so badly?", "A known stumble", "#EF476F",
       "With this little data it rarely got the first piece of the gap right, and one wrong start threw off the rest. Retraining it with the gap placed right after the code before it (the SPM layout) helped a little: 3.3% to 3.8% exactly right, level with ChatGPT-style but still far behind diffusion's 8.7%."],
      ["Did you try to make the other two better?", "Yes, two fixes", "#2DE1FC",
       "Dropout slowed the ChatGPT-style model's memorizing (its best point moved from 4 to 8 read-throughs) and nudged it from 3.7% to 4.3%, a gain within the noise. The SPM layout lifted the Copilot-style model to 3.8%. Diffusion still found about twice as many exact answers as the best of them. More tuning could narrow the gap, but these were the two most obvious fixes."],
      ["Would this hold for bigger models or other languages?", "Unknown yet", "#9CA3AF",
       "This is one language and one small dataset. I trained every model three times with different random seeds, and the result held each time: diffusion 8.3 to 9.0% exactly right, the others 2.7 to 3.7%. Bigger models or more data could still change the picture."]
    ];
    const faq = FAQ.map((f, i) => {
      const open = s.faq === i;
      return { q: f[0], short: f[1], a: f[3], open, expanded: String(open),
        toggle: () => this.setState({ faq: open ? -1 : i }),
        dot: "flex-shrink: 0; width: 8px; height: 8px; border-radius: 50%; background: " + f[2],
        chev: "flex-shrink: 0; width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; border: 1px solid rgba(255,255,255,0.2); font-size: 18px; line-height: 1; color: #E5E7EB; transition: transform .25s; transform: rotate(" + (open ? "45deg" : "0deg") + ")",
        cardStyle: "border-radius: 14px; transition: border-color .25s, background .25s; border: 1px solid " + (open ? "rgba(45,225,252,0.4)" : "rgba(255,255,255,0.1)") + "; background: " + (open ? "rgba(10,16,22,0.95)" : "rgba(5,8,12,0.85)") };
    });
    return {
      ...howVals, ...navVals, ...ownVals,
      titleText, titleBox, heroAns, heroLines, heroGapText, heroGapStyle, heroCaption, stats, examples, modes, mode: md, ex, run, runLabel, preLines, postLines, gapRows, guesses, verdict, verdictStyle, shows, notShows, faq, rtabs, r0: s.rtab === 0, r1: s.rtab === 1, r2: s.rtab === 2, scrubX: sx, dotAR: Y(AR[ri]).toFixed(1), dotFIM: Y(FIM[ri]).toFixed(1), dotMD: Y(MD[ri]).toFixed(1), rIdx: ri, rLabel: E[ri] + (E[ri] === 1 ? " time" : " times"), scrub: (e) => this.setState({ rIdx: Number(e.target.value) }), readout, metricPills, groups, speeds, spSel,
      arPts: pts(AR), fimPts: pts(FIM), mdlmPts: pts(MD),
      yTicks: [4, 5, 6, 7, 8].map((v) => ({ y: Y(v).toFixed(1), ty: (Y(v) + 4).toFixed(1), label: String(v) })),
      xTicks: [1, 2, 4, 8, 16, 32, 64, 128].map((e) => ({ x: X(e).toFixed(1), label: String(e) })),
      floorY: Y(6.69).toFixed(1), floorLabelY: (Y(6.69) + 16).toFixed(1),
      arEndY: (Y(8.25) + 4).toFixed(1), fimEndY: (Y(7.62) + 4).toFixed(1), mdlmEndY: (Y(4.54) + 4).toFixed(1), mdlmEndY2: (Y(4.54) + 19).toFixed(1)
    };
  }

  render() {
    const v = this.renderVals();
    return (
      <div style={css(ROOT_STYLE)}>
        <Background v={v} />
        <Nav v={v} />
        <Hero v={v} />
        <KeyNumbers v={v} />
        <HowItWorks v={v} />
        <FillTheGap v={v} />
        <Results v={v} />
        <Limitations v={v} />
        <Footer v={v} />
      </div>
    );
  }
}