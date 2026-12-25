// Bangalore Cabs: rules, traffic, fares, fights and screens.
{
const $ = id => document.getElementById(id), rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rupees = n => '₹' + Math.round(n).toLocaleString('en-IN');

const RIDES = {
  auto: { name: 'Auto', line: 'Squeezes, brawls, earns tips', top: 30, acc: 9.5, grip: 11, hp: 115, power: 24, tip: 1.3, fare: 1, stat: [.62, .75, .7] },
  bike: { name: 'Bike', line: 'Fastest, but breaks easily', top: 38, acc: 13, grip: 15, hp: 92, power: 19, tip: 1.1, fare: .85, stat: [.95, 1, .4] },
  car: { name: 'Car', line: 'Heavy, rams, best fares', top: 34, acc: 8.5, grip: 9, hp: 155, power: 22, tip: 1, fare: 1.35, stat: [.78, .55, 1] },
};
const PARTS = [['Engine', 'top speed'], ['Tyres', 'grip'], ['Body', 'strength']], COST = [600, 1500, 3200];
const FOLK = [
  { name: 'Techie, late for standup', want: 'fast', hi: 'Standup in ten minutes. Fly, please.', shirt: '#4a78b8', bag: '#22252a', ok: 'Made it. Tip added.' },
  { name: 'Ajji with fresh idlis', want: 'smooth', hi: 'Slowly, maga. The sambar will spill.', shirt: '#b8325f', saree: '#6b1f6e', hair: '#d8d4cc', ok: 'Not one drop spilled!' },
  { name: 'College kid', want: 'thrill', hi: 'Bro, cut it close. I am filming.', shirt: '#f0b23c', bag: '#c9201c', ok: 'That was mad, bro!' },
  { name: 'Wedding guest', want: 'smooth', hi: 'Careful with the silk and the gift.', shirt: '#c9201c', saree: '#0f8a4d', ok: 'Come eat at the wedding!' },
  { name: 'Startup founder', want: 'fast', hi: 'Investor call. Every second is runway.', shirt: '#22252a', bag: '#8d99a3', ok: 'You just closed my round.' },
  { name: 'Tourist from Mysuru', want: 'thrill', hi: 'Show me real Bangalore driving!', shirt: '#2fa4a0', bag: '#ff7a00', ok: 'Best ride of the trip!' },
];
const WANT = { fast: 'Tips for speed', smooth: 'Tips for no crashes', thrill: 'Tips for near misses' };
const PLACES = ['8th Cross market', 'Church Street', '12th Main', 'the Silk Board stop', 'the tech park gate', 'Cubbon Park', 'the metro station', 'Koramangala', 'Jayanagar 4th Block', 'Lalbagh gate', 'the darshini', 'Hebbal'];
const RIVALS = [['Gear Gowda', 'auto', { body: '#17181b', top: '#ffc916', garland: false, shirt: '#8a2f2f' }], ['Speed Shetty', 'bike', { body: '#2f74c9', helmet: '#f5f3ec', shirt: '#2c3444' }], ['Silk Board Seenu', 'auto', { body: '#6b1f6e', top: '#17181b', garland: false, shirt: '#a98a4a' }], ['Ring Road Rekha', 'bike', { body: '#17181b', helmet: '#d3261f', shirt: '#8a2f2f' }], ['One-Way Wasim', 'car', { body: '#d3261f' }],
  ['Flyover Farhan', 'bike', { body: '#ff7a00', helmet: '#17181b', shirt: '#1f4f8f' }], ['Meter Mary', 'auto', { body: '#c22a5b', top: '#f5f3ec', garland: false, shirt: '#2f5fa8' }], ['Pothole Prakash', 'car', { body: '#1f4f8f' }], ['Dosa Divya', 'bike', { body: '#ffc916', helmet: '#c22a5b', shirt: '#0f6b3e' }], ['Cutting Chai Charlie', 'auto', { body: '#2fa4a0', top: '#7a1f16', garland: false, shirt: '#3a3e44' }], ['Signal Suma', 'car', { body: '#6b1f6e' }]];
const SAY = ['This lane is ancestral property!', 'Google Maps sent me through you!', 'Adjust maadi!', 'I learnt driving yesterday!', 'Left indicator, right turn!', 'You brake? In this city?', 'My cousin is also in traffic!', 'Reverse also I can beat you!'];
const ARMS = { umbrella: ['Umbrella', 1.4], bat: ['Cricket bat', 1.75], chain: ['Cycle chain', 1.6] };
const RACE_LEN = 2800, PRIZE = [1800, 1200, 800, 500, 400, 300, 200, 150, 100, 100, 50, 50], NTH = ['First!', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Last'];

// Cheat codes: type the word on the start or pause screen, or tap it.
const CHEATS = [['AJJI', 'No damage', 'Ajji is watching over you'], ['KAAPI', 'Endless boost', 'Strong decoction'], ['BENKI', 'One-hit wins', 'Fists of fire'], ['METRO', 'Empty roads', 'Everyone took the metro'], ['GAALI', 'Horn jumps', 'Lighter than wind'], ['CHILLRE', 'Get ₹5,000', 'Keep the change']];
const cheat = {}; let typed = '';
function useCheat(code) {
  const c = CHEATS.find(q => q[0] === code); if (!c) return; Sound.start(); Sound.mute(save.mute);
  if (code === 'CHILLRE') { save.cash += 5000; store(); Sound.play('coin'); } else { cheat[code] = !cheat[code]; Sound.play(cheat[code] ? 'ko' : 'swing'); if (cheat[code] && G) G.cheated = true; }
  if (state === 'play') {
    if (code === 'METRO' && cheat.METRO) for (let i = G.things.length - 1; i >= 0; i--) { const e = G.things[i]; if (e.s && Math.abs(e.z - G.z) > 14) { drop(e.o); G.things.splice(i, 1); } }
    pop(code === 'CHILLRE' ? '₹5,000 in your wallet' : `${code} ${cheat[code] ? 'on' : 'off'}`, '#ffc916');
  }
  drawCheats(code); if (state === 'menu') drawMenu();
}
function drawCheats(hit) {
  $('cheats').innerHTML = CHEATS.map(([k, w]) => `<button type="button" data-cheat="${k}" aria-pressed="${!!cheat[k]}" class="${hit === k ? 'hit' : ''}"><b>${k}</b><span>${w}</span></button>`).join('');
  $('aidCheats').innerHTML = CHEATS.map(([k, w], i) => `<button type="button" data-cheat="${k}" aria-pressed="${!!cheat[k]}"><kbd>${i + 1}</kbd><b>${k}</b><span>${w}</span></button>`).join('');
  const on = CHEATS.filter(c => cheat[c[0]]).map(c => c[0]); $('cheatNote').textContent = hit === 'CHILLRE' ? 'Keep the change! ₹5,000 added.' : hit && cheat[hit] ? `${CHEATS.find(c => c[0] === hit)[2]}. ${hit} is on.` : on.length ? 'On: ' + on.join(', ') : touch ? 'Tap a code to switch it on' : 'Type a code, or click it';
}
let save = { cash: 0, ride: 'auto', up: { auto: [0, 0, 0], bike: [0, 0, 0], car: [0, 0, 0] }, best: 0, wins: {}, times: {}, mute: false, seen: false };
try { save = { ...save, ...JSON.parse(localStorage.getItem('bangalore-cabs') || '{}') }; } catch {}
const store = () => { try { localStorage.setItem('bangalore-cabs', JSON.stringify(save)); } catch {} };

// ---------- Scene ----------
const touch = matchMedia('(pointer:coarse)').matches; document.body.classList.toggle('touch', touch);
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); }
catch { $('load').innerHTML = '<b>Bangalore Cabs</b><span>This game needs WebGL, which this browser has switched off.</span>'; throw new Error('no webgl'); }
renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .98;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, .3, 1500), world = new World(scene);
// Full camera finish where the graphics chip can hold a high-range picture; otherwise draw straight to the screen.
const hdr = renderer.capabilities.isWebGL2 && !!(renderer.extensions.get('EXT_color_buffer_float') || renderer.extensions.get('EXT_color_buffer_half_float')), lens = hdr ? new Finish(renderer, touch) : null;
world.hdr = hdr; if (hdr) { renderer.toneMapping = THREE.NoToneMapping; renderer.outputEncoding = THREE.LinearEncoding; }
function paint() {
  if (!lens) return renderer.render(scene, camera); const M = world.mix || { n: 0, r: 0, dir: camera.position };
  lens.render(scene, camera, { sun: M.dir, rays: (1 - M.r) * .5, glow: .1 + M.n * .12, expo: 1.4 + M.n * .45, speed: calm || !G || state !== 'play' ? 0 : clamp((G.v / G.top - .75) * .35, 0, .22), time: clock });
}
renderer.shadowMap.enabled = !touch; renderer.shadowMap.type = THREE.PCFSoftShadowMap; world.sun.castShadow = !touch;
let ratio = Math.min(devicePixelRatio || 1, touch ? 1.4 : 1.6);
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); if (lens) lens.size(innerWidth * ratio, innerHeight * ratio); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const flat = (w, d, color, opacity = 1, seg = 1) => { const g = new THREE.PlaneGeometry(w, d, 1, seg); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, bendable(new THREE.MeshBasicMaterial({ toneMapped: false, color, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))); m.frustumCulled = false; return m; };
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const blobMat = bendable(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
function withShadow(obj, kind) { const s = SIZE[kind], m = new THREE.Mesh(blobGeo, blobMat); m.frustumCulled = false; m.scale.set(s[0] * 3, 1, s[1] * 2.7); m.position.y = .03; const g = new THREE.Group(); g.add(m, obj); g.userData = { ...obj.userData, body: obj }; return g; }

// Small props
const PROPS = {
  pothole: () => { const g = new THREE.Group(), geo = new THREE.CircleGeometry(.85, 9).rotateX(-Math.PI / 2); const m = (s, c, y) => { const q = new THREE.Mesh(geo, bendable(new THREE.MeshBasicMaterial({ toneMapped: false, color: c, polygonOffset: true, polygonOffsetFactor: -y }))); q.scale.set(s, 1, s * 1.25); q.position.y = .01 * y; q.frustumCulled = false; g.add(q); }; m(1, '#6b665e', 1); m(.8, '#1f1e1f', 2); return g; },
  hump: () => { const b = new Builder(); for (let i = 0; i < 16; i++) b.box(1, .16, 1.1, -7.5 + i, .05, 0, i % 2 ? '#22201e' : '#ffc916'); return b.mesh(); },
  barricade: () => { const b = new Builder(); b.box(2, .5, .08, 0, .95, 0, '#ffc916'); b.box(2, .26, .09, 0, .5, 0, '#2f5fa8'); for (const s of [-1, 1]) { b.box(.07, 1.3, .07, s * .9, .65, 0, '#e9e5da'); b.box(.07, .07, .8, s * .9, .05, 0, '#e9e5da'); } for (let i = -2; i <= 2; i++) b.box(.16, .5, .1, i * .4, .95, 0, '#c9201c', { rot: [0, 0, .5] }); b.ball(.1, 0, 1.32, 0, '#ff5a1f', { glow: '#ff5a1f' }); return b.mesh(); },
  chai: () => { const b = new Builder(); b.cyl(.42, .3, .85, 0, .1, 0, '#b8622c', { glow: '#5a2c10', sides: 14 }); b.cyl(.44, .42, .18, 0, .55, 0, '#e8d2b0', { glow: '#6a5a40', sides: 14 }); return b.mesh(); },
  coffee: () => { const b = new Builder(); b.cyl(.6, .5, .3, 0, -.25, 0, '#c9ced3', { glow: '#50565c', sides: 16 }); b.cyl(.36, .27, .8, 0, .15, 0, '#e4e8ec', { glow: '#6a7076', sides: 14 }); b.cyl(.35, .35, .08, 0, .56, 0, '#6b3a1c', { glow: '#3a1c08', sides: 14 }); return b.mesh(); },
  coin: () => { const b = new Builder(); b.cyl(.42, .42, .1, 0, 0, 0, '#ffc916', { rot: [Math.PI / 2, 0, 0], glow: '#a87c00', sides: 18 }); b.cyl(.3, .3, .13, 0, 0, 0, '#ffe27a', { rot: [Math.PI / 2, 0, 0], glow: '#a87c00', sides: 18 }); return b.mesh(); },
};
const zone = new THREE.Group();
{ const ring = flat(5.4, 26, '#ffc916', .34, 6), edge = [flat(.3, 26, '#ffc916', .95, 6), flat(5.4, .5, '#ffc916', .95), flat(5.4, .5, '#ffc916', .95)]; ring.position.y = edge[0].position.y = .04; ring.position.x = -5.3; edge[0].position.x = -2.7; edge[1].position.set(-5.3, .05, 13); edge[2].position.set(-5.3, .05, -13);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 46, 16, 1, true).translate(0, 23, 0), bendable(new THREE.MeshBasicMaterial({ toneMapped: false, color: '#ffc916', transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }))); beam.position.x = -9.7; beam.frustumCulled = false;
  zone.add(ring, ...edge, beam); zone.userData = { mats: [ring, ...edge, beam].map(m => m.material), beam }; scene.add(zone); zone.visible = false; }
const folkMesh = FOLK.map(f => { const b = new Builder(); person(b, 0, .18, 0, f.shirt, { pose: 'stand', wave: true, saree: f.saree, bag: f.bag, hair: f.hair }); const m = b.mesh(); m.visible = false; scene.add(m); return m; });
const beamMat = bendable(new THREE.MeshBasicMaterial({ toneMapped: false, color: '#fff0c0', vertexColors: true, transparent: true, opacity: .14, depthWrite: false, blending: THREE.AdditiveBlending }));
const headBeam = (() => { const g = new THREE.BufferGeometry(), p = [], c = [], n = 10; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, w = q => .5 + q * 3.2, z = q => -1.6 - q * 18; p.push(-w(a), .06, z(a), w(a), .06, z(a), w(b), .06, z(b), -w(a), .06, z(a), w(b), .06, z(b), -w(b), .06, z(b)); for (const q of [a, a, b, a, b, b]) { const f = Math.pow(1 - q, 1.3) * Math.min(1, q * 8); c.push(f, f, f); } } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.Mesh(g, beamMat); m.frustumCulled = false; scene.add(m); return m; })();

// Particles
const bits = { n: 140, i: 0, a: [] };
{ const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bendable(new THREE.MeshBasicMaterial()), bits.n); m.frustumCulled = false; bits.m = m; scene.add(m); const o = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < bits.n; i++) { m.setMatrixAt(i, o); m.setColorAt(i, tmpColor.set('#fff')); bits.a.push({ t: 0 }); } }
function puff(x, y, z, color, n, sp = 4, size = .16, up = 3, life = .7) { for (let i = 0; i < n; i++) { const k = bits.i++ % bits.n; bits.a[k] = { x, y, z, vx: rand(-sp, sp), vy: rand(.3, 1) * up, vz: rand(-sp, sp), t: life * rand(.6, 1), l: life, s: size * rand(.6, 1.4) }; bits.m.setColorAt(k, tmpColor.set(color)); } bits.m.instanceColor.needsUpdate = true; }
function stepBits(dt, pz) { const M = new THREE.Matrix4(); bits.a.forEach((b, i) => { if (b.t <= 0) return; b.t -= dt; b.x += b.vx * dt; b.y = Math.max(.05, b.y + b.vy * dt); b.z += b.vz * dt; b.vy -= 9 * dt; const s = b.t > 0 ? b.s * (b.t / b.l) : 0; M.makeScale(s, s, s).setPosition(b.x, b.y, -(b.z - pz)); bits.m.setMatrixAt(i, M); }); bits.m.instanceMatrix.needsUpdate = true; }

// ---------- State ----------
let G = null, showcase = null, mode = 'shift', raceArea = 0, state = 'menu', clock = 0;
const keys = {}, P = { x: 0, z: 0 };
const pools = {};
function take(kind, skins, tag = '') { const k = kind + tag, p = pools[k] || (pools[k] = []); let o = p.length > 5 || (p.length && Math.random() < .5) ? p.splice(Math.random() * p.length | 0, 1)[0] : null; if (!o) { o = PROPS[kind] ? PROPS[kind]() : withShadow(model(kind, skins ? pick(skins) : {}), kind); o.userData.pool = p; scene.add(o); } o.visible = true; o.rotation.set(0, 0, 0); return o; }
function drop(o) { o.visible = false; if (o.userData.pool) o.userData.pool.push(o); else scene.remove(o); }

const SKINS = {
  auto: [{}, { garland: false, shirt: '#a98a4a' }, { body: '#147a48', garland: false }],
  car: ['#f5f3ec', '#8d99a3', '#c9201c', '#2f5fa8', '#d8c9a4', '#3a3e44'].map(body => ({ body })),
  bike: [{ body: '#17181b', helmet: '#22252a', shirt: '#4a78b8' }, { body: '#c9201c', helmet: '#e2571d', shirt: '#e2571d', box: '#e2571d' }, { body: '#2f5fa8', helmet: '#f5f3ec', shirt: '#d8c9a4' }, { body: '#3a3e44', helmet: '#1d8a4b', shirt: '#1d8a4b', box: '#1d8a4b' }],
  bus: [{}, { body: '#b8322a' }], tanker: [{}], cow: [{}, { body: '#a9714a' }, { body: '#d8c9b4' }],
};

function hidePlayer() { if (G) { for (const e of G.things) drop(e.o); for (const r of G.rivals) scene.remove(r.o); scene.remove(G.o); if (G.sig) scene.remove(G.sig.o); if (G.arch) scene.remove(G.arch); if (G.cop) scene.remove(G.cop.o); } folkMesh.forEach(m => m.visible = false); zone.visible = false; G = null; }
const playerSkin = { auto: {}, bike: { body: '#0f8a4d' }, car: { stripe: '#ffc916' } };

function begin() {
  Sound.start(); Sound.play('door'); hidePlayer(); if (showcase) { scene.remove(showcase); showcase = null; }
  const kind = save.ride, R = RIDES[kind], u = save.up[kind];
  G = { mode, kind, R, x: -4, z: 20, y: 0, vy: 0, v: 0, vx: 0, top: R.top * (1 + u[0] * .05), acc: R.acc * (1 + u[0] * .06), grip: R.grip * (1 + u[1] * .1), maxHp: R.hp * (1 + u[2] * .2), boost: 40, time: 70, cash: 0, things: [], rivals: [], next: 90, nextProp: 130, nextSig: 520, nextHump: 380, combo: 0, comboT: 0, near: 0, ko: 0, fares: 0, stars: 0, hitCd: 0, crash: 0, safe: 2, atk: 0, shake: 0, count: 3.2, age: 0, stage: 'seek', fare: null, place: 1, area: -1, topSeen: 0, challans: 0, honk: 0, lean: 0, arm: null, armN: 0, cop: null, nextCop: 330, held: 0, cheated: Object.values(cheat).some(Boolean) };
  G.hp = G.maxHp; G.o = withShadow(fighter(kind, playerSkin[kind], true), kind); scene.add(G.o);
  world.stage = null; world.reset(); world.areaFor = mode === 'shift' ? z => ((Math.floor(z / AREA_LEN) % 6) + 6) % 6 : () => raceArea;
  if (mode === 'shift') { nextPassenger(190); G.nextRival = 700; }
  else { RIVALS.forEach((r, i) => addRival(r, i % 2 ? -1.6 : -6, 26 + (i >> 1) * 5.5, i)); G.nextSig = 1e9; G.arch = arch(); }
  $('menu').hidden = true; $('hud').hidden = false; $('card').hidden = true; $('clockLabel').textContent = mode === 'shift' ? 'seconds left' : 'position'; $('meterLabel').textContent = mode === 'shift' ? 'Earned' : 'Bounty'; $('pops').textContent = '';
  state = 'play';
}
function arch() { const b = new Builder(); for (const s of [-1, 1]) b.box(.8, 8, .8, s * 9, 4, 0, '#c9201c'); b.box(18.8, 1.8, .7, 0, 7.6, 0, '#ffc916'); const g = new THREE.Group(); g.add(b.mesh()); const t = textPlane(9, 1.5, ['FINISH  ಗೆದ್ದೆ!'], '#ffc916', '#7a1f16', true); t.position.set(0, 7.6, .4); g.add(t); for (let i = 0; i < 32; i++) if ((i % 16 + (i >> 4)) % 2) { const f = flat(1, 1, '#fff'); f.position.set(-7.5 + i % 16, .04, (i >> 4) - .5); g.add(f); } scene.add(g); return g; }

function addRival([name, kind, skin], x, z, i = 0) {
  const o = withShadow(fighter(kind, skin), kind), tag = new THREE.Group(), nm = textPlane(1.9, .34, [name], '#7a1f16', '#fff', true), back = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .16), bendable(new THREE.MeshBasicMaterial({ toneMapped: false, color: '#22201e' }))), bar = new THREE.Mesh(new THREE.PlaneGeometry(1.84, .11).translate(.92, 0, 0), bendable(new THREE.MeshBasicMaterial({ toneMapped: false, color: '#56d17c' })));
  back.position.y = -.27; bar.position.set(-.92, -.27, .02); back.frustumCulled = bar.frustumCulled = false; tag.add(nm, back, bar); tag.position.y = kind === 'auto' ? 2.6 : 2.4; o.add(tag); scene.add(o);
  G.rivals.push({ name, kind, o, bar, tag, x, z, v: 0, vx: 0, hp: 75, tx: x, pace: 25.4 + i * .5, arm: Math.random() < .45 ? pick(Object.keys(ARMS)) : null, atk: 0, cd: rand(1, 3), down: 0, side: 1, h: SIZE[kind] });
}

// ---------- Fares ----------
function nextPassenger(d) { const f = FOLK[(Math.random() * FOLK.length) | 0]; G.stage = 'seek'; G.fare = { f, i: FOLK.indexOf(f), z: G.z + d, hold: 0 }; folkMesh.forEach((m, i) => m.visible = i === G.fare.i); $('card').hidden = true; }
function board() {
  const F = G.fare, len = Math.min(1150, 480 + G.fares * 70 + rand(0, 160));
  G.stage = 'ride'; folkMesh[F.i].visible = false; Object.assign(F, { from: G.z, z: G.z + len, len, t: 0, limit: 14 + len / 17.5, hits: 0, near: 0, hold: 0, to: pick(PLACES), pay: (45 + len * .16) * G.R.fare, late: false });
  G.time += 6; Sound.play('door'); $('card').hidden = false; $('pName').textContent = F.f.name; $('pLine').textContent = F.f.hi + ' ' + WANT[F.f.want] + '.'; pop('+6 s', '#fff');
}
function deliver() {
  const F = G.fare, left = 1 - F.t / F.limit; let stars = 5 - Math.min(3, F.hits * (F.f.want === 'smooth' ? 1 : .5)) - (F.late ? 1.5 : 0), tip = 0;
  if (F.f.want === 'fast' && left > .2) tip = F.pay * left * 1.5; if (F.f.want === 'smooth' && !F.hits) tip = F.pay * .7; if (F.f.want === 'thrill') tip = Math.min(8, F.near) * 14;
  tip *= G.R.tip; stars = clamp(Math.round(stars), 1, 5); const total = F.pay * (F.late ? .5 : 1) + tip, bonus = Math.max(9, 23 - G.fares * 1.2);
  G.fares++; G.stars += stars; earn(total); G.time += bonus; Sound.play('fare'); puff(G.x, 1.6, G.z, '#ffc916', 24, 5, .2, 6, 1);
  banner(rupees(total), `${stars} of 5 stars, +${Math.round(bonus)} seconds. ${tip > 5 ? F.f.ok : F.late ? 'Too late, half fare.' : ''}`); nextPassenger(rand(170, 260));
}
function earn(n) { G.cash = Math.max(0, G.cash + n); }
function stepFare(dt) {
  const F = G.fare, d = F.z - G.z, inZone = Math.abs(d) < 13 && G.x < -2.2, slow = Math.abs(G.v) < 3.2;
  if (G.stage === 'ride') { F.t += dt; if (F.t > F.limit && !F.late) { F.late = true; Sound.play('bad'); pop('Late! Half fare', '#ff8a75'); } }
  F.hold = inZone && slow ? F.hold + dt : 0;
  if (F.hold > .45) return G.stage === 'seek' ? board() : deliver();
  if (d < -24) { if (G.stage === 'seek') { pop('Missed them', '#ff8a75'); nextPassenger(rand(170, 230)); } else { F.z = G.z + 200; F.hits++; pop('Missed the stop!', '#ff8a75'); Sound.play('bad'); } }
}

// ---------- Traffic ----------
const LANES = [-6, -2.1, 2.1, 6];
function spawn(d) {
  const a = AREAS[world.areaFor(d)], dens = a.traffic * (G.mode === 'race' ? .72 : 1) * (1 + Math.min(.4, G.age / 400));
  G.next = d + rand(16, 34) / dens; if (cheat.METRO) return;
  const lane = Math.random() * 4 | 0, on = lane > 1, r = Math.random();
  const kind = r < .3 ? 'auto' : r < .54 ? 'bike' : r < .82 ? 'car' : r < .9 ? 'bus' : r < .95 ? 'tanker' : 'cow';
  if (G.things.some(e => e.s && Math.abs(e.z - d) < 11 && Math.abs(e.x - LANES[lane]) < 3)) return;
  const s = SIZE[kind], big = kind === 'bus' || kind === 'tanker', cow = kind === 'cow';
  const base = cow ? 0 : on ? -rand(9, 15) : big ? rand(7, 10) : rand(8, 15) / (a.traffic > 1.4 ? 1.35 : 1), o = take(kind, SKINS[kind]);
  G.things.push({ o, kind, s, x: LANES[lane] + (big ? 0 : rand(-.7, .7)), z: d, v: base, base, tx: null, on, cow, yaw: cow ? rand(0, 6) : on ? Math.PI : 0, ph: rand(0, 9), swerve: 0, passed: false, spin: 0 });
}
function spawnProp(d) {
  G.nextProp = d + rand(45, 85); const r = Math.random(), x = pick(LANES) + rand(-1, 1); let kind = r < .34 ? 'pothole' : r < .42 ? 'barricade' : r < .58 ? 'chai' : r < .7 ? 'coffee' : 'coin';
  if (kind === 'barricade') { G.things.push({ o: take(kind), kind, s: SIZE.barricade, x: pick([-6, -2.1]), z: d, v: 0, base: 0, solid: true, yaw: 0, ph: 0, spin: 0 }); return; }
  if (kind === 'coin') { const l = pick(LANES); for (let i = 0; i < 5; i++) G.things.push({ o: take('coin'), kind, item: true, x: l, z: d + i * 4, v: 0, ph: i }); return; }
  G.things.push({ o: take(kind), kind, item: kind !== 'pothole', hole: kind === 'pothole', x, z: d, v: 0, ph: 0 });
}
function makeSignal(z) {
  const g = new THREE.Group(), b = new Builder(); for (let i = 0; i < 9; i++) b.box(.95, .02, 3, -7.2 + i * 1.8, .02, -4, '#efece2'); b.box(8, .02, .4, -4, .02, 0, '#efece2'); b.box(.2, 6.4, .2, -8.6, 3.2, -5, '#5d666c'); b.box(5.4, .16, .16, -6, 6.3, -5, '#5d666c'); b.box(.7, 1.9, .4, -4, 5.7, -5, '#17181b'); g.add(b.mesh());
  const lamps = ['#ff2a1c', '#3dff7a'].map((c, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.27, 14), bendable(new THREE.MeshBasicMaterial({ toneMapped: false, color: c }))); m.position.set(-4, 6.15 - i * .9, -4.78); m.frustumCulled = false; g.add(m); return m; });
  scene.add(g); G.sig = { z, o: g, lamps, red: true, t: rand(0, 6), done: false };
}
function stepSignal(dt) {
  let s = G.sig; if (!s) { if (G.z + 250 > G.nextSig) makeSignal(G.nextSig); return; }
  s.t += dt; s.red = s.t % 11 < 5.5; s.lamps[0].material.color.set(s.red ? '#ff2a1c' : '#3a1412'); s.lamps[1].material.color.set(s.red ? '#12351f' : '#3dff7a'); s.o.position.z = -(s.z - G.z);
  if (!s.done && G.z > s.z) { s.done = true; if (s.red && G.v > 4) { G.challans++; earn(-100); pop('Jumped the red: ₹100 challan', '#ff8a75'); Sound.play('whistle'); alertCop(); } else pop('Signal cleared +₹30', '#9ff0b5'), earn(30); }
  if (G.z > s.z + 40) { scene.remove(s.o); G.sig = null; G.nextSig = s.z + rand(560, 760); }
}

function stepTraffic(dt) {
  while (G.next < G.z + 270) spawn(G.next); while (G.nextProp < G.z + 270) spawnProp(G.nextProp);
  if (G.nextHump < G.z + 270) { G.things.push({ o: take('hump'), kind: 'hump', hump: true, x: 0, z: G.nextHump, v: 0, ph: 0 }); G.nextHump += rand(420, 700); }
  const honk = keys.horn && G.count <= 0;
  for (const e of G.things) {
    if (e.item) { e.o.rotation.y = clock * 2.4 + e.ph; continue; }
    if (!e.s || e.solid) continue;
    if (e.spin > 0) { e.spin -= dt; e.v *= 1 - dt * 2.5; e.x += e.vx * dt; e.vx *= 1 - dt * 3; e.yaw += e.sp * dt; continue; }
    if (e.cow) { e.x = clamp(e.x + Math.sin(clock * .35 + e.ph) * dt * .5, -7, 7); if (honk && e.z > G.z && e.z - G.z < 25 && !e.moo) { e.moo = true; pop('Cow does not care', '#fff'); Sound.play('moo'); } continue; }
    const dir = e.on ? -1 : 1; let want = e.base;
    for (const q of G.things) if (q !== e && q.s && Math.abs(q.x - e.x) < q.s[0] + e.s[0] + .15) { const gap = (q.z - e.z) * dir - q.s[1] - e.s[1]; if (gap > -1 && gap < 9) { want = Math.sign(dir) * Math.min(Math.abs(want), Math.max(0, (q.on === e.on ? Math.abs(q.v) : 0) + (gap - 3) * .7)); if ((q.cow || q.solid) && e.tx === null) e.tx = clamp(q.x + (e.x < q.x ? -2.9 : 2.9), e.on ? 1 : -6.9, e.on ? 6.9 : 0); } }
    if (G.sig && !e.on && G.sig.red) { const gap = G.sig.z - e.z - e.s[1]; if (gap > 0 && gap < 22) want = Math.min(want, Math.max(0, gap * .7 - 1)); }
    const gp = (G.z - e.z) * dir - e.s[1] - 1.5; if (Math.abs(G.x - e.x) < e.s[0] + .9 && gp > 0 && gp < 10) want = dir * Math.min(Math.abs(want), Math.max(0, (gp - 2) * 1.2));
    if (honk && !e.on && e.z > G.z && e.z - G.z < 38 && Math.abs(e.x - G.x) < 2.6 && !e.swerve && e.s[2] < 5) { e.swerve = 1; e.tx = e.x < -4 ? (G.x > e.x ? -7.2 : e.x + 3.2) : (G.x < e.x ? -.6 : e.x - 3.4); }
    e.v += clamp(want - e.v, -14 * dt, 5 * dt);
    if (e.tx !== null) { const d = e.tx - e.x; e.x += clamp(d, -3.4 * dt, 3.4 * dt); e.yaw = (e.on ? Math.PI : 0) - clamp(d, -1, 1) * .16; if (Math.abs(d) < .05) e.tx = null; }
    e.z += e.v * dt;
  }
}

// ---------- Player ----------
function hurt(n) { if (G.over || cheat.AJJI) return; G.hp -= n; G.flash = .5; if (G.fare && G.stage === 'ride' && n > 4) { G.fare.hits++; if (G.fare.f.want === 'smooth') pop('Aiyyo! Careful!', '#ff8a75'); } if (G.hp <= 0) { G.hp = 0; finish('wreck'); } }
function wipeout(side) { G.crash = 1.5; G.crashSide = side || 1; G.v *= .25; G.shake = 1; G.combo = 0; alertCop(); Sound.play('crash'); puff(G.x, .8, G.z + 1.4, '#ffb03a', 16, 7, .14, 5); puff(G.x, .8, G.z, '#8d8a84', 12, 3, .4, 3, 1.1); }
function collide(e, w) {
  const s = SIZE[G.kind], dx = G.x - e.x, dz = G.z - e.z, sw = e.cow ? 1 : e.s[0], ox = sw + s[0] - Math.abs(dx), oz = e.s[1] + s[1] - Math.abs(dz); if (ox <= 0 || oz <= 0) return;
  const side = Math.sign(dx) || 1, rel = Math.abs(G.v - e.v), heavy = e.s[2] / SIZE[G.kind][2];
  if (ox < .5 && oz > .6) { G.x += side * ox; G.vx = side * 3.5; if (G.hitCd <= 0) { G.hitCd = .5; hurt(2 + rel * .12); G.v *= .93; Sound.play('hit'); puff(G.x - side * s[0], .7, G.z, '#ffd27a', 7, 4, .09); } if (heavy < 1) { e.x -= side * .3; } return; }
  if (dz > 0) { G.z = Math.max(G.z, e.z + e.s[1] + s[1]); if (e.v > G.v) e.v = G.v * .5; return; }
  if (G.hitCd > 0 || G.safe > 0) { if (G.safe <= 0) { G.z = e.z - e.s[1] - s[1]; G.v = Math.min(G.v, Math.max(0, e.v)); } return; }
  G.hitCd = .7; G.z = e.z - e.s[1] - s[1] - .05;
  hurt(clamp(rel * (.45 + .22 * Math.min(heavy, 2)), 2, 44)); G.combo = 0;
  if (heavy < 2.5 && rel > 5) { e.spin = 1.6; e.vx = -side * rand(2, 5); e.sp = rand(-4, 4); e.v = Math.max(e.v, 0) + rel * .45; }
  if (rel > (G.kind === 'bike' ? 17 : G.kind === 'auto' ? 21 : 25) && !G.over) wipeout(side); else { G.v = Math.max(0, e.v * .5 + (heavy < 1 ? G.v * .4 : 0)); G.shake = .6; Sound.play('crash'); puff(G.x, .8, G.z + 1.4, '#ffb03a', 10, 6, .12, 4); }
}
function stepPlayer(dt) {
  const k = keys, bend = world.curve(G.z + 20);
  for (const n of ['hitCd', 'safe', 'atk']) G[n] = Math.max(0, G[n] - dt);
  if (G.crash > 0) { G.crash -= dt; G.v = Math.max(0, G.v - 16 * dt); G.z += G.v * dt; if (G.crash <= 0) { G.safe = 1.8; G.x = clamp(G.x, -6.5, 6.5); } return; }
  const boosting = k.boost && G.boost > 0 && G.v > 4, walk = Math.abs(G.x) > ROAD - .4, top = G.top * (boosting ? 1.35 : 1) * (walk ? .6 : 1), gas = k.up || (touch && !k.down) || boosting;
  if (cheat.KAAPI) G.boost = 100; if (cheat.GAALI && k.horn && !G.hopped && G.y <= 0) { G.vy = 9.5; G.y = .02; Sound.play('boost'); } G.hopped = k.horn;
  if (boosting) { G.boost = Math.max(0, G.boost - 24 * dt); if (!G.wasB) Sound.play('boost'); puff(G.x + rand(-.2, .2), .5, G.z - SIZE[G.kind][1], pick(['#ffc916', '#ff7a00', '#fff']), 1, 1.5, .2, 1, .4); } G.wasB = boosting;
  if (k.down) G.v = Math.max(G.v > 0 ? 0 : -5, G.v - (G.v > 0 ? 27 : 5) * dt); else if (gas) G.v += G.acc * (boosting ? 2.1 : 1) * Math.max(0, 1 - Math.pow(Math.max(0, G.v) / top, 2.2)) * dt; else G.v -= Math.sign(G.v) * Math.min(Math.abs(G.v), 3.4 * dt);
  if (G.v > top) G.v -= (G.v - top) * 2.2 * dt;
  const st = (k.right ? 1 : 0) - (k.left ? 1 : 0) + (k.axis || 0), sp = Math.max(gas ? .4 : 0, clamp(Math.abs(G.v) / 9, 0, 1)) * (G.v < -.1 ? -1 : 1), wet = 1 - world.wet * .25;
  G.vx += (st * G.grip * .82 * sp - G.vx) * Math.min(1, dt * 8 * wet); G.x += (G.vx - bend * Math.pow(Math.max(0, G.v) / 30, 2) * 2.1) * dt; G.lean += (st * sp - G.lean) * Math.min(1, dt * 9);
  if (Math.abs(G.x) > 10) { G.x = Math.sign(G.x) * 10; if (Math.abs(G.vx) > 2 && G.hitCd <= 0 && G.v > 8) { G.hitCd = .5; hurt(3); G.v *= .85; Sound.play('hit'); puff(G.x, .8, G.z, '#ffd27a', 8, 4, .1); } G.vx = 0; }
  if (walk && G.v > 8 && !calm) G.shake = Math.max(G.shake, .12);
  G.z += G.v * dt; if (G.y > 0 || G.vy > 0) { G.vy -= 20 * dt; G.y += G.vy * dt; if (G.y <= 0) { G.y = 0; G.vy = 0; Sound.play('bump'); G.shake = Math.max(G.shake, .25); } }
  G.topSeen = Math.max(G.topSeen, G.v);
  if (k.punch && !G.pk) strike('punch'); if (k.kick && !G.kk) strike('kick'); G.pk = k.punch; G.kk = k.kick;
  for (const e of [...G.things]) {
    const dz = e.z - G.z, dx = Math.abs(e.x - G.x);
    if (e.hump) { if (!e.used && dz < .5 && dz > -2) { e.used = true; if (G.v > 11) { G.vy = clamp(G.v * .2, 3, 7); G.y = .02; Sound.play('bump'); if (G.v > 22) { pop('Hump jump +₹20', '#ffc916'); earn(20); } } } continue; }
    if (e.hole) { if (!e.used && Math.abs(dz) < 1.4 && dx < 1.1 && G.y < .1) { e.used = true; if (G.v > 6) { hurt(3); G.v *= .84; G.shake = .5; Sound.play('bump'); puff(G.x, .2, G.z, '#6b665e', 8, 3, .18); pop('Pothole', '#fff'); } } continue; }
    if (e.item) { if (Math.abs(dz) < 2.1 && dx < 1.7) { G.things.splice(G.things.indexOf(e), 1); drop(e.o); if (e.kind === 'coin') { earn(10); Sound.play('coin'); } else if (e.kind === 'chai') { G.hp = Math.min(G.maxHp, G.hp + G.maxHp * .25); pop('Chai! Body repaired', '#9ff0b5'); Sound.play('fare'); } else { G.boost = Math.min(100, G.boost + 50); pop('Filter coffee! Boost', '#ffc916'); Sound.play('fare'); } } continue; }
    if (G.y < 1.1) collide(e);
    if (G.over) return;
    if (!e.passed && !e.solid && e.z < G.z - e.s[1]) { e.passed = true; const gap = dx - e.s[0] - SIZE[G.kind][0]; if (gap < .95 && gap > 0 && Math.abs(G.v - e.v) > 9 && G.safe <= 0 && !e.spin) { G.combo++; G.comboT = 3.2; G.near++; const m = Math.min(8, G.combo) * 5 * (e.on ? 2 : 1); earn(m); G.boost = Math.min(100, G.boost + 9); if (G.fare && G.stage === 'ride') G.fare.near++; Sound.play('near'); pop((e.on ? 'Wrong side! ' : 'Near miss ') + '+' + rupees(m), '#fff'); } }
  }
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
}

// ---------- Traffic police ----------
// A constable waits at the roadside. Crash or jump a signal in front of them and they give chase.
function alertCop() { const c = G.cop; if (!c || c.chase > 0 || c.done || Math.abs(c.z - G.z) > 75) return; c.chase = 14; c.v = G.v; pop('Police! Do not stop!', '#ff8a75'); Sound.play('whistle'); }
function stepCop(dt) {
  let c = G.cop;
  if (!c) { if (G.z + 240 > G.nextCop) { c = G.cop = { o: withShadow(model('bike', { body: '#f5f3ec', helmet: '#f5f3ec', shirt: '#b8995a', box: '#2f5fa8' }), 'bike'), x: -8.7, z: G.nextCop, v: 0, chase: 0, done: false }; scene.add(c.o); } return; }
  if (c.chase > 0) {
    c.chase -= dt; const gap = G.z - c.z, side = c.x < G.x ? -1 : 1; c.v += clamp(G.v + clamp(gap * .7, -8, 8) - c.v, -18 * dt, 13 * dt); c.v = clamp(c.v, 0, 36); c.z += c.v * dt; c.x += clamp(G.x + side * 2.1 - c.x, -5 * dt, 5 * dt);
    if (Math.abs(gap) < 6 && G.v < 6 && !G.over) { c.chase = 0; c.done = true; const f = Math.min(300, Math.round(G.cash)); earn(-300); G.challans++; G.held = 2.6; G.v = 0; banner('Caught!', f ? `${rupees(f)} challan. License, RC, insurance, please.` : 'No money? Then stand here and listen.'); Sound.play('bad'); }
    else if (c.chase <= 0) { c.done = true; pop('Lost the police +₹50', '#9ff0b5'); earn(50); }
  } else if (c.done) { c.v = Math.max(0, c.v - 8 * dt); c.z += c.v * dt; c.x += (-8.7 - c.x) * dt; }
  if (c.z < G.z - 60) { scene.remove(c.o); G.cop = null; G.nextCop = G.z + rand(500, 850); }
}

// ---------- Fighting ----------
const REACH = 1.9;
function strike(type) {
  const arm = type === 'punch' ? G.arm : null, reach = REACH + (arm ? .6 : 0);
  if (G.atk > 0 || G.crash > 0) return; G.atk = type === 'punch' ? .36 : .55; G.atkType = arm || type; G.atkLen = G.atk; let best = null, bd = 9;
  for (const r of G.rivals) { if (r.down > 0) continue; const dx = Math.abs(r.x - G.x) - r.h[0] - SIZE[G.kind][0], dz = Math.abs(r.z - G.z); if (dx < reach && dz < 3.4 && dx + dz * .3 < bd) { best = r; bd = dx + dz * .3; } }
  let civ = null; if (!best) for (const e of G.things) if (e.s && !e.on && !e.cow && !e.solid && e.s[2] < 2 && Math.abs(Math.abs(e.x - G.x) - e.s[0] - SIZE[G.kind][0]) < 1.3 && Math.abs(e.z - G.z) < 2.6) { civ = e; break; }
  const t = best || civ; G.atkSide = t ? Math.sign(t.x - G.x) || 1 : G.lean < -.2 ? -1 : 1; Sound.play('swing');
  if (best) { const dmg = cheat.BENKI ? 999 : G.R.power * (type === 'punch' ? arm ? ARMS[arm][1] : 1 : .75);
    if (arm && --G.armN <= 0) { pop(ARMS[arm][0] + ' broke', '#fff'); G.arm = null; }
    if (type === 'punch' && best.atk > 0 && best.arm) { G.arm = best.arm; G.armN = 7; best.arm = null; pop(`You grabbed the ${ARMS[G.arm][0].toLowerCase()}!`, '#9ff0b5'); Sound.play('coin'); }
    best.hp -= dmg; best.vx += G.atkSide * (type === 'kick' ? 11 : 4.5); best.v *= type === 'kick' ? .82 : .95; best.cd = Math.max(best.cd, .7); best.atk = 0; Sound.play('hit'); G.shake = .25; puff((best.x + G.x) / 2, 1.3, G.z, '#fff', 8, 4, .1); if (best.hp <= 0) knock(best, true); }
  else if (civ && type === 'kick') { civ.tx = clamp(civ.x + G.atkSide * 2.6, -7.2, 0); Sound.play('hit'); }
}
function knock(r, mine) { r.down = G.mode === 'race' ? 3.4 : 99; r.fall = 0; r.fs = Math.sign(r.x - G.x) || 1; Sound.play(mine ? 'ko' : 'crash'); puff(r.x, 1, r.z, '#ffb03a', 18, 6, .14, 5); if (mine) { G.ko++; const b = G.mode === 'race' ? 150 : 200; earn(b); G.boost = Math.min(100, G.boost + 30); pop(`${r.name} is down! +${rupees(b)}`, '#ffc916'); if (G.mode === 'shift') G.time += 5; } }
function stepRivals(dt) {
  if (G.mode === 'shift' && G.z > G.nextRival && G.rivals.length < 2) { G.nextRival = G.z + rand(650, 950); const r = pick(RIVALS); if (!G.rivals.some(q => q.name === r[0])) { addRival(r, G.x > -3 ? -6 : -1.5, G.z - 26); G.rivals.at(-1).v = G.v + 6; pop(`${r[0]} wants your fare`, '#ff8a75'); } }
  for (const r of [...G.rivals]) {
    r.cd -= dt; r.bar.scale.x = Math.max(.001, r.hp / 75);
    if (r.down > 0) { r.down -= dt; r.fall = Math.min(1, r.fall + dt * 3); r.v = Math.max(0, r.v - 13 * dt); r.z += r.v * dt; r.x = clamp(r.x + r.fs * dt * 2, -9.5, 9.5); if (r.down <= 0) { r.hp = 55; r.fall = 0; r.x = clamp(r.x, -6, 6); } if (G.mode === 'shift' && r.z < G.z - 45) { scene.remove(r.o); G.rivals.splice(G.rivals.indexOf(r), 1); } continue; }
    if (G.mode === 'race' && r.z > RACE_LEN) { r.done = r.done || ++G.finished; r.v += (14 - r.v) * dt; r.z += r.v * dt; continue; }
    const gap = G.z - r.z, near = Math.abs(gap) < 9; let want;
    if (G.mode === 'race') want = r.pace * (G.top / 31) + clamp(gap * .035, -4.5, 6); else want = G.v + clamp(gap * .8, -7, 9); if (near && G.mode === 'race' && r.cd < 0) want = G.v + clamp(gap * .9, -5, 5);
    if (G.mode === 'shift' && G.v < 5) want = Math.max(want, 9);
    // Steer: pick the clearest line, or close in for a hit.
    const side = Math.sign(r.x - G.x) || 1; let tx = r.tx; if (near && r.cd < .6 && G.crash <= 0) tx = clamp(G.x + side * (SIZE[G.kind][0] + r.h[0] + .75), -7.4, 7.4);
    let block = null; for (const e of G.things) if (e.s) { const d = e.z - r.z - e.s[1] - r.h[1]; if (d > -3 && d < 26 && Math.abs(e.x - tx) < e.s[0] + r.h[0] + .3 && (!block || d < block.d)) block = { e, d }; }
    if (block) { let bs = -1; for (const c of [-7, -4, -.4, 3.4]) { let free = 40; for (const e of G.things) if (e.s && Math.abs(e.x - c) < e.s[0] + r.h[0] + .35) { const d = e.z - r.z - e.s[1] - r.h[1]; if (d > -3) free = Math.min(free, d + (e.on ? -8 : 0)); } const sc = free - Math.abs(c - r.x) * 2.2 - (c > 0 ? 6 : 0); if (sc > bs) { bs = sc; r.tx = tx = c; } } if (block.d < 7 && Math.abs(block.e.x - r.x) < block.e.s[0] + r.h[0]) want = Math.min(want, Math.max(3, block.e.v)); }
    r.v += clamp(want - r.v, -16 * dt, 10.5 * dt); r.vx += (clamp((tx - r.x) * 2.4, -7.5, 7.5) - r.vx) * Math.min(1, dt * 5); r.x = clamp(r.x + r.vx * dt, -9.3, 9.3); r.z += r.v * dt;
    for (const e of G.things) if (e.s && !e.spin && Math.abs(e.x - r.x) < e.s[0] + r.h[0] - .1 && Math.abs(e.z - r.z) < e.s[1] + r.h[1] - .2) { if (Math.abs(r.vx) > 5.5 && r.hp < 62) { knock(r, Math.abs(gap) < 12); break; } r.v = Math.min(r.v, Math.max(4, e.v)); r.x += Math.sign(r.x - e.x) * 5 * dt; }
    // Bodies push each other.
    const ox = r.h[0] + SIZE[G.kind][0] + .06 - Math.abs(r.x - G.x); if (r.down <= 0 && ox > 0 && Math.abs(gap) < r.h[1] + SIZE[G.kind][1] && G.crash <= 0) { const m = SIZE[G.kind][2], a = r.h[2]; r.x += side * ox * m / (m + a); G.x -= side * ox * a / (m + a); if (G.kind === 'car' && Math.abs(G.vx) > 4 && G.hitCd <= 0) { G.hitCd = .5; r.hp -= 18; r.vx += side * 6; Sound.play('hit'); pop('Rammed!', '#ffc916'); if (r.hp <= 0) knock(r, true); } }
    if (r.atk > 0) { r.atk -= dt; if (r.atk <= .16 && !r.landed) { r.landed = true; if (Math.abs(gap) < 3 && Math.abs(r.x - G.x) - r.h[0] - SIZE[G.kind][0] < 1.6 && G.crash <= 0 && G.safe <= 0) { hurt(r.arm ? 10 : 7); if (Math.random() < .5) pop(`${r.name.split(' ').pop()}: ${pick(SAY)}`, '#ffe9b0'); G.vx -= r.side * -6; G.shake = .4; Sound.play('hit'); } else Sound.play('swing'); } }
    else if (r.down <= 0 && r.cd < 0 && Math.abs(gap) < 2.6 && Math.abs(r.x - G.x) - r.h[0] - SIZE[G.kind][0] < 1.4) { r.atk = .62; r.landed = false; r.side = Math.sign(G.x - r.x) || 1; r.cd = rand(1.8, 3.4); }
  }
}

// ---------- Screens and feedback ----------
let popN = 0;
function pop(t, c) { const d = document.createElement('div'); d.textContent = t; d.style.color = c; d.style.left = 50 + (popN % 3 - 1) * 4 + '%'; d.style.top = 41 + popN++ % 3 * 5 + '%'; $('pops').append(d); while ($('pops').childElementCount > 4) $('pops').firstChild.remove(); setTimeout(() => d.remove(), 1000); }
let banT; function banner(a, b = '', ms = 2300) { const e = $('banner'); e.children[0].textContent = a; e.children[1].textContent = b; e.classList.add('on'); clearTimeout(banT); banT = setTimeout(() => e.classList.remove('on'), ms); }
function sheet(title, html, btns) { $('sheetTitle').textContent = title; $('sheetBody').innerHTML = html; $('sheetBtns').replaceChildren(...btns.map(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { $('sheet').hidden = true; f(); }; return b; })); $('sheet').hidden = false; $('sheetBtns').firstChild.focus(); }
const HOW = `<dl>${touch ? '<dt>Drive</dt><dd>The throttle is automatic. Steer with the arrows, and hold Brake to stop.</dd>' : '<dt>Drive</dt><dd>Arrow keys or W A S D</dd><dt>Horn</dt><dd>Space. Traffic ahead moves over.</dd><dt>Punch, kick</dt><dd>J and K, when a rival is beside you</dd><dt>Boost</dt><dd>Shift</dd><dt>Pause, sound</dt><dd>P and M</dd><dt>Cheats</dt><dd>Keys 1 to 6 while driving</dd>'}<dt>Fares</dt><dd>Stop inside the yellow box in the left lane to pick up. Stop in the white one to drop.</dd><dt>Boost fuel</dt><dd>Near misses and filter coffee</dd><dt>Weapons</dt><dd>Punch a rival as they swing to grab what they hold</dd><dt>Police</dt><dd>Crash or jump a red near a constable and they chase. Keep moving.</dd><dt>Repairs</dt><dd>Glasses of chai on the road</dd></dl>`;
function pause() { if (state !== 'play') return; state = 'pause'; Sound.horn(G.kind, false); sheet('Paused', HOW, [['Keep driving', () => { state = 'play'; }], ['Start again', begin], ['Garage', menu]]); }
function finish(why) {
  if (!G || G.over) return; G.over = why; G.endT = 1.7; Object.keys(keys).forEach(k => keys[k] = false); Sound.horn(G.kind, false);
  if (why === 'wreck') { wipeout(1); G.crash = 9; banner('Wrecked', 'The mechanic is shaking his head.'); } else if (why === 'time') { banner('Shift over', ''); Sound.play('whistle'); } else { G.place = 1 + G.rivals.filter(r => r.done || r.z > G.z).length; banner(NTH[G.place - 1], mmss(G.lap)); Sound.play(G.place < 5 ? 'fare' : 'bad'); }
}
const mmss = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
function results() {
  state = 'over'; const race = G.mode === 'race'; let cash = Math.round(G.cash), prize = 0; if (race && G.over === 'line') { prize = PRIZE[G.place - 1]; cash += prize; if (G.place === 1) save.wins[raceArea] = true; const k = save.times[raceArea]; G.record = !G.cheated && (!k || G.lap < k); if (G.record) save.times[raceArea] = G.lap; }
  const best = !race && !G.cheated && cash > save.best; if (best) save.best = cash; save.cash += cash; store();
  const rows = race ? [['Finished', G.over === 'line' ? G.place + ' of 12' : 'Did not finish'], ['Time', G.over === 'line' ? mmss(G.lap) : 'None'], ['Best time here', save.times[raceArea] ? mmss(save.times[raceArea]) : 'None yet'], ['Prize', rupees(prize)]] : [['Fares delivered', G.fares], ['Average rating', G.fares ? (G.stars / G.fares).toFixed(1) + ' of 5' : 'None yet'], ['Distance', (G.z / 1000).toFixed(1) + ' km'], ['Challans', G.challans]];
  rows.push(['Rivals knocked out', G.ko], ['Near misses', G.near], ['Top speed', Math.round(G.topSeen * 2.6) + ' km/h']); if (G.cheated) rows.push(['Cheats used', 'Best not saved']); if (!race) rows.push(['Best shift', rupees(save.best)]);
  sheet(G.over === 'wreck' ? 'Wrecked' : race ? (G.place === 1 ? 'You won the race' : G.record && G.over === 'line' ? 'Your best time here' : 'Race finished') : best ? 'Your best shift yet' : 'Shift over', `<span class="big">${rupees(cash)}</span><dl class="res">${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>`, [['Drive again', begin], ['Garage', menu]]);
}
function menu() { hidePlayer(); state = 'menu'; world.stage = [.62, .5, .5]; world.reset(); world.areaFor = z => ((Math.floor(z / AREA_LEN) % 6) + 6) % 6; P.z = 75; $('hud').hidden = true; $('menu').hidden = false; show(); drawMenu(); drawCheats(); }
function show() { if (showcase) scene.remove(showcase); showcase = withShadow(fighter(save.ride, playerSkin[save.ride], true), save.ride); scene.add(showcase); }
function drawMenu() {
  const R = RIDES[save.ride], u = save.up[save.ride];
  $('rides').innerHTML = Object.entries(RIDES).map(([k, r]) => `<button type="button" role="radio" aria-checked="${k === save.ride}" data-ride="${k}"><b>${r.name}</b><span>${r.line}</span></button>`).join('');
  $('modes').innerHTML = [['shift', 'Cab shift', 'Fares against the clock'], ['race', 'Rival race', 'Punch your way to first']].map(m => `<button type="button" role="radio" aria-checked="${m[0] === mode}" data-mode="${m[0]}"><b>${m[1]}</b><span>${m[2]}</span></button>`).join('');
  $('spec').innerHTML = PARTS.map(([n, w], i) => `<div><span>${n}<em>, ${w}</em></span><i><u style="width:${Math.min(100, (R.stat[i] * .8 + u[i] * .066) * 100)}%"></u></i><button type="button" data-up="${i}" ${u[i] > 2 || save.cash < COST[u[i]] ? 'disabled' : ''}>${u[i] > 2 ? 'Maxed' : 'Upgrade ' + rupees(COST[u[i]])}</button></div>`).join('');
  $('areas').hidden = mode !== 'race'; $('areas').innerHTML = AREAS.map((a, i) => `<button type="button" role="radio" aria-checked="${i === raceArea}" data-area="${i}">${a.name}${save.times[i] ? ' ' + mmss(save.times[i]) : ''}${save.wins[i] ? ', won' : ''}</button>`).join('');
  $('go').textContent = mode === 'shift' ? 'Start the shift' : 'Start the race'; $('wallet').textContent = rupees(save.cash); $('soundBtn').textContent = save.mute ? 'Sound off' : 'Sound on';
}
$('garage').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; Sound.start(); Sound.mute(save.mute);
  if (d.ride) { save.ride = d.ride; show(); Sound.play('door'); } else if (d.mode) mode = d.mode; else if (d.area) raceArea = +d.area;
  else if (d.up) { const u = save.up[save.ride], c = COST[u[d.up]]; if (save.cash >= c) { save.cash -= c; u[d.up]++; Sound.play('fare'); } }
  else if (b.id === 'soundBtn') toggleSound(); else if (b.id === 'howBtn') return sheet('How to play', HOW, [['Got it', () => {}]]);
  else if (b.id === 'go') { if (!save.seen) { save.seen = true; store(); return sheet('How to play', HOW, [['Drive', begin]]); } return begin(); }
  store(); drawMenu();
});
function toggleSound() { save.mute = !save.mute; Sound.mute(save.mute); store(); $('soundBtn').textContent = save.mute ? 'Sound off' : 'Sound on'; }
$('pauseBtn').onclick = pause;
// Help panel while driving: keys and cheats, folded away with Tab or a tap.
let aidOpen = save.aid ?? !(touch && innerHeight < 480);
function drawAid() { $('aid').classList.toggle('shut', !aidOpen); $('aidBtn').setAttribute('aria-expanded', aidOpen); $('aidBtn').firstChild.textContent = aidOpen ? (touch ? 'Hide cheats' : 'Hide') : touch ? 'Cheats' : 'Keys and cheats'; }
function flipAid() { aidOpen = save.aid = !aidOpen; store(); drawAid(); }
$('aidBtn').onclick = e => { flipAid(); e.currentTarget.blur(); }; drawAid();
$('aidCheats').addEventListener('click', e => { const b = e.target.closest('[data-cheat]'); if (b) useCheat(b.dataset.cheat); });
$('cheats').addEventListener('click', e => { const b = e.target.closest('[data-cheat]'); if (b) useCheat(b.dataset.cheat); });
const KEY = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'horn', KeyH: 'horn', KeyJ: 'punch', KeyZ: 'punch', KeyK: 'kick', KeyX: 'kick', KeyC: 'horn', ShiftLeft: 'boost', ShiftRight: 'boost' };
addEventListener('keydown', e => { if (state === 'play') { if (KEY[e.code]) { keys[KEY[e.code]] = true; e.preventDefault(); } else if (e.code === 'KeyP' || e.code === 'Escape') pause(); else if (e.code === 'Tab') { e.preventDefault(); if (!e.repeat) flipAid(); } else if (/^(Digit|Numpad)[1-6]$/.test(e.code) && !e.repeat) useCheat(CHEATS[e.code.slice(-1) - 1][0]); } if (e.code === 'KeyM' && state === 'play') toggleSound();
  if (state !== 'play' && /^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey) { typed = (typed + e.key.toUpperCase()).slice(-8); const c = CHEATS.find(q => typed.endsWith(q[0])); if (c) { typed = ''; useCheat(c[0]); if (state === 'pause') $('sheetTitle').textContent = `${c[0]} ${c[0] === 'CHILLRE' ? 'added' : cheat[c[0]] ? 'on' : 'off'}`; } } });
addEventListener('keyup', e => { if (KEY[e.code]) keys[KEY[e.code]] = false; });
addEventListener('blur', () => { Object.keys(keys).forEach(k => keys[k] = false); pause(); }); document.addEventListener('visibilitychange', () => document.hidden && pause());
document.querySelectorAll('#touch button').forEach(b => { const set = v => e => { e.preventDefault(); keys[b.dataset.k] = v; b.classList.toggle('on', v); }; b.addEventListener('pointerdown', set(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, set(false)); b.addEventListener('contextmenu', e => e.preventDefault()); });

function hud() {
  $('cash').textContent = rupees(G.cash); $('speed').firstChild.textContent = Math.round(Math.abs(G.v) * 2.6); $('hp').style.width = G.hp / G.maxHp * 100 + '%'; $('hp').className = G.hp < G.maxHp * .3 ? 'low' : ''; $('nitro').style.width = G.boost + '%';
  $('combo').textContent = G.combo > 1 ? `${G.combo} near misses in a row` : ''; $('hurt').style.opacity = clamp(G.flash || 0, 0, .6);
  const g = $('goal');
  if (G.mode === 'shift') {
    const t = Math.ceil(Math.max(0, G.time)); if (t < 10 && t !== G.lastT) Sound.play('tick'); G.lastT = t; $('time').textContent = t; $('clock').className = t < 10 ? 'low' : '';
    const F = G.fare, d = F.z - G.z, zoneNear = d < 60; g.className = zoneNear ? 'act' : G.stage === 'ride' ? 'drop' : ''; $('goalDist').textContent = Math.max(0, Math.round(d)) + ' m';
    $('goalText').textContent = zoneNear ? (Math.abs(d) < 13 && G.x > -2.2 ? 'Move to the left lane' : 'Brake, stop in the box') : G.stage === 'seek' ? 'to your passenger' : 'to ' + F.to;
    if (G.stage === 'ride') { const q = clamp(1 - F.t / F.limit, 0, 1); $('patience').style.width = q * 100 + '%'; $('card').className = q < .25 ? 'angry' : ''; }
  } else { const n = 1 + G.rivals.filter(r => r.z > G.z).length; $('time').textContent = n + '/12'; $('clock').className = ''; g.className = ''; $('goalDist').textContent = Math.max(0, Math.round(RACE_LEN - G.z)) + ' m'; $('goalText').textContent = 'to the finish'; const q = clamp(G.z / RACE_LEN * 100, 0, 100); g.style.background = `linear-gradient(90deg,#ffc916 ${q}%,#fff6e0 ${q}%)`; }
  $('hand').textContent = G.arm ? `${ARMS[G.arm][0]}, ${G.armN} hits left` : 'Bare hands'; if (G.mode === 'shift') g.style.background = '';
}
const place = (o, x, z, y = 0) => { o.position.set(x, y, -(z - G.z)); };
function pose(o, a) { const { tilt, limbs } = o.userData; tilt.rotation.set(a.pitch || 0, a.yaw || 0, a.roll || 0); for (const k in limbs) { const on = a.type === k; limbs[k].visible = on; if (on) { limbs[k].scale.set(a.side * Math.max(.1, a.ext), 1, 1); limbs[k].position.x = a.side * a.w * .6; } } }
function draw(dt) {
  const spin = G.crash > 0 && !G.over ? G.crash / 1.5 : G.over === 'wreck' ? .35 : 0; place(G.o, G.x, G.z, G.y);
  const ext = G.atk > 0 ? Math.sin((1 - G.atk / G.atkLen) * Math.PI) : 0, rl = { auto: .1, bike: -.42, car: .05 }[G.kind];
  pose(G.o, { yaw: -G.lean * .16 + (spin ? (1 - spin) * 6.3 * G.crashSide : 0), roll: G.lean * rl + (spin ? Math.sin(spin * Math.PI) * 1.3 * G.crashSide : 0), pitch: (keys.down ? -.03 : 0) + G.vy * .025 + Math.sin(clock * 31) * .003, type: ext > .02 ? G.atkType : null, side: G.atkSide, ext, w: SIZE[G.kind][0] });
  G.o.visible = !(G.safe > 0 && G.crash <= 0 && G.age > 6 && Math.sin(clock * 34) > .3 && !G.over);
  for (const e of G.things) { place(e.o, e.x, e.z, e.item ? .95 + Math.sin(clock * 3 + e.ph) * .12 : 0); if (e.s) { e.o.rotation.y = e.yaw; if (e.kind === 'auto') e.o.userData.body.rotation.z = Math.sin(clock * 4 + e.ph) * .012; } }
  for (const r of G.rivals) { place(r.o, r.x, r.z); const x = r.atk > 0 ? Math.sin(clamp(1 - r.atk / .62, 0, 1) * Math.PI) : 0; pose(r.o, { yaw: -r.vx * .025 + r.down * (r.down > 0 && r.down < 90 ? 1 : 0), roll: (r.down > 0 ? r.fall * 1.4 * r.fs * -1 : 0) + r.vx * (r.kind === 'bike' ? -.05 : .012), type: x > .02 ? r.arm || 'punch' : null, side: r.side, ext: x, w: r.h[0] }); r.tag.scale.setScalar(clamp((r.z - G.z + 7) / 17, .3, 1.5)); r.tag.visible = r.down <= 0 && Math.abs(r.z - G.z) < 60; }
  if (G.arch) place(G.arch, 0, RACE_LEN); if (G.cop) { place(G.cop.o, G.cop.x, G.cop.z); G.cop.o.rotation.y = G.cop.chase > 0 || G.cop.v > 1 ? 0 : -.5; }
  if (G.mode === 'shift') { const F = G.fare, c = G.stage === 'seek' ? '#ffc916' : '#ffffff'; zone.visible = F.z - G.z < 320; place(zone, 0, F.z); zone.userData.mats.forEach(m => m.color.set(c)); const w = folkMesh[F.i]; if (G.stage === 'seek') { place(w, -9.7, F.z); w.rotation.y = Math.PI + .7 + Math.sin(clock * 5) * .12; w.position.y = Math.abs(Math.sin(clock * 5)) * .1; } }
  headBeam.visible = world.mix && world.mix.n > .3; headBeam.position.set(G.x, 0, 0); headBeam.rotation.y = -G.lean * .1; beamMat.opacity = (world.mix ? world.mix.n : 0) * .34;
  const tall = camera.aspect < 1, back = (tall ? 8.4 : 6.6) + (G.v / G.top) * .9, sh = calm ? 0 : G.shake * .22;
  P.x += (G.x * .86 - P.x) * Math.min(1, dt * 7); camera.position.set(P.x + rand(-sh, sh), (tall ? 4.2 : 3.3) + rand(-sh, sh), back); camera.lookAt(P.x + (G.x - P.x) * .4, tall ? .9 : 1.3, -9); if (!calm) camera.rotation.z -= G.lean * .014;
  const fov = (tall ? 70 : 60) + (calm ? 0 : clamp(G.v / 38, 0, 1.3) * 13 + (G.wasB ? 5 : 0)); camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix();
}

function step(dt) {
  clock += dt;
  if (state === 'menu') {
    world.update(P.z, dt, clock); const wide = camera.aspect > 1.15;
    if (showcase) { showcase.position.set(wide ? .1 : 0, 0, 0); showcase.rotation.y = Math.PI + .62 + Math.sin(clock * .45) * .75; showcase.userData.tilt.rotation.set(0, 0, Math.sin(clock * 24) * .003); }
    const low = innerHeight < 480;
    camera.position.set(wide ? -.6 : 0, 1.75, low ? 7 : wide ? 5.6 : 8.2); camera.fov = wide ? 52 : 60; camera.lookAt(wide ? .2 : 0, low ? -.7 : wide ? .35 : -2, 0); camera.updateProjectionMatrix(); headBeam.visible = false; return;
  }
  if (state !== 'play' || !G) return;
  G.age += dt; G.flash = Math.max(0, (G.flash || 0) - dt); G.shake = Math.max(0, G.shake - dt * 1.6);
  if (G.count > 0) { const a = Math.ceil(G.count); G.count -= dt; if (Math.ceil(G.count) !== a) { if (G.count > 0) { banner(String(Math.ceil(G.count)), G.mode === 'race' ? 'Fists ready' : 'Meter down', 900); Sound.play('tick'); } else { banner('Go!', '', 700); Sound.play('fare'); G.finished = 0; } } }
  else {
    stepTraffic(dt); if (!G.over) { if (G.held > 0) { G.held -= dt; if (G.held <= 0) G.safe = 2; } else stepPlayer(dt); if (G.mode === 'shift' && !G.over) { G.time -= dt; stepFare(dt); if (G.time <= 0) finish('time'); } else if (!G.over && G.z >= RACE_LEN) finish('line'); } else { G.v = Math.max(0, G.v - 9 * dt); G.z += G.v * dt; G.crash = Math.max(.01, G.crash - dt); G.endT -= dt; }
    stepRivals(dt); stepSignal(dt); stepCop(dt); if (!G.over) G.lap = (G.lap || 0) + dt;
    for (let i = G.things.length - 1; i >= 0; i--) { const e = G.things[i]; if (e.z < G.z - 30 || e.z > G.z + 340) { drop(e.o); G.things.splice(i, 1); } }
    const a = world.areaFor(G.z); if (a !== G.area) { G.area = a; banner(AREAS[a].name, `${AREAS[a].kn}. ${AREAS[a].note}`, 2600); world.preload((a + 1) % 6); }
  }
  world.update(G.z, dt, clock); stepBits(dt, G.z); draw(dt); hud();
  Sound.engine(G.kind, Math.abs(G.v), keys.up || touch ? 1 : 0, !G.over); const h = !!keys.horn && !G.over; if (h !== G.hn) { G.hn = h; Sound.horn(G.kind, h); }
  if (G.over && G.endT <= 0) results();
}
let last = 0, slow = 0, frames = 0;
function loop(t) {
  requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; if (raw > .5) return;
  let left = Math.min(raw, .1); while (left > 0) { const d = Math.min(left, 1 / 50); step(d); left -= d; }
  if (state !== 'play') { Sound.engine('auto', 0, 0, false); } Sound.tick(state === 'play'); paint();
  // Ease off the detail on slower machines.
  if (state === 'play' && ++frames % 60 === 0) { if (slow > 1.5) { if (lens && lens.ao) lens.ao = false; else if (ratio > 1) { ratio = Math.max(1, ratio - .35); resize(); } else if (world.sun.castShadow) world.sun.castShadow = false; else if (ratio > .7) { ratio -= .15; resize(); } } slow = 0; } slow += Math.max(0, raw - .0235);
}
window.BangaloreCabs = { step, keys, get g() { return G; }, get state() { return state; }, begin, set(m, r, a = 0) { mode = m; save.ride = r; raceArea = a; }, world, render: paint, lens, renderer, menu, noLoop: false };

(async () => {
  try { await Promise.race([Promise.all([document.fonts.load('800 40px "Baloo Tamma 2"', 'ಬೆಂಗಳೂರು Cabs'), document.fonts.load('700 30px "Baloo Tamma 2"', 'Cabs')]), new Promise(r => setTimeout(r, 2500))]); } catch {}
  U.photo.value = await new Promise(r => new THREE.TextureLoader().load('img/surface.jpg', r, undefined, () => r(new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1))));
  U.photo.value.wrapS = U.photo.value.wrapT = THREE.RepeatWrapping; U.photo.value.anisotropy = 8; U.photo.value.needsUpdate = true; textJobs.forEach(f => f()); world.makeEnv(renderer);
  for (let i = 0; i < 6; i++) { world.preload(i); $('bar').style.width = (i + 1) * 17 + '%'; await new Promise(r => setTimeout(r, 0)); }
  document.fonts.ready.then(() => textJobs.forEach(f => f())); Sound.on = !save.mute; menu(); $('load').remove(); if (!location.search.includes('manual')) requestAnimationFrame(t => { last = t; loop(t); });
})();
}
