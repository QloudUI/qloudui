const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); // everything shown came from a model
const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : "#888888");
const middle = (a) => a.toSorted((x, y) => x - y)[Math.floor(a.length / 2)];
const PLAN = { walls: 0.114, themes: 0.0855, "claude-haiku-5-5": 0.0012, "claude-sonnet-5-5": 0.0235 }; // docs/plans/ai-server-plan.md
const FONT = { serif: "Georgia, serif", mono: "Consolas, monospace", tech: "Consolas, monospace", handwritten: "'Segoe Print', cursive", condensed: "'Arial Narrow', sans-serif", rounded: "'Trebuchet MS', sans-serif" };

function costs(name, items, plan) {
  const ok = items.filter((i) => i.state === "ok");
  if (!items.length) return "";
  const avg = ok.reduce((s, i) => s + i.cost, 0) / (ok.length || 1), off = plan && Math.round((avg / plan - 1) * 100), slow = ok.map((i) => i.seconds);
  return `<tr><th scope="row">${name}</th><td>${ok.length} of ${items.length}</td><td>${ok.length ? `$${avg.toFixed(4)}` : "–"}</td><td>${plan ? `$${plan}` : "–"}</td><td>${ok.length && plan ? `${off > 0 ? "+" : ""}${off}%` : "–"}</td><td>${ok.length ? `${middle(slow).toFixed(0)} s` : "–"}</td><td>${ok.length ? `${Math.max(...slow).toFixed(0)} s` : "–"}</td></tr>`;
}
const vote = (key, yes, no) => `<div class="vote" data-key="${esc(key)}" role="group" aria-label="Your verdict"><button type="button" data-v="y" aria-pressed="false">${yes}</button><button type="button" data-v="n" aria-pressed="false">${no}</button></div>`;

/** The page Shimul judges the trial on. Votes stay in this browser. */
export function page(book, paid) {
  const all = Object.entries(book.items), part = (p) => all.filter(([, i]) => i.part === p);
  const walls = part("walls"), themes = part("themes"), chats = part("chats");
  const bad = all.filter(([, i]) => i.state !== "ok");
  const by = (m) => chats.filter(([k]) => k.endsWith(m)).map(([, i]) => i);
  const talks = [...new Set(chats.map(([k]) => k.split(" ")[1]))].map(Number).sort((a, b) => a - b);
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>QloudUI AI trial</title>
<style>
:root{color-scheme:light dark;--bg:light-dark(#f6f7f9,#17181b);--card:light-dark(#fff,#212327);--line:light-dark(#dcdfe5,#383b42);--ink2:light-dark(#555b66,#a9afba);--on:light-dark(#1f5fd0,#8db4ff)}
*{box-sizing:border-box}body{margin:0 auto;max-width:1280px;padding:24px 16px 80px;font:15px/1.5 system-ui,sans-serif;background:var(--bg)}
h1{margin:0}h2{margin:48px 0 4px}p{margin:4px 0 12px;max-width:70ch}.dim{color:var(--ink2)}
.warn{padding:12px 16px;border:2px solid #c47a00;border-radius:10px}.scroll{overflow-x:auto}
table{border-collapse:collapse}th,td{padding:8px 16px 8px 0;text-align:left;border-bottom:1px solid var(--line);white-space:nowrap}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,380px),1fr))}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden}.card>div,.card>details{padding:0 14px}.card>:last-child{padding-bottom:14px}.card h3{margin:12px 14px 4px;font-size:16px}
img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}.card p{overflow-wrap:anywhere}
.vote{display:flex;gap:8px;margin:10px 0}button{font:inherit;min-height:40px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:none;color:inherit;cursor:pointer}button[aria-pressed=true]{border-color:var(--on);color:var(--on);font-weight:600;box-shadow:inset 0 0 0 1px var(--on)}:focus-visible{outline:3px solid var(--on);outline-offset:2px}
.desk{position:relative;aspect-ratio:16/9;padding:18px}.desk b{position:absolute;border-radius:10px;background:var(--s)}.pair{display:grid;gap:12px;grid-template-columns:1fr 1fr}.pair p{margin:4px 0}body:not(.show) .who{visibility:hidden}
@media(max-width:560px){.pair{grid-template-columns:1fr}}
</style>
<h1>QloudUI AI trial</h1>
${paid ? "" : `<p class="warn"><strong>Practice run.</strong> Every picture and answer here is pretend, and no money was spent.</p>`}
<p class="dim">Spent: OpenAI $${(book.spent.OpenAI ?? 0).toFixed(2)}, Claude $${(book.spent.Claude ?? 0).toFixed(2)}. Failed calls that may have been billed are counted at their highest price.</p>
<div class="scroll"><table><thead><tr><th>Part</th><th>Worked</th><th>Real cost each</th><th>Plan</th><th>Difference</th><th>Usual time</th><th>Slowest</th></tr></thead><tbody>
${costs("4K wallpapers", walls.map(([, i]) => i), PLAN.walls)}${costs("Theme recipes", themes.map(([, i]) => i), PLAN.themes)}${["claude-haiku-5-5", "claude-sonnet-5-5"].map((m) => { const n = m.includes("haiku") ? "Haiku" : "Sonnet"; return costs(`Chats with a picture, ${n}`, by(m).filter((i) => i.picture), PLAN[m]) + costs(`Chats, words only, ${n}`, by(m).filter((i) => !i.picture)); }).join("")}
</tbody></table></div>
<p class="dim">The plan passes when the real bill is within 20% of it. These costs are worked out from token counts, so compare the totals with each company's billing page. Theme recipes should come in lower here, because the plan counts longer instructions.</p>
${bad.length ? `<h2>Didn't work</h2><ul>${bad.map(([k, i]) => `<li>${esc(k)}, “${esc(i.ask)}”: ${esc(i.why)}</li>`).join("")}</ul>` : ""}
${walls.length ? `<h2>Wallpapers</h2><p>Open each one full size. Would you put it on your own desktop? Passing is 15 of 20.</p><p><strong data-score="wall"></strong></p><div class="grid">
${walls.filter(([, i]) => i.state === "ok").map(([k, i]) => `<article class="card"><a href="${esc(i.file)}" target="_blank"><img loading="lazy" src="${esc(i.file)}" alt="Wallpaper for: ${esc(i.ask)}"></a><h3>${esc(i.ask)}</h3><div>${vote(k, "I'd use it", "No")}</div><details><summary>What OpenAI was told</summary><p>${esc(i.words)}</p></details></article>`).join("")}</div>` : ""}
${themes.length ? `<h2>Themes</h2><p>A sketch of each recipe with its colours, dock and clock. The wallpaper is only described.</p><p><strong data-score="theme"></strong></p><div class="grid">
${themes.filter(([, i]) => i.state === "ok").map(([k, { ask, recipe: r, problems }]) => {
    const side = r.dock === "bottom" ? "left:30%;right:30%;bottom:8px;height:26px" : `${r.dock === "left" ? "left" : "right"}:8px;top:25%;bottom:25%;width:26px`;
    const at = String(r.clock), clock = at === "off" ? "" : `<span style="position:absolute;font-size:24px;${at.includes("bottom") ? "bottom:40px" : at.includes("top") ? "top:14px" : "top:42%"};${at.includes("left") ? "left:44px" : at.includes("right") ? "right:44px" : "left:0;right:0;text-align:center"}">${r.hour12 ? "9:41 AM" : "09:41"}</span>`;
    return `<article class="card"><div class="desk" style="--s:${hex(r.surface)};background:${hex(r.background)};color:${hex(r.text)};font-family:${FONT[r.font] ?? "system-ui, sans-serif"}">${clock}<b style="${side}"></b><span style="position:absolute;left:44px;top:58%"><strong>${esc(r.name)}</strong><br><span style="color:${hex(r.accent)}">Accent colour</span></span></div><h3>${esc(ask)}</h3><div><p>${esc(r.about)}</p><p class="dim">Wallpaper: ${esc(r.wallpaper)}</p><p class="dim">Font ${esc(r.font)}, ${r.widgets.length ? `widgets ${esc(r.widgets.join(", "))}` : "no widgets"}</p>${problems.length ? `<p class="warn">Problem: ${esc(problems.join("; "))}</p>` : ""}${vote(k, "Fits the wish", "No")}</div></article>`;
  }).join("")}</div>` : ""}
${chats.length ? `<h2>Chats</h2><p>The same message to two Claude models, in mixed order. Mark every answer that is good enough, then see which is which. Haiku costs about a twentieth of Sonnet.</p><p><button type="button" id="who" aria-pressed="false">Show which is which</button></p><p class="who"><strong id="models"></strong></p><div class="grid">
${talks.map((n) => {
    const two = ["claude-haiku-5-5", "claude-sonnet-5-5"].map((m) => [m, book.items[`chat ${n} ${m}`]]).filter(([, i]) => i?.state === "ok");
    if (!two.length) return "";
    if (n % 3 === 0 || n % 5 === 2) two.reverse(); // mixed, but the same on every open
    return `<article class="card"><h3>${esc(two[0][1].ask)}${two[0][1].picture ? ` <span class="dim">(with a picture: ${esc(two[0][1].picture)})</span>` : ""}</h3><div class="pair">${two.map(([m, i]) => `<div><p>${esc(i.say)}</p><p class="dim">${i.did.length ? esc(i.did.join(" · ")) : "Changed nothing"}</p>${i.cut ? `<p class="warn">Cut off by the answer limit.</p>` : ""}<p class="who dim">${m.includes("haiku") ? "Haiku" : "Sonnet"}</p></div>`).join("")}</div><div><div class="vote" data-key="chat ${n}" role="group" aria-label="Your verdict">${two.map(([m], at) => `<button type="button" data-v="${at ? "r" : "l"}" data-model="${m.includes("haiku") ? "Haiku" : "Sonnet"}" aria-pressed="false">${two.length === 1 ? "Good enough" : at ? "Second is good enough" : "First is good enough"}</button>`).join("")}</div></div></article>`;
  }).join("")}</div>` : ""}
<script>
const box="qloudui-trial-${paid ? "real" : "practice"}";let v={};try{v=JSON.parse(localStorage.getItem(box))||{}}catch{}
const draw=()=>{for(const d of document.querySelectorAll(".vote"))for(const b of d.children)b.setAttribute("aria-pressed",(v[d.dataset.key]||"").includes(b.dataset.v));
for(const s of document.querySelectorAll("[data-score]")){const k=[...document.querySelectorAll('.vote[data-key^="'+s.dataset.score+' "]')].map(d=>v[d.dataset.key]);s.textContent=k.filter(x=>x==="y").length+" yes, "+k.filter(x=>x==="n").length+" no, "+k.filter(x=>!x).length+" to go"}
const m=document.getElementById("models");if(m)m.textContent=["Haiku","Sonnet"].map(n=>{const b=[...document.querySelectorAll('[data-model="'+n+'"]')];return n+" is good enough in "+b.filter(x=>x.getAttribute("aria-pressed")==="true").length+" of "+b.length}).join(", ")};
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="who"){b.setAttribute("aria-pressed",document.body.classList.toggle("show"));return}
const k=b.parentElement.dataset.key,c=b.dataset.v,was=v[k]||"";v[k]=k.startsWith("chat")?(was.includes(c)?was.replace(c,""):was+c):was===c?"":c;try{localStorage.setItem(box,JSON.stringify(v))}catch{}draw()});draw();
</script></html>`;
}
