// BACKGROUND: Aurora only (React Bits: Aurora, colorStops #2DE1FC #7AC74F #EF476F), fixed behind the page
// Generated from the approved design (Main.dc.html). Values come from App.renderVals() as `v`.
import React from "react";
import { css } from "../css.js";

export default function Background({ v }) {
  return (
    <>
      <div aria-hidden="true" style={css("position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden")}>
        <div style={css("position: absolute; left: -10%; right: -10%; top: -20%; height: 80vh; filter: blur(90px); opacity: 0.42")}>
          <div style={css("position: absolute; left: 2%; top: 0; width: 52%; height: 70%; border-radius: 50%; background: radial-gradient(closest-side, #7AC74F, transparent); animation: drift1 15s ease-in-out infinite")} />
          <div style={css("position: absolute; left: 38%; top: 10%; width: 45%; height: 62%; border-radius: 50%; background: radial-gradient(closest-side, #2DE1FC, transparent); animation: drift2 19s ease-in-out infinite")} />
          <div style={css("position: absolute; left: 68%; top: -6%; width: 36%; height: 55%; border-radius: 50%; background: radial-gradient(closest-side, #EF476F, transparent); animation: drift1 23s ease-in-out infinite reverse")} />
        </div>
        <div style={css("position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.4) 45%, rgba(0,0,0,0.78) 100%)")} />
      </div>
    </>
  );
}