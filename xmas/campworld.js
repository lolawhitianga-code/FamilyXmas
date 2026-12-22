import * as T from "./three.min.js";
import { S, toW, toP, TYPES, SITES, ROADS, PATHS, SAND, SHORE, lineY, BUSH, SCRUB, POOL, COURT, CHESS, PLACE, BUILDINGS, TOWN, HOUSES } from "./campmap.js";

export const rad = d => d * Math.PI / 180;
export const hash = s => { let h = 2166136261; for(const c of String(s)){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
export const rng = seed => { let a = Math.floor(seed * 4294967296) >>> 0; return () => { a = a + 0x6D2B79F5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const light = new URLSearchParams(location.search).has("light"), small = light || matchMedia("(pointer:coarse)").matches;

const flat = g => { const n = g.index ? g.toNonIndexed() : g; return { p:n.attributes.position.array, n:n.attributes.normal.array }; };
const prism = () => { const v = [[-.5,0,-.5],[.5,0,-.5],[0,1,-.5],[-.5,0,.5],[.5,0,.5],[0,1,.5]], f = [[0,2,1],[3,4,5],[0,3,5],[0,5,2],[1,2,5],[1,5,4],[0,1,4],[0,4,3]], p = [], n = [];
  f.forEach(t => { const [a, b, c] = t.map(i => new T.Vector3(...v[i])), m = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); [a, b, c].forEach(q => { p.push(q.x, q.y, q.z); n.push(m.x, m.y, m.z); }); });
  return { p:new Float32Array(p), n:new Float32Array(n) }; };
export const G = {
  box: flat(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0)), cyl: flat(new T.CylinderGeometry(.5, .5, 1, 10).translate(0, .5, 0)), cone: flat(new T.ConeGeometry(.5, 1, 9).translate(0, .5, 0)),
  ball: flat(new T.IcosahedronGeometry(.5, 1)), orb: flat(new T.SphereGeometry(.5, 14, 10)), gable: prism(), taper: flat(new T.CylinderGeometry(.38, .5, 1, 10).translate(0, .5, 0))
};
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color(), _n = new T.Matrix4();

export class Builder {
  constructor(cell = 60){ this.cell = cell; this.chunks = new Map(); this.st = [new T.Matrix4()]; }
  at(x, y, z, ry, fn){ const m = new T.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z); this.st.push(this.st[this.st.length - 1].clone().multiply(m)); fn(); this.st.pop(); }
  add(g, x, y, z, sx, sy, sz, col, rx = 0, ry = 0, rz = 0){
    _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).premultiply(this.st[this.st.length - 1]);
    const e = _m.elements, key = this.cell ? Math.floor(e[12] / this.cell) + "," + Math.floor(e[14] / this.cell) : "all";
    let c = this.chunks.get(key); if(!c) this.chunks.set(key, c = { p:[], n:[], c:[] });
    _n.copy(_m).invert().transpose(); _c.set(col);
    const src = g.p, nor = g.n;
    for(let i = 0; i < src.length; i += 3){
      _v.set(src[i], src[i+1], src[i+2]).applyMatrix4(_m); c.p.push(_v.x, _v.y, _v.z);
      _v.set(nor[i], nor[i+1], nor[i+2]).transformDirection(_n); c.n.push(_v.x, _v.y, _v.z); c.c.push(_c.r, _c.g, _c.b);
    }
  }
  box(x, y, z, w, h, d, col, ry = 0){ this.add(G.box, x, y, z, w, h, d, col, 0, ry); }
  cyl(x, y, z, r, h, col){ this.add(G.cyl, x, y, z, r * 2, h, r * 2, col); }
  ball(x, y, z, r, col, sy = 1){ this.add(G.ball, x, y, z, r * 2, r * 2 * sy, r * 2, col); }
  gable(x, y, z, w, h, d, col, ry = 0){ this.add(G.gable, x, y, z, w, h, d, col, 0, ry); }
  geos(){ return [...this.chunks.values()].map(c => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(c.p), 3)); g.setAttribute("normal", new T.BufferAttribute(new Float32Array(c.n), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(c.c), 3)); return g; }); }
  into(group, mat, cast = true){ this.geos().forEach(g => { const m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); }); return group; }
}
const solo = fn => { const b = new Builder(0); fn(b); return b.geos()[0]; };

export const matSolid = new T.MeshLambertMaterial({ vertexColors:true });
export const matGlass = new T.MeshPhongMaterial({ vertexColors:true, shininess:90, specular:0x99aabb, emissive:0xffc46b, emissiveIntensity:0 });
export const matGlow = new T.MeshBasicMaterial({ vertexColors:true });

export function canvasTex(w, h, draw){
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.redraw = fn => { fn(x, w, h); t.needsUpdate = true; }; return t;
}
export function fitText(x, text, cx, cy, maxW, size, font = "Atkinson Hyperlegible, sans-serif", weight = 700){
  let s = size; do{ x.font = `${weight} ${s}px ${font}`; s -= 2; }while(x.measureText(text).width > maxW && s > 10); x.fillText(text, cx, cy);
}
export function sign(text, w, h, { bg = "#145C45", fg = "#FFFDF8", icon = "", sub = "", lit = false } = {}){
  const W = 512, H = Math.round(512 * h / w);
  const tex = canvasTex(W, H, x => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = "#C9A14A"; x.lineWidth = 10; x.strokeRect(8, 8, W - 16, H - 16);
    x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
    const lines = [icon, text, sub].filter(Boolean), y = H / (lines.length + 1);
    lines.forEach((l, i) => fitText(x, l, W / 2, y * (i + 1), W - 50, l === icon ? Math.min(H * .42, 150) : l === sub ? H * .17 : Math.min(H * .5, 90))); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), lit ? new T.MeshBasicMaterial({ map:tex }) : new T.MeshLambertMaterial({ map:tex })); m.userData.tex = tex; return m;
}

const X0 = -260, Y0 = -700, X1 = 1420, Y1 = 1020, MW = X1 - X0, MH = Y1 - Y0;
let mask = null;
const blocks = [];
export const addBlock = (x, z, w, d, ry) => blocks.push([x, z, w, d, ry]);
const poly = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); };
const smooth = (x, p) => { x.beginPath(); x.moveTo(...p[0]); for(let i = 1; i < p.length - 1; i++){ const m = [(p[i][0] + p[i+1][0]) / 2, (p[i][1] + p[i+1][1]) / 2]; x.quadraticCurveTo(...p[i], ...m); } x.lineTo(...p[p.length-1]); };
const rrect = (x, cx, cy, w, h, a, r = 0) => { x.save(); x.translate(cx, cy); x.rotate(-a); x.beginPath(); r ? x.roundRect(-w/2, -h/2, w, h, r) : x.rect(-w/2, -h/2, w, h); x.restore(); };

function buildMask(){
  const c = document.createElement("canvas"); c.width = MW; c.height = MH; const x = c.getContext("2d", { willReadFrequently:true });
  x.fillStyle = "#000"; x.fillRect(0, 0, MW, MH); x.translate(-X0, -Y0); x.lineCap = "round"; x.lineJoin = "round";
  x.fillStyle = "#fff"; [...BUSH, ...SCRUB].forEach(p => { poly(x, p); x.fill(); });
  poly(x, [...SHORE.map(([a, b]) => [a, b + 75]), [X1, Y1], [X0, Y1]]); x.fill();
  x.strokeStyle = "#000"; PATHS.forEach(p => { smooth(x, p); x.lineWidth = 11; x.stroke(); }); x.strokeStyle = "#00f"; ROADS.forEach(r => { smooth(x, r.p); x.lineWidth = r.w; x.stroke(); });
  x.fillStyle = "#000"; SITES.forEach(s => { const [wx, wz] = frontOf(s, 1), [px, py] = toP(wx, wz); x.beginPath(); x.arc(px, py, 10, 0, 7); x.fill(); }); x.fillStyle = "#fff";
  const grow = .3;
  blocks.forEach(([bx, bz, w, d, ry]) => { const [px, py] = toP(bx, bz); rrect(x, px, py, (w + grow * 2) / S, (d + grow * 2) / S, ry); x.fill(); });
  x.strokeStyle = "#fff"; x.lineWidth = 8; x.strokeRect(X0, Y0, MW, MH);
  const d = x.getImageData(0, 0, MW, MH).data; mask = new Uint8Array(MW * MH); for(let i = 0; i < mask.length; i++) mask[i] = d[i * 4] > 127 ? 1 : d[i * 4 + 2] > 127 ? 2 : 0;
}
export const solidAt = (x, z) => blocks.some(([bx, bz, w, d, ry]) => { const a = x - bx, b = z - bz, c = Math.cos(ry), s = Math.sin(ry); return Math.abs(a * c - b * s) < w / 2 && Math.abs(a * s + b * c) < d / 2; });
const maskAt = (x, z) => { const [px, py] = toP(x, z), i = Math.round(px - X0), j = Math.round(py - Y0); return i < 0 || j < 0 || i >= MW || j >= MH ? 1 : mask[j * MW + i]; };
export const blockedOut = (x, z) => maskAt(x, z) === 1, onRoad = (x, z) => maskAt(x, z) === 2;
export const inPool = (x, z) => { const [px, py] = toP(x, z); return ((px - POOL.x + 14) / 34) ** 2 + ((py - POOL.y) / 24) ** 2 < 1 || ((px - POOL.x - 24) / 22) ** 2 + ((py - POOL.y - 5) / 17) ** 2 < 1; };
export function groundY(x, z){
  const [px, py] = toP(x, z), a = lineY(SAND, px); if(py <= a) return 0;
  const b = lineY(SHORE, px), t = (py - a) / (b - a); return t < 1 ? -.9 * t * t : Math.max(-6, -.9 - (py - b) * S * .09);
}
export const SEA = -.92;
export const bodyY = (x, z) => inPool(x, z) ? -.95 : Math.max(groundY(x, z), SEA - 1.05);

function paintGround(x, k, x0, y0, W, H){
  x.save(); x.scale(k, k); x.translate(-x0, -y0); x.lineCap = "round"; x.lineJoin = "round";
  const r = rng(.37), dots = (n, col, s0, s1, box = [x0, y0, W, H]) => { x.fillStyle = col; for(let i = 0; i < n; i++){ x.beginPath(); x.ellipse(box[0] + r() * box[2], box[1] + r() * box[3], s0 + r() * s1, s0 + r() * s1, 0, 0, 7); x.fill(); } };
  x.fillStyle = "#8DB35A"; x.fillRect(x0, y0, W, H);
  dots(900, "rgba(110,150,62,.28)", 4, 16); dots(700, "rgba(180,205,120,.22)", 3, 12);
  BUSH.forEach(p => { poly(x, p); x.fillStyle = "#4E7440"; x.fill(); x.strokeStyle = "#6B9150"; x.lineWidth = 9; x.stroke(); });
  SCRUB.forEach(p => { poly(x, p); x.fillStyle = "#6F9450"; x.fill(); });
  poly(x, [...SAND, [1500, 1100], [-300, 1100]]); x.fillStyle = "#F3DDAA"; x.fill();
  x.save(); x.clip(); dots(1600, "rgba(226,196,138,.35)", 1, 7); dots(600, "rgba(255,244,212,.5)", 1, 6); x.restore();
  poly(x, [...SHORE.map(([a, b]) => [a, b - 13]), [1500, 1100], [-300, 1100]]); x.fillStyle = "#D9BC84"; x.fill();
  SITES.forEach(s => { const t = TYPES[s.type], a = rad(s.f), cab = t.group === "cabin";
    rrect(x, s.x, s.y, (cab ? t.w + 1.2 : 6.6) / S, (cab ? t.d + 1.2 : 7) / S, a, 3); x.fillStyle = cab ? "#A9B884" : s.type === "camping" ? "#9CC068" : "#A3C172"; x.fill();
    if(!cab){ x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = .8; x.stroke(); if(s.type !== "camping"){ rrect(x, s.x, s.y, 3 / S, 6.4 / S, a, 1); x.fillStyle = "#CFCBC0"; x.fill(); } } });
  HOUSES.forEach(([hx, hy, f]) => { rrect(x, hx, hy, 46, 46, rad(f), 4); x.fillStyle = "#9DC06A"; x.fill(); });
  TOWN.forEach(t => { rrect(x, t.x, t.y, (t.w + 10) / S, (t.d + 14) / S, rad(t.f), 3); x.fillStyle = "#B9B6AE"; x.fill(); });
  x.fillStyle = "#8E9192"; poly(x, [[640,146],[697,118],[718,178],[684,198]]); x.fill();
  x.fillStyle = "#8E9192"; x.fillRect(500, 34, 150, 15); x.strokeStyle = "#fff"; x.lineWidth = .8; for(let i = 0; i <= 16; i++){ x.beginPath(); x.moveTo(503 + i * 9, 35); x.lineTo(503 + i * 9, 48); x.stroke(); }
  x.fillStyle = "#8E9192"; x.fillRect(560, 378, 92, 16);
  const line = (list, w, col) => list.forEach(q => { smooth(x, q.p || q); x.lineWidth = w(q); x.strokeStyle = col; x.stroke(); });
  line(ROADS, q => q.w + 3, "#D5D2C7"); line(ROADS, q => q.w, "#7F8486");
  x.setLineDash([7, 8]); line(ROADS.filter(q => q.town), () => 1, "#F4F0DC"); x.setLineDash([]);
  line(PATHS, () => 8, "#D9CDB2");
  x.fillStyle = "#D8D2C4"; x.beginPath(); x.roundRect(POOL.x - POOL.w / 2, POOL.y - POOL.h / 2, POOL.w, POOL.h, 9); x.fill();
  x.fillStyle = "#4FB6C4"; [[-14, 0, 35.5, 25.5], [24, 5, 23.5, 18.5]].forEach(([a, b, c, d]) => { x.beginPath(); x.ellipse(POOL.x + a, POOL.y + b, c, d, 0, 0, 7); x.fill(); });
  x.fillStyle = "#6CA8D6"; x.beginPath(); x.roundRect(PLACE.playground[0] - 22, PLACE.playground[1] - 17, 44, 34, 6); x.fill();
  x.fillStyle = "#C65F3E"; x.fillRect(COURT.x - COURT.w/2, COURT.y - COURT.h/2, COURT.w, COURT.h); x.strokeStyle = "#fff"; x.lineWidth = .7; x.strokeRect(COURT.x - 13, COURT.y - 15.5, 26, 31); x.beginPath(); x.arc(COURT.x, COURT.y - 15.5, 11, 0, Math.PI); x.stroke(); x.strokeRect(COURT.x - 5, COURT.y - 15.5, 10, 9);
  for(let i = 0; i < 8; i++) for(let j = 0; j < 8; j++){ x.fillStyle = (i + j) % 2 ? "#2E3134" : "#F4F4EE"; x.fillRect(CHESS.x + (i - 4) * CHESS.c, CHESS.y + (j - 4) * CHESS.c, CHESS.c, CHESS.c); }
  x.restore();
}

function paintMask(x, k, x0, y0, W, H){
  const GRASS = "#f00", SAND_ = "#0f0", WET = "#ff0", ROAD = "#00f", PATH = "#f0f", LITTER = "#0ff", BARE = "#000";
  const fill = c => { x.fillStyle = c; x.fill(); }, line = (list, w, c) => list.forEach(q => { smooth(x, q.p || q); x.lineWidth = w(q); x.strokeStyle = c; x.stroke(); });
  x.save(); x.scale(k, k); x.translate(-x0, -y0); x.lineCap = "round"; x.lineJoin = "round";
  x.fillStyle = GRASS; x.fillRect(x0, y0, W, H);
  BUSH.forEach(p => { poly(x, p); fill(LITTER); x.strokeStyle = GRASS; x.lineWidth = 9; x.stroke(); });
  poly(x, [...SAND, [1500, 1100], [-300, 1100]]); fill(SAND_);
  poly(x, [...SHORE.map(([a, b]) => [a, b - 13]), [1500, 1100], [-300, 1100]]); fill(WET);
  SITES.filter(s => TYPES[s.type].group !== "cabin" && s.type !== "camping").forEach(s => { rrect(x, s.x, s.y, 3 / S, 6.4 / S, rad(s.f), 1); fill(PATH); });
  TOWN.forEach(t => { rrect(x, t.x, t.y, (t.w + 10) / S, (t.d + 14) / S, rad(t.f), 3); fill(PATH); });
  poly(x, [[640,146],[697,118],[718,178],[684,198]]); fill(ROAD); x.fillRect(500, 34, 150, 15); x.fillRect(560, 378, 92, 16);
  line(ROADS, q => q.w + 3, PATH); line(ROADS, q => q.w, ROAD); line(PATHS, () => 8, PATH);
  x.beginPath(); x.roundRect(POOL.x - POOL.w / 2, POOL.y - POOL.h / 2, POOL.w, POOL.h, 9); fill(PATH);
  [[-14, 0, 35.5, 25.5], [24, 5, 23.5, 18.5]].forEach(([a, b, c, d]) => { x.beginPath(); x.ellipse(POOL.x + a, POOL.y + b, c, d, 0, 0, 7); fill(BARE); });
  x.beginPath(); x.roundRect(PLACE.playground[0] - 22, PLACE.playground[1] - 17, 44, 34, 6); fill(BARE);
  x.fillRect(COURT.x - COURT.w/2, COURT.y - COURT.h/2, COURT.w, COURT.h); x.fillRect(CHESS.x - 4 * CHESS.c, CHESS.y - 4 * CHESS.c, 8 * CHESS.c, 8 * CHESS.c);
  x.restore();
}

const TILES = [
  { file:"grass", as:"#8DB35A", size:3.5, on:"m.r * (1. - m.g) * (1. - m.b)" }, { file:"beach-sand", as:"#F3DDAA", size:5, on:"(1. - m.r) * m.g * (1. - m.b)" }, { file:"wet-sand", as:"#D9BC84", size:4, on:"m.r * m.g * (1. - m.b)" },
  { file:"road", as:"#7F8486", size:3, on:"(1. - m.r) * (1. - m.g) * m.b" }, { file:"path", as:"#D5CFC0", size:3, on:"m.r * (1. - m.g) * m.b" }, { file:"bush-floor", as:"#4E7440", size:4, on:"(1. - m.r) * m.g * m.b" }
];
const tileMaps = {}, tilesIn = { value:0 };
TILES.forEach((_, i) => { tileMaps["tile" + i] = { value:null }; });
const photo = async file => { const i = new Image(); i.src = `camp/${file}.webp`; await i.decode(); const t = new T.CanvasTexture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
const loadGround = async () => { const maps = await Promise.all(TILES.map(t => photo(t.file))); maps.forEach((t, i) => { tileMaps["tile" + i].value = t; }); tilesIn.value = 1; };

const speckle = canvasTex(256, 256, x => { const im = x.createImageData(256, 256), r = rng(.71); for(let i = 0; i < 65536; i++){ const v = 116 + r() * 40 + (r() > .93 ? 24 : 0); im.data.set([v, v, v, 255], i * 4); } x.putImageData(im, 0, 0); });
speckle.wrapS = speckle.wrapT = T.RepeatWrapping;
function detail(mat, w, h, mask){
  const vec = c => { const q = new T.Color(c); return `vec3(${[q.r, q.g, q.b].map(v => v.toFixed(4))})`; };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, tileMaps, { tilesIn, det:{ value:speckle }, mask:{ value:mask }, metres:{ value:[w, h] } });
    s.fragmentShader = `uniform sampler2D det, mask${TILES.map((_, i) => ", tile" + i).join("")};\nuniform vec2 metres;\nuniform float tilesIn;\n` + s.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      vec2 at = vMapUv * metres, dx = dFdx(at), dy = dFdy(at); vec3 m = texture2D(mask, vMapUv).rgb, painted = diffuseColor.rgb, laid = vec3(0.); float left = 1., k;
      if(tilesIn > .5){ ${TILES.map((t, i) => `k = ${t.on}; if(k > .01){ laid += k * textureGrad(tile${i}, at / ${t.size.toFixed(1)}, dx / ${t.size.toFixed(1)}, dy / ${t.size.toFixed(1)}).rgb * clamp(painted / ${vec(t.as)}, .5, ${t.file === "road" ? "4." : "1.6"}); left -= k; }`).join("\n")} }
      diffuseColor.rgb = laid + max(left, 0.) * painted * (.72 + .9 * texture2D(det, at / 5.).r);`);
  };
  return mat;
}
function groundMesh(x0, y0, w, h, k, seg){
  const tex = canvasTex(Math.round(w * k), Math.round(h * k), x => paintGround(x, k, x0, y0, w, h)), mk = Math.min(k, small ? .7 : 1), mask = light ? speckle : canvasTex(Math.round(w * mk), Math.round(h * mk), x => paintMask(x, mk, x0, y0, w, h)); if(!light) mask.colorSpace = "";
  const g = new T.PlaneGeometry(w * S, h * S, ...seg).rotateX(-Math.PI / 2); const [cx, cz] = toW(x0 + w / 2, y0 + h / 2); g.translate(cx, 0, cz);
  const p = g.attributes.position; for(let i = 0; i < p.count; i++) p.setY(i, groundY(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const m = new T.Mesh(g, detail(new T.MeshLambertMaterial({ map:tex }), w * S, h * S, mask)); m.receiveShadow = true; return m;
}

const LOOKS = {
  villa:{ wall:"#F4F5F2", trim:"#5F6E79", roof:"#C4CDD1", back:1 }, access:{ wall:"#F4F5F2", trim:"#8A6E80", roof:"#C4CDD1", back:1 }, deluxe:{ wall:"#EDEFEF", trim:"#33505F", roof:"#8E9CA3", back:1 },
  retreat:{ wall:"#E4EDEF", trim:"#FFFFFF", roof:"#B4C4BF", up:2.5 }, garden:{ wall:"#B9DBE6", trim:"#FFFFFF", roof:"#D3DDD6" }, ocean:{ wall:"#D5E6D8", trim:"#FFFFFF", roof:"#C2CFC8" },
  studio:{ wall:"#F7F6F0", trim:"#46647A", roof:"#7D919C", back:1 }, cottage:{ wall:"#F6D9CF", trim:"#FFFFFF", roof:"#C9A79C" }, tiny:{ wall:"#A97B4E", trim:"#2E3234", roof:"#3D4447", back:1 }
};
function cabin(b, gl, s){
  const t = TYPES[s.type], L = LOOKS[s.type], [x, z] = toW(s.x, s.y), w = t.w, dk = s.type === "tiny" ? 1.8 : 2.4, bd = t.d - dk, fl = L.up || .45, h = 2.5, ry = rad(s.f);
  const r = rng(hash(s.id));
  b.at(x, 0, z, ry, () => {
    const k = L.back ? -1 : 1, bz = -k * dk / 2, dz = k * (t.d / 2 - dk / 2), front = bz + bd / 2;
    if(L.up){ for(const i of [-1, 0, 1]) for(const j of [-1, 0, 1]) b.box(i * (w / 2 - .25), 0, j * (t.d / 2 - .25), .18, fl, .18, "#F0F2F0"); b.box(0, 0, -t.d / 2 + 1.4, w - .6, fl, 2.6, "#C9D3D3"); }
    else b.box(0, 0, 0, w - .3, fl, t.d - .3, "#9B8F7F");
    b.box(0, fl - .12, 0, w, .14, t.d, "#8A5A3C");
    b.box(0, fl, bz, w - .2, h, bd, L.wall);
    for(let i = 1; i < 7; i++) b.box(0, fl + i * h / 7, bz, w - .14, .035, bd + .06, L.trim === "#FFFFFF" ? "#9FB9C2" : "#D3D8D8");
    for(const i of [-1, 1]) for(const j of [-1, 1]) b.box(i * (w / 2 - .1), fl, bz + j * (bd / 2), .16, h, .16, L.trim);
    const rh = s.type === "tiny" ? .5 : 1.25;
    b.gable(0, fl + h, 0, w + .7, rh, t.d + .5, L.roof); b.gable(0, fl + h - .02, 0, w - .2, rh - .28, t.d - .02, L.wall);
    for(const j of [-1, 1]){ b.add(G.box, -w / 4 - .08, fl + h + rh / 2 - .13, j * (t.d / 2 + .27), Math.hypot(w / 2 + .35, rh), .16, .07, L.trim, 0, 0, Math.atan2(rh, w / 2 + .35)); b.add(G.box, w / 4 + .08, fl + h + rh / 2 - .13, j * (t.d / 2 + .27), Math.hypot(w / 2 + .35, rh), .16, .07, L.trim, 0, 0, -Math.atan2(rh, w / 2 + .35)); }
    for(const i of [-1, 1]) b.box(i * (w / 2 - .12), fl, dz + k * (dk / 2 - .1), .13, h, .13, L.trim);
    b.box(0, fl + .95, dz + k * (dk / 2 - .08), w - (k > 0 ? 0 : .1), .07, .09, L.trim); for(const i of [-1, 1]) b.box(i * (w / 2 - .06), fl + .95, dz, .09, .07, dk, L.trim);
    const step = .32; for(let i = -w / 2 + .3; i < w / 2 - .2; i += step) if(k < 0 || i < w / 2 - 1.5) b.box(i, fl, dz + k * (dk / 2 - .08), .045, .97, .045, L.trim);
    if(k > 0){ const n = Math.max(2, Math.round(fl / .3)); for(let i = 0; i < n; i++) b.box(w / 2 - .85, 0, t.d / 2 + .16 + i * .3, 1.2, fl * (1 - (i + .5) / n), .32, "#A9764F"); }
    else { b.box(-w / 4, 0, front + .5, 1.6, fl, 1, "#B5A48E"); b.box(-w / 4, 0, front + 1.2, 1.6, fl / 2, .5, "#B5A48E"); }
    const doorX = k > 0 ? w / 2 - .85 : -w / 4;
    b.box(doorX, fl, front + .02, 1, 2.05, .08, L.trim === "#FFFFFF" ? t.colour : L.trim); gl.box(doorX, fl + 1, front + .05, .5, .8, .06, "#9CC7D6");
    gl.box(k > 0 ? -w / 5 : w / 5, fl + .9, front + .02, w / 3.4, 1.1, .08, "#8FBFD0"); b.box(k > 0 ? -w / 5 : w / 5, fl + .8, front + .03, w / 3.4 + .2, .1, .12, L.trim);
    if(k < 0) gl.box(0, fl + .05, bz - bd / 2 - .02, w * .62, 2, .08, "#8FBFD0");
    for(const i of [-1, 1]) for(const j of [-.26, .2]) gl.box(i * (w / 2 - .08), fl + 1, bz + bd * j, .08, .95, 1.1, "#8FBFD0");
    b.box(-w / 2 + 1.1, fl, dz, .9, .72, .9, "#E9E3D4"); for(const i of [-.75, .75]) b.box(-w / 2 + 1.1 + i, fl, dz, .4, .45, .45, "#4F7FA8");
    b.box(w / 2 - (k > 0 ? 2.4 : 1.1), fl, dz, .9, .85, .5, "#3B3F42"); b.box(w / 2 - (k > 0 ? 2.4 : 1.1), fl + .85, dz, .9, .22, .5, "#A33A2C");
    if(s.type !== "tiny") for(let i = 0; i < 3; i++){ const a = (r() - .5) * (w - 1); if(Math.abs(a - doorX) > 1.1) b.ball(a, .28, front + (k > 0 ? dk : 0) + .75 + r() * .3, .35 + r() * .2, ["#5E8F3E", "#79A84C", "#8E5A7E"][i], .85); }
  });
  const c = Math.cos(ry), n = Math.sin(ry), side = L.up ? -1.6 : 0; addBlock(x + n * side, z + c * side, w, t.d - (L.up ? 3.2 : 0), ry);
}
function building(b, gl, key, group){
  const o = BUILDINGS[key], [x, z] = toW(o.x, o.y), ry = rad(o.f), h = 3.1;
  b.at(x, 0, z, ry, () => {
    b.box(0, 0, 0, o.w, .15, o.d, "#B9B2A3"); b.box(0, .15, 0, o.w - .3, h, o.d - .3, o.c); b.box(0, h - .1, 0, o.w + .5, .3, o.d + .5, "#FBF9F2");
    if(key === "casino"){ b.box(0, h + .2, o.d / 2 - .4, o.w * .8, 1.7, .5, "#4B0F2E"); for(const i of [-1, 1]) b.cyl(i * 2, .1, o.d / 2 + .9, .22, h, "#E9C76A"); b.box(0, h - .05, o.d / 2 + .5, 5.2, .22, 2.2, "#C9A14A"); b.box(0, .02, o.d / 2 + 1.6, 2, .05, 3.2, "#A3162F"); }
    else if(o.w > o.d) b.gable(0, h + .2, 0, o.d + 1, 2.1, o.w + .8, o.roof, Math.PI / 2); else b.gable(0, h + .2, 0, o.w + 1, 1.8, o.d + .8, o.roof);
    b.box(0, .15, o.d / 2 - .1, 1.8, 2.3, .14, "#5B3A28"); gl.box(-.42, .4, o.d / 2 - .02, .66, 1.8, .06, "#A9D3DE"); gl.box(.42, .4, o.d / 2 - .02, .66, 1.8, .06, "#A9D3DE");
    const n = Math.floor((o.w / 2 - 1.8) / 2.4); for(let i = 0; i < n; i++) for(const s of [-1, 1]) gl.box(s * (2.4 + i * 2.4), 1.1, o.d / 2 - .12, 1.5, 1.3, .1, "#8FBFD0");
    for(const s of [-1, 1]) for(let j = -o.d / 2 + 2; j < o.d / 2 - 1; j += 3) gl.box(s * (o.w / 2 - .12), 1.1, j, .1, 1.3, 1.5, "#8FBFD0");
    if(key === "bar"){ b.box(0, .02, o.d / 2 + 1.6, 12, .16, 3, "#9B6B45"); for(const i of [-4, 4]){ b.cyl(i, .15, o.d / 2 + 1.8, .5, .75, "#E9E3D4"); b.cyl(i, .9, o.d / 2 + 1.8, .05, 1.5, "#8A8A8A"); b.add(G.cone, i, 2.2, o.d / 2 + 1.8, 2.8, .7, 2.8, i < 0 ? "#A3162F" : "#145C45"); } }
  });
  addBlock(x, z, o.w, o.d, ry);
  const m = sign(o.name, Math.min(o.w * .7, 6), 1.1, { icon:"", lit:key === "casino", bg:key === "casino" ? "#4B0F2E" : "#145C45" });
  const f = o.d / 2 + (key === "casino" ? .0 : .3); m.position.set(x + Math.sin(ry) * f, key === "casino" ? 4.2 : 2.95, z + Math.cos(ry) * f); m.rotation.y = ry; group.add(m); return m;
}
export const doorOf = key => { const o = BUILDINGS[key], [x, z] = toW(o.x, o.y), a = rad(o.f), d = o.d / 2 + 1.5; return [x + Math.sin(a) * d, z + Math.cos(a) * d, a]; };
export const frontOf = (s, extra = 1.8) => { const t = TYPES[s.type], [x, z] = toW(s.x, s.y), a = rad(s.f), d = (t.group === "cabin" ? t.d / 2 : 4) + extra; return [x + Math.sin(a) * d, z + Math.cos(a) * d, a]; };

const treeGeo = {
  gum: () => solo(b => { b.add(G.taper, 0, 0, 0, .55, 5, .55, "#B8A48C", 0, 0, .05); b.add(G.taper, .5, 3.4, 0, .26, 2.6, .26, "#A8937B", 0, 0, -.55); b.ball(-.3, 6, 0, 2, "#5C8048", .75); b.ball(1.5, 5.6, .5, 1.55, "#6B9152", .75); b.ball(.2, 5.2, -1.2, 1.5, "#527540", .7); b.ball(-1.5, 4.9, .7, 1.25, "#658B4C", .7); }),
  palm: () => solo(b => { for(let i = 0; i < 5; i++) b.add(G.taper, .05 * i * i, i * .95, 0, .4 - i * .03, 1, .4 - i * .03, i % 2 ? "#A68B66" : "#967B58", 0, 0, -.09 * i); for(let i = 0; i < 9; i++){ const a = i * .698; b.add(G.box, 1.15 + Math.cos(a) * .95, 4.75, Math.sin(a) * .95, 2.1, .07, .42, i % 2 ? "#5C9A3F" : "#4B8536", 0, -a, .25 - (i % 3) * .3); } }),
  pine: () => solo(b => { b.cyl(0, 0, 0, .22, 8, "#7D6A55"); for(let i = 0; i < 7; i++) b.add(G.cone, 0, 1.6 + i * 1, 0, 4.2 - i * .52, .9, 4.2 - i * .52, i % 2 ? "#3F6B45" : "#4A7A4F"); }),
  bush: () => solo(b => { b.ball(0, .5, 0, .9, "#6C9247", .7); b.ball(.8, .4, .3, .65, "#7FA653", .7); b.ball(-.6, .35, -.4, .6, "#587E3C", .7); })
};
export const trunks = [];
function forest(group){
  const lists = { gum:[], palm:[], pine:[], bush:[] }, r = rng(.123), inside = (p, x, y) => { let c = false; for(let i = 0, j = p.length - 1; i < p.length; j = i++) if((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const nearRoad = (x, y, g) => ROADS.some(o => o.p.some((q, i) => { if(!i) return false; const [ax, ay] = o.p[i-1], dx = q[0] - ax, dy = q[1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - dx * t, y - ay - dy * t) < o.w / 2 + g; }));
  const put = (k, x, y, s) => { const [wx, wz] = toW(x, y); lists[k].push([wx, wz, s, r() * 6.3]); };
  const N = light ? 90 : small ? 260 : 460;
  BUSH.forEach(p => { let n = 0, g = 0; while(n < N * .5 && g++ < 9000){ const x = -240 + r() * 1650, y = 20 + r() * 850; if(inside(p, x, y) && !nearRoad(x, y, 10)){ put(r() < .8 ? "gum" : "bush", x, y, .85 + r() * .8); n++; } } });
  SCRUB.forEach(p => { let n = 0, g = 0; while(n < 46 && g++ < 4000){ const x = 180 + r() * 1020, y = 430 + r() * 280; if(inside(p, x, y) && !PATHS.some(q => q.some(([a, b]) => Math.hypot(a - x, b - y) < 13))){ put("bush", x, y, .7 + r() * .7); n++; } } });
  [[560,150],[548,170],[536,215],[655,232],[570,130],[600,404],[570,470],[540,480],[430,425],[432,478],[660,440],[742,315],[798,300],[735,372],[1100,296],[1130,312],[890,215],[1000,372],[1020,390],[948,205],[995,250],[440,215],[480,222],[520,215],[238,380],[318,440]].forEach(([x, y], i) => { put("palm", x, y, .8 + r() * .35); });
  [[570,508],[660,462],[850,456],[960,462],[555,60],[700,48],[420,40]].forEach(([x, y]) => put("pine", x, y, 1 + r() * .5));
  { let n = 0, g = 0; while(n < (light ? 30 : small ? 90 : 170) && g++ < 5000){ const x = -230 + r() * 960, y = -670 + r() * 640; if(!nearRoad(x, y, 12) && !HOUSES.some(h => Math.hypot(h[0] - x, h[1] - y) < 30) && !TOWN.some(t => Math.hypot(t.x - x, t.y - y) < 32 + t.w)){ put(r() < .7 ? "gum" : "palm", x, y, .8 + r() * .5); n++; } } }
  trunks.push(...lists.gum, ...lists.palm, ...lists.pine);
  const m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
  Object.entries(lists).forEach(([k, l]) => { const im = new T.InstancedMesh(treeGeo[k](), matSolid, l.length); l.forEach(([x, z, s, a], i) => { im.setMatrixAt(i, m.compose(new T.Vector3(x, 0, z), q.setFromAxisAngle(up, a), new T.Vector3(s, s, s))); im.setColorAt(i, new T.Color().setHSL(.27, .12, .82 + r() * .18)); }); im.castShadow = !small || k === "palm" || k === "pine"; im.frustumCulled = false; group.add(im); });
}

export const signs = [];
let signFaces = null, signPosts = null;
function numbers(group){
  signPosts = instanced(group, b => b.cyl(0, 0, 0, .05, 1.05, "#7C5B3E"), SITES.length); signPosts.count = SITES.length;
  const cols = 14, c = 72, tex = canvasTex(cols * c, cols * c, x => { x.textAlign = "center"; x.textBaseline = "middle"; SITES.forEach((s, i) => { const X = i % cols * c, Y = Math.floor(i / cols) * c; x.fillStyle = TYPES[s.type].colour; x.fillRect(X, Y, c, c); x.fillStyle = "#fff"; x.fillRect(X + 4, Y + 12, c - 8, c - 24); x.fillStyle = "#163A2E"; x.font = "700 38px sans-serif"; x.fillText(s.id, X + c / 2, Y + c / 2 + 2, c - 12); }); });
  const p = [], u = [], n = [];
  SITES.forEach((s, i) => { const t = TYPES[s.type], [x, z, a] = frontOf(s, .4), sx = (t.group === "cabin" ? -t.w / 2 + .2 : -2.8), cx = x + Math.cos(a) * sx, cz = z - Math.sin(a) * sx, w = .42;
    place(signPosts, i, cx, 0, cz, 0); signs.push({ i, x:cx, z:cz, dir:0, down:false, fall:0 });
    const X = i % cols / cols, Y = 1 - Math.floor(i / cols) / cols, e = 1 / cols, q = [[-w, .9, X, Y - e], [w, .9, X + e, Y - e], [w, 1.74, X + e, Y], [-w, 1.74, X, Y]];
    for(const back of [0, 1]) [0, 1, 2, 0, 2, 3].forEach(j => { const v = q[j], m = back ? -1 : 1, o = back ? -.07 : .07; p.push(cx + Math.cos(a) * v[0] * m + Math.sin(a) * o, v[1], cz - Math.sin(a) * v[0] * m + Math.cos(a) * o); u.push(v[2], v[3]); n.push(Math.sin(a) * m, 0, Math.cos(a) * m); }); });
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute("uv", new T.BufferAttribute(new Float32Array(u), 2)); g.setAttribute("normal", new T.BufferAttribute(new Float32Array(n), 3));
  signFaces = new T.Mesh(g, new T.MeshLambertMaterial({ map:tex })); group.add(signFaces); signs.forEach(s => { s.flat = p.slice(s.i * 36, s.i * 36 + 36); });
}
export function tiltSign(s, angle){
  _q.setFromAxisAngle(_v.set(Math.cos(s.dir), 0, -Math.sin(s.dir)), angle); signPosts.setMatrixAt(s.i, _m.compose(_v.set(s.x, 0, s.z), _q, _s.set(1, 1, 1))); signPosts.instanceMatrix.needsUpdate = true;
  const p = signFaces.geometry.attributes.position; for(let j = 0; j < 12; j++){ _v.set(s.flat[j * 3] - s.x, s.flat[j * 3 + 1], s.flat[j * 3 + 2] - s.z).applyQuaternion(_q); p.setXYZ(s.i * 12 + j, _v.x + s.x, _v.y, _v.z + s.z); } p.needsUpdate = true;
}

function extras(b, gl, gw){
  const at = (p, f, fn) => { const [x, z] = toW(...p); b.at(x, 0, z, rad(f), fn); };
  at(PLACE.playground, 0, () => { const c = ["#D5362B", "#F2B33D", "#2C86C3", "#4FA64F"]; for(const i of [-1, 1]) for(const j of [-1, 1]) b.box(i * 1 - 3, 0, j, .12, 3, .12, c[1]); b.box(-3, 1.3, 0, 2.1, .12, 2.1, c[2]); b.add(G.cone, -3, 3, 0, 3.4, 1, 3.4, c[0]); b.add(G.box, -.9, .1, 0, 2.9, .1, .8, c[3], 0, 0, -.45);
    b.box(3, 0, -2, .12, 2.4, .12, c[0]); b.box(3, 0, 2, .12, 2.4, .12, c[0]); b.box(3, 2.3, 0, .12, .12, 4.2, c[0]); for(const j of [-.9, .9]){ b.box(3, .5, j, .4, .06, .6, "#333"); b.box(3, .5, j - .28, .03, 1.8, .03, "#999"); b.box(3, .5, j + .28, .03, 1.8, .03, "#999"); }
    b.add(G.ball, 0, 0, 3.2, 2, 1.8, 2, c[0]); b.add(G.ball, 5, 0, 3, 1.6, 1.4, 1.6, c[2]); });
  const [px, pz] = toW(POOL.x, POOL.y); b.at(px, 0, pz, 0, () => { for(let i = 0; i < 7; i++){ const x = -14 + i * 4.4; b.box(x, .25, -9, .7, .1, 1.9, "#FFFFFF"); b.box(x, .3, -9.8, .7, .5, .1, "#3BA7C9"); for(const k of [-.7, .7]) b.box(x, 0, -9 + k, .6, .25, .06, "#CCC"); if(i % 2){ b.cyl(x + 1.6, 0, -9.2, .05, 2.3, "#DDD"); b.add(G.cone, x + 1.6, 2.1, -9.2, 2.6, .6, 2.6, ["#A3162F", "#F2B33D", "#1E6F99"][i >> 1]); } }
    for(let i = 0; i < 6; i++){ b.cyl(14.5 - (i % 2) * 2.6, 0, -6 + (i >> 1) * 2.8, 1.25, .42, "#EDE7DA"); gl.cyl(14.5 - (i % 2) * 2.6, .4, -6 + (i >> 1) * 2.8, 1.05, .06, "#7FE0EA"); }
    b.cyl(-4, 0, -.5, .5, .9, "#C9A14A"); b.ball(-4, 1.1, -.5, .6, "#8FA38E"); });
  for(let x = POOL.x - 52; x <= POOL.x + 52; x += 5) for(const y of [POOL.y - 32, POOL.y + 32]){ const [a, c] = toW(x, y); b.box(a, 0, c, .06, 1.1, .06, "#DFE6E6"); if(x < POOL.x + 50) b.box(a + .82, 1.05, c, 1.7, .05, .05, "#DFE6E6"); }
  at([COURT.x, COURT.y - 16], 0, () => { b.cyl(0, 0, -.4, .09, 3.2, "#555"); b.box(0, 2.8, -.2, 1.6, 1, .06, "#fff"); b.box(0, 2.95, .1, .5, .04, .5, "#E8622A"); });
  const [cx, cz] = toW(CHESS.x, CHESS.y), cs = CHESS.c * S; [[0,"#F6F6F0"],[1,"#F6F6F0"],[6,"#26292B"],[7,"#26292B"]].forEach(([row, col]) => { for(let i = 0; i < 8; i++){ const x = cx + (i - 3.5) * cs, z = cz + (row - 3.5) * cs, big = row === 0 || row === 7; b.cyl(x, 0, z, .24, .12, col); b.add(G.taper, x, .1, z, .3, big ? .7 : .42, .3, col); b.ball(x, big ? .9 : .6, z, .15, col); if(big && (i === 3 || i === 4)) b.add(G.cone, x, .95, z, .2, .3, .2, col); } });
  [[PLACE.bbqE, 0], [PLACE.bbqM, 0]].forEach(([p, f]) => at(p, f, () => { for(const i of [-1.7, 1.7]) for(const j of [-1.3, 1.3]) b.box(i, 0, j, .12, 2.4, .12, "#7C5B3E"); b.gable(0, 2.4, 0, 4.4, .8, 3.6, "#8AA08C"); b.box(-.6, 0, -.7, 1.4, .9, .7, "#9A4F38"); b.box(-.6, .9, -.7, 1.3, .06, .6, "#3B3F42"); b.box(.3, .68, .7, 2, .08, .8, "#A9764F"); b.box(.3, .4, 1.3, 2, .06, .3, "#A9764F"); }));
  const [tx, tz] = toW(...PLACE.tree); b.cyl(tx, 0, tz, .35, 1, "#6B4A32"); for(let i = 0; i < 6; i++) b.add(G.cone, tx, .8 + i * 1.05, tz, 5 - i * .75, 1.8, 5 - i * .75, i % 2 ? "#1F6B45" : "#175838");
  const cl = ["#FF4B3E", "#FFD23F", "#59D0FF", "#FF7BD5", "#8CFF7A"]; for(let i = 0; i < 70; i++){ const t = i / 70, a = i * 1.9, rr = 2.35 * (1 - t) + .15; gw.ball(tx + Math.cos(a) * rr, 1 + t * 6.1, tz + Math.sin(a) * rr, .13, cl[i % 5]); } gw.ball(tx, 7.6, tz, .38, "#FFE48A");
  for(let i = 0; i < 7; i++) b.box(tx + Math.cos(i * .9) * 2.9, 0, tz + Math.sin(i * .9) * 2.9, .6, .5, .6, ["#A3162F", "#C9A14A", "#145C45"][i % 3], i);
  addBlock(tx, tz, 3, 3, 0);
  const lamp = (x, y) => { const [a, c] = toW(x, y); b.cyl(a, 0, c, .06, 3.4, "#46524E"); gw.ball(a, 3.5, c, .2, "#FFE9B0"); };
  ROADS.forEach(o => { let acc = 0; for(let i = 1; i < o.p.length; i++){ const [ax, ay] = o.p[i-1], [bx, by] = o.p[i], L = Math.hypot(bx - ax, by - ay); for(let d = 40 - acc; d < L; d += 85){ const t = d / L, nx = -(by - ay) / L, ny = (bx - ax) / L; lamp(ax + (bx - ax) * t + nx * (o.w / 2 + 2.5), ay + (by - ay) * t + ny * (o.w / 2 + 2.5)); } acc = (acc + L) % 85; } });
  HOUSES.forEach(([x, y, f], i) => { at([x, y], f, () => { const c = ["#F1E3CC", "#DDE6E8", "#EAD3C6", "#E3E8D6"][i % 4]; b.box(0, 0, 0, 9, 3, 7.5, c); b.gable(0, 3, 0, 8.6, 1.9, 9.8, ["#9C4B3A", "#5D6B72", "#7B5B45"][i % 3], Math.PI / 2); b.box(0, 0, 3.76, 1, 2.1, .08, "#6B4A32"); b.box(-3, .1, 5.5, 2.6, .04, 4, "#B9B6AE"); }); const [wx, wz] = toW(x, y); gl.at(wx, 0, wz, rad(f), () => { for(const k of [-2.6, 2.6]) gl.box(k, 1.1, 3.75, 1.6, 1.1, .08, "#8FBFD0"); }); addBlock(wx, wz, 9, 7.5, rad(f)); });
}
function shop(b, gl, t, group, name){
  const [x, z] = toW(t.x, t.y), ry = rad(t.f), h = t.w > 25 ? 5.5 : 3.8;
  b.at(x, 0, z, ry, () => { b.box(0, 0, 0, t.w, h, t.d, t.c); b.box(0, h, 0, t.w + .4, .35, t.d + .4, "#6A6F70"); b.box(0, h - 1.5, t.d / 2 + .1, t.w * .9, 1.6, .2, "#FBF9F2"); b.box(0, 2.7, t.d / 2 + 1, t.w * .9, .12, 2, "#A3162F"); });
  gl.at(x, 0, z, ry, () => { for(let i = -t.w / 2 + 1.6; i < t.w / 2 - 1; i += 2.6) gl.box(i, .3, t.d / 2 + .02, 2.1, 2.1, .08, "#8FBFD0"); });
  addBlock(x, z, t.w, t.d, ry);
  const m = sign(t.icon + "  " + name, Math.min(t.w * .8, 11), 1.35, { bg:"#FFFDF8", fg:"#163A2E" }); m.position.set(x + Math.sin(ry) * (t.d / 2 + .25), h - .7, z + Math.cos(ry) * (t.d / 2 + .25)); m.rotation.y = ry; group.add(m);
}

function sea(group){
  const g = new T.PlaneGeometry(1100, 520, 90, 50).rotateX(-Math.PI / 2); g.translate(0, SEA, 250); const p = g.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color("#7FE0D0"), m = new T.Color("#1FA8B8"), d = new T.Color("#176C97"), o = new T.Color();
  for(let i = 0; i < p.count; i++){ const [px, py] = toP(p.getX(i), p.getZ(i)), t = (py - lineY(SHORE, px)) * S; t < 25 ? o.copy(a).lerp(m, Math.max(0, t) / 25) : o.copy(m).lerp(d, Math.min(1, (t - 25) / 110)); o.toArray(c, i * 3); }
  g.setAttribute("color", new T.BufferAttribute(c, 3));
  const n = canvasTex(256, 256, x => { const im = x.createImageData(256, 256), w = [[3, 1, .5], [-2, 4, .4], [5, 6, .25], [9, -7, .18], [-12, 10, .12]], k = Math.PI * 2 / 256; for(let j = 0; j < 256; j++) for(let i = 0; i < 256; i++){ let dx = 0, dy = 0; w.forEach(([u, v, s], q) => { const f = Math.cos((u * i + v * j) * k + q) * s; dx += f * u; dy += f * v; }); im.data.set([128 + dx * 13, 128 + dy * 13, 235, 255], (j * 256 + i) * 4); } x.putImageData(im, 0, 0); });
  n.colorSpace = ""; n.wrapS = n.wrapT = T.RepeatWrapping; n.repeat.set(70, 33);
  const s = new T.Mesh(g, new T.MeshPhongMaterial({ vertexColors:true, normalMap:n, shininess:26, specular:0x55707c, transparent:true, opacity:.88 })); s.material.normalScale.set(.45, .45); group.add(s);
  if(!light) photo("sea").then(t => { t.repeat.set(110, 52); t.offset = n.offset; const q = new T.Color("#C4CCCA"); s.material.color.setRGB(1 / q.r, 1 / q.g, 1 / q.b); s.material.map = t; s.material.needsUpdate = true; }).catch(() => {});
  const foam = [0, 1, 2].map(k => { const v = [], ix = [], X = []; for(let x = -140; x <= 1420; x += 12) X.push(x); X.forEach((x, i) => { const y = lineY(SHORE, x) + Math.sin(x * .05 + k * 2) * 3, wd = 4 + 3 * Math.sin(x * .021 + k * 4); const [a1, b1] = toW(x, y - wd), [a2, b2] = toW(x, y + wd); v.push(a1, 0, b1, a2, 0, b2); if(i){ const q = i * 2; ix.push(q - 2, q - 1, q, q, q - 1, q + 1); } });
    const f = new T.BufferGeometry(); f.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); f.setIndex(ix); const me = new T.Mesh(f, new T.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:.6, depthWrite:false, side:T.DoubleSide })); group.add(me); return me; });
  return t => { n.offset.set(t * .008, t * .012); foam.forEach((f, k) => { const u = (t * .09 + k / 3) % 1; f.position.set(0, SEA + .05 + .06 * (1 - u), (1 - u) * 9 - 1.5); f.material.opacity = Math.sin(u * Math.PI) * .7; }); };
}

export function buildWorld(scene, names, quiet){
  const out = new T.Group(); scene.add(out);
  const b = new Builder(), gl = new Builder(), gw = new Builder();
  SITES.filter(s => TYPES[s.type].group === "cabin").forEach(s => { const [x, z] = toW(s.x, s.y); cabin(b, { box:(...a) => gl.at(x, 0, z, rad(s.f), () => gl.box(...a)) }, s); });
  Object.keys(BUILDINGS).filter(k => !(quiet && k === "casino")).forEach(k => { const o = BUILDINGS[k], [x, z] = toW(o.x, o.y); building(b, { box:(...a) => gl.at(x, 0, z, rad(o.f), () => gl.box(...a)) }, k, out); });
  extras(b, { at:(...a) => gl.at(...a), box:(...a) => gl.box(...a), cyl:(x, y, z, r, h, c) => { const [px, pz] = toW(POOL.x, POOL.y); gl.cyl(px + x, y, pz + z, r, h, c); } }, gw);
  TOWN.forEach(t => shop(b, gl, t, out, names[t.place] || ""));
  numbers(out); forest(out);
  b.into(out, matSolid); gl.into(out, matGlass, false); gw.into(out, matGlow, false);
  const k = light ? .8 : small ? 1.34 : 1.9; out.add(groundMesh(-140, -60, 1500, 1060, k, [120, 100])); out.add(groundMesh(-260, -700, 1020, 640, light ? .5 : small ? 1 : 1.5, [1, 1])); out.add(groundMesh(760, -700, 660, 640, .3, [1, 1]));
  const base = new T.Mesh(new T.PlaneGeometry(1600, 700).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color:"#6C8F50" })); base.position.set(0, -.25, -335); out.add(base);
  const hb = new Builder(0); [[-330, 30, 170, 34, 190], [-470, 160, 190, 42, 160], [-250, -180, 120, 22, 110], [330, -90, 130, 30, 170], [420, 40, 120, 26, 110], [90, -330, 330, 34, 90], [-120, -380, 240, 28, 80]].forEach(([x, z, w, h, d], i) => hb.add(G.orb, x, -4, z, w, h * 2, d, ["#5D8049", "#547744", "#678B50"][i % 3])); hb.into(out, matSolid, false);
  const pool = [[-14, 0, 34, 24], [24, 5, 22, 17]].map(([a, c, rx, ry]) => { const [x, z] = toW(POOL.x + a, POOL.y + c), m = new T.Mesh(new T.CylinderGeometry(1, 1, .04, 40), new T.MeshPhongMaterial({ color:"#38C4D8", shininess:120, transparent:true, opacity:.8 })); m.scale.set(rx * S, 1, ry * S); m.position.set(x, .03, z); out.add(m); return m; });
  const waves = sea(out); let ripple = null;
  if(!light){ loadGround().catch(() => {}); photo("pool-water").then(t => { ripple = t; t.repeat.set(6, 4.5); pool.forEach(p => { p.material.color.set("#fff"); p.material.map = t; p.material.needsUpdate = true; }); }).catch(() => {}); }
  const [gx, gz] = toW(542, 316), arm = new T.Group(); arm.position.set(gx + 3.6, 1, gz); const pole = new T.Mesh(solo(q => { for(let i = 0; i < 7; i++) q.box(-.5 - i, 0, 0, 1, .14, .1, i % 2 ? "#fff" : "#D5362B"); }), matSolid); arm.add(pole); out.add(arm);
  const post = new T.Mesh(solo(q => q.box(0, 0, 0, .4, 1.2, .4, "#E8622A")), matSolid); post.position.set(gx + 3.7, 0, gz); out.add(post);
  buildMask();
  return { group:out, gate:arm, gateAt:[gx, gz], tick:t => { waves(t); if(ripple) ripple.offset.set(Math.sin(t * .3) * .12, t * .015); pool.forEach((p, i) => p.position.y = .03 + Math.sin(t * 1.4 + i) * .012); } };
}

const WAGON = b => { b.box(0, .35, 0, 1.85, .62, 4.3, "#fff"); b.box(0, .95, -.3, 1.65, .6, 2.6, "#fff"); b.box(0, 1, -.3, 1.7, .42, 2.3, "#27343B"); b.box(0, 1, -.3, 1.5, .44, 2.66, "#27343B"); b.box(0, 1.55, -.3, 1.4, .06, 2.1, "#ddd"); wheels(b); };
const UTE = b => { b.box(0, .42, 0, 1.9, .6, 4.8, "#fff"); b.box(0, 1, .35, 1.7, .68, 1.7, "#fff"); b.box(0, 1.08, .35, 1.75, .42, 1.45, "#27343B"); b.box(0, 1.08, .35, 1.5, .44, 1.76, "#27343B"); b.box(0, 1.03, -1.45, 1.5, .02, 1.7, "#3A3F42"); for(const i of [-.88, .88]) b.box(i, 1, -1.45, .1, .3, 1.8, "#fff"); wheels(b); };
const wheels = b => { for(const i of [-.85, .85]) for(const j of [-1.35, 1.35]) b.add(G.cyl, i - .11, .36, j, .72, .22, .72, "#1B1D1F", 0, 0, -Math.PI / 2); for(const i of [-.6, .6]){ b.box(i, .62, 2.14, .35, .18, .06, "#FFF6CF"); b.box(i, .62, -2.14, .35, .18, .06, "#C2201C"); } };
const VAN = b => { b.box(0, .55, 0, 2.3, 2, 5.2, "#FFFFFF"); b.box(0, 1.1, 0, 2.34, .22, 5.22, "#8FB6C9"); b.box(1.16, .6, .8, .05, 1.8, .75, "#CDD5D6"); for(const j of [-1.5, -.2]) b.box(1.17, 1.5, j, .04, .6, .9, "#2F4750"); for(const j of [-1.4, 1.2]) b.box(-1.17, 1.5, j, .04, .6, 1.1, "#2F4750"); b.box(0, 1.4, 2.61, 1.5, .7, .04, "#2F4750"); b.box(0, 2.55, 0, 1.9, .12, 4.4, "#EDEDED"); b.box(0, .4, 3, .12, .12, 1.4, "#777");
  for(const i of [-1.05, 1.05]) b.add(G.cyl, i - .1, .36, 0, .7, .2, .7, "#1B1D1F", 0, 0, -Math.PI / 2); b.add(G.box, 2.4, 2.3, .2, 2.6, .05, 4, "#E9E2D0", 0, 0, -.1); for(const j of [-1.7, 2.1]) b.box(3.6, 0, j, .05, 2.2, .05, "#AAA"); };
const TENT = b => { b.gable(0, 0, 0, 3.6, 2.1, 4, "#FFFFFF"); b.add(G.gable, 0, 0, 2.02, 1.4, 1.5, .05, "#3A3F42"); b.box(0, 2.08, 0, .06, .05, 4.8, "#BBB"); };
export function instanced(group, make, max){ const im = new T.InstancedMesh(solo(make), matSolid, max); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; group.add(im); return im; }
export const VEHICLES = { WAGON, UTE, VAN, TENT };
const _tilt = new T.Euler(0, 0, 0, "YXZ");
export function place(im, i, x, y, z, ry, col, s = 1, rx = 0, rz = 0){ im.setMatrixAt(i, _m.compose(_v.set(x, y, z), _q.setFromEuler(_tilt.set(rx, ry, rz)), _s.set(s, s, s))); if(col) im.setColorAt(i, _c.set(col)); im.instanceMatrix.needsUpdate = true; if(im.instanceColor) im.instanceColor.needsUpdate = true; }

const W = "#ffffff";
const PARTS = {
  torso: b => { b.add(G.taper, 0, .84, 0, .46, .58, .3, W); b.add(G.orb, 0, 1.38, 0, .46, .2, .29, W); },
  hips: b => { b.add(G.cyl, 0, .7, 0, .45, .22, .31, W); },
  leg: b => { b.add(G.cyl, 0, -.8, 0, .17, .8, .18, W); b.box(0, -.86, .06, .17, .11, .34, "#2F3338"); },
  arm: b => { b.add(G.cyl, 0, -.55, 0, .115, .55, .115, W); b.ball(0, -.58, 0, .075, W); },
  sleeve: b => { b.add(G.cyl, 0, -.24, 0, .16, .27, .17, W); },
  head: b => { b.cyl(0, 1.42, 0, .07, .12, "#E8E8E8"); b.add(G.orb, 0, 1.66, 0, .34, .39, .35, W); for(const i of [-.075, .075]){ b.add(G.orb, i, 1.69, .158, .066, .075, .03, "#FFFFFF"); b.add(G.orb, i, 1.69, .172, .036, .045, .02, "#1B1B22"); b.box(i, 1.745, .157, .075, .014, .02, "#5A4030"); } b.add(G.orb, 0, 1.64, .18, .045, .06, .05, "#EFD9CC"); b.box(0, 1.555, .155, .1, .018, .02, "#A8473F"); b.add(G.box, -.055, 1.557, .15, .035, .016, .02, "#A8473F", 0, 0, -.6); b.add(G.box, .055, 1.557, .15, .035, .016, .02, "#A8473F", 0, 0, .6); for(const i of [-.17, .17]) b.ball(i, 1.66, 0, .045, "#F2E2DA"); },
  short: b => { b.add(G.orb, 0, 1.745, -.03, .375, .29, .37, W); },
  long: b => { b.add(G.orb, 0, 1.745, -.03, .385, .3, .375, W); b.add(G.orb, 0, 1.52, -.12, .34, .5, .17, W); },
  bun: b => { b.add(G.orb, 0, 1.745, -.03, .375, .29, .37, W); b.ball(0, 1.93, -.09, .1, W); },
  santa: b => { b.add(G.cyl, 0, 1.76, -.02, .4, .09, .4, "#FFFFFF"); b.add(G.cone, 0, 1.83, -.02, .35, .28, .35, "#C81E2C"); b.add(G.cone, .07, 2, -.06, .19, .22, .19, "#C81E2C", 0, 0, -.9); b.ball(.23, 2.04, -.06, .06, "#FFFFFF"); },
  cap: b => { b.add(G.orb, 0, 1.79, -.02, .385, .24, .385, W); b.box(0, 1.775, .2, .28, .03, .2, W); },
  sun: b => { b.cyl(0, 1.8, 0, .36, .03, "#E8D3A0"); b.add(G.orb, 0, 1.83, 0, .36, .26, .36, "#E8D3A0"); b.cyl(0, 1.825, 0, .185, .06, "#A3162F"); }
};
export const SKIN = ["#F6D3BD", "#EBBE9F", "#D9A47F", "#B97D57", "#8D5A3B"], HAIR = ["#2B211C", "#5B3A22", "#8C5A2E", "#D9B26A", "#B5482A", "#A9A9A9", "#F1F1EE"], SHIRT = ["#D8352A", "#1F8A5B", "#F2B33D", "#1AA5B8", "#FF7A59", "#8E5BD0", "#2C86C3", "#E77FA0", "#FFFFFF", "#2F3338"];
export const STYLES = ["short", "long", "bun", "none"], HATS = ["santa", "cap", "sun", "none"], SIZES = { tall:1.06, middle:.98, small:.8, little:.62 };

export class Crowd {
  constructor(scene, max){ this.max = max; this.n = 0; this.im = {}; for(const [k, f] of Object.entries(PARTS)){ const two = k === "leg" || k === "arm" || k === "sleeve", im = new T.InstancedMesh(solo(f), matSolid, max * (two ? 2 : 1)); im.castShadow = true; im.frustumCulled = false; for(let i = 0; i < im.count; i++) im.setColorAt(i, _c.set(W)); im.count = 0; scene.add(im); this.im[k] = im; } this.b = new T.Matrix4(); this.p = new T.Matrix4(); this.z = new T.Matrix4().makeScale(0, 0, 0); this.key = []; }
  begin(){ this.n = 0; }
  put(o){
    const i = this.n++; if(i >= this.max) return; const L = o.look, sz = SIZES[L.size] || .98, t = o.t || 0, P = o.pose, w = o.walk || 0, sw = Math.sin(t * 9) * .75 * w;
    let y = o.y || 0, la = sw, lb = -sw, aa = -sw * .9, ab = sw * .9, az = .09, bz = -.09, lean = w * .06, hop = Math.abs(Math.cos(t * 9)) * .04 * w, dy = 0, turn = 0;
    if(P === "sit"){ dy = -.38; la = lb = -1.45; aa = ab = -.6; }
    else if(P === "wave"){ ab = -2.9; bz = -.35 + Math.sin(t * 11) * .35; }
    else if(P === "dance"){ hop = Math.abs(Math.sin(t * 6)) * .13; aa = -2.5 + Math.sin(t * 6) * .6; ab = -2.5 - Math.sin(t * 6) * .6; la = Math.sin(t * 6) * .35; lb = -la; turn = Math.sin(t * 3) * .5; }
    else if(P === "hug"){ aa = ab = -1.45; az = -.35; bz = .35; lean = .12; }
    else if(P === "five"){ ab = -2.6; }
    else if(P === "cheer"){ aa = ab = -2.9; az = .3; bz = -.3; hop = Math.abs(Math.sin(t * 8)) * .16; }
    else if(P === "swim"){ aa = t * 4; ab = t * 4 + Math.PI; lean = .5; }
    else if(P === "drive"){ dy = -.42; la = lb = -1.45; aa = ab = -1.2; }
    else if(!w){ aa = Math.sin(t * 1.4) * .05; ab = -aa; }
    this.b.compose(_v.set(o.x, y + (dy + hop) * sz, o.z), _q.setFromEuler(_e.set(lean, o.ry + turn, 0, "YXZ")), _s.set(sz, sz, sz));
    const set = (k, j, x, yy, z, rx, rz) => { this.p.compose(_v.set(x, yy, z), _q.setFromEuler(_e.set(rx, 0, rz, "XYZ")), _s.set(1, 1, 1)); this.im[k].setMatrixAt(j, _m.multiplyMatrices(this.b, this.p)); };
    ["torso", "hips", "head"].forEach(k => this.im[k].setMatrixAt(i, this.b));
    ["short", "long", "bun"].forEach(k => this.im[k].setMatrixAt(i, L.style === k ? this.b : this.z)); ["santa", "cap", "sun"].forEach(k => this.im[k].setMatrixAt(i, L.hat === k ? this.b : this.z));
    set("leg", i * 2, -.11, .84, 0, la, 0); set("leg", i * 2 + 1, .11, .84, 0, lb, 0);
    set("arm", i * 2, .27, 1.37, 0, aa, az); set("arm", i * 2 + 1, -.27, 1.37, 0, ab, bz); set("sleeve", i * 2, .27, 1.37, 0, aa, az); set("sleeve", i * 2 + 1, -.27, 1.37, 0, ab, bz);
    const key = o.id + L.skin + L.hair + L.shirt; if(this.key[i] !== key){ this.key[i] = key; const c = (k, j, v) => { this.im[k].setColorAt(j, _c.set(v)); this.im[k].instanceColor.needsUpdate = true; }; const pants = ["#3D5A80", "#4A4A55", "#7A6A50", "#355E4B"][Math.floor(hash(o.id + "p") * 4)];
      c("torso", i, L.shirt); c("hips", i, pants); c("head", i, L.skin); ["short", "long", "bun"].forEach(k => c(k, i, L.hair)); c("cap", i, L.shirt); for(const j of [0, 1]){ c("leg", i * 2 + j, L.skin); c("arm", i * 2 + j, L.skin); c("sleeve", i * 2 + j, L.shirt); } }
  }
  end(){ const n = Math.min(this.n, this.max); for(const [k, im] of Object.entries(this.im)){ im.count = k === "leg" || k === "arm" || k === "sleeve" ? n * 2 : n; im.instanceMatrix.needsUpdate = true; } }
}

export function makeSky(scene){
  const g = new T.SphereGeometry(880, 24, 16), n = g.attributes.position.count; g.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors:true, side:T.BackSide, fog:false, depthWrite:false })); m.frustumCulled = false; m.renderOrder = -1; scene.add(m);
  const hemi = new T.HemisphereLight("#fff", "#8a9a70", 1.6), sun = new T.DirectionalLight("#fff", 2.4); sun.castShadow = !light; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); const c = sun.shadow.camera; c.left = c.bottom = -34; c.right = c.top = 34; c.near = 1; c.far = 190; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(hemi, sun, sun.target);
  const clouds = new T.Mesh(solo(b => { const r = rng(.55); for(let i = 0; i < 16; i++){ const a = r() * 6.3, d = 380 + r() * 260, h = 95 + r() * 90; for(let j = 0; j < 4; j++) b.add(G.ball, Math.cos(a) * d + j * 26, h + r() * 8, Math.sin(a) * d + r() * 20, 46 + r() * 30, 13 + r() * 9, 34, "#fff"); } }), new T.MeshBasicMaterial({ color:"#fff", transparent:true, opacity:.8, fog:false })); scene.add(clouds);
  const K = [[0, "#0D1B3A", "#2C3E63", "#8FA4D8", .75, .35], [5, "#152650", "#4A4F78", "#9FB0E0", .85, .4], [6.3, "#5D8CC4", "#FFC7A0", "#FFD2A6", 1.2, 1.5], [8, "#4E9BDC", "#CDE8F4", "#FFF4DD", 1.65, 2.4], [16, "#3D8ED6", "#CBE7F3", "#FFF4DD", 1.65, 2.5], [18.8, "#4F7FBE", "#FFD9A8", "#FFC98A", 1.35, 1.9], [20.2, "#33457F", "#E08A72", "#FFB08A", 1, .8], [21.3, "#111F44", "#34456E", "#8FA4D8", .8, .4], [24, "#0D1B3A", "#2C3E63", "#8FA4D8", .75, .35]];
  const a = new T.Color(), b = new T.Color(), c2 = new T.Color(), q = new T.Color(), o = {};
  o.set = h => { let i = 0; while(i < K.length - 2 && h >= K[i+1][0]) i++; const A = K[i], B = K[i+1], t = Math.min(1, Math.max(0, (h - A[0]) / (B[0] - A[0])));
    a.set(A[1]).lerp(q.set(B[1]), t); b.set(A[2]).lerp(q.set(B[2]), t); c2.set(A[3]).lerp(q.set(B[3]), t); const col = g.attributes.color, p = g.attributes.position; for(let j = 0; j < n; j++){ q.copy(b).lerp(a, Math.pow(Math.max(0, p.getY(j) / 880), .55)); col.setXYZ(j, q.r, q.g, q.b); } col.needsUpdate = true;
    o.fog = b.clone(); o.hemi = A[4] + (B[4] - A[4]) * t; o.sun = A[5] + (B[5] - A[5]) * t; o.tint = c2.clone(); o.night = h < 5.8 || h > 19.8; clouds.material.color.copy(b).lerp(q.set("#fff"), o.night ? 0 : .7); clouds.material.opacity = o.night ? .25 : .8;
    const an = (Math.min(19.5, Math.max(6, h)) - 6) / 13.5 * Math.PI; o.dir = new T.Vector3(Math.cos(an) * 60, 25 + Math.sin(an) * 60, 35); matGlass.emissiveIntensity = o.night ? .85 : 0; };
  o.show = v => { m.visible = clouds.visible = v; }; o.sunL = sun; o.hemiL = hemi; o.follow = (x, z) => { m.position.set(x, 0, z); clouds.position.set(x, 0, z); sun.target.position.set(x, 0, z); sun.position.set(x + o.dir.x, o.dir.y, z + o.dir.z); };
  return o;
}
export { T, small, light };
