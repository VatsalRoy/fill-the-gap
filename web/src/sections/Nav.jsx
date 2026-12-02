// NAV: floating glass pill (React Bits: PillNav-style) with active-section highlight + reading progress
// Generated from the approved design (Main.dc.html). Values come from App.renderVals() as `v`.
import React from "react";
import { css } from "../css.js";
import { LINKS } from "../config.js";

export default function Nav({ v }) {
  return (
    <>
      <header style={css("position: sticky; top: 0; z-index: 20; padding: 14px 16px 0; pointer-events: none")}>
        <nav aria-label="Main" style={css("pointer-events: auto; position: relative; max-width: 1120px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 8px 8px 18px; border-radius: 999px; background: rgba(6,10,14,0.72); backdrop-filter: blur(16px) saturate(140%); -webkit-backdrop-filter: blur(16px) saturate(140%); border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 12px 40px -12px rgba(0,0,0,0.7)")}>
          <a href="#top" aria-label="fill the gap, home" style={css("display: inline-flex; align-items: center; gap: 10px; text-decoration: none; flex-shrink: 0")}>
            <svg aria-hidden="true" width="28" height="28" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="22" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeDasharray="104 34.2" transform="rotate(42 32 32)" />
              <circle cx="32" cy="32" r="22" fill="none" stroke="#7AC74F" strokeWidth="7" strokeLinecap="round" strokeDasharray="14 124.2" strokeDashoffset="-114" transform="rotate(42 32 32)" style={css("animation: pulse 2.4s ease-in-out infinite")} />
            </svg>
            <span style={css("font-size: 18px; font-weight: 500; letter-spacing: -0.01em; color: #FFFFFF; white-space: nowrap")}>
              {"fill the "}
              <span style={css("color: #7AC74F")}>
                {"gap"}
              </span>
            </span>
          </a>
          <div className="navlinks" style={css("display: flex; align-items: center; gap: 4px; padding: 4px; border-radius: 999px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06)")}>
            {(v.navLinks || []).map((n, k_6) => (
              <React.Fragment key={k_6}>
                <a className="navlink" href={n.href} aria-current={n.cur} style={css(n.style)}>
                  <span style={css(n.dot)} />
                  {n.label}
                </a>
              </React.Fragment>
            ))}
          </div>
          <div style={css("display: flex; align-items: center; gap: 6px; flex-shrink: 0")}>
            {LINKS.paper ? (
            <a className="navpaper" href={LINKS.paper} style={css("display: inline-flex; align-items: center; gap: 7px; height: 42px; padding: 0 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.14); color: #E5E7EB; font-size: 14px; font-weight: 600; text-decoration: none; white-space: nowrap")}>
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M8 13h8" /><path d="M8 17h5" /></svg>
              {"Paper"}
            </a>
            ) : null}
            <a className="navgh" href={LINKS.repo} aria-label="Source code on GitHub" style={css("display: inline-flex; align-items: center; justify-content: center; width: 42px; height: 42px; border-radius: 50%; color: #E5E7EB; text-decoration: none")}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
            </a>
            <a className="shine" href="#play" style={css("display: inline-flex; align-items: center; gap: 6px; height: 42px; padding: 0 18px; border-radius: 999px; background: #CBEEF3; color: #04161A; font-weight: 700; font-size: 14px; text-decoration: none; white-space: nowrap")}>
              {"Try it "}
              <span aria-hidden="true">
                {"\u2192"}
              </span>
            </a>
            <button className="navmenu" aria-label="Menu" aria-expanded={v.menuOpen} onClick={v.toggleMenu} style={css("display: none; width: 42px; height: 42px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.14); background: transparent; color: #FFFFFF; font-size: 18px; cursor: pointer; align-items: center; justify-content: center")}>
              {v.menuIcon}
            </button>
          </div>
          <span aria-hidden="true" style={css("position: absolute; left: 22px; right: 22px; bottom: -1px; height: 2px; border-radius: 2px; overflow: hidden")}>
            <span style={css("display: block; height: 100%; background: linear-gradient(90deg, #2DE1FC, #7AC74F, #EF476F); transform-origin: left; transform: scaleX(var(--ftg-prog, 0))")} />
          </span>
        </nav>
        {v.menuOpen ? (
          <>
            <div className="navsheet" style={css("pointer-events: auto; max-width: 1120px; margin: 8px auto 0; padding: 8px; border-radius: 22px; background: rgba(6,10,14,0.94); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.1); display: flex; flex-direction: column; animation: rise .25s ease-out")}>
              {(v.navLinks || []).map((n, k_7) => (
                <React.Fragment key={k_7}>
                  <a href={n.href} onClick={v.closeMenu} style={css(n.sheetStyle)}>
                    <span style={css(n.dot)} />
                    {n.label}
                  </a>
                </React.Fragment>
              ))}
              <a href={LINKS.repo} style={css("display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-radius: 14px; color: #D1D5DB; text-decoration: none; font-size: 16px; font-weight: 500")}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                  <path d="M9 18c-4.51 2-5-2-7-2" />
                </svg>
                {" Source code"}
              </a>
              {LINKS.paper ? (
              <a href={LINKS.paper} style={css("display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-radius: 14px; color: #D1D5DB; text-decoration: none; font-size: 16px; font-weight: 500")}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M8 13h8" /><path d="M8 17h5" /></svg>
                {" Research paper"}
              </a>
              ) : null}
            </div>
          </>
        ) : null}
      </header>
    </>
  );
}