// The city: five areas, each with its own light, street furniture and traffic.
const AREAS = [
  { name: 'Malleshwaram', kn: 'ಮಲ್ಲೇಶ್ವರಂ', note: 'Morning market', sky: ['#5fb4dc', '#ffe3b8'], sun: '#ffe2ae', sunI: 1.15, amb: '#cfdcf0', ambI: .8, night: .08, ground: '#8f7a55', far: '#c9c5b4', traffic: .85, dir: [.5, .42, -.75] },
  { name: 'MG Road', kn: 'ಎಂ.ಜಿ. ರಸ್ತೆ', note: 'Under the metro', sky: ['#2f8fd6', '#d5ecf2'], sun: '#fff4da', sunI: .95, amb: '#d4e4f5', ambI: .85, night: .05, ground: '#6f8a4c', far: '#aecbd6', traffic: 1, dir: [.5, .9, .4] },
  { name: 'Indiranagar', kn: 'ಇಂದಿರಾನಗರ', note: '100 Feet Road, sundown', sky: ['#51659c', '#ffb184'], sun: '#ffab6a', sunI: 1.1, amb: '#c3b8cc', ambI: 1.05, night: .55, ground: '#6b5a50', far: '#b0687a', traffic: 1.05, dir: [-.32, .33, -.88] },
  { name: 'Silk Board', kn: 'ಸಿಲ್ಕ್ ಬೋರ್ಡ್', note: 'The jam. Good luck.', sky: ['#6d6f7c', '#d9a877'], sun: '#ffc78a', sunI: .85, amb: '#c2b8b4', ambI: .8, night: .4, ground: '#75695a', far: '#a88d78', traffic: 1.55, dir: [.35, .36, -.9] },
  { name: 'Electronic City', kn: 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ', note: 'Night shift, rain', sky: ['#0d1a35', '#38507c'], sun: '#8fb0e8', sunI: .38, amb: '#7288b8', ambI: .62, night: 1, ground: '#28343a', far: '#25365a', traffic: .95, rain: 1, dir: [.4, .8, .3] },
  { name: 'Nandi Hills', kn: 'ನಂದಿ ಬೆಟ್ಟ', note: 'Sunrise on the ghat road', sky: ['#5a86c4', '#ffc9a0'], sun: '#ffd19a', sunI: .95, amb: '#c4cfe8', ambI: .6, night: .2, ground: '#6f8f4a', far: '#9fb0c8', traffic: .7, twist: 1.8, dir: [-.35, .3, -.9] },
];
const AREA_LEN = 960, CHUNK = 60, ROAD = 8, WALK = 11.2;

function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

const SHOPS = [
  ['ಕಾಫಿ', 'Filter Coffee', '#7a1f16', '#ffe9b0'], ['ದರ್ಶಿನಿ', 'Darshini', '#0f6b3e', '#fff'], ['ದೋಸೆ', 'Dosa Corner', '#ffc916', '#7a1f16'], ['ಬೇಕರಿ', 'Iyengar Bakery', '#c22a5b', '#fff'],
  ['ಹೂವು', 'Flower Stall', '#ff7a00', '#fff'], ['ಇಡ್ಲಿ', 'Idli Vada', '#f5f3ec', '#0f6b3e'], ['ಪುಸ್ತಕ', 'Book House', '#1f4f8f', '#ffe14d'], ['ಔಷಧ', 'Medicals', '#f5f3ec', '#c9201c'],
  ['ಮೊಬೈಲ್', 'Mobile Repair', '#2fa4c9', '#fff'], ['ಸೀರೆ', 'Silk Sarees', '#6b1f6e', '#ffd75e'], ['ಚಹಾ', 'Tea Point', '#d3441f', '#fff'], ['ಬಿರಿಯಾನಿ', 'Biryani', '#141b16', '#ffc916'],
  ['ಪಬ್', 'Tap Room', '#1b1530', '#ff8a5c'], ['ಪಿಜಿ', 'PG for Techies', '#f7e46a', '#14301f'], ['ಜಿಮ್', 'Gym', '#c9201c', '#fff'], ['ತೆಂಗಿನಕಾಯಿ', 'Tender Coconut', '#1d8a4b', '#fff6c9'],
  // Road signs for gantries and flyovers
  ['ಹೆಬ್ಬಾಳ', 'Hebbal', '#0f6b3e', '#fff'], ['ಹೊಸೂರು', 'Hosur Road', '#0f6b3e', '#fff'], ['ವಿಮಾನ ನಿಲ್ದಾಣ', 'Airport', '#1f4f8f', '#fff'], ['ಮೈಸೂರು', 'Mysuru Road', '#0f6b3e', '#fff'],
];
const signCanvas = document.createElement('canvas'); signCanvas.width = 2048; signCanvas.height = 1536;
const signTex = new THREE.CanvasTexture(signCanvas); signTex.anisotropy = 8; signTex.encoding = THREE.sRGBEncoding;
function drawSigns() {
  const x = signCanvas.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0);
  SHOPS.forEach(([k, e, bg, fg], i) => {
    const X = i % 4 * 256, Y = (i >> 2) * 128;
    const g = x.createLinearGradient(X, Y, X, Y + 128); g.addColorStop(0, bg); g.addColorStop(1, bg); x.fillStyle = g; x.fillRect(X, Y, 256, 128); x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(X, Y, 256, 40); x.strokeStyle = fg; x.lineWidth = 3; x.strokeRect(X + 7, Y + 7, 242, 114);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `800 56px ${FONT}`; x.fillText(k, X + 128, Y + 48, 226); x.font = `700 32px ${FONT}`; x.fillText(e, X + 128, Y + 96, 226);
  });
  // Shop interiors: lit shelves, goods and a counter
  const q = rng(21);
  for (let k = 0; k < 4; k++) {
    const X = k * 256, Y = 640, g = x.createLinearGradient(0, Y, 0, Y + 128); g.addColorStop(0, '#a87f48'); g.addColorStop(.5, '#4d3422'); g.addColorStop(1, '#120c08'); x.fillStyle = g; x.fillRect(X, Y, 256, 128);
    for (let row = 0; row < 3; row++) { const y = Y + 34 + row * 27; for (let px = X + 8; px < X + 246;) { const w = 5 + q() * 11, h = 9 + q() * 11; x.fillStyle = `hsl(${q() < .7 ? q() * 60 : q() * 360},${20 + q() * 40}%,${20 + q() * 34}%)`; x.fillRect(px, y - h, w, h); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(px, y - h * .65, w, 2); px += w + 1.5; } x.fillStyle = '#3a2414'; x.fillRect(X, y, 256, 3); }
    x.fillStyle = 'rgba(20,12,8,.88)'; x.fillRect(X + 20, Y + 98, 216, 30); x.fillStyle = '#c9b48a'; x.fillRect(X + 16, Y + 95, 224, 5); x.fillStyle = 'rgba(255,240,200,.95)'; x.fillRect(X + 70, Y + 3, 116, 4);
    const m = X + 60 + q() * 130; x.fillStyle = '#5b3a28'; x.beginPath(); x.arc(m, Y + 62, 8, 0, 7); x.fill(); x.fillStyle = ['#d8d4c8', '#3f6a9a', '#9a3b32', '#5d7a4a'][k]; x.fillRect(m - 13, Y + 70, 26, 27);
  }
  signTex.needsUpdate = true;
}
drawSigns(); textJobs.push(drawSigns);
const signMat = bendable(new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: '#fff', emissiveIntensity: .1, roughness: .6, side: THREE.DoubleSide }), 'sign');

// Leaf clusters: alpha-cut cards with normals that point away from the clump, so crowns shade softly.
const leafTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), q = rng(5);
  for (let k = 0; k < 34; k++) { // twigs with paired leaves
    const a = k * 2.4, d = Math.sqrt(q()) * 120, X = 256 + Math.cos(a) * d, Y = 256 + Math.sin(a) * d, w = a + (q() - .5), n = 7 + q() * 5 | 0;
    x.strokeStyle = '#4a4038'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(w) * n * 13, Y + Math.sin(w) * n * 13); x.stroke();
    for (let i = 0; i < n * 2; i++) { const t = (i >> 1) * 13 + 6, l = 48 + q() * 48; x.save(); x.translate(X + Math.cos(w) * t, Y + Math.sin(w) * t); x.rotate(w + (i & 1 ? .95 : -.95) + (q() - .5) * .5); x.fillStyle = `hsl(0,0%,${l}%)`; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(11, -8, 25, 0); x.quadraticCurveTo(11, 8, 0, 0); x.fill(); x.strokeStyle = `hsl(0,0%,${l * .72}%)`; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(23, 0); x.stroke(); x.restore(); }
  }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
})();
const leafMat = bendable(new THREE.MeshStandardMaterial({ map: leafTex, vertexColors: true, alphaTest: .36, side: THREE.DoubleSide, roughness: .62, envMapIntensity: .45 }), 'leaf');

class ChunkBuilder extends Builder {
  constructor(rand) { super(); this.r = rand; this.sp = []; this.su = []; this.sn = []; this.lp = []; this.ln = []; this.lu = []; this.lc = []; this.lo = true; }
  leaves(x, y, z, rx, ry, color, n = 16, size = 1.05) {
    const r = this.r, A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < n; i++) {
      const yy = 1 - 1.75 * (i + .5) / n, a = i * 2.4 + r() * .6, w = Math.sqrt(Math.max(0, 1 - yy * yy)), k = .45 + r() * .62; N.set(Math.cos(a) * w, yy, Math.sin(a) * w);
      const cx = x + N.x * rx * k, cy = y + N.y * ry * k, cz = z + N.z * rx * k, s = size * (.8 + r() * .5);
      A.set(r() - .5, r() - .5, r() - .5).addScaledVector(N, .9).normalize(); B.crossVectors(A, up).normalize(); A.crossVectors(B, A).normalize();
      tmpColor.set(color).offsetHSL((r() - .5) * .045, (r() - .5) * .12, (r() - .5) * .07); const sh = 1.5 * (.28 + .5 * (N.y * .5 + .5) + .3 * k) * (.75 + r() * .45), m = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      N.y += .35; N.normalize();
      for (const q of [0, 1, 2, 0, 2, 3]) { const [u, v] = m[q]; this.lp.push(cx + (B.x * u + A.x * v) * s, cy + (B.y * u + A.y * v) * s, cz + (B.z * u + A.z * v) * s); this.lu.push(u / 2 + .5, v / 2 + .5); this.ln.push(N.x, N.y, N.z); this.lc.push(tmpColor.r * sh, tmpColor.g * sh, tmpColor.b * sh); }
    }
  }
  pick(a) { return a[this.r() * a.length | 0]; }
  // A sign facing the oncoming driver (hung) or facing the road (flat).
  sign(w, h, x, y, z, flat, i = this.r() * 16 | 0) {
    const u = i % 4 / 4, v = 1 - (i >> 2) / 6, s = Math.sign(x);
    const c = flat ? [[x, y - h / 2, z - s * w / 2], [x, y - h / 2, z + s * w / 2], [x, y + h / 2, z + s * w / 2], [x, y + h / 2, z - s * w / 2]]
      : [[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]];
    const t = [[u, v - 1 / 6], [u + .25, v - 1 / 6], [u + .25, v], [u, v]];
    for (const k of [0, 1, 2, 0, 2, 3]) { this.sp.push(...c[k]); this.su.push(...t[k]); this.sn.push(...(flat ? [-s, 0, 0] : [0, 0, 1])); }
  }
  windows(x, z, w, d, h, side, o = {}) {
    // Window grid on the road face and on the face that looks back at the driver.
    const fx = x - side * w / 2, fh = o.floor || 3.1;
    for (let y = o.from || 4.4; y < h - 1; y += fh) {
      for (let q = -d / 2 + 1.3; q < d / 2 - .8; q += o.step || 2.3) this.pane(.06, fx - side * .02, y, z + q, 1.25);
      for (let q = -w / 2 + 1.3; q < w / 2 - .8; q += o.step || 2.3) this.pane(1.25, x + q, y, z + d / 2 + .03, .06);
    }
  }
  pane(w, x, y, z, d) {
    const lit = this.r(), road = w < .5, out = road ? -Math.sign(x) : 0, G = { surf: 'glass' }, F = this.frame;
    this.box(road ? .1 : w + .22, 1.6, road ? d + .22 : .1, x, y, z, F); // surround
    this.box(road ? .06 : w, 1.35, road ? d : .06, x + out * .04, y, z + (road ? 0 : .04), this.pick(['#1f2c33', '#26343a', '#19242a']), { ...G, glow: lit > .5 ? this.pick(['#8a6330', '#a07a45', '#7d5526', '#66788a']) : '#020304' });
    this.box(road ? .05 : .05, 1.35, road ? .05 : .05, x + out * .07, y, z + (road ? 0 : .07), F); this.box(road ? .05 : w, .05, road ? d : .05, x + out * .07, y + .25, z + (road ? 0 : .07), F);
    this.box(road ? .32 : w + .4, .08, road ? d + .4 : .32, x + out * .1, y - .82, z + (road ? 0 : .1), '#b5ad9e');
    if (road && lit > .82) this.box(.42, .5, .8, x + out * .3, y - 1.12, z, '#d5d6d2', { surf: 'matte' });
    else if (road && lit < .2) { this.box(.9, .1, d + .9, x + out * .5, y - .92, z, '#a59c8d'); for (let i = 0; i <= 6; i++) this.limb([x + out * .92, y - .9, z + (i / 6 - .5) * (d + .8)], [x + out * .92, y - .1, z + (i / 6 - .5) * (d + .8)], .018, '#2b2b2b', { surf: 'metal' }); this.box(.05, .05, d + .9, x + out * .92, y - .1, z, '#2b2b2b', { surf: 'metal' }); }
  }
  shop(side, z, d, walls, maxFloors) {
    const w = 7 + this.r() * 3, h = 4.2 + (this.r() * maxFloors | 0) * 3.1, x = side * (WALK + .4 + w / 2), wall = this.pick(walls), W = { surf: 'wall' }, face = side * (WALK + .4);
    this.frame = this.pick(['#e4dfd2', '#5a4030', '#8d9488', '#d8c9ae']);
    this.box(w, h, d - .25, x, h / 2, z, wall, W);
    this.box(w + .5, .22, d, x, h, z, '#cfc7b6', W); this.box(w + .1, .6, .16, x, h + .4, z + d / 2 - .1, wall, W); this.box(.16, .6, d - .2, face, h + .4, z, wall, W);
    this.box(w + .15, .16, d - .1, x, 4.05, z, '#cfc7b6', W); for (const q of [-1, 1]) this.box(.18, h, .28, face - side * .04, h / 2, z + q * (d / 2 - .26), '#cfc7b6', W);
    const fx = side * (WALK + .33), n = d > 7.5 ? 2 : 1, bw = (d - .9) / n;
    for (let i = 0; i < n; i++) {
      const cz = z - (d - .9) / 2 + bw * (i + .5);
      if (this.r() > .3) this.sign(bw - .2, 2.5, fx, 1.45, cz, true, 20 + (this.r() * 4 | 0)); // open shop
      else { const c = this.pick(['#6d7478', '#4f6b7c', '#7a5a48']); for (let q = 0; q < 12; q++) this.box(.05 + (q % 2) * .035, .21, bw - .2, fx + side * .04, .3 + q * .21, cz, c, { surf: 'matte' }); }
      this.box(.1, 2.6, .12, fx - side * .03, 1.4, cz - bw / 2 + .04, '#3a3530');
      if (this.r() > .55) for (let q = 0; q < 3; q++) { const col = this.pick(['#c98a3a', '#8f3b2a', '#4f7a3f', '#c9b23a']); this.box(.55, .42, .6, side * (WALK - .12), .42, cz - .8 + q * .7, '#7a5a3c'); for (let k = 0; k < 6; k++) this.ball(.1, side * (WALK - .12) + (k % 3 - 1) * .16, .68, cz - .8 + q * .7 + (k > 2 ? .13 : -.13), col, { sides: 6 }); }
    }
    this.sign(Math.min(d - 1, 5.4), 1.1, fx - side * .16, 3.4, z, true);
    if (this.r() > .4) { this.sign(1.7, .95, side * (WALK - .5), 4.9, z + d / 2 - .3, false); this.box(1.76, 1.0, .1, side * (WALK - .5), 4.9, z + d / 2 - .37, '#33302c'); this.box(.9, .05, .05, side * (WALK + .1), 5.42, z + d / 2 - .36, '#33302c'); }
    if (this.r() > .35) { const k = 14; for (let i = 0; i < k; i++) this.box(1.35, .035, (d - 1) / k, fx - side * .7, 2.72, z - d / 2 + .5 + (i + .5) * (d - 1) / k, i % 2 ? '#e8dfcc' : this.awn, { rot: [0, 0, side * .3], surf: 'canvas' }); }
    this.windows(x, z, w, d, h, side, { from: 5.7 });
    if (this.r() > .5) { this.cyl(.7, .7, 1.2, x, h + .8, z, '#1c1d20', { sides: 18 }); this.cyl(.3, .7, .2, x, h + 1.5, z, '#1c1d20', { sides: 18 }); }
    if (h > 5 && this.r() > .4) for (let q = -2; q <= 2; q++) this.box(.02, .75, .42, side * (WALK - .15), h - 1.3, z + q * .55, this.pick(['#b8423c', '#d8b23d', '#3d7fa6', '#e6e1d4', '#6a4a8a']), { surf: 'cloth' });
    if (this.r() > .5) this.limb([face - side * .08, .2, z + d / 2 - .5], [face - side * .08, h, z + d / 2 - .5], .05, '#8a8478');
  }
  tower(side, z, d, h, col) {
    const w = 13, x = side * (WALK + 7 + w / 2);
    this.box(w, h, d, x, h / 2, z, col, { surf: 'wall' }); this.box(w + 1.2, .3, d + 1, x, 4.4, z, '#c9ccd0');
    for (let y = 3; y < h - 1; y += 3) {
      const g = this.r() > .3 ? this.pick(['#2f4a60', '#8a6a3a', '#46586a', '#75582f', '#20303f']) : '#0e1a28';
      this.box(.1, 2.1, d - 1, x - side * w / 2, y, z, '#2a4a58', { glow: g, surf: 'glass' }); this.box(w - 1, 2.1, .1, x, y, z + d / 2, '#2f5260', { glow: g, surf: 'glass' });
      for (let q = -d / 2 + 1; q < d / 2; q += 1.9) this.box(.16, 2.2, .09, x - side * (w / 2 + .02), y, z + q, '#aab4ba', { surf: 'metal' }); for (let q = -w / 2 + 1; q < w / 2; q += 1.9) this.box(.09, 2.2, .16, x + q, y, z + d / 2 + .02, '#aab4ba', { surf: 'metal' });
    }
    this.box(w * .5, 1.6, d * .5, x, h + .8, z, '#8d99a3'); this.box(.2, 4, .2, x, h + 3, z, '#c9201c', { glow: '#ff2a1c' });
  }
  tree(x, z, kind) {
    const s = .85 + this.r() * .5, lean = -Math.sign(x) * .5, B = { surf: 'bark' }, bark = '#5a4636';
    this.cyl(.17 * s, .27 * s, 3.5 * s, x + lean * .5, 1.75 * s, z, bark, { rot: [0, 0, -lean / (3.5 * s)], sides: 9, ...B });
    for (const [a, bb, c] of [[lean * 3, 4.9, .7], [-lean * 1.6, 4.8, -.9], [lean, 5.6, 0], [lean * 1.4, 4.6, -1.3]]) this.limb([x + lean, 3.2 * s, z], [x + a, bb * s, z + c], .075 * s, bark, B);
    const cols = { rain: ['#4c6630', '#5a7434', '#3f5a2c', '#6b7f3c'], pink: ['#dba0b4', '#e8bccb', '#c98aa2'], purple: ['#a493d0', '#b9a9dd', '#8f7dc0'] }[kind];
    for (const [a, bb, c, r] of [[0, 5.1, 0, 1.75], [lean * 3.4, 5.0, 1.1, 1.35], [-lean * 2.2, 4.9, -1.2, 1.3], [lean, 6.15, -.2, 1.2], [lean * 2.4, 4.6, -1.7, 1.1], [-lean * 1.6, 5.3, 1.3, 1.1], [lean * 4.3, 5.7, -.3, .95]])
      this.leaves(x + a, bb * s, z + c, r * s, r * .68 * s, this.pick(cols), 30, .62 * s);
    this.cyl(.6, .62, .12, x, .22, z, '#6b4f38', { sides: 12 });
    if (kind !== 'rain') for (let i = 0; i < 16; i++) this.box(.1, .01, .1, x - Math.sign(x) * this.r() * 2.4, .19, z + this.r() * 4.6 - 2.3, cols[1], { rot: [0, this.r() * 3, 0] });
  }
  folk(side, z) {
    const o = this.pick([{ shirt: '#d8d4c8', pants: '#4a4438' }, { shirt: '#5f7f9e' }, { shirt: '#8a4a3c', saree: '#8f3f33' }, { shirt: '#a88444', saree: '#3a6153' }, { shirt: '#6d7d58', pants: '#2a2622' }, { shirt: '#5c4872', saree: '#5b4570', trim: '#c9b48a' }, { shirt: '#e6dfcf', pants: '#e6dfcf', kurta: 1 }, { shirt: '#3b4654', pants: '#5c5648' }, { shirt: '#a3562f', pants: '#23262c', kurta: 1 }]);
    const b = new Builder(); b.lo = true; person(b, 0, 0, 0, o.shirt, { pose: 'stand', ...o, skin: this.pick(['#8a5836', '#a56a43', '#6f452b', '#b87f55']), gait: this.r() > .4 ? .16 : .03, phone: this.r() > .7, bag: !o.saree && this.r() > .6 ? this.pick(['#3a3530', '#39455a', '#6a3a2c']) : null }); const g = b.geometry(), a = this.r() * 6.28;
    g.rotateY(a); g.translate(side * (ROAD + 1.1 + this.r() * 1.5), .18, z); this.p.push(...g.attributes.position.array); this.n.push(...g.attributes.normal.array); this.c.push(...g.attributes.color.array); this.g.push(...g.attributes.aGlow.array); this.s.push(...g.attributes.aSurf.array);
  }
  lamp(side, z) {
    const x = side * (ROAD + .55);
    this.cyl(.07, .1, 7, x, 3.5, z, '#5d666c', { sides: 6 }); this.box(2.4, .1, .1, x - side * 1.1, 7, z, '#5d666c');
    this.box(.9, .1, .3, x - side * 2.1, 6.92, z, '#e8e4d2', { glow: '#ffd98a' }); this.halo(x - side * 2.1, 6.8, z + .2, 1.7, '#ffcf80');
  }
  pole(side, z) {
    const x = side * (WALK - .5);
    this.cyl(.11, .14, 7.6, x, 3.8, z, '#77716a', { sides: 6 }); this.box(1.8, .1, .1, x, 7.1, z, '#4b463f');
    for (const o of [-.7, 0, .7]) for (let i = 0; i < 6; i++) {
      const sag = q => 7.15 - Math.sin(q * Math.PI) * .8;
      this.limb([x + o, sag(i / 6), z - i * 5], [x + o, sag((i + 1) / 6), z - (i + 1) * 5], .018, '#22201e');
    }
  }
  parked(side, z) {
    const x = side * (ROAD + .75), c = this.pick(['#9a2a24', '#2a63ad', '#d9d5ca', '#33363b', '#c99a1c', '#5d7a6a']), P = { surf: 'paint' };
    for (const q of [-.55, .5]) { this.add(new THREE.TorusGeometry(.18, .065, 4, 10), '#141416', { at: [x, .43, z + q], rot: [0, Math.PI / 2, 0] }); this.cyl(.11, .11, .08, x, .43, z + q, '#b9bec4', { rot: [0, 0, Math.PI / 2], surf: 'metal' }); }
    this.loft([[.0, .1, .1, .5, .9, .05], [.3, .19, .15, .48, .98, .08], [.75, .12, .08, .62, .94, .06]], c, { ...P, at: [x, 0, z], steps: 8 }); this.loft([[-.62, .06, .05, .5, .95, .04], [-.5, .17, .1, .46, 1.22, .05], [-.4, .15, .08, .46, 1.24, .05]], c, { ...P, at: [x, 0, z], steps: 6 });
    this.box(.26, .05, .5, x, .5, z - .2, c, P); this.loft([[.0, .12, .11, .95, 1.03, .03], [.7, .11, .09, .93, 1.05, .03]], '#17181b', { at: [x, 0, z], steps: 3 }); this.limb([x - .3, 1.3, z - .45], [x + .3, 1.3, z - .45], .022, '#17181b'); this.ball(.07, x, 1.18, z - .55, '#f4f1e4', { sides: 8, surf: 'glass' });
  }
  teaStall(side, z) {
    const x = side * (WALK - 1.1);
    this.box(1.3, 1, 2, x, .7, z, '#2a8f8a'); this.box(1.5, .08, 2.3, x, 1.24, z, '#e9e5da');
    for (const a of [-1, 1]) this.box(.07, 2.4, .07, x + side * .5, 1.3, z + a, '#5b4231');
    this.box(2, .08, 2.6, x, 2.5, z, '#ffc916', { rot: [0, 0, side * .12] });
    this.cyl(.18, .22, .4, x, 1.48, z - .5, '#c2c7cc'); for (let i = 0; i < 4; i++) this.cyl(.05, .04, .14, x - side * .4, 1.35, z + i * .2, '#a8562a');
    this.ball(.09, x, 2.2, z, LAMP, { glow: '#ffe2a6' }); this.halo(x, 2.2, z + .1, 1.1, '#ffc870');
  }
  temple(side, z) {
    const x = side * (WALK + 5), cols = ['#2fa4a0', '#f0b23c', '#d9577a', '#5b8fd0', '#e8743b'];
    this.box(8, 4, 8, x, 2, z, '#c98a50', { surf: 'wall' }); this.box(2.4, 3.2, .3, x - side * 4, 1.6, z, '#4a2d22');
    for (let i = 0; i < 6; i++) {
      const s = 7 - i * .95, y = 4 + i * 1.5;
      this.box(s, 1.4, s * .8, x, y + .7, z, cols[i % 5]); this.box(s + .4, .2, s * .8 + .4, x, y + 1.4, z, '#ffe9b0');
      for (let q = -s / 2 + .5; q < s / 2; q += .9) { this.limb([x + q, y + .3, z + s * .4 + .1], [x + q, y + .9, z + s * .4 + .1], .16, cols[(i + 2) % 5]); this.limb([x - side * (s / 2 + .05), y + .3, z + q * .75], [x - side * (s / 2 + .05), y + .9, z + q * .75], .16, cols[(i + 3) % 5]); }
    }
    for (const q of [-.8, 0, .8]) this.cyl(.05, .22, 1, x + q, 13.4, z, '#ffc916', { glow: '#7a5a10' });
  }
  soudha(side, z) {
    const x = side * (WALK + 13), g = '#d9d3c4';
    this.box(14, 1.2, 40, x, .6, z, '#c6bfae', { surf: 'wall' }); this.box(12, 9, 38, x, 5.6, z, g, { surf: 'wall' }); this.box(13, .6, 39, x, 10.2, z, '#c6bfae');
    for (let q = -17; q <= 17; q += 2.6) this.cyl(.42, .5, 8, x - side * 6.7, 5.2, z + q, '#e2dccb', { surf: 'wall', sides: 16 });
    this.frame = '#b5ad9e'; this.windows(x, z, 12, 38, 10, side, { from: 3, step: 2.6 });
    this.box(8, 4, 9, x, 12.4, z, g); this.cyl(3.6, 3.8, 1.4, x, 15, z, '#c6bfae', { sides: 18 });
    this.add(new THREE.SphereGeometry(3.6, 18, 9, 0, 7, 0, 1.57), g, { at: [x, 15.6, z] }); this.cyl(.1, .3, 2.6, x, 20, z, '#ffc916');
    for (const q of [-17, 17]) this.add(new THREE.SphereGeometry(2, 14, 8, 0, 7, 0, 1.57), g, { at: [x, 10.4, z + q] });
  }
  metro(side) {
    const x = side * (WALK + 3.2);
    for (const z of [-15, -45]) { this.cyl(.9, 1, 7.6, x, 3.8, z, '#b3afa3', { sides: 20, surf: 'wall' }); this.box(5, 1, 1.8, x, 7.9, z, '#c3c0b6'); this.box(1.92, 1, 1.92, x, 1.2, z, '#ffc916'); }
    this.box(5.6, 1, CHUNK, x, 8.9, -30, '#bdb9ac', { seg: 12, surf: 'wall' });
    for (const a of [-1, 1]) this.box(.2, 1, CHUNK, x + a * 2.7, 9.8, -30, '#e4e1d7', { seg: 12 });
    this.box(5.7, .22, CHUNK, x, 8.7, -30, '#7b3fa0', { seg: 12 });
  }
}

function buildChunk(area, variant) {
  const b = new ChunkBuilder(rng(area * 97 + variant * 13 + 5)), r = b.r;
  b.awn = ['#c9201c', '#0f8a4d', '#6b1f6e', '#d3441f', '#2f74c9', '#0f8a4d'][area];
  for (const s of [-1, 1]) {
    b.box(WALK - ROAD, .18, CHUNK, s * (ROAD + WALK) / 2, .09, -30, '#b3a796', { seg: 12, surf: 'paver' }); if (area !== 5) for (let i = 0; i < (area === 0 ? 8 : 5); i++) b.folk(s, -3 - r() * 54);
    for (let i = 0; i < 24; i++) b.box(.3, .22, 2.5, s * ROAD, .11, -1.25 - i * 2.5, i % 2 ? '#26262a' : (area === 1 ? '#ddd8ca' : '#d8a516'));
    for (let i = 0; i < 2; i++) b.lamp(s, -12 - i * 30 - (s > 0 ? 15 : 0));
  }
  const row = (side, walls, floors, skip = 0) => { let z = -.5; while (z > -58) { const d = 6 + r() * 4; if (z - d < -61) break; if (r() >= skip) b.shop(side, z - d / 2, d, walls, floors); z -= d + .2; } };
  const both = f => { f(-1); f(1); };
  if (area === 0) {
    const w = ['#e3b04a', '#efdcae', '#cf7450', '#86b58c', '#e29a86', '#74a5c2'];
    if (variant === 1) { b.temple(-1, -30); row(1, w, 2); } else both(s => row(s, w, 2, .08));
    both(s => { for (let z = -8; z > -58; z -= 17) b.tree(s * (WALK - .9), z - r() * 4, r() > .55 ? 'pink' : 'rain'); b.parked(s, -20 - r() * 20); });
    b.pole(1, 0); b.pole(1, -30); b.teaStall(variant % 2 ? 1 : -1, -34);
  } else if (area === 1) {
    const w = ['#dcd8cc', '#c9b79c', '#b8c4c9', '#e4d3b2'];
    if (variant === 1) { b.soudha(-1, -30); for (const z of [-5, -55]) b.tree(-WALK + .6, z, 'purple'); } else row(-1, w, 4);
    b.metro(1); for (let z = -30; z > -60; z -= 18) b.tree(WALK + 12, z, 'rain');
    b.tower(1, -22, 20, 26 + r() * 14, '#8fa3ad'); if (variant !== 1) b.tree(-WALK + .8, -14, 'purple');
    b.parked(-1, -40);
  } else if (area === 2) {
    const w = ['#b5523b', '#e8d9c0', '#4b4a5e', '#c98b5b', '#6e8a84'];
    both(s => { row(s, w, 3); b.tree(s * (WALK - .8), -16 - r() * 8, r() > .5 ? 'purple' : 'rain'); b.tree(s * (WALK - .8), -44, 'rain'); for (let i = 0; i < 4; i++) b.parked(s, -28 - i * 1.6); });
    for (let i = 0; i < 26; i++) { const t = i / 25; b.ball(.1, -WALK + t * WALK * 2, 7.6 - Math.sin(t * Math.PI) * 1.4, -30, '#ffe2a6', { glow: '#ffd070', sides: 5 }); }
  } else if (area === 3) {
    const w = ['#b9ad9a', '#cfb58c', '#9aa3a0', '#c78f6d'];
    both(s => { row(s, w, 3, .25); b.pole(s, 0); b.pole(s, -30); b.parked(s, -24); });
    if (variant === 2) {
      b.box(80, 1.4, 9, 0, 9.6, -30, '#aaa598', { surf: 'wall' }); b.box(80, .9, .3, 0, 10.6, -25.6, '#d2cfc4'); b.box(80, .9, .3, 0, 10.6, -34.4, '#d2cfc4');
      both(s => { b.box(2, 9, 5, s * (WALK + .4), 4.5, -30, '#a09b8e', { surf: 'wall' }); }); b.sign(7, 2.4, 0, 9.7, -25.4, false, 17);
    } else both(s => { b.teaStall(s, -20 - r() * 24); for (let i = 0; i < 5; i++) b.box(.1, 1.5, 2.3, s * (WALK - .1), .95, -40 - i * 2.4, i % 2 ? '#2f74c9' : '#f0ede2'); });
  } else if (area === 5) {
    const stone = ['#8c8478', '#7b7368', '#9a9184'];
    for (let i = 0; i < 7; i++) { const z = -4 - i * 8.6, h = 3 + r() * 5; b.blob(4 + r() * 3, -WALK - 5, h * .3, z, b.pick(stone), { surf: 'stone', scale: [1, h / 6, 1.1], rot: [r() * 3, r() * 3, 0] }); b.blob(1.6 + r(), -WALK - 1.2, .5, z + 3, b.pick(stone), { surf: 'stone', rot: [r() * 3, 0, r() * 3] }); }
    for (let i = 0; i < 20; i++) b.box(.5, .95, 2.1, WALK - .5, .6, -1.5 - i * 3, i % 2 ? '#f3efe2' : '#22201e');
    for (let i = 0; i < 6; i++) { b.tree(-WALK - 9 - r() * 7, -5 - i * 10, 'rain'); b.tree(WALK + 3 + r() * 14, -8 - i * 10, r() > .8 ? 'pink' : 'rain'); }
    for (let i = 0; i < 3; i++) b.blob(26 + r() * 14, WALK + 75 + r() * 40, -2, -10 - i * 20, b.pick(['#5d8450', '#6d935a', '#54784f']), { surf: 'wall', scale: [1, .5 + r() * .4, 1] });
    if (variant === 1) { b.teaStall(1, -30); b.parked(1, -36); b.parked(1, -38); }
  } else {
    both(s => {
      b.tower(s, -17, 22, 24 + r() * 26, b.pick(['#5d7280', '#48606e', '#6b7a8c'])); b.tower(s, -46, 20, 20 + r() * 30, b.pick(['#5d7280', '#3f5563']));
      for (let z = -4; z > -58; z -= 9) { const x = s * (WALK + 2); b.cyl(.13, .2, 5, x, 2.5, z, '#7b6a55', { sides: 7 }); for (let i = 0; i < 7; i++) b.box(2.3, .05, .4, x + Math.cos(i * .9) * 1, 5 - .22, z + Math.sin(i * .9) * 1, '#2f7a4a', { rot: [0, -i * .9, -.42] }); }
      b.box(.4, 1, CHUNK, s * (WALK + .5), .5, -30, '#8d99a3', { seg: 12 });
    });
    if (variant === 2) { b.box(24, .5, .5, 0, 7.6, -30, '#5d666c'); both(s => b.box(.4, 7.6, .4, s * 11.6, 3.8, -30, '#5d666c')); b.sign(6, 2.6, -4, 6.6, -29.6, false, 17); b.sign(6, 2.6, 4, 6.6, -29.6, false, 18); }
    if (variant === 0) b.teaStall(-1, -40);
  }
  const g = new THREE.Group(), m = b.mesh(); m.castShadow = area !== 4; g.add(m);
  if (b.lp.length) { const q = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', b.lp, 3], ['normal', b.ln, 3], ['uv', b.lu, 2], ['color', b.lc, 3]]) q.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); const l = new THREE.Mesh(q, leafMat); l.frustumCulled = false; l.castShadow = true; g.add(l); }
  if (b.sp.length) {
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(b.sp, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(b.su, 2)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(b.sn, 3));
    const sm = new THREE.Mesh(sg, signMat); sm.frustumCulled = false; sm.receiveShadow = true; g.add(sm);
  }
  return g;
}

// Asphalt drawn once at high detail: colour, bumps and shine.
function roadTextures() {
  const S = 1024, mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; }, c = mk(), x = c.getContext('2d'), h = mk(), y = h.getContext('2d'), r = rng(7);
  x.fillStyle = '#4b4c4e'; x.fillRect(0, 0, S, S); y.fillStyle = '#808080'; y.fillRect(0, 0, S, S);
  const wrap = (X, Y, R, f) => { for (const a of [0, S, -S]) for (const b of [0, S, -S]) if (X + a > -R && X + a < S + R && Y + b > -R && Y + b < S + R) f(X + a, Y + b); };
  for (let i = 0; i < 90; i++) { const X = r() * S, Y = r() * S, R = 50 + r() * 130, d = r() > .5; wrap(X, Y, R, (a, b) => { const g = x.createRadialGradient(a, b, 0, a, b, R); g.addColorStop(0, d ? 'rgba(30,29,28,.16)' : 'rgba(150,142,128,.13)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(a - R, b - R, R * 2, R * 2); }); }
  for (const q of [128, 384, 640, 896]) for (const o of [-46, 46]) { const g = x.createLinearGradient(q + o - 30, 0, q + o + 30, 0); g.addColorStop(0, 'rgba(24,24,26,0)'); g.addColorStop(.5, 'rgba(24,24,26,.3)'); g.addColorStop(1, 'rgba(24,24,26,0)'); x.fillStyle = g; x.fillRect(q + o - 30, 0, 60, S); }
  const patch = (X, Y, w, H) => { x.fillStyle = 'rgba(38,38,40,.72)'; y.fillStyle = '#8a8a8a'; const p = [[X, Y], [X + w * .5, Y - 6], [X + w, Y + 4], [X + w + 5, Y + H * .6], [X + w - 6, Y + H], [X + 5, Y + H - 4]]; for (const q of [x, y]) { q.beginPath(); p.forEach((v, i) => i ? q.lineTo(...v) : q.moveTo(...v)); q.closePath(); q.fill(); } x.strokeStyle = 'rgba(18,18,20,.6)'; x.lineWidth = 3; x.stroke(); };
  patch(170, 130, 190, 250); patch(700, 600, 230, 150);
  // Paint, worn through
  x.fillStyle = '#d9a621'; x.fillRect(500, 0, 9, S); x.fillRect(516, 0, 9, S); x.fillStyle = '#d8d4c8'; for (const q of [256, 768]) for (const Y of [40, 552]) x.fillRect(q - 5, Y, 10, 250); x.fillRect(30, 0, 8, S); x.fillRect(S - 38, 0, 8, S);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(72,73,75,${.3 + r() * .5})`; const q = [505, 520, 256, 768, 34, S - 34][r() * 6 | 0]; x.fillRect(q - 9 + r() * 18, r() * S, 1 + r() * 4, 1 + r() * 6); }
  for (const [X0, n] of [[430, 40], [860, 26], [250, 18]]) { let X = X0, Y = r() * S * .4; x.strokeStyle = 'rgba(20,20,22,.75)'; y.strokeStyle = '#303030'; for (const q of [x, y]) { q.lineWidth = 2.4; q.beginPath(); } x.moveTo(X, Y); y.moveTo(X, Y); for (let i = 0; i < n; i++) { X += (r() - .5) * 26; Y += 6 + r() * 18; x.lineTo(X, Y); y.lineTo(X, Y); } x.stroke(); y.stroke(); }
  const A = x.getImageData(0, 0, S, S), H = y.getImageData(0, 0, S, S), nm = mk(), z = nm.getContext('2d'), O = z.createImageData(S, S), f = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) { const v = (r() - .5), st = r() > .93 ? .5 : 0; for (let k = 0; k < 3; k++) A.data[i * 4 + k] = Math.max(0, Math.min(255, A.data[i * 4 + k] + v * 34 + st * 44)); f[i] = H.data[i * 4] / 255 + v * .22 + st * .3; }
  x.putImageData(A, 0, 0);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, dx = f[j * S + (i + 1) % S] - f[j * S + (i + S - 1) % S], dy = f[((j + 1) % S) * S + i] - f[((j + S - 1) % S) * S + i], q = k * 4; O.data[q] = 128 - dx * 150; O.data[q + 1] = 128 + dy * 150; O.data[q + 2] = 255; O.data[q + 3] = 255; }
  z.putImageData(O, 0, 0);
  return [c, nm].map((v, i) => { const t = new THREE.CanvasTexture(v); if (!i) t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 30); t.anisotropy = 12; return t; });
}
// Puddles on the road and grass on open ground are worked out per pixel from world position.
function groundShader(mat, road) {
  bendable(mat, road ? 'road' : 'ground'); const old = mat.onBeforeCompile;
  mat.onBeforeCompile = s => { old(s); s.uniforms.uScroll = World.scroll;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uWet, uScroll; uniform sampler2D uPhoto;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 gp = vec3(vP.x, 0., vP.z - uScroll); float big = n3(gp*.16), mid = n3(gp*.9); vec3 ph = texture2D(uPhoto, gp.xz*.43).rgb, wide = texture2D(uPhoto, gp.xz*.083 + .2).rgb;
        ${road ? 'float puddle = uWet * smoothstep(.5,.62,n3(gp*vec3(.34,1.,.16))*.7+mid*.3); float near = 1. - smoothstep(8., 40., vViewPosition.z); diffuseColor.rgb *= (.8+.36*big) * mix(1., .45 + 1.1*ph.g, .35 + .4*near) * (.62 + .76*wide.g) * (1.-.45*uWet) * (1.-.4*puddle);'
          : 'float blade = n3(gp*9.); diffuseColor.rgb *= (.62 + .35*big + .28*mid + .22*blade) * (.4 + 1.2*ph.g) * (.6 + .8*wide.r); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16,.11,.07), smoothstep(.62,.8,n3(gp*.33))*.6);'}`)
      .replace('#include <roughnessmap_fragment>', road ? 'float roughnessFactor = mix(mix(.7 + (ph.g-.5)*.5 + (mid-.5)*.16, .4, uWet), .05, puddle);' : 'float roughnessFactor = .96;');
    if (road) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'vec3 flatN = normal;\n#include <normal_fragment_maps>\nnormal = normalize(mix(normal, flatN, puddle));'); };
  return mat;
}

class World {
  constructor(scene) {
    this.scene = scene; this.areaFor = () => 0;
    [this.roadTex, this.roadNorm] = roadTextures();
    const plane = (w, y, mat, seg = 96) => { const g = new THREE.PlaneGeometry(w, 480, 1, seg); g.rotateX(-Math.PI / 2); g.translate(0, y, -210); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = true; scene.add(m); return m; };
    this.road = plane(ROAD * 2, 0, groundShader(new THREE.MeshStandardMaterial({ map: this.roadTex, normalMap: this.roadNorm, normalScale: new THREE.Vector2(.55, .55), envMapIntensity: .9 }), true));
    this.ground = plane(500, -.06, groundShader(new THREE.MeshStandardMaterial({ color: '#777', envMapIntensity: .5 }), false));
    this.hemi = new THREE.HemisphereLight('#fff', '#8a7c68', .6); this.sun = new THREE.DirectionalLight('#fff', .9);
    this.sun.shadow.mapSize.set(2048, 2048); const sc = this.sun.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 40; sc.bottom = -30; sc.near = 1; sc.far = 160; this.sun.shadow.bias = -.0016; this.sun.shadow.normalBias = .09;
    this.sun.target.position.set(0, 0, -18); scene.add(this.hemi, this.sun, this.sun.target);
    scene.fog = new THREE.Fog('#fff', 90, 330);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sunD: { value: new THREE.Vector3(.3, .22, -1).normalize() }, t: { value: 0 }, lin: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 top,low,sunC,sunD; uniform float t, lin;
        float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float fb(vec2 p){ float a=0.,w=.5; for(int i=0;i<5;i++){ a+=w*n(p); p=p*2.03+7.1; w*=.5; } return a; }
        void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(low,top,1.-pow(1.-y,2.6)); float s=dot(v,sunD);
          c+=sunC*(pow(max(s,0.),700.)*.9+pow(max(s,0.),60.)*.22+pow(max(s,0.),8.)*.16);
          vec2 p=v.xz/(y+.12)*.85+vec2(t*.008,0.); float q=fb(p), k=smoothstep(.46,.74,q)*smoothstep(.015,.16,y), sh=fb(p+sunD.xz*.16);
          vec3 cl=mix(mix(low,vec3(1.),.62),mix(top,low,.55)*.82,clamp((sh-.36)*2.1,0.,1.)); c=mix(c,cl+sunC*pow(max(s,0.),10.)*.2,k*.86);
          if(v.y<0.) c=mix(low,low*.45,min(1.,-v.y*3.)); if(lin>.5) c=pow(clamp(c,0.,1.5),vec3(2.2))+pow(sunC,vec3(2.2))*(smoothstep(.9993,.9997,s)*30.+pow(max(s,0.),400.)*2.5)*(1.-k*.8); gl_FragColor=vec4(c,1.); }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 16), this.skyMat); this.sky.frustumCulled = false; scene.add(this.sky);
    // Distant skyline
    const b = new Builder(), r = rng(3);
    for (let i = 0; i < 90; i++) { const h = 14 + r() * r() * 75, x = -640 + i * 14.4; b.box(9 + r() * 10, h, 4, x, h / 2, -480 - r() * 40, '#fff'); if (r() > .8) b.box(.8, 12, .8, x, h + 6, -480, '#fff'); }
    this.farMat = new THREE.MeshBasicMaterial({ color: '#fff', fog: false, toneMapped: false }); this.farline = new THREE.Mesh(b.geometry(), this.farMat); this.farline.frustumCulled = false; scene.add(this.farline);
    this.lib = {}; this.live = new Map(); this.mix = null; this.shadows = true;
    // Metro train
    const t = new Builder(); for (let i = 0; i < 3; i++) { t.box(2.6, 2.7, 17, 0, 11, i * 18, '#dfe3e6'); t.box(2.64, .9, 15, 0, 11.4, i * 18, GLASS, { glow: '#ffe2a6' }); t.box(2.66, .35, 17, 0, 10.2, i * 18, '#7b3fa0'); }
    this.train = t.mesh(); this.train.position.x = WALK + 3.2; scene.add(this.train); this.trainZ = 200;
    // Rain
    const rp = []; for (let i = 0; i < 700; i++) { const X = Math.random() * 40 - 20, Y = Math.random() * 16, Z = -Math.random() * 45 + 4; rp.push(X, Y, Z, X + .04, Y + .7, Z - .18); }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3));
    this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#b9cdf0', transparent: true, opacity: .45, fog: false })); this.rain.frustumCulled = false; scene.add(this.rain);
  }
  // One reflection map per area, made from its own sky.
  makeEnv(renderer) {
    const p = new THREE.PMREMGenerator(renderer), sc = new THREE.Scene(), m = this.skyMat.clone(), u = m.uniforms; sc.add(new THREE.Mesh(new THREE.SphereGeometry(100, 24, 16), m)); u.lin.value = 1; // buildings and tarmac to mirror in paint and glass
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const h = 10 + (i * 37 % 17), q = new THREE.Mesh(new THREE.BoxGeometry(6, h, 14), new THREE.MeshBasicMaterial({ color: ['#6b6258', '#8a7a68', '#4c5258'][i % 3] })); q.position.set(s * 24, h / 2 - 3, i * 17 - 68); sc.add(q); }
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(180, 180).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#4a4a4a' })); fl.position.y = -3; sc.add(fl);
    const srgb = h => new THREE.Color(h).convertLinearToSRGB(); this.envs = AREAS.map(A => { u.sunD.value.set(...A.dir).normalize(); u.top.value = srgb(A.sky[0]); u.low.value = srgb(A.sky[1]); u.sunC.value = srgb(A.sun).multiplyScalar(A.rain ? .3 : 1); return p.fromScene(sc, .02, .1, 200).texture; });
  }
  chunk(area, v) { const k = area + ':' + v; return this.lib[k] || (this.lib[k] = { proto: buildChunk(area, v), free: [] }); }
  preload(area) { for (let v = 0; v < 3; v++) this.chunk(area, v); }
  reset() { for (const [, c] of this.live) this.release(c); this.live.clear(); this.mix = null; }
  release(c) { c.g.visible = false; c.pool.free.push(c.g); }
  curve(z) { return (Math.sin(z / 310) * .55 + Math.sin(z / 137 + 1) * .45) * Math.min(1, z / 400) * (AREAS[this.areaFor(z)].twist || 1); }
  hill(z) { return Math.sin(z / 260 + 2) * .6 + Math.sin(z / 97) * .25; }
  update(z, dt, time) {
    const i0 = Math.floor(z / CHUNK) - 1, i1 = i0 + 7;
    for (const [i, c] of this.live) if (i < i0 || i > i1) { this.release(c); this.live.delete(i); }
    for (let i = i0; i <= i1; i++) {
      let c = this.live.get(i);
      if (!c) {
        const a = this.areaFor(i * CHUNK + 1), v = ((i * 7 + 3) % 3 + 3) % 3, pool = this.chunk(a, v);
        const g = pool.free.pop() || pool.proto.clone(); if (!g.parent) this.scene.add(g); g.visible = true; c = { g, pool }; this.live.set(i, c);
      }
      c.g.position.z = -(i * CHUNK - z);
    }
    this.roadTex.offset.y = this.roadNorm.offset.y = (z / 16) % 1; World.scroll.value = z % 4096; U.time.value = time;
    const k = 1 - Math.exp(-dt * 1.6);
    U.bend.value.x += (this.curve(z + 40) * .00125 - U.bend.value.x) * k; U.bend.value.y += (this.hill(z + 40) * .0003 - .00016 - U.bend.value.y) * k;
    this.farline.position.x += (-this.curve(z + 40) * 60 - this.farline.position.x) * k * .4;
    // Blend the light towards the current area.
    const A = AREAS[this.areaFor(z + 60)], first = !this.mix, q = first ? 1 : 1 - Math.exp(-dt * .9);
    if (first) this.mix = { top: new THREE.Color(), low: new THREE.Color(), sun: new THREE.Color(), amb: new THREE.Color(), gr: new THREE.Color(), far: new THREE.Color(), dir: new THREE.Vector3(...A.dir), s: 0, a: 0, n: 0, r: 0 };
    const M = this.mix, C = new THREE.Color();
    for (const [n, v] of [['top', A.sky[0]], ['low', A.sky[1]], ['sun', A.sun], ['amb', A.amb], ['gr', A.ground], ['far', A.far]]) M[n].lerp(C.set(v), q);
    for (const [n, v] of [['s', A.sunI], ['a', A.ambI], ['n', A.night], ['r', A.rain || 0]]) M[n] += (v - M[n]) * q;
    M.dir.lerp(new THREE.Vector3(...(this.stage || A.dir)), q);
    const srgb = c => c.convertLinearToSRGB(), lit = c => this.hdr ? c : srgb(c); this.skyMat.uniforms.lin.value = this.hdr ? 1 : 0; this.skyMat.uniforms.sunD.value.copy(M.dir).normalize();
    this.skyMat.uniforms.top.value.copy(srgb(C.copy(M.top))); this.skyMat.uniforms.low.value.copy(srgb(C.copy(M.low))); this.skyMat.uniforms.sunC.value.copy(srgb(C.copy(M.sun))).multiplyScalar(1 - M.r * .8); this.skyMat.uniforms.t.value = time;
    this.scene.fog.color.copy(lit(C.copy(M.low))); this.scene.fog.near = 90 - M.r * 40; this.scene.fog.far = 330 - M.r * 50;
    this.hemi.color.copy(M.amb); this.hemi.intensity = M.a * .62; this.farline.scale.y += ((A.twist ? .12 : 1) - this.farline.scale.y) * (first ? 1 : k * .3); this.sun.color.copy(M.sun); this.sun.intensity = M.s * 3.3; this.road.material.envMapIntensity = .45 + M.r * 1.9;
    this.sun.position.copy(M.dir).multiplyScalar(60).add(this.sun.target.position);
    this.ground.material.color.copy(M.gr); this.farMat.color.copy(M.far); U.night.value = Math.max(.12, M.n); U.wet.value = M.r; haloMat.opacity = Math.max(0, M.n - .12) * .75; signMat.emissiveIntensity = .12 + M.n * .75;
    const ei = this.areaFor(z + 30); if (this.envs && this.scene.environment !== this.envs[ei]) this.scene.environment = this.envs[ei];
    this.rain.visible = M.r > .05; this.rain.material.opacity = M.r * .42; this.rain.position.y = -((time * 22) % 9); this.wet = M.r;
    this.trainZ -= dt * 34; if (this.trainZ < -420) this.trainZ = 260; this.train.position.z = this.trainZ; this.train.visible = this.areaFor(z) === 1 && this.areaFor(z + 330) === 1 && this.areaFor(Math.max(0, z - 60)) === 1;
  }
}
World.scroll = { value: 0 };
