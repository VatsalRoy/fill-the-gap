// FOOTER
// Generated from the approved design (Main.dc.html). Values come from App.renderVals() as `v`.
import React from "react";
import { css } from "../css.js";
import { LINKS } from "../config.js";

export default function Footer({ v }) {
  return (
    <>
      <footer style={css("position: relative; overflow: hidden; border-top: 1px solid rgba(255,255,255,0.08); background: linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.92))")}>
        <div style={css("max-width: 1200px; margin: 0 auto; padding: 72px 32px 0; display: flex; flex-direction: column; gap: 56px")}>
          {/* closing CTA */}
          <div className="rise" style={css("display: flex; flex-direction: column; align-items: center; text-align: center; gap: 18px")}>
            <p style={css("margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.18em; color: #7AC74F")}>
              {"// YOUR TURN"}
            </p>
            <h2 style={css("margin: 0; font-size: clamp(30px, 4.4vw, 46px); line-height: 1.15; font-weight: 300")}>
              {"Hide some code. "}
              <span style={css("color: #2DE1FC")}>
                {"See who fills it."}
              </span>
            </h2>
            <p style={css("margin: 0; font-size: 16px; color: #9CA3AF")}>
              <span style={css("display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #7AC74F; margin-right: 8px; animation: pulse 2s ease-in-out infinite")} />
              <b style={css("color: #FFFFFF; font-family: 'JetBrains Mono', monospace")}>
                {v.visitors}
              </b>
              {v.visitorsOne ? " person has tried it. It takes about ten seconds." : " people have tried it. It takes about ten seconds."}
            </p>
            <div style={css("display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 4px")}>
              <a className="shine" href="#play" style={css("display: inline-flex; align-items: center; min-height: 50px; padding: 0 26px; border-radius: 999px; background: #CBEEF3; color: #04161A; font-weight: 700; font-size: 16px; text-decoration: none")}>
                {"Fill a gap"}
              </a>
              <a href={LINKS.repo} style={css("display: inline-flex; align-items: center; gap: 8px; min-height: 50px; padding: 0 24px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.2); color: #FFFFFF; font-weight: 600; font-size: 16px; text-decoration: none")}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                  <path d="M9 18c-4.51 2-5-2-7-2" />
                </svg>
                {" Read the code"}
              </a>
            </div>
          </div>
          <div style={css("display: flex; flex-wrap: wrap; gap: 40px 56px; padding-top: 48px; border-top: 1px solid rgba(255,255,255,0.08)")}>
            <div style={css("flex: 1.4 1 300px; display: flex; flex-direction: column; gap: 16px")}>
              <span style={css("display: inline-flex; align-items: center; gap: 10px")}>
                <svg aria-hidden="true" width="32" height="32" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="22" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeDasharray="104 34.2" transform="rotate(42 32 32)" />
                  <circle cx="32" cy="32" r="22" fill="none" stroke="#7AC74F" strokeWidth="7" strokeLinecap="round" strokeDasharray="14 124.2" strokeDashoffset="-114" transform="rotate(42 32 32)" style={css("animation: pulse 2.4s ease-in-out infinite")} />
                </svg>
                <span style={css("font-size: 20px; font-weight: 500; color: #FFFFFF")}>
                  {"fill the "}
                  <span style={css("color: #7AC74F")}>
                    {"gap"}
                  </span>
                </span>
              </span>
              <p style={css("margin: 0; font-size: 15px; line-height: 1.65; color: #D1D5DB; max-width: 380px")}>
                {"A weekend-sized research project by "}
                <a href={LINKS.portfolio} style={css("color: #FFFFFF; font-weight: 600")}>
                  {"Vatsal Roy"}
                </a>
                {". Tokenizer, transformer, three ways of training, decoders and evaluation, all built from scratch."}
              </p>
              <div style={css("display: flex; gap: 8px")}>
                <a className="fsoc" href={LINKS.github} aria-label="GitHub" style={css("display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.14); color: #E5E7EB; text-decoration: none")}>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                    <path d="M9 18c-4.51 2-5-2-7-2" />
                  </svg>
                </a>
                {LINKS.linkedin ? (
                <a className="fsoc" href={LINKS.linkedin} aria-label="LinkedIn" style={css("display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.14); color: #E5E7EB; text-decoration: none")}>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect x="2" y="9" width="4" height="12" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </a>
                ) : null}
                {LINKS.email ? (
                <a className="fsoc" href={"mailto:" + LINKS.email} aria-label="Email" style={css("display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.14); color: #E5E7EB; text-decoration: none")}>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-10 6L2 7" />
                  </svg>
                </a>
                ) : null}
                <a className="fsoc" href={LINKS.portfolio} aria-label="Portfolio" style={css("display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.14); color: #E5E7EB; text-decoration: none")}>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M2 12h20" />
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                </a>
              </div>
            </div>
            <div style={css("flex: 2 1 420px; display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 32px 24px")}>
              <div style={css("display: flex; flex-direction: column; gap: 12px; font-size: 15px")}>
                <p style={css("margin: 0 0 2px; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.14em; color: #2DE1FC")}>
                  {"PROJECT"}
                </p>
                <a className="flink" href={LINKS.repo} style={css("display: flex; flex-direction: column; gap: 2px; color: #E5E7EB; text-decoration: none")}>
                  <span>
                    {"Source code "}
                    <span aria-hidden="true" className="farrow">
                      {"\u2197"}
                    </span>
                  </span>
                  <span style={css("font-size: 13px; color: #6B7280")}>
                    {"GitHub"}
                  </span>
                </a>
                {LINKS.paper ? (
                <a className="flink" href={LINKS.paper} style={css("display: flex; flex-direction: column; gap: 2px; color: #E5E7EB; text-decoration: none")}>
                  <span>
                    {"Research paper "}
                    <span aria-hidden="true" className="farrow">
                      {"\u2197"}
                    </span>
                  </span>
                  <span style={css("font-size: 13px; color: #6B7280")}>
                    {"IEEE format, PDF"}
                  </span>
                </a>
                ) : null}
                {LINKS.weights ? (
                <a className="flink" href={LINKS.weights} style={css("display: flex; flex-direction: column; gap: 2px; color: #E5E7EB; text-decoration: none")}>
                  <span>
                    {"Model weights "}
                    <span aria-hidden="true" className="farrow">
                      {"\u2197"}
                    </span>
                  </span>
                  <span style={css("font-size: 13px; color: #6B7280")}>
                    {"Hugging Face"}
                  </span>
                </a>
                ) : null}
                {LINKS.writeup ? (
                <a className="flink" href={LINKS.writeup} style={css("display: flex; flex-direction: column; gap: 2px; color: #E5E7EB; text-decoration: none")}>
                  <span>
                    {"Write-up "}
                    <span aria-hidden="true" className="farrow">
                      {"\u2197"}
                    </span>
                  </span>
                  <span style={css("font-size: 13px; color: #6B7280")}>
                    {"Read the full story"}
                  </span>
                </a>
                ) : null}
              </div>
              <div style={css("display: flex; flex-direction: column; gap: 12px; font-size: 15px")}>
                <p style={css("margin: 0 0 2px; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.14em; color: #EF476F")}>
                  {"BUILT ON"}
                </p>
                <a className="flink" href="https://github.com/kuleshov-group/mdlm" style={css("display: flex; flex-direction: column; gap: 2px; color: #E5E7EB; text-decoration: none")}>
                  <span>
                    {"MDLM "}
                    <span aria-hidden="true" className="farrow">
                      {"\u2197"}
                    </span>
                  </span>
                  <span style={css("font-size: 13px; color: #6B7280")}>
                    {"Sahoo et al., 2024"}
                  </span>
                </a>
                <a className="flink" href="https://arxiv.org/abs/2207.14255" style={css("display: flex; flex-direction: column; gap: 2px; color: #E5E7EB; text-decoration: none")}>
                  <span>
                    {"Fill in the Middle "}
                    <span aria-hidden="true" className="farrow">
                      {"\u2197"}
                    </span>
                  </span>
                  <span style={css("font-size: 13px; color: #6B7280")}>
                    {"Bavarian et al., 2022"}
                  </span>
                </a>
                <a className="flink" href="https://arxiv.org/abs/2610.40533" style={css("display: flex; flex-direction: column; gap: 2px; color: #E5E7EB; text-decoration: none")}>
                  <span>
                    {"Homebrewed SLMs "}
                    <span aria-hidden="true" className="farrow">
                      {"\u2197"}
                    </span>
                  </span>
                  <span style={css("font-size: 13px; color: #6B7280")}>
                    {"2026"}
                  </span>
                </a>
                <a className="flink" href="https://arxiv.org/abs/2611.12901" style={css("display: flex; flex-direction: column; gap: 2px; color: #E5E7EB; text-decoration: none")}>
                  <span>
                    {"Rethinking in Spikes "}
                    <span aria-hidden="true" className="farrow">
                      {"\u2197"}
                    </span>
                  </span>
                  <span style={css("font-size: 13px; color: #6B7280")}>
                    {"2026"}
                  </span>
                </a>
              </div>
            </div>
          </div>
          <div style={css("display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; padding: 20px 0; border-top: 1px solid rgba(255,255,255,0.08); font-size: 13px; color: #9CA3AF")}>
            <span>
              {"\u00a9 2026 Vatsal Roy \u00b7 MIT license \u00b7 a research toy, not a coding assistant"}
            </span>
            <a className="ftop" href="#top" style={css("display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.14); color: #E5E7EB; text-decoration: none")}>
              {"Back to top "}
              <span aria-hidden="true">
                {"\u2191"}
              </span>
            </a>
          </div>
        </div>
        {/* giant outlined wordmark */}
        <p aria-hidden="true" style={css("margin: 0; padding: 0 16px; text-align: center; font-size: clamp(64px, 17vw, 240px); line-height: 0.82; font-weight: 600; letter-spacing: -0.05em; white-space: nowrap; color: transparent; -webkit-text-stroke: 1px rgba(255,255,255,0.14); user-select: none; transform: translateY(12%)")}>
          {"fill the "}
          <span style={css("-webkit-text-stroke: 1.5px rgba(122,199,79,0.75); color: rgba(122,199,79,0.08)")}>
            {"gap"}
          </span>
        </p>
      </footer>
    </>
  );
}