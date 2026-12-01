// FILL THE GAP: race inside the code, with an optional guess (React Bits: AnimatedContent, SpotlightCard, ShinyText)
// Generated from the approved design (Main.dc.html). Values come from App.renderVals() as `v`.
import React from "react";
import { css } from "../css.js";

export default function FillTheGap({ v }) {
  return (
    <>
      <section id="play" style={css("position: relative; max-width: 1200px; margin: 0 auto; padding: 96px 32px 40px; display: flex; flex-direction: column; gap: 28px")}>
        <div className="rise" style={css("display: flex; flex-direction: column; gap: 14px; align-items: center; text-align: center")}>
          <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.18em; color: #7AC74F")}>
            {"// FILL THE GAP"}
          </p>
          <h2 style={css("margin: 0; font-size: clamp(32px, 4.6vw, 48px); line-height: 1.12; font-weight: 300")}>
            {"Make a guess. "}
            <span style={css("color: #2DE1FC")}>
              {"Then race the models."}
            </span>
          </h2>
          <p style={css("margin: 0; font-size: 18px; font-weight: 300; line-height: 1.6; color: #D1D5DB; max-width: 680px")}>
            {"One line of code is hidden. Guess what goes there if you like, then let the three models fill it in. Each answer appears right inside the code, so you can compare them side by side."}
          </p>
        </div>
        <div className="rise" style={css("border: 1px solid rgba(255,255,255,0.12); border-radius: 22px; background: rgba(5,8,12,0.86); overflow: hidden")}>
          {/* puzzle picker */}
          <div style={css("display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 14px 18px; border-bottom: 1px solid rgba(255,255,255,0.08)")}>
            <span style={css("font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.12em; color: #9CA3AF; margin-right: 4px")}>
              {"PUZZLE"}
            </span>
            <div role="tablist" aria-label="Puzzles" style={css("display: flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: 12px; background: rgba(255,255,255,0.04)")}>
              {(v.examples || []).map((e, k_7) => (
                <React.Fragment key={k_7}>
                  {" "}
                  <button role="tab" aria-selected={e.sel} onClick={e.pick} style={css(e.tabStyle)}>
                    {e.label}
                  </button>
                  {" "}
                </React.Fragment>
              ))}
            </div>
            <button onClick={v.openOwn} aria-pressed={String(v.ownMode)} style={css(v.ownBtnStyle)}>
              {"+ Your own code"}
            </button>
          </div>
          {/* your own code: mark the gap with <FILL> */}
          {v.ownMode ? (
            <div style={css("display: flex; flex-wrap: wrap; gap: 16px 20px; padding: 20px 22px; border-bottom: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.015)")}>
              <label style={css("flex: 3 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 8px; font-size: 14px; color: #D1D5DB")}>
                <span>Paste Python and put <code style={css("font-family: 'JetBrains Mono', monospace; color: #7AC74F")}>&lt;FILL&gt;</code> where the gap should be</span>
                <textarea value={v.ownCode} onChange={v.ownCodeChange} spellCheck={false} rows={7} style={css("width: 100%; box-sizing: border-box; resize: vertical; padding: 14px 16px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.16); background: #070B10; color: #E5E7EB; font: 14px/1.7 'JetBrains Mono', monospace")} />
              </label>
              <label style={css("flex: 1 1 200px; display: flex; flex-direction: column; gap: 8px; font-size: 14px; color: #D1D5DB")}>
                <span>Gap length: <b style={css("color: #FFFFFF")}>{v.ownN}</b> tokens</span>
                <input type="range" min="1" max="24" value={v.ownN} onChange={v.ownNChange} style={css("accent-color: #7AC74F")} />
                <span style={css("font-size: 13px; line-height: 1.5; color: #9CA3AF")}>A token is a small piece of code, roughly a word or symbol. All three models are told this length.</span>
              </label>
            </div>
          ) : null}
          {/* the editor, with the race inside the hidden line */}
          <div style={css("padding: 20px 0 8px")}>
            <div style={css("display: flex; justify-content: space-between; gap: 12px; padding: 0 22px 10px; font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #9CA3AF")}>
              <span>
                {v.ownMode ? "your_code.py" : "puzzle.py"}
              </span>
              <span>
                {v.puzzleInfo}
              </span>
            </div>
            <div className="ftgcode" style={css("font-family: 'JetBrains Mono', monospace; font-size: 16px; line-height: 1.95; overflow-x: auto; padding-bottom: 6px")}>
              {(v.preLines || []).map((pl, k_7) => (
                <React.Fragment key={k_7}>
                  <div style={css("display: flex; align-items: baseline; white-space: pre; color: #D1D5DB")}>
                    <span className="ftggut" style={css("box-sizing: border-box; flex-shrink: 0; width: 104px; padding-right: 16px; text-align: right; color: #4B5563; font-size: 12px")}>
                      {pl.n}
                    </span>
                    <span>
                      {pl.text}
                    </span>
                  </div>
                </React.Fragment>
              ))}
              <div style={css("margin: 4px 0; padding: 4px 0; background: rgba(255,255,255,0.025); border-top: 1px dashed rgba(122,199,79,0.35); border-bottom: 1px dashed rgba(122,199,79,0.35)")}>
                {(v.gapRows || []).map((r, k_8) => (
                  <React.Fragment key={k_8}>
                    <div style={css(r.rowStyle)}>
                      {" "}
                      <span className="ftgchip" style={css(r.chipStyle)}>
                        {r.chip}
                      </span>
                      {" "}
                      <span style={css("white-space: pre; color: #6B7280")}>
                        {r.pre}
                      </span>
                      <span style={css("white-space: pre")}>
                        {(r.segs || []).map((g, k_12) => (
                          <React.Fragment key={k_12}>
                            <span style={css(g.style)}>
                              {g.text}
                            </span>
                          </React.Fragment>
                        ))}
                      </span>
                      <span style={css(r.caretStyle)}>
                        {"\u258d"}
                      </span>
                      <span style={css("white-space: pre; color: #6B7280")}>
                        {r.post}
                      </span>
                      {" "}
                      <span style={css(r.statusStyle)}>
                        {r.statusIcon}
                        <span className="ftgword">
                          {r.status}
                        </span>
                      </span>
                      {" "}
                    </div>
                  </React.Fragment>
                ))}
              </div>
              {(v.postLines || []).map((pl, k_7) => (
                <React.Fragment key={k_7}>
                  <div style={css("display: flex; align-items: baseline; white-space: pre; color: #D1D5DB")}>
                    <span className="ftggut" style={css("box-sizing: border-box; flex-shrink: 0; width: 104px; padding-right: 16px; text-align: right; color: #4B5563; font-size: 12px")}>
                      {pl.n}
                    </span>
                    <span>
                      {pl.text}
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
          {/* verdict */}
          <div style={css(v.verdictStyle)}>
            {" "}
            <span style={css("font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.12em; color: #7AC74F")}>
              {"RESULT"}
            </span>
            {" "}
            {(v.verdict || []).map((v, k_6) => (
              <React.Fragment key={k_6}>
                <span style={css(v.style)}>
                  {v.text}
                </span>
              </React.Fragment>
            ))}
          </div>
          {v.fillErr ? (
            <p role="alert" style={css("margin: 0; padding: 12px 22px; border-top: 1px solid rgba(239,71,111,0.3); background: rgba(239,71,111,0.08); color: #F7A1B5; font-size: 14px")}>{v.fillErr}</p>
          ) : null}
          {/* controls: guess, speed, go */}
          <div style={css("display: flex; flex-wrap: wrap; align-items: flex-end; gap: 20px 28px; padding: 22px; border-top: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.015)")}>
            {v.hasGuess ? (
            <div style={css("flex: 2 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 10px")}>
              <span style={css("font-size: 14px; color: #D1D5DB")}>
                <b style={css("color: #FFFFFF")}>
                  {"1."}
                </b>
                {" Your guess "}
                <span style={css("color: #6B7280")}>
                  {"(optional)"}
                </span>
              </span>
              <div style={css("display: flex; flex-wrap: wrap; gap: 8px")}>
                {(v.guesses || []).map((q, k_8) => (
                  <React.Fragment key={k_8}>
                    <button onClick={q.pick} aria-pressed={q.on} style={css(q.style)}>
                      {q.text}
                    </button>
                  </React.Fragment>
                ))}
              </div>
            </div>
            ) : null}
            <div style={css("flex: 1 1 250px; min-width: 0; display: flex; flex-direction: column; gap: 10px")}>
              <span style={css("font-size: 14px; color: #D1D5DB")}>
                <b style={css("color: #FFFFFF")}>
                  {"2."}
                </b>
                {" Diffusion speed"}
              </span>
              <div style={css("display: flex; gap: 2px; padding: 3px; border-radius: 12px; background: rgba(255,255,255,0.05)")}>
                {(v.modes || []).map((m, k_8) => (
                  <React.Fragment key={k_8}>
                    <button onClick={m.pick} style={css(m.style)}>
                      {m.label}
                    </button>
                  </React.Fragment>
                ))}
              </div>
              <span style={css("font-size: 13px; color: #9CA3AF")}>
                {v.mode.desc}
              </span>
            </div>
            <div style={css("flex: 1 1 200px; display: flex; flex-direction: column; gap: 10px")}>
              <span style={css("font-size: 14px; color: #D1D5DB")}>
                <b style={css("color: #FFFFFF")}>
                  {"3."}
                </b>
                {" Go"}
              </span>
              <button className="shine" onClick={v.run} style={css("min-height: 54px; width: 100%; padding: 0 24px; border: none; border-radius: 14px; background: #CBEEF3; color: #04161A; font: 700 17px Urbanist, sans-serif; cursor: pointer")}>
                {v.runLabel}
              </button>
            </div>
          </div>
          {/* what the speed setting means on the real test set */}
          <div style={css("display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); border-top: 1px solid rgba(255,255,255,0.08)")}>
            <div style={css("padding: 16px 22px; border-right: 1px solid rgba(255,255,255,0.06)")}>
              <p style={css("margin: 0 0 4px; font-size: 13px; color: #9CA3AF")}>
                {"Diffusion steps per gap"}
              </p>
              <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 20px; color: #7AC74F")}>
                {v.mode.passes}
              </p>
            </div>
            <div style={css("padding: 16px 22px; border-right: 1px solid rgba(255,255,255,0.06)")}>
              <p style={css("margin: 0 0 4px; font-size: 13px; color: #9CA3AF")}>
                {"Exactly right (600 gaps)"}
              </p>
              <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 20px; color: #7AC74F")}>
                {v.mode.em}
              </p>
            </div>
            <div style={css("padding: 16px 22px; border-right: 1px solid rgba(255,255,255,0.06)")}>
              <p style={css("margin: 0 0 4px; font-size: 13px; color: #9CA3AF")}>
                {"Valid Python"}
              </p>
              <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 20px; color: #7AC74F")}>
                {v.mode.ast}
              </p>
            </div>
            <div style={css("padding: 16px 22px")}>
              <p style={css("margin: 0 0 4px; font-size: 13px; color: #9CA3AF")}>
                {"ChatGPT-style, for comparison"}
              </p>
              <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 18px; white-space: nowrap; color: #2DE1FC")}>
                {"\u224819\u00b73.7%\u00b731%"}
              </p>
            </div>
          </div>
        </div>
        <p className="rise" style={css("margin: 0; text-align: center; font-size: 13px; line-height: 1.6; color: #9CA3AF")}>
          {"Your first fill makes you person "}
          <b style={css("color: #FFFFFF")}>
            {v.visitorsNext}
          </b>
          {". Only an anonymous count is stored: no cookies, no IP addresses, no code. The puzzles are hand-picked from the 600 test gaps to show where the models differ; the overall scores are in Results."}
        </p>
      </section>
    </>
  );
}