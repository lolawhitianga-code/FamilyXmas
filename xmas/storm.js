const OFF_KEY = "xmas_storm_off";
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];

const reindeer = (x, nose) => `<g transform="translate(${x} 0)"><g class="rd" style="animation-delay:-${x % 7 / 10}s">
  <g class="lg a"><path d="M10 62 l-9 17 M36 61 l11 15" stroke="#6B3F1D" stroke-width="4.5" stroke-linecap="round"/></g>
  <g class="lg b"><path d="M14 62 l-3 19 M32 62 l5 18" stroke="#8A5529" stroke-width="4.5" stroke-linecap="round"/></g>
  <path d="M5 50 q-6 -5 -3 -9 q5 2 7 6z" fill="#F4E8D6"/>
  <ellipse cx="22" cy="55" rx="19" ry="10.5" fill="#8A5529"/><ellipse cx="22" cy="60" rx="13" ry="4.5" fill="#B98550"/>
  <path d="M31 54 L40 32 L50 38 L39 60Z" fill="#8A5529"/>
  <path d="M43 27 q-8 -7 -6 -19 M39 18 l-8 -4 M47 27 q-2 -9 5 -17 M48 18 l8 -3" stroke="#D9B98A" stroke-width="2.8" stroke-linecap="round" fill="none"/>
  <path d="M40 30 l-9 -2 l7 7z" fill="#6B3F1D"/><ellipse cx="49" cy="33" rx="10.5" ry="7.5" fill="#8A5529"/><ellipse cx="57" cy="36" rx="5.5" ry="4.5" fill="#B98550"/>
  <circle cx="49" cy="30.5" r="1.7" fill="#1b130f"/><circle cx="61.5" cy="35" r="${nose ? 4 : 2.4}" fill="${nose ? "#F0202C" : "#2b1a10"}"/>
  <path d="M33 47 L43 57" stroke="#C4142F" stroke-width="4.5"/><circle cx="43" cy="57" r="2.6" fill="#F3C64B"/></g></g>`;

const SLEIGH = `<svg viewBox="0 -14 345 124" width="100%" aria-hidden="true">
  <path d="M96 58 Q150 44 170 52 T240 52 T316 52" stroke="#7A1E1A" stroke-width="2" fill="none"/>
  ${reindeer(128)}${reindeer(200)}${reindeer(272, true)}
  <path d="M8 48 q-4 -30 16 -36 q22 -4 24 14 l2 26z" fill="#8C5A2B"/><path d="M18 16 q8 5 20 0" stroke="#F3C64B" stroke-width="3" fill="none"/>
  <rect x="6" y="30" width="14" height="16" fill="#1C7A4F"/><path d="M13 30 v16 M6 37 h14" stroke="#F3C64B" stroke-width="2.4"/>
  <g class="um"><path d="M88 46 L96 2" stroke="#4a4a4a" stroke-width="2.6"/><path d="M74 -10 Q82 4 96 4 Q110 4 120 -8 L113 -2 L107 -10 L99 -3 L91 -11 L84 -3Z" fill="#1E6F99" stroke="#12465F" stroke-width="1.4" stroke-linejoin="round"/></g>
  <path d="M48 66 q-2 -30 18 -31 q20 1 19 31z" fill="#C4142F"/><path d="M48 58 h37" stroke="#1b1b1b" stroke-width="5"/><rect x="63" y="54.5" width="8" height="7" fill="#F3C64B"/>
  <path d="M76 42 L90 45" stroke="#C4142F" stroke-width="8" stroke-linecap="round"/><circle cx="91" cy="45" r="4.4" fill="#fff"/>
  <circle cx="67" cy="25" r="11" fill="#F6C9A8"/><path d="M56 25 q0 20 13 20 q12 -2 10 -19 q-5 5 -11 3 q-7 1 -12 -4z" fill="#fff"/>
  <circle cx="71" cy="22" r="1.5" fill="#1b130f"/><circle cx="77" cy="25.5" r="2.5" fill="#E88D73"/>
  <path d="M56 18 Q60 2 72 6 Q80 9 78 18Z" fill="#C4142F"/><path class="tail" d="M62 9 Q50 0 40 8" stroke="#C4142F" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="39" cy="9" r="4.2" fill="#fff"/><path d="M55 18 h24" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
  <path d="M2 40 Q2 78 26 80 L92 80 Q112 78 108 52 Q98 64 84 60 L30 60 Q14 58 12 40 Q7 34 2 40Z" fill="#A3162F" stroke="#F3C64B" stroke-width="2.6"/>
  <path d="M28 80 v12 M84 80 v12" stroke="#C9A14A" stroke-width="4"/><path d="M8 93 H104 Q120 93 117 78" stroke="#C9A14A" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`;

const CSS = `#storm{position:fixed;inset:0;z-index:39;pointer-events:none;overflow:hidden;contain:strict}
#storm canvas{position:absolute;inset:0;width:100%;height:100%}
#storm .sky{position:absolute;inset:0;background:linear-gradient(180deg,rgba(38,52,72,.5),rgba(38,52,72,.12) 38%,rgba(38,52,72,.06))}
#storm .bolt{position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0) 65%);opacity:0}
#storm .sl{position:absolute;left:0;top:0;width:min(74vw,340px);will-change:transform;visibility:hidden}
#storm .rd{animation:st-bob .5s ease-in-out infinite alternate}
#storm .lg{transform-box:fill-box;transform-origin:50% 0;animation:st-leg .28s ease-in-out infinite alternate}
#storm .lg.b{animation-direction:alternate-reverse}
#storm .um{transform-origin:88px 46px;animation:st-um .33s ease-in-out infinite alternate}
#stormBtn{position:fixed;left:10px;bottom:calc(150px + env(safe-area-inset-bottom));z-index:42;min-height:44px;padding:8px 14px;border:2px solid #fff;border-radius:999px;
  background:#1D4660;color:#fff;font:700 15px/1.2 var(--body);box-shadow:0 4px 12px rgba(0,0,0,.3)}
@keyframes st-bob{to{transform:translateY(-4px)}}
@keyframes st-leg{from{transform:rotate(-22deg)}to{transform:rotate(22deg)}}
@keyframes st-um{from{transform:rotate(-9deg)}to{transform:rotate(12deg)}}`;

let layer = null, frame = 0;

function begin(until){
  layer = document.createElement("div"); layer.id = "storm"; layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `<div class="sky"></div><canvas></canvas><div class="sl">${SLEIGH}</div><div class="bolt"></div>`;
  document.documentElement.appendChild(layer);
  const cv = layer.querySelector("canvas"), x = cv.getContext("2d"), sl = layer.querySelector(".sl"), bolt = layer.querySelector(".bolt");
  let W, H, navH;
  const size = () => {
    const k = Math.min(devicePixelRatio || 1, 1.5), nav = document.querySelector(".nav");
    W = innerWidth; H = innerHeight; navH = nav ? innerHeight - nav.getBoundingClientRect().top : 0;
    cv.width = W * k; cv.height = H * k; x.setTransform(k, 0, 0, k, 0, 0); x.textAlign = "center"; x.textBaseline = "middle";
  };
  size(); addEventListener("resize", size);

  const drops = Array.from({ length: Math.min(230, Math.round(W * H / 2300)) }, () => ({ x: rnd(-.4, 1) * W, y: rnd(0, H), v: rnd(850, 1350), l: rnd(14, 30) }));
  const floats = ["⛺", "🎁", "🦆", "🩴", "🎄"].map((g, i) => ({ g, x: W * (i + .5) / 5, v: rnd(10, 24), s: rnd(26, 36), p: rnd(0, 6) }));
  let rings = [], junk = [], flight = null, nextFlight = .6, gustAt = 2.5, boltAt = 6, t = 0, last = performance.now();

  const wave = (px, level, i) => level + Math.sin(px / 46 + t * (1.7 + i * .5) + i * 2) * 5 + Math.sin(px / 19 - t * 2.3 + i) * 2.2;
  const water = (level, i, colour) => {
    x.beginPath(); x.moveTo(0, H);
    for(let px = 0; px <= W + 12; px += 12) x.lineTo(px, wave(px, level, i));
    x.lineTo(W + 12, H); x.closePath(); x.fillStyle = colour; x.fill();
  };
  const sway = () => {
    if(/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
    document.querySelectorAll(".card,.door,.logo,.nav b").forEach(el => {
      const r = el.getBoundingClientRect(); if(r.bottom < 0 || r.top > H) return;
      const a = Math.min(1.4, 220 / Math.max(r.height, 1)) * rnd(.6, 1);
      el.animate([0, 1, -.5, .8, -.3, 0].map(k => ({ transform:`translateX(${4 * k}px) rotate(${a * k}deg)` })), { duration: 1900, easing: "ease-in-out", composite: "add" });
    });
  };

  const tick = now => {
    if(Date.now() >= until){ end(); document.getElementById("stormBtn").remove(); return; }
    frame = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    x.clearRect(0, 0, W, H);

    if(t > gustAt + 2.4) gustAt = t + rnd(5, 9);
    const inGust = t >= gustAt, gust = inGust ? Math.sin((t - gustAt) / 2.4 * Math.PI) : 0, wind = 230 + 620 * Math.max(0, gust);
    if(inGust && t - dt < gustAt){
      sway();
      for(let i = 0; i < 9; i++) junk.push({ g: pick(["🍃", "🍃", "🍂", "🧦", "🎀"]), x: rnd(-160, -20), y: rnd(.08, .75) * H, vx: rnd(.7, 1.2), vy: rnd(-50, 40), r: 0, vr: rnd(-7, 7), s: rnd(18, 28), fall: 0 });
    }
    if(t > boltAt){ boltAt = t + rnd(14, 24); bolt.animate([{ opacity: 0 }, { opacity: .6, offset: .2 }, { opacity: 0 }], { duration: 900, easing: "ease-out" }); }

    const level = H - (navH + H * (.13 + .045 * Math.sin(t * .3))) * Math.min(1, t / 3);

    x.strokeStyle = "rgba(62,104,142,.5)"; x.lineWidth = 1.5; x.lineCap = "round"; x.beginPath();
    drops.forEach(d => {
      d.y += d.v * dt; d.x += wind * dt;
      if(d.y > level){ if(rings.length < 40 && d.x > 0 && d.x < W) rings.push({ x: d.x, a: 0 }); d.y = rnd(-60, 0); d.x = rnd(-.7, 1) * W; }
      x.moveTo(d.x, d.y); x.lineTo(d.x - d.l * wind / d.v, d.y - d.l);
    });
    x.stroke();

    water(level - 7, 0, "rgba(64,132,164,.28)");
    floats.forEach(f => {
      f.x += (f.v + wind * .05) * dt; if(f.x > W + 40) f.x = -40;
      const y = wave(f.x, level, 1);
      x.save(); x.translate(f.x, y - f.s * .22); x.rotate((wave(f.x + 14, level, 1) - y) / 14 + Math.sin(t * 1.6 + f.p) * .16);
      x.font = f.s + "px sans-serif"; x.fillStyle = "#000"; x.fillText(f.g, 0, 0); x.restore();
    });
    water(level, 1, "rgba(38,104,140,.36)");
    x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 1.3;
    rings = rings.filter(r => (r.a += dt * 2.6) < 1);
    rings.forEach(r => { x.globalAlpha = 1 - r.a; x.beginPath(); x.ellipse(r.x, wave(r.x, level, 1) + 3, 2 + r.a * 9, 1 + r.a * 2.6, 0, 0, 7); x.stroke(); });
    x.globalAlpha = 1;

    junk = junk.filter(j => j.x < W + 60 && j.y < level + 10);
    junk.forEach(j => {
      j.vy += j.fall * dt; j.x += wind * j.vx * dt; j.y += (j.vy + Math.sin(t * 5 + j.s) * 40) * dt; j.r += j.vr * dt;
      x.save(); x.translate(j.x, j.y); x.rotate(j.r); x.font = j.s + "px sans-serif"; x.fillStyle = "#000"; x.fillText(j.g, 0, 0); x.restore();
    });

    if(!flight && t > nextFlight) flight = { at: t, dir: Math.random() < .6 ? 1 : -1, y: rnd(.1, .48) * H, roll: Math.random() < .6, dropped: false };
    if(flight){
      const sw = sl.offsetWidth, p = (t - flight.at) / 10;
      if(p >= 1){ flight = null; nextFlight = t + rnd(1.5, 4); sl.style.visibility = "hidden"; }
      else {
        const along = p + .055 * Math.sin(p * Math.PI * 6), go = Math.max(0, Math.min(1, (p - .42) / .16)), spin = flight.roll ? 360 * go * go * (3 - 2 * go) : 0;
        const fromLeft = -sw + (W + sw) * along, px = flight.dir > 0 ? fromLeft : W - sw - fromLeft;
        const py = flight.y + Math.sin(p * 13) * 34 + Math.sin(p * 31) * 9;
        const tilt = Math.sin(p * 17) * 11 + spin;
        sl.style.visibility = "visible";
        sl.style.transform = `translate(${px}px,${py}px) scaleX(${flight.dir}) rotate(${tilt}deg)`;
        if(p > .48 && !flight.dropped){
          flight.dropped = true;
          for(let i = 0; i < 4; i++) junk.push({ g: "🎁", x: px + sw / 2 + rnd(-30, 30), y: py + 40, vx: rnd(.1, .5), vy: rnd(-170, -40), r: 0, vr: rnd(-6, 6), s: 26, fall: 420 });
        }
      }
    }
  };
  frame = requestAnimationFrame(tick);
  layer.stop = () => removeEventListener("resize", size);
}
function end(){ cancelAnimationFrame(frame); layer.stop(); layer.remove(); layer = null; }

export function startStorm(until){
  if(matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  const btn = document.createElement("button"); btn.id = "stormBtn"; btn.type = "button";
  const paint = () => { btn.textContent = layer ? "☂️ Stop the storm" : "⛈️ Storm"; };
  btn.onclick = () => {
    if(layer){ end(); localStorage.setItem(OFF_KEY, "1"); } else { localStorage.removeItem(OFF_KEY); begin(until); }
    paint();
  };
  if(!localStorage.getItem(OFF_KEY)) begin(until);
  paint(); document.documentElement.appendChild(btn);
}
