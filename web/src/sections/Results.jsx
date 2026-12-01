// RESULTS: three findings, one at a time
// Generated from the approved design (Main.dc.html). Values come from App.renderVals() as `v`.
import React from "react";
import { css } from "../css.js";

export default function Results({ v }) {
  return (
    <>
      <section id="results" style={css("position: relative; max-width: 1200px; margin: 0 auto; padding: 96px 32px 40px; display: flex; flex-direction: column; gap: 32px")}>
        <div className="rise" style={css("display: flex; flex-direction: column; gap: 14px; align-items: center; text-align: center")}>
          <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.18em; color: #2DE1FC")}>
            {"// RESULTS"}
          </p>
          <h2 style={css("margin: 0; font-size: clamp(32px, 4.6vw, 48px); line-height: 1.12; font-weight: 300")}>
            {"Three things "}
            <span style={css("color: #2DE1FC")}>
              {"I found"}
            </span>
          </h2>
          <p style={css("margin: 0; font-size: 18px; font-weight: 300; line-height: 1.6; color: #D1D5DB; max-width: 680px")}>
            {"Same tiny models, same 5M tokens of Python, 600 test gaps from code they had never seen. Pick a finding to explore it."}
          </p>
        </div>
        <div className="rise" style={css("border: 1px solid rgba(255,255,255,0.12); border-radius: 22px; background: rgba(5,8,12,0.88); overflow: hidden")}>
          {/* finding tabs */}
          <div role="tablist" aria-label="Findings" style={css("display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); border-bottom: 1px solid rgba(255,255,255,0.08)")}>
            {(v.rtabs || []).map((t, k_6) => (
              <React.Fragment key={k_6}>
                {" "}
                <button role="tab" aria-selected={t.sel} onClick={t.pick} style={css(t.style)}>
                  <span style={css(t.kickStyle)}>
                    {t.kick}
                  </span>
                  <span style={css("font-size: 17px; font-weight: 600; color: #FFFFFF; line-height: 1.3")}>
                    {t.title}
                  </span>
                </button>
                {" "}
              </React.Fragment>
            ))}
          </div>
          {/* FINDING 1: memorization */}
          {v.r0 ? (
            <>
              <div style={css("display: flex; flex-wrap: wrap; animation: rise .45s ease-out both")}>
                <div style={css("flex: 999 1 560px; min-width: 0; padding: 24px 26px; border-right: 1px solid rgba(255,255,255,0.06); display: flex; flex-direction: column; gap: 16px")}>
                  <div className="chartbox" style={css("overflow-x: auto")}>
                    {" "}
                    <svg viewBox="0 0 640 290" role="img" aria-label="Line chart: the ChatGPT-style and Copilot-style models are best after 4 read-throughs, then get much worse by 128; the diffusion model improves steadily" style={css("width: 100%; height: auto")}>
                      {(v.yTicks || []).map((t, k_11) => (
                        <React.Fragment key={k_11}>
                          {" "}
                          <line x1="56" y1={t.y} x2="620" y2={t.y} stroke="rgba(255,255,255,0.06)" />
                          {" "}
                          <text x="48" y={t.ty} textAnchor="end" fontSize="12" fill="#9CA3AF" fontFamily="JetBrains Mono, monospace">
                            {t.label}
                          </text>
                          {" "}
                        </React.Fragment>
                      ))}
                      {(v.xTicks || []).map((t, k_11) => (
                        <React.Fragment key={k_11}>
                          {" "}
                          <text x={t.x} y="270" textAnchor="middle" fontSize="12" fill="#9CA3AF" fontFamily="JetBrains Mono, monospace">
                            {t.label}
                          </text>
                          {" "}
                        </React.Fragment>
                      ))}
                      {" "}
                      <line x1="56" y1={v.floorY} x2="620" y2={v.floorY} stroke="#6B7280" strokeDasharray="5 5" />
                      {" "}
                      <text x="616" y={v.floorLabelY} textAnchor="end" fontSize="11" fill="#9CA3AF" fontFamily="Urbanist, system-ui, sans-serif">
                        {"5-gram counting baseline"}
                      </text>
                      {" "}
                      <line x1={v.scrubX} y1="16" x2={v.scrubX} y2="252" stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />
                      {" "}
                      <polyline points={v.arPts} fill="none" stroke="#2DE1FC" strokeWidth="2.5" strokeDasharray="1600" style={css("animation: draw 2s ease-out both")} />
                      {" "}
                      <polyline points={v.fimPts} fill="none" stroke="#EF476F" strokeWidth="2.5" strokeDasharray="1600" style={css("animation: draw 2s .15s ease-out both")} />
                      {" "}
                      <polyline points={v.mdlmPts} fill="none" stroke="#7AC74F" strokeWidth="3.5" strokeDasharray="1600" style={css("animation: draw 2s .3s ease-out both")} />
                      {" "}
                      <circle cx={v.scrubX} cy={v.dotAR} r="5.5" fill="#2DE1FC" stroke="#05080C" strokeWidth="2" />
                      {" "}
                      <circle cx={v.scrubX} cy={v.dotFIM} r="5.5" fill="#EF476F" stroke="#05080C" strokeWidth="2" />
                      {" "}
                      <circle cx={v.scrubX} cy={v.dotMD} r="5.5" fill="#7AC74F" stroke="#05080C" strokeWidth="2" />
                      {" "}
                      <text x="494" y={v.arEndY} fontSize="12" fill="#2DE1FC" fontFamily="Urbanist, system-ui, sans-serif" fontWeight="700">
                        {"ChatGPT-style \u00b7 AR"}
                      </text>
                      {" "}
                      <text x="494" y={v.fimEndY} fontSize="12" fill="#EF476F" fontFamily="Urbanist, system-ui, sans-serif" fontWeight="700">
                        {"Copilot-style \u00b7 FIM"}
                      </text>
                      {" "}
                      <text x="494" y={v.mdlmEndY} fontSize="12" fill="#7AC74F" fontFamily="Urbanist, system-ui, sans-serif" fontWeight="700">
                        {"Gemini Diffusion-style"}
                      </text>
                      {" "}
                      <text x="494" y={v.mdlmEndY2} fontSize="12" fill="#7AC74F" fontFamily="Urbanist, system-ui, sans-serif" fontWeight="700">
                        {"\u00b7 MDLM (estimate)"}
                      </text>
                      {" "}
                    </svg>
                    {" "}
                  </div>
                  <label style={css("display: flex; flex-direction: column; gap: 8px; font-size: 14px; color: #D1D5DB")}>
                    <span>
                      {"Drag through the read-throughs: "}
                      <b style={css("color: #FFFFFF")}>
                        {v.rLabel}
                      </b>
                    </span>
                    <input type="range" min="0" max="13" step="1" value={v.rIdx} onChange={v.scrub} style={css("width: 100%; height: 28px; accent-color: #2DE1FC")} />
                  </label>
                  <div style={css("display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px")}>
                    {(v.readout || []).map((r, k_10) => (
                      <React.Fragment key={k_10}>
                        <div style={css(r.style)}>
                          <span style={css("font-size: 12px; color: #9CA3AF")}>
                            {r.name}
                          </span>
                          <b style={css(r.valStyle)}>
                            {r.val}
                          </b>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                  <p style={css("margin: 0; font-size: 13px; color: #9CA3AF")}>
                    {"How surprised each model is by code it has never seen (bits per token). Lower is better."}
                  </p>
                </div>
                <div style={css("flex: 1 1 320px; min-width: 0; padding: 28px; display: flex; flex-direction: column; gap: 16px")}>
                  <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.14em; color: #2DE1FC")}>
                    {"WHAT IT MEANS"}
                  </p>
                  <p style={css("margin: 0; font-size: 46px; font-weight: 300; line-height: 1; color: #FFFFFF")}>
                    {"4 "}
                    <span style={css("font-size: 22px; color: #9CA3AF")}>
                      {"vs"}
                    </span>
                    {" "}
                    <span style={css("color: #7AC74F")}>
                      {"128+"}
                    </span>
                  </p>
                  <p style={css("margin: 0; font-size: 20px; line-height: 1.45; font-weight: 500")}>
                    {"The ChatGPT-style models peaked after 4 read-throughs. Diffusion was still improving after 128."}
                  </p>
                  <p style={css("margin: 0; font-size: 15px; line-height: 1.65; color: #D1D5DB")}>
                    {"Reading the same small pile of code over and over, the ChatGPT-style models started memorizing it word for word, and got worse at new code. After 128 read-throughs they did worse than a simple word-counting model. Diffusion hides a different random part of the code every time, so it can't just memorize the answers."}
                  </p>
                  <p style={css("margin: 0; padding: 12px 14px; border-radius: 12px; background: rgba(255,255,255,0.04); font-size: 13px; line-height: 1.6; color: #9CA3AF")}>
                    {"Fine print: at their best, the ChatGPT-style models still predicted new code slightly better (4.19 vs 4.66), and the diffusion number is a cautious estimate."}
                  </p>
                </div>
              </div>
            </>
          ) : null}
          {/* FINDING 2: filling gaps */}
          {v.r1 ? (
            <>
              <div style={css("display: flex; flex-wrap: wrap; animation: rise .45s ease-out both")}>
                <div style={css("flex: 999 1 560px; min-width: 0; padding: 24px 26px; border-right: 1px solid rgba(255,255,255,0.06); display: flex; flex-direction: column; gap: 18px")}>
                  <div style={css("display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px")}>
                    <p style={css("margin: 0; font-size: 15px; color: #D1D5DB")}>
                      {"Each model at its best checkpoint, on 600 hidden gaps"}
                    </p>
                    <div style={css("display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.05)")}>
                      {(v.metricPills || []).map((m, k_11) => (
                        <React.Fragment key={k_11}>
                          <button onClick={m.pick} style={css(m.style)}>
                            {m.label}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                  {(v.groups || []).map((g, k_9) => (
                    <React.Fragment key={k_9}>
                      <div style={css(g.style)}>
                        <div style={css("display: flex; justify-content: space-between; align-items: baseline; gap: 10px")}>
                          <p style={css("margin: 0; font-size: 16px; font-weight: 600")}>
                            {g.name}
                          </p>
                          <p style={css("margin: 0; font-size: 13px; color: #9CA3AF")}>
                            {g.sub}
                          </p>
                        </div>
                        {(g.bars || []).map((b, k_12) => (
                          <React.Fragment key={k_12}>
                            <div style={css("display: grid; grid-template-columns: 128px minmax(0, 1fr) 54px; gap: 12px; align-items: center")}>
                              <span style={css(b.nameStyle)}>
                                {b.name}
                              </span>
                              <div style={css("height: 10px; border-radius: 5px; background: rgba(255,255,255,0.07); overflow: hidden")}>
                                <div style={css(b.fill)} />
                              </div>
                              <span style={css("font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #FFFFFF; text-align: right")}>
                                {b.val}
                              </span>
                            </div>
                          </React.Fragment>
                        ))}
                      </div>
                    </React.Fragment>
                  ))}
                </div>
                <div style={css("flex: 1 1 320px; min-width: 0; padding: 28px; display: flex; flex-direction: column; gap: 16px")}>
                  <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.14em; color: #7AC74F")}>
                    {"WHAT IT MEANS"}
                  </p>
                  <p style={css("margin: 0; font-size: 46px; font-weight: 300; line-height: 1; color: #7AC74F")}>
                    {"8.7% "}
                    <span style={css("font-size: 22px; color: #9CA3AF")}>
                      {"vs 3.7%"}
                    </span>
                  </p>
                  <p style={css("margin: 0; font-size: 20px; line-height: 1.45; font-weight: 500")}>
                    {"Diffusion filled in the exact missing code about twice as often."}
                  </p>
                  <p style={css("margin: 0; font-size: 15px; line-height: 1.65; color: #D1D5DB")}>
                    {"It also left valid Python behind far more often (70% vs 31%), helped by seeing the code on both sides of the gap at every step. The Copilot-style model can see both sides too, but with this little data it struggled to start the gap."}
                  </p>
                  <p style={css("margin: 0; padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(122,199,79,0.3); background: rgba(122,199,79,0.06); font-size: 13px; line-height: 1.6; color: #D1D5DB")}>
                    <b style={css("color: #7AC74F")}>
                      {"Is the lead real?"}
                    </b>
                    {" Re-tested on 10,000 reshuffled puzzle sets: +5.0 points over ChatGPT-style (range +3.0 to +7.0) and +5.3 over Copilot-style (+3.5 to +7.2). No model got a multi-line block exactly right."}
                  </p>
                  <div style={css("padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.03); font-size: 13px; line-height: 1.6; color: #D1D5DB; display: flex; flex-direction: column; gap: 8px")}>
                    <b style={css("color: #FFFFFF")}>{"Could the other two be fixed?"}</b>
                    <span>{"I tried the obvious fix for each, then re-scored all 600 gaps:"}</span>
                    {[["ChatGPT-style + dropout", "3.7% → 4.3%", "#2DE1FC"], ["Copilot-style + SPM layout", "3.3% → 3.8%", "#EF476F"]].map((r) => (
                      <span key={r[0]} style={css("display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap")}>
                        <span style={css("color: " + r[2])}>{r[0]}</span>
                        <span style={css("font-family: 'JetBrains Mono', monospace; color: #FFFFFF")}>{r[1]}</span>
                      </span>
                    ))}
                    <span>{"Diffusion still led the best of them by +4.3 points (range +2.3 to +6.3)."}</span>
                  </div>
                </div>
              </div>
            </>
          ) : null}
          {/* FINDING 3: speed vs quality */}
          {v.r2 ? (
            <>
              <div style={css("display: flex; flex-wrap: wrap; animation: rise .45s ease-out both")}>
                <div style={css("flex: 999 1 560px; min-width: 0; padding: 24px 26px; border-right: 1px solid rgba(255,255,255,0.06); display: flex; flex-direction: column; gap: 10px")}>
                  <p style={css("margin: 0 0 6px; font-size: 15px; color: #D1D5DB")}>
                    {"How many steps the diffusion model may take to fill a gap. Pick a row."}
                  </p>
                  {(v.speeds || []).map((sp, k_9) => (
                    <React.Fragment key={k_9}>
                      {" "}
                      <button onClick={sp.pick} aria-pressed={sp.pressed} style={css(sp.style)}>
                        {" "}
                        <span style={css("flex: 1 1 130px; min-width: 0; display: flex; flex-direction: column; gap: 2px; text-align: left")}>
                          <span style={css("font-size: 15px; font-weight: 600; color: #FFFFFF")}>
                            {sp.label}
                          </span>
                          <span style={css("font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #9CA3AF")}>
                            {sp.steps}
                          </span>
                        </span>
                        {" "}
                        <span style={css("flex: 2 1 240px; min-width: 0; display: flex; flex-direction: column; gap: 6px")}>
                          <span style={css("display: grid; grid-template-columns: 86px minmax(0, 1fr) 44px; gap: 8px; align-items: center; font-size: 12px; color: #9CA3AF")}>
                            {"Exactly right"}
                            <span style={css("height: 8px; border-radius: 4px; background: rgba(255,255,255,0.07); overflow: hidden")}>
                              <span style={css(sp.emFill)} />
                            </span>
                            <b style={css("color: #FFFFFF; font-family: 'JetBrains Mono', monospace; text-align: right")}>
                              {sp.em}
                            </b>
                          </span>
                          <span style={css("display: grid; grid-template-columns: 86px minmax(0, 1fr) 44px; gap: 8px; align-items: center; font-size: 12px; color: #9CA3AF")}>
                            {"Valid Python"}
                            <span style={css("height: 8px; border-radius: 4px; background: rgba(255,255,255,0.07); overflow: hidden")}>
                              <span style={css(sp.astFill)} />
                            </span>
                            <b style={css("color: #FFFFFF; font-family: 'JetBrains Mono', monospace; text-align: right")}>
                              {sp.ast}
                            </b>
                          </span>
                        </span>
                        {" "}
                      </button>
                      {" "}
                    </React.Fragment>
                  ))}
                </div>
                <div style={css("flex: 1 1 320px; min-width: 0; padding: 28px; display: flex; flex-direction: column; gap: 16px")}>
                  <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.14em; color: #2DE1FC")}>
                    {"WHAT IT MEANS"}
                  </p>
                  <p style={css("margin: 0; font-size: 46px; font-weight: 300; line-height: 1; color: #7AC74F")}>
                    {v.spSel.big}{" "}
                    <span style={css("font-size: 22px; color: #9CA3AF")}>
                      {v.spSel.bigSub}
                    </span>
                  </p>
                  <p style={css("margin: 0; font-size: 20px; line-height: 1.45; font-weight: 500")}>
                    {v.spSel.head}
                  </p>
                  <p style={css("margin: 0; font-size: 15px; line-height: 1.65; color: #D1D5DB")}>
                    {v.spSel.body}
                  </p>
                  <p style={css("margin: 0; padding: 12px 14px; border-radius: 12px; background: rgba(255,255,255,0.04); font-size: 13px; line-height: 1.6; color: #9CA3AF")}>
                    {"Fine print: steps are not seconds. My ChatGPT-style decoder skips a standard speed-up (a KV cache), so the real-world speed gap is smaller than the step counts suggest."}
                  </p>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </section>
    </>
  );
}