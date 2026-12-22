import { T, small, light, rad, hash, blockedOut, onRoad, inPool, groundY, bodyY, SEA, buildWorld, makeSky, Crowd, instanced, VEHICLES, place, canvasTex, doorOf, frontOf, Builder, matSolid, matGlow, solidAt, trunks, signs, tiltSign } from "./campworld.js";
import { S, toW, toP, TYPES, SITES, SITE, siteName, ROADS, SAND, SHORE, lineY, POOL, COURT, CHESS, PLACE, BUILDINGS, TOWN } from "./campmap.js";
import { makeRoom } from "./camprooms.js";

const TAU = Math.PI * 2, turn = (a, b) => ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const STROLL = ROADS.filter(r => !r.town).map(r => { const p = r.p.map(q => toW(...q)), d = [0]; for(let i = 1; i < p.length; i++) d.push(d[i-1] + Math.hypot(p[i][0] - p[i-1][0], p[i][1] - p[i-1][1])); return { p, d, len:d[d.length-1] }; }).filter(r => r.len > 25);
function along(r, s){ const n = Math.floor(s / r.len), back = n % 2, q = back ? r.len - s % r.len : s % r.len; let i = 1; while(i < r.d.length - 1 && r.d[i] < q) i++; const t = (q - r.d[i-1]) / (r.d[i] - r.d[i-1]), [ax, az] = r.p[i-1], [bx, bz] = r.p[i], a = Math.atan2(bx - ax, bz - az) + (back ? Math.PI : 0); return [ax + (bx - ax) * t + Math.cos(a) * 1.7, az + (bz - az) * t - Math.sin(a) * 1.7, a]; }

const DAYSPOTS = (() => { const l = [], add = (px, py, f, pose) => l.push([...toW(px, py), rad(f), pose]);
  for(let i = 0; i < 6; i++) add(POOL.x - 30 + i * 11, POOL.y - 6 + (i % 3) * 6, i * 70, "swim");
  const [px, pz] = toW(POOL.x, POOL.y); for(let i = 0; i < 7; i++) l.push([px - 14 + i * 4.4, pz - 9, 0, "sit"]);
  for(let i = 0; i < 14; i++){ const x = 600 + i * 40, a = lineY(SAND, x), b = lineY(SHORE, x); add(x, a + (b - a) * (.3 + (i % 4) * .17), i * 47, ["sit", "cheer", "", ""][i % 4]); }
  for(let i = 0; i < 5; i++){ const x = 640 + i * 75; add(x, lineY(SHORE, x) + 38, 180 + i * 30, "swim"); }
  add(COURT.x - 6, COURT.y - 4, 180, "cheer"); add(COURT.x + 5, COURT.y + 6, 200, ""); add(CHESS.x - 17, CHESS.y, 90, ""); add(CHESS.x + 17, CHESS.y + 2, 270, "");
  add(PLACE.playground[0] + 7, PLACE.playground[1] + 12, 180, "cheer"); add(PLACE.playground[0] - 14, PLACE.playground[1] + 13, 160, "wave"); add(PLACE.bbqE[0] - 2, PLACE.bbqE[1] + 3, 180, ""); add(PLACE.bbqM[0] - 2, PLACE.bbqM[1] + 3, 180, ""); return l; })();
const NIGHTSPOTS = [[640, 252, 0, "cheer"], [652, 250, 350, ""], [634, 246, 60, "wave"], [600, 236, 90, ""], [600, 244, 80, ""], [1115, 305, 180, ""], [786, 288, 180, ""], [610, 505, 10, "sit"], [622, 507, 350, "sit"], [700, 498, 0, ""]].map(([x, y, f, p]) => [...toW(x, y), rad(f), p]);

export let camp = null;
const near8 = [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 7], [1, -1, 7], [-1, 1, 7], [-1, -1, 7]];
export function route(x0, z0, x1, z1, cost, g, pad){
  const ox = Math.min(x0, x1) - pad, oz = Math.min(z0, z1) - pad, nx = Math.ceil((Math.abs(x1 - x0) + pad * 2) / g), nz = Math.ceil((Math.abs(z1 - z0) + pad * 2) / g);
  const costs = new Uint8Array(nx * nz), best = new Int32Array(nx * nz).fill(1e9), from = new Int32Array(nx * nz).fill(-1), done = new Uint8Array(nx * nz);
  const at = i => [ox + i % nx * g, oz + Math.floor(i / nx) * g], costAt = i => (costs[i] || (costs[i] = cost(...at(i)) + 1)) - 1;
  const cell = (x, z, top) => { const ci = Math.round((x - ox) / g), cj = Math.round((z - oz) / g); let b = -1, bd = 1e9; for(let r = 0; r < (pad - 1) / g && b < 0; r++) for(let j = -r; j <= r; j++) for(let i = -r; i <= r; i += Math.abs(j) === r ? 1 : 2 * r){ const k = (cj + j) * nx + ci + i, d = i * i + j * j; if(d < bd && costAt(k) && costAt(k) <= top){ bd = d; b = k; } } return b; };
  const start = cell(x0, z0, 255), end = cell(x1, z1, 8); if(start < 0 || end < 0) return null;
  const ei = end % nx, ej = Math.floor(end / nx), left = i => { const a = Math.abs(i % nx - ei), b = Math.abs(Math.floor(i / nx) - ej); return 5 * Math.max(a, b) + 2 * Math.min(a, b); };
  const queue = []; const add = (i, f) => (queue[f] || (queue[f] = [])).push(i); best[start] = 0; add(start, left(start)); let last = start;
  for(let f = 0; f < queue.length && last !== end; f++) while(queue[f] && queue[f].length){
    const i = queue[f].pop(); if(done[i]) continue; done[i] = 1; if(left(i) < left(last)) last = i; if(i === end) break;
    const ix = i % nx, iz = Math.floor(i / nx);
    for(const [a, b, w] of near8){ if(ix + a < 0 || ix + a >= nx || iz + b < 0 || iz + b >= nz) continue; const k = i + a + b * nx, c = costAt(k); if(!c || done[k] || (a && b && !(costAt(i + a) && costAt(i + b * nx)))) continue; const n = best[i] + w * c; if(n < best[k]){ best[k] = n; from[k] = i; add(k, n + left(k)); } }
  }
  const cells = []; for(let i = last; i >= 0; i = from[i]) cells.unshift([...at(i), best[i]]); const c1 = cost(x1, z1); if(last === end && c1 && c1 <= 8) cells.push([x1, z1, best[end] + 5]);
  const direct = (a, b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]) / g, n = Math.ceil(len * 2) + 1; let sum = 0; for(let i = 0; i <= n; i++){ const c = cost(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); if(!c) return false; sum += c; } return sum / (n + 1) * len * 5 <= b[2] - a[2] + 5; };
  const out = []; let a = [x0, z0, 0]; cells.forEach((c, i) => { if(i && !direct(a, c)) out.push(a = cells[i - 1]); }); out.push(cells[cells.length - 1]); return out;
}

export function startCamp({ canvas, tags, names, quiet, games, casino, onSpot, onPerson, onPlace, onCar, onHit, sound }){
  const R = new T.WebGLRenderer({ canvas, antialias:!small, powerPreference:"high-performance" });
  let ratio = Math.min(devicePixelRatio || 1, light ? 1 : small ? 1.6 : 1.75); R.setPixelRatio(ratio); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, .15, 1000), sky = makeSky(scene); scene.fog = new T.Fog("#cde8f4", 110, 640);
  const world = buildWorld(scene, names, quiet), crowd = new Crowd(scene, 64), cars = new T.Group(); world.group.add(cars);
  const im = { WAGON:instanced(cars, VEHICLES.WAGON, 40), UTE:instanced(cars, VEHICLES.UTE, 40), VAN:instanced(cars, VEHICLES.VAN, 80), TENT:instanced(cars, VEHICLES.TENT, 60) };

  const boards = {}, boardG = new T.Group(); { const [bx, bz] = toW(...PLACE.boards), b = new Builder(0), g = boardG;
    [["plan", -2.5], ["baby", 0], ["news", 2.5]].forEach(([k, o]) => { for(const s of [-1.05, 1.05]) b.box(o + s, 0, 0, .12, 2.75, .12, "#6B4A32"); b.box(o, .85, -.03, 2.2, 1.6, .08, "#8A5A3C"); b.gable(o, 2.6, 0, .9, .4, 2.5, "#A3162F", Math.PI / 2);
      const t = boards[k] = canvasTex(600, 440, (x, w, h) => { x.fillStyle = "#FFFDF3"; x.fillRect(0, 0, w, h); }), m = new T.Mesh(new T.PlaneGeometry(2.05, 1.48), new T.MeshLambertMaterial({ map:t })); m.position.set(o, 1.65, .03); g.add(m); });
    b.into(g, matSolid); g.position.set(bx, 0, bz); g.rotation.set(0, -Math.PI / 2, 0, "YXZ"); world.group.add(g); }

  const me = { id:"", name:"", look:null, x:0, z:0, ry:Math.PI / 2, y:0, t:0, walk:0, pose:"", poseTill:0, mode:"walk", room:"", at:"" };
  const [sx, sz] = toW(...PLACE.spawn); me.x = sx; me.z = sz;
  let room = null, roomKey = "", others = new Map(), folk = [], vehicles = [], myCar = null, hour = 12, spots = [], spot = null, walkTo = null, stuck = 0, dragAt = 0, clock = 0, night = false, seatsUsed = {};
  const view = { yaw:-Math.PI / 2, pitch:.34, dist:7.5, x:sx, y:1.5, z:sz }, keys = {}, bubbles = new Map(), rooms = new Map();

  const fixed = []; const spotAt = (x, z, r, o) => fixed.push({ x, z, r, ...o });
  Object.entries(BUILDINGS).forEach(([k, b]) => { if(b.closed || (quiet && k === "casino")) return; const [x, z] = doorOf(k); spotAt(x, z, 2.6, { icon:b.icon, label:"Go in: " + b.name, name:b.name, act:"enter", room:k, big:1, box:[...toW(b.x, b.y), rad(b.f), b.w, b.d, 5] }); });
  { const [x, z] = toW(...PLACE.boards); spotAt(x - 2, z, 4.2, { icon:"📌", label:"Read the notice boards", name:"Notice boards", act:"boards", big:1 }); }
  [PLACE.bbqE, PLACE.bbqM].forEach(p => { const [x, z] = toW(...p); spotAt(x, z, 3, { icon:"🍖", label:"BBQ ideas", name:"BBQ", act:"recipes" }); });
  TOWN.forEach(t => { const [x, z] = toW(t.x, t.y), a = rad(t.f), d = t.d / 2 + 3.5; spotAt(x + Math.sin(a) * d, z + Math.cos(a) * d, Math.max(6, t.w * .4), { icon:t.icon, label:"Stop at " + names[t.place], name:names[t.place], act:"town", place:t.place, big:1 }); });
  SITES.filter(s => TYPES[s.type].group === "cabin").forEach(s => { const L = ["villa", "access", "deluxe", "studio", "tiny"].includes(s.type), t = TYPES[s.type], [x, z, a] = frontOf(s, 1.4), o = L ? -t.w / 4 : t.w / 2 - .85; spotAt(x + Math.cos(a) * o, z - Math.sin(a) * o, 1.9, { icon:"🏠", label:"Go in " + siteName(s), act:"enter", room:"cabin", site:s.id, box:[...toW(s.x, s.y), a, t.w, t.d, 4] }); });

  const tagEls = new Map(); let frame = 0;
  const v3 = new T.Vector3();
  function tag(key, x, y, z, cls, name, bubble, onTap, dark){
    v3.set(x, y, z).project(cam); if(v3.z > 1 || Math.abs(v3.x) > 1.15 || Math.abs(v3.y) > 1.15) return;
    let e = tagEls.get(key); if(!e){ e = { el:document.createElement("div"), b:document.createElement("p"), n:document.createElement("button") }; e.b.hidden = true; e.el.append(e.b, e.n); tags.append(e.el); tagEls.set(key, e); }
    if(e.cls !== cls) e.el.className = "ctag " + (e.cls = cls); if(e.name !== name) e.n.textContent = e.name = name; const bt = bubble ? bubble.text : ""; if(e.bt !== bt){ e.b.textContent = e.bt = bt; e.b.hidden = !bt; e.b.className = bubble && bubble.big ? "yell" : ""; }
    e.n.onclick = onTap; e.el.style.opacity = dark; const sx = (v3.x + 1) / 2 * W, edge = Math.min(150, W / 2); e.el.style.transform = `translate(${(bt ? clamp(sx, edge, W - edge) : sx).toFixed(1)}px,${((1 - v3.y) / 2 * H).toFixed(1)}px) translate(-50%,-100%)`; e.frame = frame;
  }

  let W = 1, H = 1; const size = () => { W = innerWidth; H = innerHeight; R.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 66 : 54; cam.updateProjectionMatrix(); }; addEventListener("resize", size); size();

  const free = (x, z) => room ? Math.abs(x) < room.w / 2 - .35 && Math.abs(z) < room.d / 2 - .35 && !room.blocks.some(([a, b, w, d]) => Math.abs(x - a) < w && Math.abs(z - b) < d) : !blockedOut(x, z);
  function stepBy(o, dx, dz, test){ if(!test(o.x, o.z)){ o.x += dx; o.z += dz; return 1; } for(const a of [0, .6, -.6, 1.2, -1.2]){ const c = Math.cos(a), s = Math.sin(a), nx = o.x + dx * c - dz * s, nz = o.z + dx * s + dz * c; if(test(nx, nz)){ o.x = nx; o.z = nz; return c; } } return 0; }
  const parked = s => { const t = TYPES[s.type], [x, z] = toW(s.x, s.y), a = rad(s.f), back = ["villa", "access", "deluxe", "studio", "tiny"].includes(s.type), at = (lx, lz, r) => [x + Math.cos(a) * lx + Math.sin(a) * lz, z - Math.sin(a) * lx + Math.cos(a) * lz, a + r];
    return t.group === "site" ? at(-2.3, .5, 0) : s.type === "retreat" ? at(-.4, t.d / 2 - 1.5, Math.PI / 2) : at((back ? 1 : -1) * t.w / 4, t.d / 2 + 1.5, Math.PI / 2); };
  const bay = i => i < 9 ? [...toW(570 + (i < 2 ? i : i + 2) * 7.6, 386), Math.PI] : [...toW(507.5 + (i - 9) * 9, 41.5), 0];

  const setSky = () => { sky.set(hour); night = sky.night; light(); };
  function light(){ sky.show(!room); if(room){ scene.background = new T.Color(roomKey === "casino" ? "#16060D" : roomKey === "bar" ? "#141D1A" : "#CFDDE0"); scene.fog.near = 900; scene.fog.far = 1000; sky.hemiL.intensity = 2.3; sky.hemiL.color.set("#FFF6E6"); sky.sunL.intensity = 1.5; sky.sunL.color.set("#FFE9C4"); }
    else { scene.background = null; scene.fog.near = night ? 40 : 110; scene.fog.far = night ? 430 : 640; scene.fog.color.copy(sky.fog); sky.hemiL.intensity = sky.hemi; sky.hemiL.color.copy(sky.tint).lerp(new T.Color("#fff"), night ? .1 : .6); sky.sunL.intensity = sky.sun; sky.sunL.color.copy(sky.tint); } }
  const whereName = () => { if(room) return roomKey === "cabin" ? siteName(SITE[me.at]) : BUILDINGS[roomKey].name; const [px, py] = toP(me.x, me.z); if(inPool(me.x, me.z)) return "In the pool"; if(py < 20) return me.mode === "drive" ? "Driving to town" : "In town"; if(py > lineY(SHORE, px) + 4) return "In the surf"; if(py > lineY(SAND, px)) return "Bateau Bay Beach"; if(py < 60) return "Bateau Bay Road";
    let best = null, bd = 1e9; ROADS.forEach(r => { if(!r.town) r.p.forEach((q, i) => { if(!i) return; const [ax, ay] = r.p[i-1], dx = q[0] - ax, dy = q[1] - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1), d = Math.hypot(px - ax - dx * t, py - ay - dy * t); if(d < bd){ bd = d; best = r.n; } }); }); return bd < 60 ? best : "Blue Lagoon"; };

  const arrived = () => { spot = null; onSpot(null, false); onPlace(); };
  function enter(key, siteId){
    const id = key === "cabin" ? "cabin:" + SITE[siteId].type : key; if(!rooms.has(id)){ const m = makeRoom(key, { games, casino, site:SITE[siteId] }); scene.add(m.group); rooms.set(id, m); }
    if(room) room.group.visible = false; if(me.mode === "drive") me.mode = "walk"; room = rooms.get(id); room.group.visible = true; roomKey = key; me.room = key; me.at = key === "cabin" ? siteId : ""; world.group.visible = false; [me.x, me.z] = room.door; me.ry = Math.PI; me.pose = ""; me.y = 0; walkTo = null;
    Object.assign(view, { yaw:0, pitch:.62, dist:small ? 8.5 : 8, x:me.x, z:me.z }); light(); sound("door"); arrived();
  }
  function leave(){ const [x, z, a] = roomKey === "cabin" ? frontOf(SITE[me.at], 2.4) : doorOf(roomKey); room.group.visible = false; room = null; roomKey = ""; me.room = me.at = ""; world.group.visible = true; go(x, z, a); }
  function go(x, z, a){ if(room){ room.group.visible = false; room = null; roomKey = ""; me.room = me.at = ""; world.group.visible = true; } me.mode = "walk"; me.x = x; me.z = z; me.ry = a; me.pose = ""; me.y = 0; walkTo = null; Object.assign(view, { yaw:a + Math.PI, pitch:.34, dist:7.5, x, z }); light(); arrived(); }
  function drive(){ if(!myCar) return; if(room) leave(); me.mode = "drive"; me.pose = "drive"; myCar.v = 0; view.dist = 10; view.pitch = .36; view.yaw = myCar.r + Math.PI; walkTo = null; sound("car"); arrived(); }
  function park(){ me.mode = "walk"; me.pose = ""; const a = myCar.r; me.x = myCar.x + Math.cos(a) * 1.7; me.z = myCar.z - Math.sin(a) * 1.7; if(blockedOut(me.x, me.z)){ me.x = myCar.x - Math.cos(a) * 1.7; me.z = myCar.z + Math.sin(a) * 1.7; } me.ry = a; view.dist = 7.5; myCar.v = 0; arrived(); }
  function act(pose, secs){ if(me.mode === "drive") return; walkTo = null; me.y = 0; if(pose === "sit" && room){ const s = room.seats.filter(q => q[3] === "sit").map(q => [Math.hypot(q[0] - me.x, q[1] - me.z), q]).sort((a, b) => a[0] - b[0])[0]; if(s && s[0] < 2.2){ [me.x, me.z, me.ry] = s[1]; me.y = s[1][4] || 0; } } me.pose = pose; me.poseTill = secs ? clock + secs : 1e9; }
  function stage(){ const s = room.seats.find(q => q[3] === "dance"); [me.x, me.z, me.ry] = s; me.y = s[4]; me.pose = "dance"; me.poseTill = 1e9; }

  const ptrs = new Map(); let pinch = 0, tapAt = null;
  canvas.addEventListener("pointerdown", e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); tapAt = ptrs.size === 1 ? [e.clientX, e.clientY, e.timeStamp] : null; });
  canvas.addEventListener("pointermove", e => { const p = ptrs.get(e.pointerId); if(!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
    if(ptrs.size === 1){ view.yaw -= dx * .0062; view.pitch = clamp(view.pitch + dy * .0045, .06, 1.35); dragAt = clock; if(tapAt && Math.hypot(e.clientX - tapAt[0], e.clientY - tapAt[1]) > 9) tapAt = null; }
    else { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if(pinch) view.dist = clamp(view.dist * pinch / d, 3, room ? 16 : 34); pinch = d; } });
  const up = e => { ptrs.delete(e.pointerId); pinch = 0; if(tapAt && e.type === "pointerup" && e.timeStamp - tapAt[2] < 420) tapped(e.clientX, e.clientY, tapAt[2]); tapAt = null; }; canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", e => { e.preventDefault(); view.dist = clamp(view.dist * (1 + e.deltaY * .001), 3, room ? 16 : 34); }, { passive:false });
  function personAt(cx, cy){ let best = null, bd = 42; shown.forEach(p => { v3.set(p.x, p.y0 + 1.1, p.z).project(cam); if(v3.z > 1) return; const d = Math.hypot((v3.x + 1) / 2 * W - cx, (1 - v3.y) / 2 * H - cy); if(d < bd){ bd = d; best = p; } }); return best; }
  let lastTap = null, tapWait = 0;
  function tapped(x, y, at){ clearTimeout(tapWait); if(lastTap && at - lastTap[2] < 500 && Math.hypot(x - lastTap[0], y - lastTap[1]) < 45){ lastTap = null; return goToward(x, y); }
    lastTap = [x, y, at]; const p = personAt(x, y); tapWait = setTimeout(() => { if(p) onPerson(p); else walkTo = null; }, 400); }
  function goToward(cx, cy){
    const o = cam.position, r = v3.set(cx / W * 2 - 1, 1 - cy / H * 2, .5).unproject(cam).sub(o).normalize().clone(); let far = r.y < -.02 ? Math.min(200, -o.y / r.y) : 60, hit = null;
    if(!room) fixed.forEach(s => { if(!s.box) return; const [x, z, a, w, d, h] = s.box, c = Math.cos(a), n = Math.sin(a), dx = o.x - x, dz = o.z - z; let t0 = 0, t1 = far;
      [[dx * c - dz * n, r.x * c - r.z * n, -w / 2, w / 2], [dx * n + dz * c, r.x * n + r.z * c, -d / 2, d / 2], [o.y, r.y, 0, h]].forEach(([p, v, lo, hi]) => { const a = (lo - p) / v, b = (hi - p) / v; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); }); if(t0 < t1){ far = t0; hit = s; } });
    if(me.mode === "drive"){ const x = hit ? hit.box[0] : o.x + r.x * far, z = hit ? hit.box[1] : o.z + r.z * far; if(!hit && onRoad(x, z)) goTo(x, z); else { walkTo = [[x, z]]; walkTo.wild = true; walkTo.ram = solidAt(x, z); } } else if(hit) goTo(hit.x, hit.z, hit); else { const x = o.x + r.x * far, z = o.z + r.z * far; if(room) goTo(clamp(x, -room.w / 2, room.w / 2), clamp(z, -room.d / 2, room.d / 2)); else goTo(x, z); }
  }
  function goTo(x, z, visit){
    const car = me.mode === "drive", o = car ? myCar : me, swim = inPool(x, z), drivable = (a, b) => inPool(a, b) || groundY(a, b) < -.3 ? 0 : blockedOut(a, b) ? 200 : [[1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]].some(([i, j]) => blockedOut(a + i, b + j)) ? 30 : onRoad(a, b) ? 1 : 8;
    walkTo = route(o.x, o.z, x, z, car ? drivable : (a, b) => free(a, b) ? !room && !swim && inPool(a, b) ? 4 : 1 : 0, car ? 1 : room ? .3 : .6, car ? 200 : room ? 20 : 110); if(walkTo) walkTo.visit = visit; stuck = 0;
  }
  function reached(){ const s = walkTo.visit; walkTo = null; if(s && s.act === "enter" && me.mode === "walk" && Math.hypot(s.x - me.x, s.z - me.z) < s.r + 1){ spot = s; onSpot(s, false); onSpot(s, true); } }
  const KEY = { ArrowUp:"u", KeyW:"u", ArrowDown:"d", KeyS:"d", ArrowLeft:"l", KeyA:"l", ArrowRight:"r", KeyD:"r", ShiftLeft:"run" }, typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  addEventListener("keydown", e => { if(typing(e)) return; if(KEY[e.code]){ keys[KEY[e.code]] = 1; e.preventDefault(); } if((e.code === "KeyE" || e.code === "Enter") && spot && e.target.tagName !== "BUTTON" && !document.getElementById("xmas-sheet")) onSpot(spot, true); }); addEventListener("keyup", e => { if(KEY[e.code]) keys[KEY[e.code]] = 0; }); addEventListener("blur", () => { for(const k in keys) keys[k] = 0; });

  const shown = [];
  function crowdTick(dt, now){
    crowd.begin(); shown.length = 0; seatsUsed = {};
    const show = (p, label) => { const h = !room && shoved.get(p.id); if(h){ const t = clock - h.at, [a, b] = nudge(p.id); if(t > 4.2) shoved.delete(p.id); else p = { ...p, x:p.x + a, z:p.z + b, ry:t < 3 ? h.ry : p.ry, walk:0, pose:t < .9 ? "cheer" : t < 3 ? "wave" : p.pose, y:t < .35 ? bodyY(p.x, p.z) + Math.sin(Math.PI * t / .35) * .6 : p.y }; } const far = Math.hypot(p.x - me.x, p.z - me.z); if(far > (room ? 60 : 150)) return; p.y0 = p.y ?? (room ? 0 : bodyY(p.x, p.z)); if(p.pose !== "sit" && !room && p.y0 < -.7 && !p.driving) p.pose = "swim"; crowd.put({ id:p.id, x:p.x, y:p.pose === "swim" ? Math.max(p.y0, SEA - .62) + (inPool(p.x, p.z) ? -.35 : .1) : p.y0, z:p.z, ry:p.ry, t:p.t, walk:p.walk, pose:p.pose, look:p.driving ? { ...p.look, hat:"none" } : p.look }); if(p.id !== me.id){ shown.push(p); } if(label && (far < 26 || bubbles.has(p.id))) labels.push([far, p]); };
    const labels = [];
    if(me.look && !(me.mode === "drive" && wreck.spin > 0)){ const p = { ...me, ry:me.mode === "drive" ? myCar.r : me.ry, y:me.mode === "drive" ? .28 : me.y || (room ? 0 : undefined), driving:me.mode === "drive" }; if(me.mode === "drive"){ p.x = myCar.x + Math.cos(myCar.r) * .38; p.z = myCar.z - Math.sin(myCar.r) * .38; } show(p, bubbles.has(me.id)); }
    others.forEach(o => { const dx = o.tx - o.x, dz = o.tz - o.z, d = Math.hypot(dx, dz); if(d > 45){ o.x = o.tx; o.z = o.tz; } else if(d > .08){ const v = Math.min(d, Math.max(o.v, 1.2) * dt); o.x += dx / d * v; o.z += dz / d * v; o.ry += turn(o.ry, d > .5 ? Math.atan2(dx, dz) : o.tr) * Math.min(1, dt * 8); o.walk = Math.min(1, o.walk + dt * 5); } else { o.ry += turn(o.ry, o.tr) * Math.min(1, dt * 6); o.walk = Math.max(0, o.walk - dt * 5); }
      o.t += dt; if(o.emoTill < now) o.pose = o.base; if(o.mode === "drive"){ const c = vehicles.find(q => q.hh === o.hh); if(c && c !== myCar){ c.x = o.x; c.z = o.z; c.r = o.ry; } o.y = .28; o.driving = 1; o.pose = "drive"; o.walk = 0; } else { o.y = room ? o.seatY : undefined; o.driving = 0; } if(o.room === me.room && o.at === me.at) show(o, true); });
    folk.forEach(f => { if(others.has(f.id) || f.id === me.id) return; const PER = 260000, h = hash(f.id), k = Math.floor((now + h * PER) / PER), r = hash(f.id + ":" + k), r2 = hash(k + f.id); let s = null; f.t = clock + h * 9; f.walk = 0; f.y = undefined; f.driving = 0;
      const inside = r2 < (night ? .42 : .24) ? ["bar", "kitchen", "games"][Math.floor(r * 3)] : ""; if(inside){ if(me.room !== inside) return; const q = room.seats, u = seatsUsed; let i = Math.floor(r2 * 997) % q.length, n = 0; while(u[i] && n++ < q.length) i = (i + 1) % q.length; if(u[i]) return; u[i] = 1; const [x, z, ry, pose, y] = q[i]; Object.assign(f, { x, z, ry, pose:pose === "stand" ? "" : pose, y:y || 0 }); return show(f, true); }
      if(room) return; if(r2 < .72){ const l = STROLL[Math.floor(r * STROLL.length)], [x, z, a] = along(l, (now / 1000 % 86400) * (.9 + h * .4) + h * 200); Object.assign(f, { x, z, ry:a, walk:.62, pose:"" }); f.t *= .8; }
      else if(f.site && r2 < .84){ const [x, z, a] = frontOf(SITE[f.site], .6 + (f.n % 2) * .9), o = 1.2 - f.n * 1.1; Object.assign(f, { x:x + Math.cos(a) * o, z:z - Math.sin(a) * o, ry:a, pose:f.n % 3 === 1 ? "wave" : "" }); }
      else { const l = night ? NIGHTSPOTS : DAYSPOTS; let i = Math.floor(r * l.length), n = 0; while(seatsUsed["o" + i] && n++ < l.length) i = (i + 1) % l.length; seatsUsed["o" + i] = 1; s = l[i]; Object.assign(f, { x:s[0], z:s[1], ry:s[2] + h, pose:s[3] }); } show(f, true); });
    if(room && room.staff) room.staff.forEach(([x, z, ry], i) => crowd.put({ id:"staff" + i, x, y:0, z, ry, t:clock + i * 3, walk:0, pose:"", look:{ skin:["#EBBE9F", "#B97D57", "#F6D3BD"][i % 3], hair:"#2B211C", style:i % 2 ? "bun" : "short", shirt:"#2F3338", hat:"santa", size:"middle" } }));
    crowd.end(); labels.sort((a, b) => a[0] - b[0]).slice(0, small ? 11 : 18).forEach(([far, p]) => tag("p:" + p.id, p.x, p.y0 + (p.pose === "sit" ? 1.75 : 2.25) * (p.look.size === "little" ? .66 : p.look.size === "small" ? .82 : 1), p.z, p.id === me.id ? "mine" : p.live ? "live" : "npc", p.id === me.id ? "You" : p.name, bubbles.get(p.id), () => p.id === me.id || onPerson(p), clamp(1.5 - far / 26, .45, 1)));
  }

  const wreck = { hits:0, tyres:0, fire:0, spin:0, side:1, tip:0 }, shoved = new Map(), puffs = [], fx = instanced(world.group, b => b.ball(0, 0, 0, .5, "#fff"), 90); fx.material = matGlow; fx.castShadow = false; let shake = 0, bob = 0;
  const puff = (x, y, z, col, size, life, up, spread) => { if(puffs.length < 90) puffs.push({ x, y, z, col, size, life, age:0, up, dx:(Math.random() - .5) * spread, dz:(Math.random() - .5) * spread }); }, often = (dt, n) => Math.random() < dt * n;
  function puffsTick(dt){ for(let i = puffs.length - 1; i >= 0; i--){ const p = puffs[i]; p.age += dt; if(p.age > p.life){ puffs.splice(i, 1); continue; } p.x += p.dx * dt; p.y = Math.max(.05, p.y + p.up * dt); p.z += p.dz * dt; } puffs.forEach((p, i) => place(fx, i, p.x, p.y, p.z, 0, p.col, p.size * Math.sin(Math.PI * (.2 + .8 * p.age / p.life)))); fx.count = puffs.length; }

  function carsTick(dt){ const n = { WAGON:0, UTE:0, VAN:0, TENT:0 }; vehicles.forEach(c => { if(!c.kind) return; const mine = c === myCar, h = mine ? wreck : c.hurt, s = Math.sin(c.r), k = Math.cos(c.r), y = Math.max(-.2, groundY(c.x, c.z)); if(!h) return place(im[c.kind], n[c.kind]++, c.x, y, c.z, c.r, c.col);
      const a = mine && h.spin > 0 ? h.side * TAU * (1 - h.spin) : 0, o = .9 * Math.sin(a); place(im[c.kind], n[c.kind]++, c.x + k * o, y + .9 - .9 * Math.cos(a) + .6 * Math.abs(Math.sin(a / 2)) - h.tyres * .03 + (mine ? bob : 0), c.z - s * o, c.r, c.col, 1, mine ? bob * .5 : 0, a + (h.tyres % 2) * .05);
      if(Math.hypot(c.x - me.x, c.z - me.z) > 90) return; const at = f => [c.x + s * f + (Math.random() - .5) * .9, y + 1, c.z + k * f + (Math.random() - .5) * .9];
      const flame = () => puff(...at(1.6), ["#FF5A1F", "#FF8A1F", "#FFC02E", "#FFE36B"][Math.floor(Math.random() * 4)], .7, .7, 2.2, .7); if(h.fire){ if(often(dt, 40)) flame(); if(often(dt, 40)) flame(); if(often(dt, 5)){ const [a, b, d] = at(1.5); puff(a, b + 1.5, d, "#5A5D62", .7, 1.5, 2.4, .8); } } else if(h.hits > 2 && often(dt, 7)) puff(...at(1.6), "#C3C7CA", .6, 1.4, 2, .8); });
    for(const k in n) im[k].count = n[k]; puffsTick(dt); signs.forEach(s => { if(s.down && s.fall < 1){ s.fall = Math.min(1, s.fall + dt * 4); tiltSign(s, s.fall * 1.5); } }); }

  const YELLS = ["Learn to drive ya mug!!", "Oi! Watch it, ya drongo!", "Bloody hell, mate! Use ya brakes!", "Get off the road, ya flamin' galah!", "Strewth! Did ya get ya licence in a Weet-Bix box?", "Are ya blind, ya great dill?!", "Bugger me! Who gave you the keys?", "Pull ya head in, ya ratbag!", "Crikey! Ya drive like a busted shopping trolley!", "Ya bloody hoon! I'm tellin' ya mum!"];
  function shove(id, x, z, ry){ const [a, b] = nudge(id); shoved.set(id, { ax:a, az:b, x:a + x, z:b + z, ry, at:clock }); }
  function nudge(id){ const h = shoved.get(id); if(!h) return [0, 0]; const t = clock - h.at, k = Math.min(1, t / .3), back = clamp((4.2 - t) / 1.2, 0, 1); return [(h.ax + (h.x - h.ax) * k) * back, (h.az + (h.z - h.az) * k) * back]; }
  const fromCar = p => { const s = Math.sin(myCar.r), k = Math.cos(myCar.r), a = p.x - myCar.x, b = p.z - myCar.z; return [a * s + b * k, a * k - b * s]; };
  function runInto(){ const c = myCar, way = Math.sign(c.v), s = Math.sin(c.r), k = Math.cos(c.r); if(Math.abs(c.v) < 1.2) return;
    shown.forEach(p => { if(p.driving || (shoved.has(p.id) && clock - shoved.get(p.id).at < .6)) return; const [f, l] = fromCar(p); if(Math.abs(l) > 1.35 || f * way < -1.5 || f * way > 2.9) return;
      let out = (l < 0 ? -1 : 1) * 2.9 - l; const to = o => [k * o + s * way * 1.2, -s * o + k * way * 1.2]; if(blockedOut(p.x + to(out)[0], p.z + to(out)[1])) out = (l < 0 ? 1 : -1) * 2.9 - l; const [x, z] = to(out); shove(p.id, x, z, Math.atan2(-x, -z)); c.v *= .85; sound("bump");
      if(!bubbles.has(p.id)){ const line = YELLS[Math.floor(Math.random() * YELLS.length)]; camp.say(p.id, line, 1); onHit(p, line, x, z); } });
    signs.forEach(q => { if(q.down) return; const [f, l] = fromCar(q); if(Math.abs(l) < 1.15 && Math.abs(f) < 2.3){ q.down = true; q.dir = c.r + (way < 0 ? Math.PI : 0); sound("bump"); damage(.5); if(Math.random() < .3) blow(); } });
    { const [f, l] = fromCar({ x:boardG.position.x, z:boardG.position.z }); if(Math.hypot(f, l) < 3.2 && !boardG.rotation.x){ boardG.rotation.x = -.4; sound("bump"); damage(.5); } } }

  function blow(){ if(wreck.tyres < 4){ wreck.tyres++; onCar("tyre"); } }
  function damage(n){ const was = wreck.hits; wreck.hits += n; if(Math.floor(wreck.hits / 2) > Math.floor(was / 2)) blow(); if(wreck.hits >= 5 && !wreck.fire){ wreck.fire = 1; onCar("fire"); } onSpot(spot, false); }
  function rollOver(){ wreck.spin = 1; wreck.side = Math.random() < .5 ? -1 : 1; wreck.tip = 0; shake = .5; damage(2); onCar("roll"); }
  const bump = (x, z) => solidAt(x, z) || trunks.some(t => Math.abs(t[0] - x) < 1 && Math.hypot(t[0] - x, t[1] - z) < 1) || vehicles.some(v => v !== myCar && v.kind && Math.hypot(v.x - x, v.z - z) < 1.8);
  const noGo = (x, z) => { const [px, py] = toP(x, z); return inPool(x, z) || groundY(x, z) < -.3 || px < -245 || px > 1405 || py < -685; };
  function moveCar(dt, wild){ const c = myCar, s = Math.sin(c.r), k = Math.cos(c.r), x = c.x + s * c.v * dt, z = c.z + k * c.v * dt, v = Math.abs(c.v);
    if(wild && noGo(x, z) && !noGo(c.x, c.z)){ c.v *= -.25; walkTo = null; sound("bump"); }
    else if(wild && [1.9, 0, -1.9].some(o => bump(x + s * o, z + k * o) && !bump(c.x + s * o, c.z + k * o))){ walkTo = null; c.v *= -.35; if(v > 2.5){ shake = Math.min(.5, v * .05); onCar("crash"); for(let i = 0; i < 14; i++) puff(c.x + s * 2 * Math.sign(-c.v), .8, c.z + k * 2 * Math.sign(-c.v), i % 3 ? "#C9C2B4" : "#5B5F63", .3 + Math.random() * .5, .8, 1.5, 6); if(v > 9 && !(wreck.spin > 0) && Math.random() < .5) rollOver(); else damage(v > 7 ? 2 : 1); } else sound("bump"); }
    else { c.x = x; c.z = z; } }
  function driveTick(dt, ix, iy){ const c = myCar, w = wreck, path = walkTo, wild = !path || path.wild, town = toP(c.x, c.z)[1] <= 60, road = onRoad(c.x, c.z), was = c.r, max = (town ? 17 : path && path.wild ? 13 : 8.5) * (1 - .13 * w.tyres) * (blockedOut(c.x, c.z) ? .5 : 1);
    if(w.spin > 0){ w.spin = Math.max(0, w.spin - dt / 1.2); c.v *= 1 - dt * .9; }
    else if(path){ const gap = () => Math.hypot(path[0][0] - c.x, path[0][1] - c.z), open = ([x, z]) => { for(let i = 0; i < 1; i += .02) if(blockedOut(c.x + (x - c.x) * i, c.z + (z - c.z) * i)) return false; return true; }; while(path.length > 1 && (gap() < 1.2 || (gap() < 2.4 && open(path[1])))) path.shift(); const d = gap(); if(d < 1.2){ c.v = 0; return reached(); }
      const off = turn(c.r, Math.atan2(path[0][0] - c.x, path[0][1] - c.z)), want = (path.ram ? max : Math.min(max, (path.length > 1 ? 3 : .8) + d * .9)) * Math.max(.1, Math.cos(off)) ** 3; c.v += (want - c.v) * Math.min(1, dt * (want < c.v ? 6 : 1.4)); c.r += clamp(off * 4, -2.4, 2.4) * dt; }
    else { const gas = clamp(-iy, -1, 1); c.v += (gas * (gas < 0 ? 5 : max) - c.v) * Math.min(1, dt * (Math.abs(gas) > .1 ? 1.1 : 1.8)); if(Math.abs(c.v) < .06 && !gas) c.v = 0; c.r -= ix * clamp(c.v / 5, -1, 1) * dt * 1.75; }
    const v = Math.abs(c.v), pull = Math.abs(turn(was, c.r)) / dt * v; if(wild && !(w.spin > 0)){ if(w.tyres) c.r += (w.tyres % 2 ? 1 : -1) * w.tyres * .02 * c.v * dt; w.tip = pull > 12 ? w.tip + (Math.min(pull, 20) - 12) * dt : Math.max(0, w.tip - dt * 6); if(w.tip > 4) rollOver(); }
    moveCar(dt, wild); runInto(); bob = road ? 0 : Math.sin(clock * 23) * .05 * Math.min(1, v / 6); const rear = [c.x - Math.sin(c.r) * 1.9, .2, c.z - Math.cos(c.r) * 1.9]; if((!road || w.spin > 0) && v > 3 && often(dt, 12)) puff(...rear, "#C7AF84", .6, .8, .8, 1.5); if(w.tyres && v > 2 && often(dt, 16)) puff(...rear, "#FFC24A", .12, .35, 1.5, 4);
    me.x = c.x; me.z = c.z; me.ry = c.r; }

  let slow = 0, level = 0, spotT = 0, last = performance.now(), raf = 0;
  function tick(ms){
    raf = requestAnimationFrame(tick); const real = Math.min(.25, (ms - last) / 1000), dt = Math.min(.05, real); last = ms; clock += dt; frame++;
    if(!document.hidden && frame > 40){ slow = real > .04 ? slow + 1 : Math.max(0, slow - 1); if(slow > 45 && level < 3){ slow = 0; level++; if(level === 1) R.setPixelRatio(ratio = Math.min(ratio, 1)); if(level === 2) sky.sunL.castShadow = false; if(level === 3) R.setPixelRatio(.75); size(); } }
    const ix = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), iy = (keys.d ? 1 : 0) - (keys.u ? 1 : 0), len = Math.hypot(ix, iy); if(len) walkTo = null;
    if(me.mode === "drive") driveTick(dt, ix, iy);
    else { let dx = 0, dz = 0, sp = 0; if(len){ const k = 1 / len, s = Math.sin(view.yaw), c = Math.cos(view.yaw); dx = (ix * c + iy * s) * k; dz = (-ix * s + iy * c) * k; sp = (room ? 3.4 : 4.6) * (keys.run ? 1.65 : 1); if(clock - dragAt > .8 && !room) view.yaw -= ix * dt * 1.1 * (iy > .3 ? 0 : 1); }
      else if(walkTo){ const gap = p => Math.hypot(p[0] - me.x, p[1] - me.z); while(walkTo.length > 1 && gap(walkTo[0]) < .4) walkTo.shift(); const d = gap(walkTo[0]), end = gap(walkTo[walkTo.length - 1]); if(walkTo.length < 2 && d < .25) reached(); else { dx = walkTo[0][0] - me.x; dz = walkTo[0][1] - me.z; sp = Math.min(room ? 3.4 : end > 14 ? 7.6 : 5.4, walkTo.length > 1 ? 9 : d * 6); if(!room && clock - dragAt > 1.2) view.yaw += turn(view.yaw, me.ry + Math.PI) * Math.min(1, dt * 1.1); } }
      if(sp){ const l = Math.hypot(dx, dz), wade = !room && bodyY(me.x, me.z) < -.6 ? .5 : 1, got = stepBy(me, dx / l * sp * dt * wade, dz / l * sp * dt * wade, free); if(walkTo){ stuck = got > .5 ? 0 : stuck + dt; if(stuck > .5) reached(); } me.ry += turn(me.ry, Math.atan2(dx, dz)) * Math.min(1, dt * 11); me.walk = Math.min(1, me.walk + dt * 6); me.t += dt * clamp(sp / 4.6, .7, 1.4); me.pose = ""; me.y = 0; } else { me.walk = Math.max(0, me.walk - dt * 6); me.t += dt; if(me.pose === "swim" || clock > me.poseTill) me.pose = ""; } }
    if(me.mode === "drive" && clock - dragAt > 1.2) view.yaw += turn(view.yaw, myCar.r + Math.PI) * Math.min(1, dt * 2.2);
    const now = Date.now(); bubbles.forEach((b, k) => { if(b.till < now) bubbles.delete(k); });
    const ty = (room ? 1.1 : Math.max(-.6, bodyY(me.x, me.z)) + 1.45), e = Math.min(1, dt * 9); view.x += (me.x - view.x) * e; view.z += (me.z - view.z) * e; view.y += (ty - view.y) * e;
    const cp = Math.cos(view.pitch), sp2 = Math.sin(view.pitch), syaw = Math.sin(view.yaw), cyaw = Math.cos(view.yaw); let d = view.dist; if(!room) for(let q = 1.2; q < view.dist; q += .5){ const h = view.y + sp2 * q; if(h < (view.z < -140 ? 6.4 : 3.9) && blockedOut(view.x + syaw * cp * q, view.z + cyaw * cp * q)){ d = Math.max(1.6, q - .4); break; } } view.d = view.d ? view.d + (d - view.d) * Math.min(1, dt * (d < view.d ? 14 : 4)) : d;
    cam.position.set(view.x + syaw * cp * view.d, Math.max(view.y + sp2 * view.d, .35), view.z + cyaw * cp * view.d); if(shake > .01){ cam.position.x += (Math.random() - .5) * shake; cam.position.y += Math.random() * shake * .5; shake *= Math.exp(-dt * 5); } cam.lookAt(view.x, view.y + (me.mode === "drive" ? .4 : .25), view.z); cam.updateMatrixWorld();
    if(!room){ world.tick(clock); carsTick(dt); const near = [me, ...others.values()].some(o => !o.room && Math.hypot(o.x - world.gateAt[0], o.z - world.gateAt[1]) < 10); world.gate.rotation.z += ((near ? -1.35 : 0) - world.gate.rotation.z) * Math.min(1, dt * 3); sky.follow(Math.round(me.x / 4) * 4, Math.round(me.z / 4) * 4); }
    else { sky.sunL.target.position.set(0, 0, 0); sky.sunL.position.set(5, 22, 9); }
    crowdTick(dt, now);
    const list = room ? room.spots : fixed; if((spotT += dt) > .12){ spotT = 0; let best = null, bd = 1; if(me.mode === "drive"){ list.forEach(s => { if(s.act !== "town") return; const q = Math.hypot(s.x - me.x, s.z - me.z) / (s.r + 3); if(q < bd){ bd = q; best = s; } }); }
      else { list.forEach(s => { const q = Math.hypot(s.x - me.x, s.z - me.z) / s.r; if(q < bd){ bd = q; best = s; } }); if(!room && myCar){ const q = Math.hypot(myCar.x - me.x, myCar.z - me.z) / 3.2; if(q < 1 && q < bd + .35) best = carSpot; } }
      if(best !== spot){ spot = best; onSpot(spot, false); } }
    if(room) room.spots.forEach((s, i) => { const far = Math.hypot(s.x - me.x, s.z - me.z); if(s !== spot && far < 9) tag("s:" + roomKey + i, s.x, .9, s.z, "spot", s.icon, null, () => goTo(s.x, s.z), 1); });
    else fixed.forEach((s, i) => { if(!s.big || s === spot) return; const far = Math.hypot(s.x - me.x, s.z - me.z); if(far < 85) tag("f" + i, s.x, s.room === "casino" ? 5.4 : 3.6, s.z, "sign", s.icon + " " + s.name, null, () => goTo(s.x, s.z, s), clamp(1.4 - far / 85, .35, 1)); });
    if(!room && myCar && me.mode !== "drive" && spot !== carSpot){ const far = Math.hypot(myCar.x - me.x, myCar.z - me.z); if(far < 45) tag("car", myCar.x, 2.1, myCar.z, "sign", "🚗 Your car", null, () => goTo(myCar.x + 1.5, myCar.z), clamp(1.3 - far / 45, .35, 1)); }
    if(walkTo){ const [x, z] = walkTo[walkTo.length - 1]; tag("goal", x, .05, z, "goal", "", null, null, 1); }
    tagEls.forEach((t, k) => { if(t.frame !== frame){ if(t.frame < frame - 600){ t.el.remove(); tagEls.delete(k); } else t.el.style.transform = "translate(-999px,-999px)"; } });
    R.render(scene, cam);
  }
  const carSpot = { icon:"🚗", label:"Drive your car", act:"drive" };

  setSky();
  camp = { me, view, enter, leave, go, drive, park, act, stage, boards, keys, sun:() => night, info:() => ({ calls:R.info.render.calls, tris:R.info.render.triangles, level, frames:frame }), kitchenList:() => rooms.has("kitchen") ? rooms.get("kitchen").list.material.map : null,
    where:whereName, room:() => room, car:() => myCar, near:() => shown.filter(p => Math.hypot(p.x - me.x, p.z - me.z) < 3).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0],
    setHour(h){ hour = h; setSky(); },
    walk:goTo, shove, wreck, fix(){ Object.assign(wreck, { hits:0, tyres:0, fire:0, spin:0, tip:0 }); onSpot(spot, false); },
    say(id, text, big){ bubbles.set(id, { text, big, till:Date.now() + Math.max(5000, text.length * 130) }); },
    setFolk(l){ folk = l; },
    setVehicles(l, mine){ const old = myCar; vehicles = l; myCar = l.find(c => c.hh === mine && c.car) || null; if(old && myCar && (me.mode === "drive" || old.moved)) Object.assign(myCar, { x:old.x, z:old.z, r:old.r, v:old.v, moved:1 }); if(!wreck.known && myCar && myCar.hurt){ wreck.known = true; if(!wreck.hits) Object.assign(wreck, myCar.hurt, { hits:myCar.hurt.tyres * 2 }); } },
    parked, bay,
    live(id, p){ let o = others.get(id); if(!p){ others.delete(id); return; } const fresh = !o; if(!o) others.set(id, o = { id, x:p.x, z:p.z, ry:p.r, walk:0, t:hash(id) * 9, v:2, emoTill:0, base:"", pose:"" }); if(o.room !== p.room || o.at !== p.at || fresh){ o.x = p.x; o.z = p.z; } o.v = Math.max(1.4, Math.hypot(p.x - o.x, p.z - o.z) / Math.max(1, p.gap)); Object.assign(o, { live:1, name:p.name, hh:p.hh, look:p.look, tx:p.x, tz:p.z, tr:p.r, mode:p.mode, room:p.room, at:p.at, base:p.base, seatY:p.y || 0 }); if(p.emo){ o.pose = p.emo; o.emoTill = p.emoTill; } },
    stop(){ cancelAnimationFrame(raf); }, start(){ cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(tick); } };
  camp.start(); return camp;
}
