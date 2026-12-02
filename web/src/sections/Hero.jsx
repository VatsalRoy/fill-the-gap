// HERO: centered headline with a filling gap + "one gap, three AIs" teaser (React Bits: DecryptedText, AnimatedContent, SpotlightCard)
// Generated from the approved design (Main.dc.html). Values come from App.renderVals() as `v`.
import React from "react";
import { css } from "../css.js";
import { LINKS } from "../config.js";

export default function Hero({ v }) {
  return (
    <>
      <section id="top" style={css("position: relative")}>
        <div style={css("max-width: 1200px; margin: 0 auto; padding: 72px 32px 80px; display: flex; flex-direction: column; align-items: center; gap: 48px")}>
          <div style={css("display: flex; flex-direction: column; align-items: center; text-align: center; gap: 24px; max-width: 860px")}>
            {/* live counter (React Bits: Counter) */}
            <div className="rise" style={css("display: inline-flex; align-items: center; gap: 10px; padding: 8px 16px; border-radius: 999px; background: rgba(5,8,12,0.75); border: 1px solid rgba(255,255,255,0.1); font-size: 14px; color: #D1D5DB")}>
              <span style={css("width: 8px; height: 8px; border-radius: 50%; background: #7AC74F; animation: pulse 2s ease-in-out infinite")} />
              <span>
                <b style={css("color: #FFFFFF; font-family: 'JetBrains Mono', monospace")}>
                  {v.visitors}
                </b>
                {v.visitorsOne ? " person has filled a gap so far" : " people have filled a gap so far"}
              </span>
            </div>
            <h1 className="rise" style={css("margin: 0; font-size: clamp(42px, 7vw, 76px); line-height: 1.08; font-weight: 300; letter-spacing: -0.025em; animation-delay: .08s")}>
              {"Can an AI fill the "}
              <span style={css(v.titleBox)}>
                {v.titleText}
              </span>
              <br className="dbr" />
              {" in your code?"}
            </h1>
            <p className="rise" style={css("margin: 0; font-size: clamp(17px, 2.2vw, 21px); line-height: 1.6; font-weight: 300; color: #D1D5DB; max-width: 700px; animation-delay: .16s")}>
              {"I built three tiny AI coding models from scratch, each writing the way a famous tool does: "}
              <b style={css("color: #2DE1FC; font-weight: 600")}>
                {"ChatGPT"}
              </b>
              {", "}
              <b style={css("color: #EF476F; font-weight: 600")}>
                {"Copilot"}
              </b>
              {" and "}
              <b style={css("color: #7AC74F; font-weight: 600")}>
                {"Gemini Diffusion"}
              </b>
              {". Then I hid pieces of real Python from them. One got about twice as many gaps exactly right, even after I tried to improve the other two."}
            </p>
            <div className="rise" style={css("display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; animation-delay: .24s")}>
              <a className="shine" href="#play" style={css("display: inline-flex; align-items: center; min-height: 52px; padding: 0 28px; border-radius: 12px; background: #CBEEF3; color: #04161A; font-weight: 700; font-size: 16px; text-decoration: none")}>
                {"Fill a gap yourself"}
              </a>
              <a href="#how" style={css("display: inline-flex; align-items: center; min-height: 52px; padding: 0 24px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.2); color: #FFFFFF; font-weight: 600; font-size: 16px; text-decoration: none")}>
                {"How it works"}
              </a>
            </div>
            {LINKS.paper ? (
            <a className="rise" href={LINKS.paper} style={css("display: inline-flex; align-items: center; gap: 8px; margin-top: -8px; color: #CBEEF3; font-size: 15px; font-weight: 500; text-decoration: none; animation-delay: .28s")}>
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M8 13h8" /><path d="M8 17h5" /></svg>
              {"Read the research paper (IEEE format, PDF) \u2192"}
            </a>
            ) : null}
          </div>
          {/* teaser: one gap, three answers */}
          <div className="rise" style={css("width: 100%; max-width: 960px; border: 1px solid rgba(255,255,255,0.1); border-radius: 22px; background: rgba(5,8,12,0.82); overflow: hidden; box-shadow: 0 40px 120px -40px rgba(45,225,252,0.25); animation-delay: .3s")}>
            <div style={css("display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: 12px 18px; border-bottom: 1px solid rgba(255,255,255,0.08); font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #9CA3AF")}>
              <span style={css("width: 10px; height: 10px; border-radius: 50%; background: #EF476F")} />
              <span style={css("width: 10px; height: 10px; border-radius: 50%; background: #F5C542")} />
              <span style={css("width: 10px; height: 10px; border-radius: 50%; background: #7AC74F")} />
              <span style={css("margin-left: 6px")}>
                {"example.py"}
              </span>
              <span style={css("margin-left: auto; letter-spacing: 0.1em")}>
                {"ONE GAP \u00b7 THREE AIs"}
              </span>
            </div>
            <div className="hero-code" style={css("padding: 22px 24px; font-family: 'JetBrains Mono', monospace; font-size: 16px; line-height: 2; color: #9CA3AF; overflow-x: auto; white-space: nowrap")}>
              {(v.heroLines || []).map((ln, k) => (
                <div key={k} style={css(ln.gap ? "white-space: pre; background: rgba(255,255,255,0.03); margin: 0 -24px; padding: 0 24px" : "white-space: pre")}>
                  <span style={css("color: #4B5563; display: inline-block; width: 28px")}>{ln.n}</span>
                  {ln.pre}
                  {ln.gap ? <span style={css(v.heroGapStyle)}>{v.heroGapText}</span> : null}
                  {ln.post}
                </div>
              ))}
            </div>
            <div style={css("display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); border-top: 1px solid rgba(255,255,255,0.08)")}>
              {(v.heroAns || []).map((h, k_7) => (
                <React.Fragment key={k_7}>
                  <div className="hans" style={css(h.cardStyle)}>
                    {" "}
                    <span style={css(`font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.12em; color: ${h.color}`)}>
                      {h.name}
                    </span>
                    {" "}
                    <span style={css(h.ansStyle)}>
                      {h.ans}
                    </span>
                    {" "}
                    <span style={css(h.verdictStyle)}>
                      {h.verdict}
                    </span>
                    {" "}
                  </div>
                </React.Fragment>
              ))}
            </div>
            <p style={css("margin: 0; padding: 14px 22px; border-top: 1px solid rgba(255,255,255,0.08); font-size: 14px; line-height: 1.5; color: #9CA3AF; text-align: center")}>
              {v.heroCaption}
            </p>
          </div>
          <p className="rise" style={css("margin: -24px 0 0; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.14em; color: #9CA3AF; text-align: center; animation-delay: .38s")}>
            {"PYTORCH \u00b7 OWN TOKENIZER \u00b7 14M PARAMS \u00b7 5M TOKENS \u00b7 KAGGLE T4"}
          </p>
        </div>
      </section>
    </>
  );
}