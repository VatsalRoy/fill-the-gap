// Talks to the FastAPI server (server/main.py). In development Vite forwards /api to port 8000.
const BASE = import.meta.env.VITE_API_BASE || "";

async function call(path, options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, { headers: { "Content-Type": "application/json" }, ...options });
  } catch (e) {
    // network error, or the server crashed before it could answer ("Failed to fetch")
    throw new Error("Could not reach the models. They may be waking up: try again in a few seconds.");
  }
  if (!res.ok) {
    let msg = "Something went wrong (" + res.status + ").";
    try { msg = (await res.json()).detail || msg; } catch (e) {}
    throw new Error(typeof msg === "string" ? msg : "Please check your code and try again.");
  }
  return res.json();
}

/** body: { prefix, suffix, gold? , n?, steps } -> { n, steps, ar[], fim[], mdlm[], commit[], ar_ok, fim_ok, mdlm_ok } */
export const fillGap = (body) => call("/api/fill", { method: "POST", body: JSON.stringify(body) });
export const getCount = () => call("/api/count").then((r) => r.count);
export const hitCount = () => call("/api/count/hit", { method: "POST" }).then((r) => r.count);