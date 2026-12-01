// HOW IT WORKS: step-through player (React Bits: SpotlightCard + AnimatedContent)
// Generated from the approved design (Main.dc.html). Values come from App.renderVals() as `v`.
import React from "react";
import { css } from "../css.js";

export default function HowItWorks({ v }) {
  return (
    <>
      <section id="how" style={css("position: relative; max-width: 1200px; margin: 0 auto; padding: 96px 32px 40px; display: flex; flex-direction: column; gap: 32px")}>
        <div className="rise" style={css("display: flex; flex-direction: column; gap: 14px; align-items: center; text-align: center")}>
          <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.18em; color: #2DE1FC")}>
            {"// HOW IT WORKS"}
          </p>
          <h2 style={css("margin: 0; font-size: clamp(32px, 4.6vw, 48px); line-height: 1.12; font-weight: 300")}>
            {"Three ways an AI "}
            <span style={css("color: #2DE1FC")}>
              {"can write code"}
            </span>
          </h2>
          <p style={css("margin: 0; font-size: 18px; font-weight: 300; line-height: 1.6; color: #D1D5DB; max-width: 660px")}>
            {"Same gap, three different writers. Pick one and watch what it can see and the order it writes in. I trained a tiny model of each kind on exactly the same data, so only the method differs."}
          </p>
        </div>
        <div className="rise" style={css("border: 1px solid rgba(255,255,255,0.1); border-radius: 22px; background: rgba(5,8,12,0.86); overflow: hidden")}>
          <div role="tablist" aria-label="Ways to write code" style={css("display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); border-bottom: 1px solid rgba(255,255,255,0.08)")}>
            {(v.howTabs || []).map((h, k_6) => (
              <React.Fragment key={k_6}>
                {" "}
                <button role="tab" aria-selected={h.sel} onClick={h.pick} style={css(h.style)}>
                  {" "}
                  <span style={css(`font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.14em; color: ${h.color}`)}>
                    {h.eyebrow}
                  </span>
                  {" "}
                  <span style={css("font-size: 20px; font-weight: 600; color: #FFFFFF")}>
                    {h.title}
                  </span>
                  {" "}
                  <span style={css("font-size: 14px; line-height: 1.45; color: #9CA3AF")}>
                    {h.like}
                  </span>
                  {" "}
                </button>
                {" "}
              </React.Fragment>
            ))}
          </div>
          <div style={css("display: flex; flex-wrap: wrap; gap: 28px; padding: clamp(16px, 4vw, 28px)")}>
            <div style={css("flex: 3 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 12px")}>
              <div style={css("border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; background: #070B10; overflow: hidden")}>
                <div style={css("display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-bottom: 1px solid rgba(255,255,255,0.06); font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #9CA3AF")}>
                  <span style={css("width: 10px; height: 10px; border-radius: 50%; background: #EF476F")} />
                  <span style={css("width: 10px; height: 10px; border-radius: 50%; background: #F5C542")} />
                  <span style={css("width: 10px; height: 10px; border-radius: 50%; background: #7AC74F")} />
                  <span style={css("margin-left: 8px")}>
                    {v.howFile}
                  </span>
                  <span style={css(`margin-left: auto; color: ${v.howColor}`)}>
                    {v.howView}
                  </span>
                </div>
                <div className="howcode" style={css("padding: 18px 0; font-family: 'JetBrains Mono', monospace; font-size: 15px; line-height: 2; overflow-x: auto")}>
                  {(v.howLines || []).map((ln, k_9) => (
                    <React.Fragment key={k_9}>
                      <div style={css(ln.rowStyle)}>
                        <span className="hgut" style={css(ln.gutStyle)}>
                          {ln.gut}
                        </span>
                        <span style={css(ln.codeStyle)}>
                          {(ln.segs || []).map((g, k_13) => (
                            <React.Fragment key={k_13}>
                              <span style={css(g.style)}>
                                {g.text}
                              </span>
                            </React.Fragment>
                          ))}
                        </span>
                        <span style={css(ln.noteStyle)}>
                          {ln.note}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
              <div style={css("display: flex; flex-wrap: wrap; gap: 8px 18px; font-size: 13px; color: #9CA3AF")}>
                <span style={css("display: inline-flex; align-items: center; gap: 6px")}>
                  <span style={css("width: 18px; height: 12px; border-radius: 3px; background: #2B3742")} />
                  {"hidden blank"}
                </span>
                <span style={css("display: inline-flex; align-items: center; gap: 6px")}>
                  <span style={css(`width: 18px; height: 12px; border-radius: 3px; background: ${v.howColor}`)} />
                  {"just written"}
                </span>
                <span style={css("display: inline-flex; align-items: center; gap: 6px")}>
                  <span style={css("width: 18px; height: 12px; border-radius: 3px; background: rgba(255,255,255,0.25); filter: blur(2px)")} />
                  {"it can't see this"}
                </span>
              </div>
            </div>
            <div style={css("flex: 2 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 18px")}>
              <div style={css("display: flex; align-items: center; gap: 8px")}>
                {(v.howDots || []).map((d, k_8) => (
                  <React.Fragment key={k_8}>
                    <button aria-label={d.label} onClick={d.go} style={css(d.style)} />
                  </React.Fragment>
                ))}
                <span style={css(`margin-left: auto; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.12em; color: ${v.howColor}`)}>
                  {v.howStepLabel}
                </span>
              </div>
              <div style={css("min-height: 210px; display: flex; flex-direction: column; gap: 12px")}>
                <h3 style={css("margin: 0; font-size: 26px; line-height: 1.25; font-weight: 500")}>
                  {v.howCapTitle}
                </h3>
                <p style={css("margin: 0; font-size: 17px; line-height: 1.65; color: #D1D5DB")}>
                  {v.howCapBody}
                </p>
              </div>
              <div style={css("display: flex; gap: 8px")}>
                <button onClick={v.howBack} style={css(v.howBtnGhost)}>
                  {"\u2190 Back"}
                </button>
                <button onClick={v.howPlay} style={css(v.howBtnMain)}>
                  {v.howPlayLabel}
                </button>
                <button onClick={v.howNext} style={css(v.howBtnGhost)}>
                  {"Next \u2192"}
                </button>
              </div>
              <div style={css("display: flex; gap: 10px; align-items: baseline; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08)")}>
                <span style={css(`font-size: 36px; font-weight: 300; color: ${v.howColor}`)}>
                  {v.howPasses}
                </span>
                <span style={css("font-size: 14px; line-height: 1.5; color: #9CA3AF")}>
                  {v.howPassesText}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="rise" style={css("display: flex; flex-direction: column; gap: 14px")}>
          <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.16em; color: #9CA3AF")}>
            {"AT A GLANCE"}
          </p>
          <div style={css("border: 1px solid rgba(255,255,255,0.1); border-radius: 18px; background: rgba(5,8,12,0.82); overflow: hidden")}>
            <div style={css("display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-bottom: 1px solid rgba(255,255,255,0.08)")}>
              {(v.glanceHeads || []).map((gh, k_7) => (
                <React.Fragment key={k_7}>
                  <div style={css(gh.style)}>
                    <span style={css(`width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; background: ${gh.color}`)} />
                    <span>
                      {gh.name}
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </div>
            {(v.glance || []).map((gr, k_6) => (
              <React.Fragment key={k_6}>
                <div style={css(gr.rowStyle)}>
                  <p style={css("margin: 0; grid-column: 1 / -1; padding: 14px 20px 0; font-size: 13px; color: #9CA3AF")}>
                    {gr.q}
                  </p>
                  {(gr.cells || []).map((c, k_9) => (
                    <React.Fragment key={k_9}>
                      <p style={css(c.style)}>
                        {c.text}
                      </p>
                    </React.Fragment>
                  ))}
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}