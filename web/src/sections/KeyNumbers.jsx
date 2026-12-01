// KEY NUMBERS (React Bits: CountUp + AnimatedContent)
// Generated from the approved design (Main.dc.html). Values come from App.renderVals() as `v`.
import React from "react";
import { css } from "../css.js";

export default function KeyNumbers({ v }) {
  return (
    <>
      <section style={css("position: relative; max-width: 1200px; margin: 0 auto; padding: 0 32px 40px")}>
        <div style={css("display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px")}>
          {(v.stats || []).map((st, k_5) => (
            <React.Fragment key={k_5}>
              <div className="rise spot" style={css(st.cardStyle)}>
                <p style={css(st.numStyle)}>
                  {st.value}
                  <span style={css("font-size: 20px; color: #9CA3AF")}>
                    {st.vs}
                  </span>
                </p>
                <p style={css("margin: 0; font-size: 15px; line-height: 1.55; color: #D1D5DB")}>
                  {st.text}
                </p>
              </div>
            </React.Fragment>
          ))}
        </div>
      </section>
    </>
  );
}