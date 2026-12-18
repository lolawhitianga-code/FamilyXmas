/* ============================================================
   FARM DOGS — anyone who's bought Pepper (the kelpie) or Lola
   (the French bulldog) in Cargelligong Farms gets them trotting
   along the bottom of every page here. They follow your taps:
   Pepper runs straight over, Lola waddles after and flops flat.
   Tap one for a bark or a snort. They stay home while at the vet.
   The farm lives in the casino's Firestore (farms/x-<who>).
   ============================================================ */
import { me, playSound, isMuted } from "./app.js";

const FARM_API = "https://firestore.googleapis.com/v1/projects/suncitycasino-c77dd/databases/(default)/documents/farms/";
const FARM_KEY = "AIzaSyAtJlkaaHeFCTcFyBXTP1u6_I0yIiy7ibc";
const f1 = n => +n.toFixed(1);
/* ---------- drawn the same as on the farm ---------- */
function dogSvg(w){
  const leg = (x, cls, white) => `<g class="lg ${cls}"><rect x="${x}" y="20" width="3.2" height="11" rx="1.4" fill="#151515"/><rect x="${x - 0.2}" y="27" width="3.6" height="4.6" rx="1.4" fill="${white ? "#f4f2ee" : "#151515"}"/></g>`;
  return `<svg viewBox="0 0 52 36" width="${w}" height="${f1(w * 36 / 52)}" aria-hidden="true">
    <ellipse cx="25" cy="33.5" rx="17" ry="2" fill="#000" opacity=".2"/>
    ${leg(13, "b", 1)}${leg(33, "a")}
    <g class="bdy"><g class="wag"><path d="M9 14 q-6 -2 -8 -9 q5 3 9 5z" fill="#151515"/><path d="M1.2 5.2 q1.4 1.4 3 2" stroke="#f4f2ee" stroke-width="1.6" stroke-linecap="round"/></g>
      <path d="M8 16 Q8 9 18 9 L33 9 Q40 9 41 15 Q41 22 34 23 L16 23 Q8 23 8 16Z" fill="#151515"/>
      <path d="M33 10 Q40 11 40.5 17 Q38 22 33 22 Q35 16 33 10Z" fill="#f4f2ee"/>
      <path d="M14 11 Q24 8 32 10" stroke="#3a3a3a" stroke-width="1.6" fill="none" opacity=".8"/>
      <g class="hd"><path d="M36 9 q2 -6 8 -6 q6 1 6.5 6 q.3 4 -3 5.5 l-5 1.2 q-5 -.5 -6.5 -6.7z" fill="#151515"/>
        <path d="M44 3.4 q1.4 4 1 8 l3 2.4 q2.6 -1.2 2.4 -4 q-.6 -5 -6.4 -6.4z" fill="#f4f2ee"/>
        <path d="M37.6 4.4 l-1.6 -4.6 l5 3.2z M42.4 3.2 l1 -4.4 l2.4 4.4z" fill="#151515"/>
        <circle cx="45.6" cy="7.6" r="1" fill="#1b1310"/><circle cx="45.9" cy="7.3" r=".35" fill="#fff"/>
        <ellipse cx="50.6" cy="9.4" rx="1.3" ry="1" fill="#0a0a0a"/>
        <path d="M47.6 12.4 q1.4 3.2 3 1.4 q-.4 -1.4 -1.4 -1.8z" fill="#e3698a"/>
        <path d="M38.6 13.6 q4 1.6 7 .6" stroke="#c62828" stroke-width="1.6" fill="none"/></g></g>
    ${leg(17, "a", 1)}${leg(37, "b", 1)}</svg>`;
}function frenchieSvg(w){
  const leg = (x, cls) => `<g class="lg ${cls}"><rect x="${x}" y="22" width="4" height="7" rx="1.6" fill="#c99a6b"/><rect x="${x - 0.3}" y="27" width="4.6" height="2.6" rx="1.3" fill="#f2ede4"/></g>`;
  return `<svg viewBox="0 0 48 34" width="${w}" height="${f1(w * 34 / 48)}" aria-hidden="true" class="stand">
    <ellipse cx="22" cy="31.5" rx="15" ry="2" fill="#000" opacity=".2"/>
    ${leg(12, "b")}${leg(27, "a")}
    <g class="bdy"><circle cx="7" cy="14" r="2" fill="#c99a6b"/>
      <path d="M7 16 Q7 8 17 8 L29 8 Q35 8 35 15 Q35 23 28 24 L14 24 Q7 24 7 16Z" fill="#f6f2e8" stroke="#8a7b66" stroke-width="1"/>
      ${[[12, 12], [19, 17], [26, 11], [14, 20], [29, 19], [22, 12]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.1" fill="#f0b43a"/><path d="M${x} ${y - 2.2} l-1 -1.6 M${x} ${y - 2.2} l1 -1.6" stroke="#5d9a2c" stroke-width=".7"/>`).join("")}
      <g class="hd"><circle cx="37" cy="12" r="8" fill="#d0a170" stroke="#8a6a44" stroke-width=".8"/>
        <path d="M31 6 l-2 -7 l6 4z" fill="#3a2e28"/><path d="M40 4.5 l2 -7 l3 7z" fill="#3a2e28"/>
        <path d="M38 13 q5 -2 7.6 1.6 q.6 4 -3.6 5 q-4 .6 -5 -2.6z" fill="#3a302b"/>
        <circle cx="39.5" cy="9.8" r="1.25" fill="#1b130f"/><circle cx="39.8" cy="9.5" r=".4" fill="#fff"/>
        <ellipse cx="44.4" cy="13.6" rx="1.6" ry="1.2" fill="#111"/><path d="M40 18 q2.6 1.6 4.4 0" stroke="#111" stroke-width=".8" fill="none"/></g></g>
    ${leg(16, "a")}${leg(31, "b")}</svg>`;
}function frenchieFlatSvg(w){
  return `<svg viewBox="0 0 48 34" width="${w}" height="${f1(w * 34 / 48)}" aria-hidden="true" class="flat">
    <ellipse cx="22" cy="30" rx="20" ry="2.4" fill="#000" opacity=".2"/>
    <path d="M2 27 h9 v2.6 h-9z M3 24 h8 v2.4 h-8z" fill="#c99a6b"/><path d="M1.4 27 h2.4 v2.6 h-2.4z M2.4 24 h2.2 v2.4 h-2.2z" fill="#f2ede4"/>
    <path d="M10 26 Q10 20 18 20 L30 20 Q35 20 35 25 Q35 29 29 29 L15 29 Q10 29 10 26Z" fill="#f6f2e8" stroke="#8a7b66" stroke-width="1"/>
    ${[[15, 24], [22, 25], [28, 23]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.5" ry="2" fill="#f0b43a"/>`).join("")}
    <rect x="35" y="26" width="9" height="3" rx="1.5" fill="#c99a6b"/><rect x="41" y="26" width="3.6" height="3" rx="1.5" fill="#f2ede4"/>
    <g class="breathe"><circle cx="38" cy="21" r="7.4" fill="#d0a170" stroke="#8a6a44" stroke-width=".8"/>
      <path d="M32.5 15.5 l-2 -6.5 l5.6 3.8z" fill="#3a2e28"/><path d="M41 14 l2 -6.6 l3 6.6z" fill="#3a2e28"/>
      <path d="M39 22 q5 -1.6 7 1.6 q.4 3.4 -3.2 4.2 q-3.6 .4 -4.6 -2.4z" fill="#3a302b"/>
      <path d="M38.6 19 q1.2 .8 2.4 0" stroke="#1b130f" stroke-width=".9" fill="none"/>
      <ellipse cx="45" cy="23" rx="1.4" ry="1.1" fill="#111"/></g>
    <text x="40" y="9" font-size="5" fill="#7a6250" class="zz">z</text></svg>`;
}
/* ---------- whose dogs? ---------- */
const cacheKey = () => "xmas_farmdogs:" + (me ? me.id : "");
async function farmDoc(id){
  const r = await fetch(FARM_API + encodeURIComponent(id) + "?key=" + FARM_KEY + "&mask.fieldPaths=state&mask.fieldPaths=mergedInto&mask.fieldPaths=movedTo");
  if(!r.ok) return null;
  const f = (await r.json()).fields || {};
  return { state: f.state && f.state.stringValue, to: (f.mergedInto || f.movedTo || {}).stringValue };
}
async function fetchDogs(){
  // their own farm, or the family farm they've merged into
  let id = "x-" + me.id, d = null;
  for(let hops = 0; hops < 3 && id; hops++){ d = await farmDoc(id); if(!d) return null; if(d.to && d.to !== id) id = d.to; else break; }
  if(!d || !d.state) return { dog:null, frenchie:null };
  let S = {}; try{ S = JSON.parse(d.state); }catch(e){ return null; }
  return { dog: S.dog || null, frenchie: S.frenchie || null };
}

/* ---------- on screen ---------- */
const CSS = `
#farmDogs{position:fixed;left:0;right:0;bottom:calc(60px + env(safe-area-inset-bottom));height:0;z-index:41;pointer-events:none}
#farmDogs .fd{position:absolute;left:0;bottom:0;pointer-events:auto;cursor:pointer;will-change:transform;-webkit-tap-highlight-color:transparent}
#farmDogs .fd svg{display:block;overflow:visible;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}
#farmDogs .fd .face{display:block;transition:transform .12s}
#farmDogs .fd.left .face{transform:scaleX(-1)}
#farmDogs .fd .lg{transform-box:fill-box;transform-origin:50% 0}
#farmDogs .fd.walking .lg{animation:fdstep .28s ease-in-out infinite alternate}
#farmDogs .fd.walking .lg.b{animation-delay:-.14s}
#farmDogs .fd.run .lg{animation-duration:.15s}
#farmDogs .fd.walking .bdy{animation:fdtrot .14s ease-in-out infinite alternate}
#farmDogs .fd.pepper .wag{transform-box:fill-box;transform-origin:100% 80%;animation:fdwag .35s ease-in-out infinite alternate}
#farmDogs .fd.lola .flat{display:none}
#farmDogs .fd.lola.lying .stand{display:none}
#farmDogs .fd.lola.lying .flat{display:block}
#farmDogs .fd.lola .breathe{transform-box:fill-box;transform-origin:50% 100%;animation:fdbreathe 2.4s ease-in-out infinite}
#farmDogs .fd.lola .zz{animation:fdzz 2.4s ease-in-out infinite}
#farmDogs .fd.hop .face{animation:fdhop .5s ease}
#farmDogs .fd img{display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}
#farmDogs .fd.pepper .pwalk{position:relative;display:none;width:48px}
#farmDogs .fd.pepper .pwalk img{width:100%}
#farmDogs .fd.pepper .pwalk .fa{animation:fdA .3s steps(1) infinite}
#farmDogs .fd.pepper .pwalk .fb{position:absolute;left:0;top:0;animation:fdB .3s steps(1) infinite}
#farmDogs .fd.pepper .prun{display:none;width:56px}
#farmDogs .fd.pepper .psit{width:32px}
#farmDogs .fd.pepper.walking .psit{display:none}
#farmDogs .fd.pepper.walking .pwalk{display:block}
#farmDogs .fd.pepper.walking.run .pwalk{display:none}
#farmDogs .fd.pepper.walking.run .prun{display:block}
#farmDogs .fd.lola .lwalk,#farmDogs .fd.lola .lflat{display:none}
#farmDogs .fd.lola .lwalk{width:44px} #farmDogs .fd.lola .lstand{width:40px} #farmDogs .fd.lola .lflat{width:50px}
#farmDogs .fd.lola.walking .lwalk{display:block}
#farmDogs .fd.lola.walking .lstand,#farmDogs .fd.lola.lying .lstand{display:none}
#farmDogs .fd.lola.lying:not(.walking) .lflat{display:block}
@keyframes fdA{0%{opacity:1}50%{opacity:0}}
@keyframes fdB{0%{opacity:0}50%{opacity:1}}
#farmDogs .fdsay{position:absolute;bottom:34px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#fff;color:#3a2604;border-radius:12px;
  padding:3px 9px;font:800 13px system-ui,sans-serif;box-shadow:0 2px 6px #0004;animation:fdsay 1.3s ease-out forwards;pointer-events:none}
@keyframes fdstep{from{transform:rotate(15deg)}to{transform:rotate(-15deg)}}
@keyframes fdtrot{from{transform:translateY(0)}to{transform:translateY(-.9px)}}
@keyframes fdwag{from{transform:rotate(-12deg)}to{transform:rotate(14deg)}}
@keyframes fdbreathe{50%{transform:scale(1.04)}}
@keyframes fdzz{0%{opacity:0;transform:translate(0,0)}50%{opacity:1}100%{opacity:0;transform:translate(3px,-5px)}}
@keyframes fdhop{40%{transform:translateY(-12px)}}
@keyframes fdsay{0%{opacity:0;margin-bottom:-4px}15%{opacity:1;margin-bottom:0}100%{opacity:0;margin-bottom:22px}}
@media (prefers-reduced-motion:reduce){#farmDogs .fd *{animation:none!important}}`;

const POS_KEY = "xmas_farmdogs_pos";
const DOGS = {};    // pepper / lola -> { el, x, speed, w, timer }
const maxX = w => Math.max(10, innerWidth - w - 90);    // keep clear of the + button on the right
function say(d, text){
  const b = document.createElement("span"); b.className = "fdsay"; b.textContent = text;
  d.el.appendChild(b); setTimeout(() => b.remove(), 1300);
}
function sound(names, vol){
  if(isMuted()) return;
  const n = names[Math.floor(Math.random() * names.length)];
  if(!playSound(n, vol, 0, 0.97 + Math.random() * 0.06)) setTimeout(() => playSound(n, vol), 350);
}
function savePos(){ try{ sessionStorage.setItem(POS_KEY, JSON.stringify(Object.fromEntries(Object.entries(DOGS).map(([k, d]) => [k, d.x])))); }catch(e){} }
// walk (or run) to x; Lola gets up first, and lies back down when she gets there
function goTo(d, x, run){
  x = Math.max(6, Math.min(maxX(d.w), x));
  clearTimeout(d.timer);
  const start = () => {
    const dist = Math.abs(x - d.x); if(dist < 4){ settle(d); return; }
    const secs = Math.max(0.25, dist / (run ? d.run : d.speed));
    d.el.classList.toggle("left", x < d.x); d.el.classList.add("walking"); d.el.classList.toggle("run", !!run);
    d.el.style.transition = `transform ${secs.toFixed(2)}s linear`;
    d.el.style.transform = `translateX(${x.toFixed(0)}px)`;
    d.x = x; savePos();
    d.timer = setTimeout(() => settle(d), secs * 1000);
  };
  if(d.el.classList.contains("lying")){ d.el.classList.remove("lying"); d.timer = setTimeout(start, 450); } else start();
}
function settle(d){
  d.el.classList.remove("walking", "run");
  clearTimeout(d.timer);
  if(d.k === "lola") d.timer = setTimeout(() => d.el.classList.add("lying"), 1500 + Math.random() * 2500);
  else d.timer = setTimeout(() => { if(!document.hidden) goTo(d, d.x + (Math.random() - 0.5) * 120, false); }, 5000 + Math.random() * 7000);   // Pepper has a sniff about
}
function addDog(k, name){
  if(DOGS[k]) return;
  let layer = document.getElementById("farmDogs");
  if(!layer){ layer = document.createElement("div"); layer.id = "farmDogs"; document.body.appendChild(layer);
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); }
  const pepper = k === "pepper", w = pepper ? 46 : 40;
  const el = document.createElement("div"); el.className = "fd " + k + (pepper ? "" : " lying");
  // the painted dogs from the farm game's picture library
  const A = n => `../Casino/images/art/${n}.webp`;
  el.innerHTML = pepper
    ? `<span class="face"><span class="pwalk"><img class="fa" src="${A("pepper_walk_a")}" alt=""><img class="fb" src="${A("pepper_walk_b")}" alt=""></span><img class="prun" src="${A("pepper_run")}" alt=""><img class="psit" src="${A("pepper_sit")}" alt=""></span>`
    : `<span class="face"><img class="lwalk" src="${A("lola_walk")}" alt=""><img class="lstand" src="${A("lola_stand")}" alt=""><img class="lflat" src="${A("lola_sploot")}" alt=""></span>`;
  el.title = name; el.setAttribute("aria-label", name);
  const saved = (() => { try{ return JSON.parse(sessionStorage.getItem(POS_KEY) || "{}"); }catch(e){ return {}; } })();
  const d = DOGS[k] = { k, el, w, name, x: saved[k] != null ? saved[k] : -60, speed: pepper ? 120 : 55, run: pepper ? 300 : 80 };
  el.style.transform = `translateX(${d.x}px)`; layer.appendChild(el);
  el.addEventListener("click", e => {
    e.stopPropagation();
    if(pepper){ sound(["farm_bark1", "farm_bark2", "farm_bark3"], 0.7); say(d, ["Woof!", "Woof woof!", "Ruff!"][Math.floor(Math.random() * 3)]);
      el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop"); }
    else { sound(["farm_snort1", "farm_snort2", "farm_snort3"], 0.8); say(d, ["Snort!", "Snnrrk!", "*snort snort*"][Math.floor(Math.random() * 3)]); }
  });
  // trot in from the side on the first page
  if(saved[k] == null) setTimeout(() => goTo(d, pepper ? 30 : 90, false), 600 + (pepper ? 0 : 900)); else settle(d);
}
function removeDog(k){ const d = DOGS[k]; if(!d) return; clearTimeout(d.timer); d.el.remove(); delete DOGS[k]; }
function show(info){
  const now = Date.now(), dog = info && info.dog, fr = info && info.frenchie;
  if(dog && !(dog.hurt > now)) addDog("pepper", dog.name || "Pepper"); else removeDog("pepper");
  if(fr && !(fr.vet > now)) addDog("lola", "Lola"); else removeDog("lola");
}
// follow the taps: Pepper runs to just beside where you tapped, Lola waddles after
addEventListener("pointerdown", e => {
  if(!DOGS.pepper && !DOGS.lola) return;
  if(e.target.closest && e.target.closest("#farmDogs")) return;
  const x = e.clientX;
  if(DOGS.pepper) goTo(DOGS.pepper, x - 60, true);
  if(DOGS.lola) setTimeout(() => DOGS.lola && goTo(DOGS.lola, x + 20, false), 500);
}, { passive:true, capture:true });
addEventListener("resize", () => Object.values(DOGS).forEach(d => { if(d.x > maxX(d.w)) goTo(d, maxX(d.w), false); }));

export async function startFarmDogs(){
  if(!me || !me.id) return;
  let cached = null; try{ cached = JSON.parse(localStorage.getItem(cacheKey()) || "null"); }catch(e){}
  if(cached) show(cached);
  try{
    const fresh = await fetchDogs();
    if(fresh){ localStorage.setItem(cacheKey(), JSON.stringify(fresh)); show(fresh); }
  }catch(e){ /* offline: the cached dogs will do */ }
}
