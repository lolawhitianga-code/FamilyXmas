import { T, Builder, G, matSolid, matGlass, matGlow, sign, canvasTex, fitText, rng } from "./campworld.js";
import { TYPES } from "./campmap.js";

function shell(w, d, floor, wall, { boards = 1, trim = "#FFFDF8", dado } = {}){
  const g = new T.Group(), b = new Builder(0), gl = new Builder(0), gw = new Builder(0), h = 3.2;
  b.box(0, -.2, 0, w, .2, d, floor); if(boards) for(let x = -w / 2 + .5; x < w / 2; x += .5) b.box(x, 0, 0, .025, .004, d, "#6B4A32");
  const mat = new T.MeshLambertMaterial({ color:wall }), side = (W, x, z, ry) => { const m = new T.Mesh(new T.PlaneGeometry(W, h), mat); m.position.set(x, h / 2, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); if(dado){ const k = new T.Mesh(new T.PlaneGeometry(W, 1.1), new T.MeshLambertMaterial({ color:dado })); k.position.set(x + Math.sin(ry) * .012, .55, z + Math.cos(ry) * .012); k.rotation.y = ry; g.add(k); } const s = new T.Mesh(new T.PlaneGeometry(W, .16), new T.MeshLambertMaterial({ color:trim })); s.position.set(x + Math.sin(ry) * .02, .08, z + Math.cos(ry) * .02); s.rotation.y = ry; g.add(s); };
  side(w, 0, -d / 2, 0); side(w, 0, d / 2, Math.PI); side(d, -w / 2, 0, Math.PI / 2); side(d, w / 2, 0, -Math.PI / 2);
  const mt = new T.Mesh(new T.PlaneGeometry(1.8, .9), new T.MeshLambertMaterial({ color:"#A3162F" })); mt.rotation.x = -Math.PI / 2; mt.position.set(0, .01, d / 2 - .7); g.add(mt);
  const dr = sign("Way out", 1.5, 2.2, { icon:"🚪", bg:"#5B3A28" }); dr.position.set(0, 1.1, d / 2 - .03); dr.rotation.y = Math.PI; g.add(dr);
  const R = { group:g, w, d, b, gl, gw, blocks:[], spots:[{ x:0, z:d / 2 - .9, r:1.5, icon:"🚪", label:"Go outside", act:"out" }], seats:[], door:[0, d / 2 - 1.6] };
  R.hang = (m, x, y, z, ry) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  R.block = (x, z, W, D) => R.blocks.push([x, z, W / 2 + .28, D / 2 + .28]);
  R.solid = (x, z, W, H, D, c) => { b.box(x, 0, z, W, H, D, c); R.block(x, z, W, D); };
  R.lights = (y, z, n = 14) => { const c = ["#FF4B3E", "#FFD23F", "#59D0FF", "#FF7BD5", "#8CFF7A"]; for(let i = 0; i < n; i++){ const t = i / (n - 1); gw.ball(-w / 2 + .2 + t * (w - .4), y - Math.abs(Math.sin(t * Math.PI * 4)) * .3, z, .06, c[i % 5]); } };
  R.window = (x, y, z, W, H, ry) => { const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ color:"#BFE4F2" })); R.hang(m, x + Math.sin(ry) * .02, y, z + Math.cos(ry) * .02, ry); b.box(x + Math.sin(ry) * .03, y - H / 2 - .08, z + Math.cos(ry) * .03, ry ? .08 : W + .2, .08, ry ? W + .2 : .08, trim); };
  R.done = () => { b.into(g, matSolid); gl.into(g, matGlass, false); gw.into(g, matGlow, false); return R; };
  return R;
}
const table = (R, x, z, c = "#8A5A3C", seats = 4) => { R.b.cyl(x, .72, z, .55, .06, c); R.b.cyl(x, 0, z, .06, .72, "#444"); R.b.cyl(x, 0, z, .28, .04, "#444"); R.block(x, z, 1, 1); for(let i = 0; i < seats; i++){ const a = i * Math.PI * 2 / seats + .4, sx = x + Math.sin(a) * 1.02, sz = z + Math.cos(a) * 1.02; R.b.cyl(sx, .44, sz, .2, .06, "#A3162F"); R.b.cyl(sx, 0, sz, .04, .44, "#444"); R.seats.push([sx, sz, a + Math.PI, "sit"]); } };
function machine(R, x, z, ry, title, icon, col, spot){
  R.b.at(x, 0, z, ry, () => { R.b.box(0, 0, 0, .95, 1.05, .8, col); R.b.box(0, 1.05, -.18, .95, .95, .42, col); R.b.add(G.box, 0, 1, .17, .95, .1, .5, "#22262A", .35); R.b.box(0, 2, -.1, .95, .34, .6, col); for(const i of [-.25, 0, .25]) R.b.ball(i, 1.07, .27, .05, ["#FF4B3E", "#FFD23F", "#59D0FF"][(i + .25) * 4 | 0]); });
  const s = sign(title, .85, .8, { icon, bg:"#101820", lit:true }), dx = Math.sin(ry), dz = Math.cos(ry); R.hang(s, x + dx * .045, 1.52, z + dz * .045, ry);
  R.block(x, z, Math.abs(dz) > .5 ? .95 : .8, Math.abs(dz) > .5 ? .8 : .95); R.spots.push({ x:x + dx * 1.15, z:z + dz * 1.15, r:.8, icon, label:"Play " + title, ...spot });
}

function bar(){
  const R = shell(20, 13, "#8B5E3C", "#2C4A43", { dado:"#5B3A28", trim:"#C9A14A" }), { b, gw, gl } = R, r = rng(.4);
  R.solid(-2, -3.9, 10, 1.05, .8, "#5B3A28"); b.box(-2, 1.05, -3.9, 10.3, .08, 1, "#B07B4A"); b.box(-2, .1, -3.46, 10, .06, .1, "#C9A14A");
  R.solid(-2, -6, 10, 1, .7, "#4A2F20"); for(const y of [1.5, 2.05, 2.6]){ b.box(-2, y, -6.2, 9.6, .05, .4, "#B07B4A"); for(let i = 0; i < 26; i++){ const x = -6.6 + i * .37, c = ["#2E7D4F", "#A9622B", "#D8E6EA", "#7A1E3A", "#E0B040", "#2C86C3"][r() * 6 | 0]; gl.cyl(x, y + .05, -6.2, .055, .26 + r() * .08, c); gl.cyl(x, y + .3, -6.2, .022, .12, c); } }
  for(const x of [-4.5, -4.1, .3]){ b.cyl(x, 1.13, -3.9, .035, .42, "#C9A14A"); b.box(x, 1.5, -3.8, .06, .16, .06, "#A3162F"); }
  for(let i = 0; i < 8; i++){ const x = -6.4 + i * 1.25; b.cyl(x, 0, -2.85, .04, .74, "#555"); b.cyl(x, .74, -2.85, .2, .08, "#A3162F"); if(i !== 3) R.seats.push([x, -2.85, Math.PI, "sit", .32]); }
  R.hang(sign("The Bateau Bar", 5, .8, { lit:true, bg:"#A3162F" }), -2, 2.98 - .05, -5.75, 0);
  R.spots.push({ x:-2.65, z:-2.5, r:1.8, icon:"🍹", label:"Order a drink", act:"drinks" });
  b.box(-6.3, 0, 1.8, 1.7, .72, 3, "#4A2F20"); b.box(-6.3, .72, 1.8, 1.9, .14, 3.2, "#6B432B"); b.box(-6.3, .84, 1.8, 1.55, .035, 2.85, "#1F8A5B"); R.block(-6.3, 1.8, 1.9, 3.2);
  [["#fff", 0, 1], ["#F2B33D", -.1, -.4], ["#2C86C3", .1, -.4], ["#D8352A", 0, -.25], ["#8E5BD0", -.2, -.55], ["#2F3338", 0, -.55], ["#FF7A59", .2, -.55]].forEach(([c, x, z]) => b.ball(-6.3 + x, .92, 1.8 + z, .05, c)); b.add(G.cyl, -6.5, .93, 2.5, .03, 1.5, .03, "#D9B26A", 1.5, 0, .1);
  b.cyl(-6.3, 1.9, 1.8, .02, 1.3, "#333"); b.add(G.cone, -6.3, 1.75, 1.8, 1.4, .3, .8, "#145C45"); for(const i of [0, .14, .28]) b.add(G.cyl, -9.7, .3, 3.2 + i, .035, 1.5, .035, "#D9B26A", 0, 0, .1);
  R.spots.push({ x:-4.6, z:1.8, r:1.7, icon:"🎱", label:"Play pool", act:"pool" });
  R.hang(sign("", 1, 1, { icon:"🎯", bg:"#3B2A20" }), -9.97, 1.8, -1, Math.PI / 2);
  table(R, 2.2, 1); table(R, 5.4, 2.6); table(R, 2, 4); table(R, 7.6, 0);
  b.box(7.2, 0, -4.7, 5, .3, 3, "#6B432B"); b.box(7.2, 0, -3.18, 5, .3, .05, "#C9A14A"); R.block(7.2, -5.6, 5, 1.2); b.cyl(7.2, .3, -4.2, .03, 1.35, "#888"); b.ball(7.2, 1.7, -4.2, .08, "#333"); R.seats.push([7.2, -4.7, 0, "dance", .3]);
  R.hang(sign("Townsends Got Talent", 4, 1.2, { icon:"🎤", bg:"#4B0F2E", lit:true }), 7.2, 2.2, -6.47, 0); R.spots.push({ x:7.2, z:-2.6, r:1.3, icon:"🎤", label:"Get up and dance", act:"stage" });
  b.box(9.5, 0, 3.6, .7, 1.6, 1.1, "#7A1E3A"); gw.box(9.13, .5, 3.6, .04, .8, .8, "#FFD98A"); gw.box(9.13, 1.4, 3.6, .05, .1, 1, "#59D0FF"); R.block(9.5, 3.6, .7, 1.1);
  R.lights(3, -6.3, 26); R.lights(3, 0, 26); R.staff = [[-3.4, -4.95, 0], [.6, -4.95, 0]];
  return R.done();
}
function kitchen(){
  const R = shell(13, 9.5, "#A7A9A6", "#F1F0EA", { boards:0, dado:"#C5D3CC" }), { b, gl, gw } = R;
  R.solid(1.2, -4.3, 9.6, .9, .8, "#DDE2E2"); b.box(1.2, .9, -4.3, 9.8, .06, .9, "#A9B2B4");
  for(const x of [-1.6, .4]){ b.box(x, .96, -4.3, 1.1, .05, .6, "#2B2F31"); for(const i of [-.28, .28]) for(const j of [-.14, .14]) b.cyl(x + i, 1.01, -4.3 + j, .1, .02, "#666"); b.box(x, .15, -3.88, .9, .55, .04, "#1E2224"); b.add(G.taper, x, 2.2, -4.35, 1.2, .5, .8, "#C9CFD0"); } b.cyl(-1.35, 1.03, -4.4, .2, .26, "#A3162F"); b.cyl(.2, 1.03, -4.2, .22, .08, "#333");
  b.box(3.2, .94, -4.3, .9, .03, .55, "#8C9698"); b.cyl(3.2, .96, -4.6, .03, .4, "#CCC"); b.box(4.8, .96, -4.3, .4, .28, .3, "#C0392B"); b.cyl(5.4, .96, -4.3, .12, .28, "#EEE");
  for(const z of [-3.2, -2.1]){ R.solid(-6, z, .9, 2, 1, "#F7F9F9"); b.box(-5.53, 1, z, .02, .02, .98, "#AAB"); b.box(-5.5, 1.2, z + .38, .05, .5, .04, "#889"); }
  R.list = R.hang(new T.Mesh(new T.PlaneGeometry(.8, 1), new T.MeshLambertMaterial({ map:canvasTex(320, 400, x => { x.fillStyle = "#FFFDF3"; x.fillRect(0, 0, 320, 400); }) })), -5.53, 1.45, -2.65, Math.PI / 2);
  const sh = sign("Shopping list", 2.4, .6, { icon:"" }); R.hang(sh, -6.46, 2.5, -2.65, Math.PI / 2);
  R.spots.push({ x:-4.6, z:-2.6, r:1.5, icon:"🛒", label:"Shopping list", act:"shopping" });
  R.solid(.6, .6, 4.4, .82, 1.4, "#8A5A3C"); b.box(.6, .82, .6, 4.7, .08, 1.6, "#A97B4E"); for(const x of [-1, .6, 2.2]) for(const z of [-.75, 1.95]){ b.cyl(x, 0, z, .04, .5, "#333"); b.cyl(x, .5, z, .2, .06, "#C98B4A"); R.seats.push([x, z, z < 0 ? 0 : Math.PI, "sit", .1]); }
  b.add(G.box, .3, .92, .6, .55, .05, .7, "#A3162F", 0, .2); b.add(G.box, .3, .97, .6, .5, .02, .64, "#FFFDF3", 0, .2); b.cyl(1.5, .9, .5, .28, .1, "#E9E3D4"); for(let i = 0; i < 6; i++) b.ball(1.5 + Math.cos(i) * .14, 1.05, .5 + Math.sin(i) * .14, .09, ["#E8622A", "#F2B33D", "#79A84C"][i % 3]);
  R.spots.push({ x:.3, z:2.4, r:1.8, icon:"📖", label:"Recipe book", act:"recipes" }, { x:-.6, z:-3.2, r:1.4, icon:"🍽️", label:"Who's cooking dinner", href:"food.html" });
  R.window(3.8, 1.9, -4.75, 2.4, 1.1, 0); R.window(6.5, 1.8, .5, 3, 1.2, -Math.PI / 2); R.lights(3, -4.6, 20); return R.done();
}
function arcade(games){
  const R = shell(18, 13, "#3A4A6B", "#E8F1F2", { boards:0, dado:"#2C86C3" }), { b } = R, cols = ["#D8352A", "#1F8A5B", "#8E5BD0", "#E88B2B", "#1AA5B8", "#C5418F", "#4A6FD0", "#5A9E3A"];
  games.forEach((g, i) => { const row = i < 7 ? 0 : i < 11 ? 1 : 2, k = row === 0 ? i : row === 1 ? i - 7 : i - 11; const [x, z, a] = row === 0 ? [-7.2 + k * 2.4, -5.9, 0] : row === 1 ? [-8.4, -3 + k * 2.1, Math.PI / 2] : [8.4, -3 + k * 2.1, -Math.PI / 2]; machine(R, x, z, a, g.name, g.icon, cols[i % 8], { href:g.href, closed:g.closed, game:g.file }); });
  b.box(0, .68, .2, 2.4, .06, 4.2, "#145C45"); b.box(0, .745, .2, .04, .004, 4.2, "#fff"); b.box(0, .74, .2, 2.5, .22, .03, "#F4F4F4"); for(const i of [-1, 1]) for(const j of [-1.8, 2.2]) b.box(i, 0, j, .08, .68, .08, "#333"); b.ball(.4, 1.1, .8, .04, "#fff"); R.block(0, .2, 2.4, 4.2);
  R.seats.push([0, -2.6, 0, "stand"], [.3, 3, Math.PI, "stand"], [-3.4, 2, 1, "stand"], [3.6, 1.4, -1, "cheer"]);
  const m = sign("Tournaments & awards", 3.4, 1.5, { icon:"🏆" }); R.hang(m, 5.4, 1.8, 6.47, Math.PI); R.spots.push({ x:5.4, z:5.3, r:1.6, icon:"🏆", label:"Comps & awards", act:"comps" });
  R.hang(sign("Games Hub", 5, .7, { lit:true, bg:"#D8352A" }), 0, 2.8, -6.46, 0); R.lights(3.05, -6.3, 24); return R.done();
}
function casino(list){
  const R = shell(20, 15, "#6B1630", "#3A0F26", { boards:0, dado:"#22070F", trim:"#C9A14A" }), { b, gw } = R, pok = list.filter(g => g.kind === "pokies"), cards = list.filter(g => g.kind === "cards");
  const gold = "#C9A14A"; for(let i = -9; i <= 9; i += 2) for(let j = -6; j <= 6; j += 2) b.add(G.box, i, 0, j, .5, .012, .5, "#8A2440", 0, .785);
  pok.forEach((g, i) => machine(R, -8 + i * 2.28, -6.9, 0, g.name, g.icon, ["#C9A14A", "#0E7C86", "#9C6C14", "#E2A93B", "#7A1E1A", "#5B3FA8", "#C1502E", "#2A5DA8"][i % 8], { href:g.href, game:g.file }));
  cards.forEach((g, i) => { const x = -5.5 + i * 5.5, z = -1.4; b.add(G.cyl, x, .8, z, 3, .1, 1.9, "#14583C"); b.add(G.cyl, x, .76, z, 3.25, .08, 2.12, "#5B3A28"); b.cyl(x, 0, z, .3, .78, "#3B2A20"); R.block(x, z, 2.8, 1.7); for(let k = 0; k < 5; k++) b.box(x - .7 + k * .35, .9, z + .25, .2, .012, .28, k % 2 ? "#fff" : "#F4D9D9"); for(const k of [-.9, .9]) for(let q = 0; q < 4; q++) b.cyl(x + k, .9 + q * .035, z - .2, .07, .03, ["#A3162F", "#145C45"][q % 2]);
    for(const k of [-.9, 0, .9]){ b.cyl(x + k, 0, z + 1.45, .05, .45, "#444"); b.cyl(x + k, .45, z + 1.45, .22, .07, "#A3162F"); } R.hang(sign(g.name, 1.8, .5, { bg:"#14583C", lit:true }), x, 2.35, z, 0); (R.staff = R.staff || []).push([x, z - 1.35, 0]); R.spots.push({ x, z:z + 1.9, r:1.7, icon:g.icon, label:"Play " + g.name, href:g.href, game:g.file }); });
  list.filter(g => g.kind === "table").forEach((g, i) => machine(R, 9.4, -3.6 + i * 2.3, -Math.PI / 2, g.name, g.icon, ["#6B3A1A", "#D8352A", "#2A5DA8"][i % 3], { href:g.href, game:g.file }));
  R.solid(-8.6, 3.6, 1, 1.1, 4, "#5B3A28"); b.box(-8.6, 1.1, 3.6, 1.2, .08, 4.2, gold); R.hang(sign("Cashier", 3, .8, { icon:"", bg:gold, fg:"#22070F", lit:true }), -9.96, 2.2, 3.6, Math.PI / 2); R.staff.push([-9.5, 3.6, Math.PI / 2]); R.spots.push({ x:-7.2, z:3.6, r:1.7, icon:"🪙", label:"Cashier & free spin", act:"cashier" });
  for(let i = 0; i < 40; i++){ gw.ball(-9.8 + i * .5, 3.1, -7.4, .06, i % 2 ? "#FFE48A" : "#FF7BD5"); } b.cyl(3.4, 0, 3.6, .9, .4, gold); b.cyl(3.4, .4, 3.6, .2, 1.1, gold); b.ball(3.4, 1.9, 3.6, .55, "#FFE48A"); R.block(3.4, 3.6, 1.7, 1.7);
  return R.done();
}
const bed = (R, x, z, ry, c = "#6C8FA8", w = 1.6) => { R.b.at(x, 0, z, ry, () => { R.b.box(0, 0, 0, w + .1, .34, 2.15, "#7C5B3E"); R.b.box(0, .34, 0, w, .22, 2, "#FFFFFF"); R.b.box(0, .5, .3, w + .06, .1, 1.45, c); R.b.box(0, 0, -1.08, w + .2, 1.1, .1, "#5B3A28"); for(const i of w > 1.2 ? [-.4, .4] : [0]) R.b.box(i, .55, -.72, .6, .16, .4, "#F7F7F2"); }); const side = Math.abs(Math.sin(ry)) > .5; R.block(x, z, side ? 2.1 : w, side ? w : 2.1); };
const bunk = (R, x, z, ry, tri) => { bed(R, x, z, ry, "#2C86C3", tri ? 1.4 : .95); R.b.at(x, 0, z, ry, () => { const w = tri ? 1.4 : .95; for(const i of [-1, 1]) for(const j of [-1, 1]) R.b.box(i * w / 2, 0, j * 1.05, .08, 1.95, .08, "#3B3F46"); R.b.box(0, 1.35, 0, w, .12, 2.1, "#3B3F46"); R.b.box(0, 1.47, 0, w - .1, .16, 2, "#F4F4F0"); R.b.box(0, 1.6, .3, w - .05, .06, 1.4, "#59A0D0"); R.b.box(w / 2, 1.75, 0, .05, .08, 2.1, "#3B3F46"); }); };
function cabinRoom(site){
  const type = site.type, big = { villa:3, retreat:3, access:2, deluxe:2, garden:2, ocean:2 }[type] || 1, w = big === 3 ? 13 : big === 2 ? 11 : 8.5, d = big > 1 ? 9 : 7.5;
  const R = shell(w, d, "#B98A5E", "#F4F2EA", { dado:null }), { b, gw } = R, wall = (x, z, W, D) => { b.box(x, 0, z, W, 1.25, D, "#E4DFD2"); b.box(x, 1.25, z, W + .06, .06, D + .06, "#FFFFFF"); R.block(x, z, W - .2, D - .2); };
  const c = TYPES[type].colour, bw = w / big;
  if(big > 1){ const zb = -d / 2 + 3.3; for(let i = 0; i < big; i++){ const x = -w / 2 + bw * (i + .5); if(i) wall(x - bw / 2, zb - 1.65, .12, 3.3); wall(x - bw / 2 + (bw - 1.25) / 2, zb, bw - 1.25, .12); if(i === 0) bed(R, x, -d / 2 + 1.2, 0, c); else if(i === 1 && big === 3) bed(R, x, -d / 2 + 1.2, 0, "#79A08C"); else if(type === "access") bed(R, x, -d / 2 + 1.2, 0, "#79A08C"); else if(type === "deluxe"){ bed(R, x - 1, -d / 2 + 1.2, 0, "#79A08C", .95); bed(R, x + .9, -d / 2 + 1.2, 0, "#79A08C", .95); } else if(big === 3) bunk(R, x, -d / 2 + 1.2, 0, true); else { bunk(R, x - bw / 2 + .65, -d / 2 + 1.2, 0); bunk(R, x + bw / 2 - .65, -d / 2 + 1.2, 0); }
      R.window(x, 2, -d / 2, 1.4, .8, 0); } }
  else { bed(R, -w / 2 + 1.1, -d / 2 + 1.2, 0, c); if(type === "studio") bunk(R, w / 2 - .65, -d / 2 + 1.2, 0); wall(-w / 2 + 1.1, -d / 2 + 2.7, 2.1, .12); if(type === "cottage"){ b.box(w / 2 - 1.1, 0, -d / 2 + .9, 1.9, .5, 1.3, "#FFFFFF"); b.box(w / 2 - 1.1, .42, -d / 2 + .9, 1.6, .1, 1, "#7FE0EA"); R.block(w / 2 - 1.1, -d / 2 + .9, 1.9, 1.3); } R.window(0, 2, -d / 2, 1.4, .8, 0); }
  const kx = w / 2 - .4; R.solid(kx, 1.6, .7, .9, 3, "#FFFFFF"); b.box(kx, .9, 1.6, .78, .06, 3.1, "#5D666B"); b.box(kx, .96, 1, .5, .03, .6, "#222"); b.box(kx, .96, 2.2, .45, .02, .55, "#A9B2B4"); R.solid(kx, 3.5 > d / 2 - .4 ? d / 2 - .5 : 3.5, .7, 1.9, .7, "#E3E8EA"); R.window(w / 2, 2, 1.6, 1.8, .8, -Math.PI / 2);
  const sx = -w / 2 + .55; R.solid(sx, 1.4, .9, .42, 2.3, "#4F7F8A"); b.box(sx - .32, .42, 1.4, .28, .45, 2.3, "#456F79"); R.seats.push([sx + .1, .9, Math.PI / 2, "sit"], [sx + .1, 1.9, Math.PI / 2, "sit"]); b.box(sx + 1.4, .3, 1.4, .6, .06, 1.1, "#8A5A3C"); b.box(sx + 1.4, 0, 1.4, .1, .3, .1, "#8A5A3C"); R.block(sx + 1.4, 1.4, .4, .9);
  if(type !== "tiny") table(R, w * .16, 1.7, "#A97B4E", 4);
  const tx = -w / 2 + .8, tz = d / 2 - .9; for(let i = 0; i < 4; i++) b.add(G.cone, tx, .3 + i * .42, tz, 1.3 - i * .27, .7, 1.3 - i * .27, "#1F6B45"); for(let i = 0; i < 18; i++){ const t = i / 18, a = i * 2.1; gw.ball(tx + Math.cos(a) * .58 * (1 - t), .45 + t * 1.5, tz + Math.sin(a) * .58 * (1 - t), .05, ["#FF4B3E", "#FFD23F", "#59D0FF"][i % 3]); } gw.ball(tx, 2.1, tz, .1, "#FFE48A"); for(let i = 0; i < 4; i++) b.box(tx + .7 + (i % 2) * .4, 0, tz - .4 + (i >> 1) * .45, .3, .28, .3, ["#A3162F", "#C9A14A", "#145C45", "#1E6F99"][i], i); R.block(tx, tz, 1, 1);
  R.lights(3, -d / 2 + .1, 18); return R.done();
}
export const makeRoom = (key, x) => key === "bar" ? bar() : key === "kitchen" ? kitchen() : key === "games" ? arcade(x.games) : key === "casino" ? casino(x.casino) : cabinRoom(x.site);
export function paper(tex, title, lines, bg = "#FFFDF3"){
  tex.redraw((x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = "#A3162F"; x.fillRect(0, 0, w, h * .17); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; fitText(x, title, w / 2, h * .09, w - 24, h * .1); x.textAlign = "left"; x.fillStyle = "#163A2E"; const lh = h * .112; lines.slice(0, 7).forEach((l, i) => { let s = l; x.font = `700 ${Math.round(h * .078)}px sans-serif`; while(x.measureText(s).width > w - 30 && s.length > 4) s = s.slice(0, -2); x.fillText(s === l ? l : s.trim() + "…", 16, h * .26 + i * lh); }); });
}
