// Model kit: every model is one mesh carrying colour, surface type and night glow per vertex.
THREE.ColorManagement.legacyMode = false;
const U = { bend: { value: new THREE.Vector2() }, night: { value: 0 }, wet: { value: 0 }, time: { value: 0 }, photo: { value: null } };

// Surface types: [roughness, metalness, shader detail]
const SURF = { matte: [.85, 0, 0], paint: [.2, .1, 1], glass: [.06, .35, 2], metal: [.35, .85, 0], rubber: [.9, 0, 0], cloth: [.95, 0, 0], skin: [.6, 0, 0], wall: [.92, 0, 3], paver: [.9, 0, 4], bark: [.95, 0, 5], stone: [.95, 0, 6], canvas: [.7, 0, 0] };
const NOISE = `
  float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;

// Roads curve and climb by bending everything in view space, so game logic stays on a straight strip.
function bendable(mat, kind) {
  mat.onBeforeCompile = s => {
    for (const k in U) s.uniforms['u' + k[0].toUpperCase() + k.slice(1)] = U[k];
    const full = kind === 'model', leaf = kind === 'leaf';
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        uniform vec2 uBend; uniform float uTime;${full ? 'attribute vec3 aGlow, aSurf; varying vec3 vGlow, vSurf, vP;' : ''}`)
      .replace('#include <project_vertex>', `${leaf ? 'transformed.xz += sin(uTime*1.6 + position.yz*.9)*.05;' : ''}
        #include <project_vertex>
        float bd = max(0., -mvPosition.z - 6.);
        mvPosition.xy += uBend * bd * bd;
        gl_Position = projectionMatrix * mvPosition;${full ? 'vGlow = aGlow; vSurf = aSurf; vP = position;' : ''}`);
    if (full) s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight, uWet; uniform sampler2D uPhoto; varying vec3 vGlow, vSurf, vP;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float grain = 0., rise = 0.;
        if (vSurf.z > 2.5) {
          vec3 fn = abs(normalize(cross(dFdx(vP), dFdy(vP)))); vec2 fu = fn.y > .6 ? vP.xz : fn.x > fn.z ? vP.zy : vP.xy;
          vec3 ph = texture2D(uPhoto, fu*.37).rgb, wide = texture2D(uPhoto, fu*.071 + .3).rgb;
          float big = n3(vP*.55), fine = ph.g;
          if (vSurf.z < 3.5) { // plaster: blotches, rain streaks, dirt near the ground
            float streak = n3(vec3(vP.x*2.6, vP.y*.22, vP.z*2.6));
            diffuseColor.rgb *= diffuseColor.rgb*.35 + .75; diffuseColor.rgb *= (.55 + .95*ph.r) * (.7 + .64*wide.g) * (.86 + .28*big); diffuseColor.rgb *= 1. - .42*smoothstep(.5,.85,streak); rise = ph.r*.03 + ph.g*.012;
            float bare = smoothstep(.71,.76,n3(vP*.8)*.7 + wide.r*.42); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27,.25,.225)*(.5+ph.g), bare*.65); // plaster gone, cement showing
            diffuseColor.rgb *= mix(vec3(.62,.56,.5), vec3(1.), smoothstep(0.,1.7,vP.y + big*.6));
          } else if (vSurf.z > 4.5) { // bark and rock
            float bk = texture2D(uPhoto, vSurf.z < 5.5 ? vec2(atan(vP.x*3., vP.z*3.)*.3 + fu.x*.8, vP.y*.45) : fu*.16).b; float v = vSurf.z < 5.5 ? bk : ph.g*.55 + wide.g*.45;
            diffuseColor.rgb *= .2 + 1.6*v; rise = v*.08; if (vSurf.z > 5.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.13,.17,.06), smoothstep(.55,.8,big)*.6);
          } else { // concrete pavers
            vec2 q = vP.xz*vec2(2.2,2.2); q.x += .5*mod(floor(q.y),2.); vec2 e = abs(fract(q)-.5);
            float joint = smoothstep(.44,.49,max(e.x,e.y)); float tone = h3(vec3(floor(q),1.));
            diffuseColor.rgb *= (.6 + .34*tone) * (.35 + 1.3*ph.g) * (1. - .6*joint) * (.62+.5*big) * (.7 + .6*wide.r); rise = ph.g*.012;
          }
          grain = fine - .5;
        }`)
      .replace('#include <normal_fragment_maps>', `if (rise != 0.) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection, fade = 1. - smoothstep(5., 26., vViewPosition.z);
          normal = normalize(abs(det)*normal - sign(det)*fade*(dFdx(rise)*r1 + dFdy(rise)*r2)); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vSurf.x + grain*.2 - uWet*.35*step(2.5,vSurf.z)*step(.5,vP.y*0.+1.), .04, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vGlow * uNight * 2.2 * (vSurf.z > 1.5 && vSurf.z < 2.5 && vP.y > 2.6 ? .12 + 1.1*h3(floor(vP*vec3(.527,.334,.527)+.01))*(.55+.45*fract(vP.y*.334)) : 1.);');
    if (leaf) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * diffuseColor.rgb * .55 * (1. - uNight*.95);').replace('#include <common>', '#include <common>\nuniform float uNight;');
  };
  mat.customProgramCacheKey = () => 'bend' + kind;
  return mat;
}
const MAT = bendable(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, envMapIntensity: .8 }), 'model');

const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const haloMat = bendable(new THREE.MeshBasicMaterial({ map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }), 'halo');

const tmpColor = new THREE.Color();
// Smooth normals across shallow edges and keep sharp ones crisp.
function crease(g, deg = 42) {
  const p = g.attributes.position, n = g.attributes.normal, map = new Map(), lim = Math.cos(deg * Math.PI / 180), F = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) { A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1).sub(A); C.fromBufferAttribute(p, i + 2).sub(A); const f = B.clone().cross(C), l = f.length(); F.push([f.multiplyScalar(1 / (l || 1)), l]); }
  const key = i => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i); (map.get(k) || map.set(k, []).get(k)).push(i / 3 | 0); }
  for (let i = 0; i < p.count; i++) { const me = F[i / 3 | 0][0]; A.set(0, 0, 0); for (const f of map.get(key(i))) if (F[f][0].dot(me) > lim) A.addScaledVector(F[f][0], F[f][1]); if (A.lengthSq() === 0) A.copy(me); A.normalize(); n.setXYZ(i, A.x, A.y, A.z); }
  return g;
}
class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.s = []; this.h = []; this.surf = 'matte'; this.lo = false; } // lo: fewer facets, for crowds and traffic
  add(geo, color, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...(o.at || [0, 0, 0])),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0]))),
      new THREE.Vector3(...(o.scale || [1, 1, 1])));
    g.applyMatrix4(m);
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
    tmpColor.set(color); const { r, g: gg, b } = tmpColor;
    let e = [0, 0, 0];
    if (o.glow) { tmpColor.set(o.glow); e = [tmpColor.r, tmpColor.g, tmpColor.b]; }
    const sf = SURF[o.surf || this.surf];
    for (let i = 0; i < P.length / 3; i++) { this.c.push(r, gg, b); this.g.push(...e); this.s.push(...sf); }
    return this;
  }
  box(w, h, d, x, y, z, color, o = {}) { return this.add(new THREE.BoxGeometry(w, h, d, 1, 1, o.seg || 1), color, { ...o, at: [x, y, z] }); }
  cyl(r1, r2, h, x, y, z, color, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r2, h, this.lo ? Math.min(o.sides || 10, 12) : o.sides || 14), color, { ...o, at: [x, y, z] }); }
  ball(r, x, y, z, color, o = {}) { return this.add(new THREE.SphereGeometry(r, this.lo ? Math.min(o.sides || 8, 8) : o.sides || 14, this.lo ? 5 : o.sides ? 7 : 10), color, { ...o, at: [x, y, z] }); }
  blob(r, x, y, z, color, o = {}) { return this.add(new THREE.IcosahedronGeometry(r, 1), color, { ...o, at: [x, y, z] }); }
  limb(a, b, r, color, o = {}) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const g = this.lo ? r < .05 ? new THREE.CylinderGeometry(r, r, len, 4, 1, true) : new THREE.CapsuleGeometry(r, len, 1, 6) : new THREE.CapsuleGeometry(r, len, 3, 9);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    const m = A.add(B).multiplyScalar(.5);
    return this.add(g, color, { ...o, at: [m.x, m.y, m.z] });
  }
  // Side profile (forward, up) pushed out to a width.
  side(pts, width, color, o = {}) {
    const bv = o.bevel ?? .05, s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: width - bv * 2, bevelEnabled: bv > 0, bevelSize: bv, bevelThickness: bv, bevelSegments: 3 });
    g.translate(0, 0, -(width - bv * 2) / 2); g.rotateY(Math.PI / 2);
    return this.add(crease(g.index ? g.toNonIndexed() : g), color, { ...o, at: o.at || [0, 0, 0] });
  }
  // Skin stretched over cross sections: [z, half width at the bottom, half width at the top, bottom, top, corner radius]
  loft(st, color, o = {}) {
    const smooth = []; // round the plan by sampling a spline through the stations
    const N = this.lo && !o.sharp ? Math.ceil((o.steps || 22) * .6) : o.steps || 22, curve = st[0].map((_, k) => t => { const f = t * (st.length - 1), i = Math.min(st.length - 2, f | 0), u = f - i, a = st[Math.max(0, i - 1)][k], b = st[i][k], c = st[i + 1][k], d = st[Math.min(st.length - 1, i + 2)][k]; return o.sharp ? b + (c - b) * u : .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); });
    for (let i = 0; i <= N; i++) smooth.push(curve.map(f => f(i / N)));
    const ring = ([z, wb, wt, yb, yt, r]) => { const q = [], C = [[wt - r, yt - r, 0], [-(wt - r), yt - r, 1], [-(wb - r), yb + r, 2], [wb - r, yb + r, 3]]; for (const [cx, cy, k] of C) for (let j = 0; j <= 4; j++) { const a = (k + j / 4) * Math.PI / 2; q.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); } return q; };
    const R = smooth.map(ring), M = R[0].length, P = [], tri = (a, b, c) => P.push(...a, ...b, ...c);
    for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < M; j++) { const k = (j + 1) % M; tri(R[i][j], R[i][k], R[i + 1][k]); tri(R[i][j], R[i + 1][k], R[i + 1][j]); }
    for (const [ri, f] of [[0, 1], [R.length - 1, 0]]) { const q = R[ri], c = [0, 1, 2].map(k => q.reduce((s, v) => s + v[k], 0) / M); for (let j = 0; j < M; j++) { const k = (j + 1) % M; f ? tri(c, q[k], q[j]) : tri(c, q[j], q[k]); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    return this.add(crease(g, 50), color, o);
  }
  wheel(r, w, x, z, hub = '#c4c9ce') {
    const s = Math.sign(x) || 1, q = [0, 0, Math.PI / 2];
    this.add(new THREE.TorusGeometry(r - w * .42, w * .46, this.lo ? 5 : 9, this.lo ? 14 : 22), '#141416', { at: [x, r, z], rot: [0, Math.PI / 2, 0], surf: 'rubber' });
    this.cyl(r * .78, r * .78, w * .5, x, r, z, '#1b1c1f', { rot: q, sides: 20, surf: 'rubber' });
    this.cyl(r * .64, r * .64, w * .62, x, r, z, hub, { rot: q, sides: 20, surf: 'metal' });
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; this.box(.03, r * .34, r * .2, x + s * w * .32, r + Math.cos(a) * r * .38, z + Math.sin(a) * r * .38, '#26282b', { rot: [a, 0, 0] }); }
    return this.cyl(r * .16, r * .16, w * .74, x, r, z, '#e6e9ec', { rot: q, sides: 10, surf: 'metal' });
  }
  halo(x, y, z, size, color) { this.h.push([x, y, z, size, color]); return this; }
  geometry() {
    const g = new THREE.BufferGeometry();
    for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c], ['aGlow', this.g], ['aSurf', this.s]])
      g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
    if (this.h.length) { const p = [], u = [], c = []; for (const [x, y, z, s, col] of this.h) { tmpColor.set(col); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { p.push(x + a * s, y + b * s, z); u.push(a / 2 + .5, b / 2 + .5); c.push(tmpColor.r, tmpColor.g, tmpColor.b); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.userData.halo = q; }
    return g;
  }
  mesh() { return meshOf(this.geometry()); }
}
function meshOf(g) {
  const m = new THREE.Mesh(g, MAT); m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
  if (g.userData.halo) { const h = new THREE.Mesh(g.userData.halo, haloMat); h.frustumCulled = false; h.renderOrder = 3; m.add(h); }
  return m;
}

const FONT = '"Baloo Tamma 2","Noto Sans Kannada",sans-serif';
const textJobs = [];
function textPlane(w, h, lines, bg, fg, glow = false) {
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
  const draw = () => {
    const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    const lh = c.height / lines.length;
    lines.forEach((s, i) => { x.font = `800 ${lh * .74}px ${FONT}`; x.fillText(s, 128, lh * (i + .56), 240); });
    t.needsUpdate = true;
  };
  draw(); textJobs.push(draw);
  const M = glow ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), bendable(new M({ map: t, toneMapped: !glow }), 'text'));
  m.frustumCulled = false; return m;
}

function person(b, x, y, z, shirt, o = {}) {
  const skin = o.skin || '#a56a43', pants = o.pants || '#2c3444', seat = o.pose !== 'stand';
  if (seat) {
    for (const s of [-1, 1]) {
      b.limb([x + s * .13, y, z], [x + s * (o.wide || .2), y + .02, z - .42], .09, pants);
      b.limb([x + s * (o.wide || .2), y + .02, z - .42], [x + s * (o.wide || .2), y - .4, z - .36], .075, pants);
      b.limb([x + s * .24, y + .56, z - .02], [x + s * .3, y + .3, z - .3], .065, shirt);
      b.limb([x + s * .3, y + .3, z - .3], [x + s * .26, y + .36, z - .58], .055, skin);
    }
    b.limb([x, y + .08, z + .02], [x, y + .5, z - .06], .2, shirt);
    if (o.helmet) { b.ball(.185, x, y + .88, z - .1, o.helmet, { scale: [.92, 1.05, 1.1], surf: 'paint' }); b.ball(.172, x, y + .88, z - .14, '#15181d', { scale: [.88, .6, 1.08], surf: 'glass' }); }
    else { b.ball(.135, x, y + .86, z - .08, skin, { scale: [.9, 1.12, 1], surf: 'skin' }); b.ball(.146, x, y + .9, z - .055, o.hair || '#17120f', { scale: [.94, 1.02, 1] }); b.limb([x, y + .62, z - .05], [x, y + .74, z - .07], .055, skin); }
  } else {
    const g = o.gait ?? .1, at = [x, y, z], cloth = { surf: 'cloth', at, steps: 7 };
    if (o.saree) {
      b.loft([[-.2, .1, .1, .06, .9, .05], [-.13, .24, .15, .03, .98, .07], [0, .28, .18, .03, 1.0, .08], [.13, .24, .16, .03, .98, .07], [.2, .1, .1, .06, .9, .05]], o.saree, cloth);
      for (let i = -2; i <= 2; i++) b.limb([x + i * .045, y + .06, z - .2], [x + i * .028, y + .9, z - .13], .024, o.saree); // pleats
      b.limb([x - .15, y + .98, z - .1], [x + .13, y + 1.42, z - .09], .05, o.trim || '#d8a93a'); b.limb([x + .13, y + 1.42, z + .02], [x + .1, y + .72, z + .15], .06, o.saree);
    } else for (const s of [-1, 1]) {
      const kz = z - .03 + s * g * .5, fz = z + s * g;
      b.limb([x + s * .085, y + .84, z], [x + s * .09, y + .46, kz], .078, pants); b.limb([x + s * .09, y + .46, kz], [x + s * .092, y + .1, fz], .056, pants);
      b.box(.09, .07, .24, x + s * .095, y + .035, fz - .05, o.shoes || '#1d1a18');
    }
    if (o.kurta) b.loft([[-.14, .17, .15, .52, 1.0, .05], [0, .21, .17, .5, 1.02, .07], [.13, .17, .15, .52, 1.0, .05]], shirt, cloth);
    b.loft([[-.12, .11, .13, .88, 1.36, .05], [-.06, .16, .19, .86, 1.44, .07], [.04, .165, .2, .86, 1.46, .07], [.11, .12, .15, .88, 1.4, .05]], shirt, cloth); // chest and shoulders
    for (const s of [-1, 1]) {
      const sh = [x + s * .2, y + 1.38, z], sw = -s * g * .8;
      if (s < 0 && (o.wave || o.phone)) { const e = o.wave ? [x - .4, y + 1.62, z] : [x - .27, y + 1.12, z - .1], h = o.wave ? [x - .33, y + 1.95, z] : [x - .15, y + 1.3, z - .3]; b.limb(sh, e, .052, shirt); b.limb(e, h, .037, skin); b.ball(.045, ...h, skin, { surf: 'skin', sides: 6 }); if (o.phone) b.box(.07, .14, .012, h[0], h[1] + .06, h[2], '#101216', { glow: '#7fa0c8' }); }
      else { const e = [x + s * .25, y + 1.1, z + sw * .5], h = [x + s * .25, y + .86, z + sw - .07]; b.limb(sh, e, .052, shirt); b.limb(e, h, .037, skin); b.ball(.045, h[0], h[1] - .04, h[2], skin, { surf: 'skin', sides: 6 }); }
    }
    const S = { surf: 'skin' }, hair = o.hair || '#17120f'; b.limb([x, y + 1.42, z], [x, y + 1.56, z - .01], .048, skin, S);
    b.ball(.103, x, y + 1.65, z - .015, skin, { scale: [.84, 1.2, .98], ...S }); b.ball(.02, x, y + 1.64, z - .122, skin, { sides: 5, ...S }); b.ball(.112, x, y + 1.69, z + .018, hair, { scale: [.88, 1.06, .98] });
    if (o.saree) { b.ball(.055, x, y + 1.62, z + .13, hair, { sides: 7 }); b.ball(.04, x, y + 1.67, z + .15, '#fbf6e6', { sides: 6 }); }
    if (o.bag) { b.loft([[.12, .13, .11, .98, 1.4, .04], [.27, .14, .12, .96, 1.38, .05]], o.bag, { at, steps: 3, surf: 'cloth' }); }
  }
}

const GLASS = '#27404d', LAMP = '#fff4cf', TAIL = '#c9201c';
const RED = '#ff2a1c', DARK = '#17181b';
function tail(b, x, y, z, w, h) { b.box(w, h, .05, x, y, z, TAIL, { glow: RED, surf: 'glass' }); b.halo(x, y, z + .06, .55, '#ff3020'); }
function head(b, x, y, z, r) { b.ball(r, x, y, z, '#f4f1e4', { glow: LAMP, surf: 'glass', scale: [1, 1, .5] }); b.halo(x, y, z - r, 1.1, '#ffe6b0'); }
const MAKE = {
  auto(b, c = {}) {
    const green = c.body || '#0b7a42', top = c.top || '#f5b90c', P = { surf: 'paint' };
    // Tub, open cab floor and rounded nose
    b.loft([[1.34, .6, .58, .42, .9, .08], [1.28, .7, .7, .3, 1.0, .1], [.6, .71, .71, .28, 1.0, .08], [.3, .71, .71, .28, 1.0, .08]], green, { ...P, steps: 14 });
    b.box(1.36, .14, 1.3, 0, .36, -.1, '#25282b');
    b.loft([[-.62, .7, .68, .3, 1.02, .1], [-.86, .68, .66, .3, 1.04, .14], [-1.1, .58, .52, .32, 1.0, .2], [-1.28, .4, .34, .4, .88, .2], [-1.36, .22, .18, .5, .76, .12]], green, { ...P, steps: 18 });
    for (const s of [-1, 1]) { b.box(.05, .2, 1.05, s * .69, .42, -.12, green, P); b.box(.03, .05, 1.9, s * .715, .56, .35, '#d9dde0', { surf: 'metal' }); }
    // Canvas hood with ribs
    b.side([[-1.33, .98], [-1.31, 1.42], [-1.26, 1.62], [-1.15, 1.77], [-.95, 1.86], [-.3, 1.91], [.4, 1.91], [.75, 1.85], [.95, 1.74], [.9, 1.67], [.72, 1.77], [.4, 1.83], [-.3, 1.83], [-.92, 1.77], [-1.08, 1.7], [-1.17, 1.58], [-1.21, 1.4], [-1.22, .98]], 1.46, top, { bevel: .035, surf: 'canvas' });
    for (const z of [-.42, .12, .66]) b.box(1.47, .03, .05, 0, 1.925, z, top, { surf: 'canvas' });
    for (const s of [-1, 1]) b.box(.03, .16, 1.75, s * .715, 1.76, .05, top, { surf: 'canvas' });
    b.box(1.02, .4, .03, 0, 1.45, 1.35, '#4a3c0c'); b.box(.94, .33, .035, 0, 1.45, 1.36, GLASS, { surf: 'glass' });
    // Windscreen and frame
    b.box(1.22, .62, .02, 0, 1.36, -1.0, '#9fc4cc', { rot: [.24, 0, 0], surf: 'glass' }); b.box(1.3, .05, .05, 0, 1.05, -1.07, DARK); b.limb([.12, 1.1, -1.08], [-.32, 1.42, -1.01], .012, DARK);
    for (const s of [-1, 1]) {
      b.limb([s * .67, 1.02, -1.09], [s * .67, 1.76, -.88], .03, DARK, { surf: 'metal' });
      b.limb([s * .69, .95, .34], [s * .69, 1.8, .34], .025, DARK, { surf: 'metal' });
      b.box(.26, .2, .04, s * .54, .78, 1.355, '#d7dbde', { surf: 'metal' }); tail(b, s * .57, .78, 1.38, .14, .16); b.box(.08, .16, .05, s * .46, .78, 1.38, '#ff9a1f', { glow: '#7a3a00', surf: 'glass' });
      b.wheel(.27, .17, s * .57, .88);
      b.limb([s * .68, 1.2, -1.02], [s * .86, 1.3, -1.0], .014, DARK); b.box(.03, .18, .13, s * .87, 1.3, -.98, DARK); b.box(.012, .15, .1, s * .868, 1.3, -.955, '#c8d6dc', { surf: 'glass' });
      b.box(.28, .24, .02, s * .5, .27, 1.33, DARK, { surf: 'rubber' });
    }
    b.wheel(.27, .17, 0, -1.0); b.add(new THREE.TorusGeometry(.33, .05, 6, 14, Math.PI), green, { at: [0, .28, -1.0], rot: [0, Math.PI / 2, 0], surf: 'paint' });
    b.cyl(.03, .03, 1.34, 0, .4, 1.42, '#c9cdd1', { rot: [0, 0, Math.PI / 2], surf: 'metal' }); b.box(1.4, .1, .04, 0, .96, 1.345, DARK);
    head(b, 0, .78, -1.34, .13); b.add(new THREE.TorusGeometry(.135, .02, 6, 20), '#d9dde0', { at: [0, .78, -1.36], surf: 'metal' });
    b.limb([-.3, 1.08, -.72], [.3, 1.08, -.72], .025, DARK); b.limb([0, .6, -.85], [0, 1.08, -.72], .03, DARK);
    b.box(1.24, .16, .5, 0, .74, .58, '#4a2018', { surf: 'cloth' }); b.box(1.24, .5, .14, 0, 1.06, .86, '#4a2018', { surf: 'cloth' }); b.box(.5, .14, .4, 0, .64, -.1, '#4a2018', { surf: 'cloth' });
    person(b, 0, .72, -.12, c.shirt || '#a98a4a', { hair: c.hair });
    if (c.garland !== false) for (let i = -4; i <= 4; i++) b.ball(.045, i * .13, 1.7 - Math.cos(i * .39) * .12, -.95, i % 2 ? '#ff7a00' : '#ffd21f', { sides: 7 });
  },
  car(b, c = {}) {
    const body = c.body || '#eeece4', P = { surf: 'paint' };
    b.loft([[-2.06, .62, .6, .4, .66, .1], [-1.96, .78, .74, .32, .78, .14], [-1.6, .85, .8, .27, .87, .16], [-.9, .87, .83, .25, .96, .13], [.2, .88, .84, .25, .99, .12], [1.3, .87, .83, .26, 1.01, .13], [1.85, .82, .77, .3, .98, .15], [2.06, .7, .66, .4, .88, .12]], body, { ...P, steps: 34 });
    b.loft([[-1.06, .74, .72, .9, .97, .03], [-.72, .77, .68, .9, 1.22, .09], [-.3, .78, .62, .9, 1.45, .14], [.35, .78, .61, .9, 1.49, .15], [.95, .77, .62, .9, 1.42, .14], [1.45, .74, .68, .9, 1.16, .09], [1.72, .72, .7, .9, .99, .04]], GLASS, { surf: 'glass', steps: 30 });
    b.loft([[-.36, .5, .46, 1.4, 1.46, .025], [.0, .6, .54, 1.43, 1.52, .035], [.4, .6, .54, 1.44, 1.525, .035], [.95, .56, .5, 1.38, 1.46, .03]], body, { ...P, steps: 14 });
    if (c.stripe) for (const s of [-1, 1]) b.box(.02, .12, 2.9, s * .872, .66, .1, c.stripe, P);
    for (const s of [-1, 1]) {
      b.limb([s * .72, 1.0, -1.0], [s * .58, 1.44, -.32], .035, body, P); b.limb([s * .58, 1.44, .92], [s * .71, 1.02, 1.62], .045, body, P); b.box(.05, .5, .08, s * .69, 1.2, .28, DARK, { rot: [0, 0, s * .3] });
      b.box(.012, .5, .015, s * .878, .68, .28, '#55585c'); b.box(.012, .5, .015, s * .876, .68, -.72, '#55585c'); b.box(.03, .03, .16, s * .885, .82, .02, '#c9cdd1', { surf: 'metal' }); b.box(.03, .03, .16, s * .885, .82, 1.0, '#c9cdd1', { surf: 'metal' });
      tail(b, s * .6, .78, 2.03, .3, .17); b.box(.1, .15, .05, s * .42, .78, 2.05, '#ff9a1f', { surf: 'glass' }); head(b, s * .56, .64, -1.98, .13);
      for (const z of [1.28, -1.28]) { b.cyl(.39, .39, .06, s * .85, .34, z, '#0e0f10', { rot: [0, 0, Math.PI / 2], sides: 22, surf: 'rubber' }); b.wheel(.32, .2, s * .82, z); }
      b.loft([[-.86, .06, .06, .96, 1.06, .03], [-.74, .09, .09, .93, 1.1, .04]], body, { ...P, at: [s * .96, 0, 0], steps: 4 });
    }
    b.box(1.3, .12, .08, 0, .42, 2.06, '#1d1f22'); b.box(1.5, .13, .08, 0, .4, -2.03, '#1d1f22'); b.box(.7, .1, .05, 0, .6, -2.07, '#1d1f22'); b.box(.44, .03, .03, 0, .9, 2.02, '#c9cdd1', { surf: 'metal' });
  },
  bike(b, c = {}) {
    const body = c.body || '#b8241d', M = { surf: 'metal' };
    for (const z of [-.68, .68]) {
      b.add(new THREE.TorusGeometry(.27, .07, b.lo ? 5 : 9, b.lo ? 14 : 26), '#141416', { at: [0, .34, z], rot: [0, Math.PI / 2, 0], surf: 'rubber' }); b.add(new THREE.TorusGeometry(.2, .02, b.lo ? 3 : 6, b.lo ? 12 : 22), '#c4c9ce', { at: [0, .34, z], rot: [0, Math.PI / 2, 0], ...M });
      b.cyl(.06, .06, .16, 0, .34, z, '#aab0b6', { rot: [0, 0, Math.PI / 2], ...M }); b.cyl(.12, .12, .02, .07, .34, z, '#8d9399', { rot: [0, 0, Math.PI / 2], ...M });
      for (let i = 0; i < 8; i++) { const a = i * .785; b.limb([0, .34, z], [0, .34 + Math.cos(a) * .2, z + Math.sin(a) * .2], .006, '#c4c9ce', M); }
      b.add(new THREE.TorusGeometry(.35, .035, 5, 14, 1.9), body, { at: [0, .34, z], rot: [0, Math.PI / 2, z > 0 ? .5 : .75], surf: 'paint', scale: [1, 1, 1.8] });
    }
    b.loft([[-.5, .09, .07, .82, .92, .04], [-.36, .16, .13, .76, 1.03, .08], [-.12, .17, .14, .76, 1.03, .08], [.08, .11, .09, .78, .92, .05]], body, { surf: 'paint', steps: 12 });
    b.loft([[.1, .13, .12, .66, .82, .05], [.5, .13, .12, .68, .84, .05], [.92, .07, .05, .78, .9, .04]], body, { surf: 'paint', steps: 8 });
    b.loft([[.02, .13, .12, .84, .92, .035], [.4, .15, .14, .83, .92, .035], [.86, .11, .1, .9, .98, .035]], '#1a1a1c', { surf: 'cloth', steps: 8 });
    b.box(.24, .26, .34, 0, .5, -.02, '#3a3e44', M); b.cyl(.09, .1, .26, 0, .68, -.12, '#6d7278', { rot: [-.3, 0, 0], ...M }); for (let i = 0; i < 4; i++) b.cyl(.13, .13, .012, 0, .62 + i * .05, -.1 - i * .015, '#8d9399', { rot: [-.3, 0, 0], ...M });
    for (const s of [-1, 1]) { b.limb([s * .09, .36, -.68], [s * .07, 1.0, -.46], .025, '#c4c9ce', M); b.limb([s * .1, .36, .66], [s * .11, .74, .5], .022, '#c4c9ce', M); b.limb([s * .3, 1.12, -.36], [s * .36, 1.3, -.42], .008, DARK); b.ball(.06, s * .37, 1.33, -.42, DARK, { sides: 8, scale: [1, .8, .3] }); }
    b.limb([-.36, 1.08, -.36], [.36, 1.08, -.36], .022, DARK, M); head(b, 0, .95, -.62, .11);
    tail(b, 0, .84, .96, .16, .08); b.limb([.18, .34, -.05], [.2, .42, .35], .028, '#aeb3b8', M); b.limb([.2, .42, .35], [.22, .5, .84], .05, '#aeb3b8', M);
    b.box(.2, .14, .02, 0, .62, 1.0, '#e8c832', { rot: [-.2, 0, 0] });
    person(b, 0, .95, .12, c.shirt || '#ffc916', { helmet: c.helmet || '#0f8a4d', wide: .2 });
    if (c.box) { b.loft([[.42, .3, .3, 1.06, 1.62, .04], [.92, .3, .3, 1.06, 1.62, .04]], c.box, { steps: 2, sharp: true, surf: 'canvas' }); b.box(.62, .03, .53, 0, 1.52, .67, '#eee9dc'); }
  },
  bus(b, c = {}) {
    const body = c.body || '#2a63ad', P = { surf: 'paint' };
    b.loft([[-4.5, 1.12, 1.05, .5, 2.95, .2], [-4.35, 1.24, 1.18, .45, 3.08, .22], [4.35, 1.24, 1.18, .45, 3.08, .22], [4.5, 1.16, 1.1, .5, 3.0, .2]], body, { ...P, steps: 12, sharp: true });
    b.box(2.5, .28, 8.7, 0, 1.05, 0, '#eae6d8', P); b.box(2.51, .82, 7.9, 0, 2.1, -.15, GLASS, { glow: '#6d6136', surf: 'glass' });
    for (let z = -3.7; z < 4; z += 1.1) b.box(2.53, .84, .09, 0, 2.1, z, body, P); b.box(2.53, .04, 7.9, 0, 2.25, -.15, '#c9cdd1', { surf: 'metal' });
    b.box(1.9, .74, .04, 0, 2.18, 4.5, GLASS, { glow: '#5a4e28', surf: 'glass' }); b.box(2.1, 1.05, .04, 0, 1.98, -4.5, '#35505c', { surf: 'glass' }); b.box(1.7, .3, .05, 0, 2.78, 4.5, '#17181b', { glow: '#a85a10' });
    b.box(1.2, .5, .04, 0, 1.4, 4.51, '#1d3f73', P); for (let i = 0; i < 4; i++) b.box(1.1, .03, .05, 0, 1.25 + i * .1, 4.52, DARK);
    for (const s of [-1, 1]) {
      tail(b, s * 1.0, 1.3, 4.52, .16, .42); head(b, s * .86, .84, -4.5, .16); b.box(.1, .3, .04, s * 1.0, .9, 4.52, '#ff9a1f', { surf: 'glass' });
      for (const z of [2.7, -2.9]) { b.cyl(.58, .58, .06, s * 1.23, .5, z, '#0e0f10', { rot: [0, 0, Math.PI / 2], sides: 20 }); b.wheel(.48, .3, s * 1.1, z); }
      b.limb([s * 1.15, 2.6, -4.5], [s * 1.42, 2.45, -4.75], .025, DARK); b.box(.06, .42, .2, s * 1.42, 2.25, -4.75, DARK);
    }
    b.box(2.44, .22, .14, 0, .56, 4.52, '#22252a'); b.box(2.4, .22, .14, 0, .56, -4.52, '#22252a');
  },
  tanker(b) {
    const P = { surf: 'paint' };
    b.loft([[-3.36, .92, .86, .7, 2.45, .12], [-3.2, 1.05, .98, .62, 2.6, .14], [-1.75, 1.05, .98, .62, 2.6, .14]], '#c4501c', { ...P, steps: 8, sharp: true }); b.box(1.76, .72, .04, 0, 2.0, -3.36, '#35505c', { surf: 'glass' });
    b.box(1.96, .3, .06, 0, 2.62, -3.2, '#e8b21c'); b.box(.9, .22, 6.3, 0, .72, .2, '#22252a'); b.box(2.05, .1, 5, 0, .92, 1.0, '#3a3e44');
    b.cyl(1.04, 1.04, 4.5, 0, 1.98, 1.0, '#2b8ea6', { rot: [Math.PI / 2, 0, 0], sides: 30, ...P }); for (const z of [-1.25, 3.25]) b.ball(1.04, 0, 1.98, z, '#2b8ea6', { scale: [1, 1, .16], sides: 26, ...P });
    for (const z of [-.8, 1, 2.8]) b.cyl(1.06, 1.06, .08, 0, 1.98, z, '#c9cdd1', { rot: [Math.PI / 2, 0, 0], sides: 30, surf: 'metal' });
    b.cyl(.3, .3, .22, 0, 3.08, .8, '#1c6476', { surf: 'metal' }); for (const s of [-.16, .16]) b.limb([s, 1.0, 3.5], [s, 3.0, 3.4], .02, '#c9cdd1', { surf: 'metal' }); for (let i = 0; i < 6; i++) b.limb([-.16, 1.1 + i * .32, 3.48], [.16, 1.1 + i * .32, 3.48], .016, '#c9cdd1', { surf: 'metal' });
    b.box(2.1, .24, .1, 0, .62, 3.44, '#d8b01c');
    for (const s of [-1, 1]) { tail(b, s * .85, .84, 3.48, .2, .16); head(b, s * .74, 1.02, -3.38, .15); for (const z of [-2.4, 1.5, 2.55]) b.wheel(.46, .3, s * .94, z); b.box(.4, .5, .03, s * .85, .4, 3.2, DARK, { surf: 'rubber' }); }
  },
  cow(b, c = {}) {
    const h = c.body || '#efe6d6';
    b.limb([0, 1.02, .55], [0, 1.08, -.5], .36, h); b.ball(.3, 0, 1.42, -.42, h);
    b.limb([0, 1.2, -.75], [0, 1.45, -1.0], .16, h); b.limb([0, 1.5, -1.02], [0, 1.32, -1.36], .13, h); b.ball(.12, 0, 1.28, -1.44, '#6b4a3a');
    for (const s of [-1, 1]) {
      b.limb([s * .2, .1, -.55], [s * .2, .85, -.5], .08, h); b.limb([s * .2, .1, .6], [s * .2, .85, .55], .08, h);
      b.limb([s * .1, 1.6, -1.0], [s * .24, 1.92, -1.02], .035, s < 0 ? '#d3261f' : '#0f8a4d'); b.box(.2, .08, .04, s * .22, 1.52, -.98, h);
    }
    b.ball(.24, .2, 1.12, .2, '#8a5a3c'); b.limb([0, 1.15, .9], [.08, .5, 1.02], .03, h);
  },
};

// Half width, half length, mass
const SIZE = { auto: [.74, 1.35, 1], car: [.92, 2.05, 1.7], bike: [.38, .98, .6], bus: [1.28, 4.5, 6], tanker: [1.1, 3.4, 6], cow: [.45, 1.2, 1.4], barricade: [1, .25, .8] };

const geoCache = {};
function model(kind, skin = {}, lo = true) {
  const key = kind + lo + JSON.stringify(skin);
  if (!geoCache[key]) { const b = new Builder(); b.lo = lo; MAKE[kind](b, skin); geoCache[key] = b.geometry(); }
  return meshOf(geoCache[key]);
}
const limbGeo = {};
{
  const a = new Builder(); a.limb([0, 0, 0], [.75, .08, 0], .09, '#a98a4a'); a.ball(.15, .92, .1, 0, '#a56a43'); limbGeo.punch = a.geometry();
  const l = new Builder(); l.limb([0, 0, 0], [.95, .02, 0], .11, '#2c3444'); l.box(.18, .32, .2, 1.12, .06, 0, '#17181b'); limbGeo.kick = l.geometry();
  // Things people fight with, held at the end of the arm.
  const held = f => { const w = new Builder(); w.limb([0, 0, 0], [.6, .1, 0], .09, '#a98a4a'); w.ball(.14, .72, .12, 0, '#a56a43'); f(w); return w.geometry(); };
  limbGeo.umbrella = held(w => { w.limb([.6, .1, 0], [1.75, .4, 0], .03, '#17181b'); w.cyl(.03, .13, .85, 1.3, .3, 0, '#22252a', { rot: [0, 0, -1.32], sides: 8 }); });
  limbGeo.bat = held(w => { w.limb([.65, .1, 0], [1, .2, 0], .04, '#17181b'); w.box(.85, .17, .09, 1.4, .32, 0, '#e2c48c', { rot: [0, 0, .28] }); });
  limbGeo.chain = held(w => { for (let i = 0; i < 9; i++) w.add(new THREE.TorusGeometry(.07, .025, 5, 8), '#aab0b6', { at: [.8 + i * .12, .14 + Math.sin(i * .5) * .12, 0], rot: [i % 2 ? 1.57 : 0, 0, 0] }); });
}

// A driver who can fight: body plus an arm and a leg that shoot out sideways.
function fighter(kind, skin, plate) {
  const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); tilt.add(model(kind, skin, !plate));
  const limbs = {};
  for (const k in limbGeo) { const m = new THREE.Mesh(limbGeo[k], MAT); m.frustumCulled = false; m.visible = false; m.position.set(0, k === 'kick' ? .75 : 1.3, 0); tilt.add(m); limbs[k] = m; }
  if (plate) {
    if (kind === 'auto') {
      const t = textPlane(1.05, .3, ['ಬೆಂಗಳೂರು ಕ್ಯಾಬ್ಸ್'], '#ffc916', '#14301f'); t.position.set(0, 1.13, 1.4); tilt.add(t);
      const n = textPlane(.56, .15, ['KA 05 BC 2026'], '#ffd83a', '#111'); n.position.set(0, .64, 1.4); tilt.add(n);
    } else if (kind === 'car') {
      for (const s of [0, Math.PI]) { const t = textPlane(.86, .26, ['CABS'], '#ffc916', '#14301f', true); t.position.set(0, 1.68, s ? -.05 : .31); t.rotation.y = s; tilt.add(t); }
      const b = new Builder().box(.9, .3, .34, 0, 1.68, .13, '#14301f'); tilt.add(b.mesh());
      const n = textPlane(.6, .16, ['KA 05 BC 2026'], '#ffd83a', '#111'); n.position.set(0, .62, 2.12); tilt.add(n);
    } else {
      const t = textPlane(.36, .3, ['ನಮ್ಮ', 'CABS'], '#ffc916', '#14301f'); t.position.set(0, 1.26, .345); t.rotation.x = -.08; tilt.add(t);
    }
  }
  g.userData = { tilt, limbs }; return g;
}
