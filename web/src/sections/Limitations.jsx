// LIMITATIONS: an honest scorecard + the questions a skeptic would ask (accordion)
// Generated from the approved design (Main.dc.html). Values come from App.renderVals() as `v`.
import React from "react";
import { css } from "../css.js";

export default function Limitations({ v }) {
  return (
    <>
      <section id="honest" style={css("position: relative; max-width: 1200px; margin: 0 auto; padding: 96px 32px; display: flex; flex-direction: column; gap: 36px")}>
        <div className="rise" style={css("display: flex; flex-direction: column; gap: 14px; align-items: center; text-align: center")}>
          <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.18em; color: #EF476F")}>
            {"// LIMITATIONS"}
          </p>
          <h2 style={css("margin: 0; font-size: clamp(32px, 4.6vw, 48px); line-height: 1.12; font-weight: 300")}>
            {"What this can "}
            <span style={css("color: #2DE1FC")}>
              {"and can't tell you"}
            </span>
          </h2>
          <p style={css("margin: 0; font-size: 18px; font-weight: 300; line-height: 1.6; color: #D1D5DB; max-width: 660px")}>
            {"A small, honest experiment. Here is exactly how far the results go, and the questions worth asking before you quote them."}
          </p>
        </div>
        <div style={css("display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start")}>
          {/* honest scorecard */}
          <div className="rise" style={css("flex: 1 1 420px; min-width: 0; border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; background: rgba(5,8,12,0.9); overflow: hidden")}>
            <div style={css("padding: 22px 24px; border-bottom: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 6px")}>
              <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.14em; color: #7AC74F")}>
                {"THE HONEST SCORECARD"}
              </p>
              <p style={css("margin: 0; font-size: 22px; font-weight: 500")}>
                {"How far the results go"}
              </p>
            </div>
            <div style={css("padding: 20px 24px; display: flex; flex-direction: column; gap: 14px")}>
              <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.14em; color: #7AC74F")}>
                {"WHAT THIS SHOWS"}
              </p>
              {(v.shows || []).map((x, k_7) => (
                <React.Fragment key={k_7}>
                  <div style={css("display: flex; gap: 12px; align-items: flex-start")}>
                    <span aria-hidden="true" style={css("flex-shrink: 0; width: 24px; height: 24px; border-radius: 50%; background: rgba(122,199,79,0.16); color: #7AC74F; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700")}>
                      {"\u2713"}
                    </span>
                    <p style={css("margin: 0; font-size: 15px; line-height: 1.6; color: #E5E7EB")}>
                      {x}
                    </p>
                  </div>
                </React.Fragment>
              ))}
            </div>
            <div style={css("padding: 20px 24px 24px; border-top: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.02); display: flex; flex-direction: column; gap: 14px")}>
              <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.14em; color: #9CA3AF")}>
                {"WHAT THIS DOES NOT SHOW"}
              </p>
              {(v.notShows || []).map((x, k_7) => (
                <React.Fragment key={k_7}>
                  <div style={css("display: flex; gap: 12px; align-items: flex-start")}>
                    <span aria-hidden="true" style={css("flex-shrink: 0; width: 24px; height: 24px; border-radius: 50%; background: rgba(255,255,255,0.08); color: #D1D5DB; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700")}>
                      {"\u2717"}
                    </span>
                    <p style={css("margin: 0; font-size: 15px; line-height: 1.6; color: #D1D5DB")}>
                      {x}
                    </p>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
          {/* the questions a skeptic would ask */}
          <div className="rise" style={css("flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 10px; animation-delay: .1s")}>
            <p style={css("margin: 0 0 4px; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.14em; color: #9CA3AF")}>
              {"QUESTIONS A SKEPTIC WOULD ASK \u00b7 TAP TO OPEN"}
            </p>
            {(v.faq || []).map((q, k_6) => (
              <React.Fragment key={k_6}>
                <div style={css(q.cardStyle)}>
                  {" "}
                  <button onClick={q.toggle} aria-expanded={q.expanded} style={css("width: 100%; min-height: 60px; padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px; border: none; background: transparent; color: #FFFFFF; font: 500 17px Urbanist, sans-serif; text-align: left; cursor: pointer")}>
                    <span style={css("display: flex; align-items: center; gap: 12px")}>
                      <span aria-hidden="true" style={css(q.dot)} />
                      {q.q}
                    </span>
                    <span aria-hidden="true" style={css(q.chev)}>
                      {"+"}
                    </span>
                  </button>
                  {" "}
                  {q.open ? (
                    <>
                      <div style={css("padding: 0 20px 20px 40px; display: flex; flex-direction: column; align-items: flex-start; gap: 10px; animation: rise .35s ease-out both")}>
                        <span style={css("padding: 4px 10px; border-radius: 999px; background: rgba(45,225,252,0.1); color: #2DE1FC; font-size: 13px; font-weight: 700")}>
                          {q.short}
                        </span>
                        <p style={css("margin: 0; font-size: 15px; line-height: 1.7; color: #D1D5DB")}>
                          {q.a}
                        </p>
                      </div>
                    </>
                  ) : null}
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}