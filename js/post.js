// Camera finish: soft contact shading, glow, sun haze, film curve and lens. Works on one high-range picture of the scene.
class Finish {
  constructor(renderer, lite) {
    this.r = renderer; this.lite = lite; this.ao = !lite; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.quad = new THREE.Mesh(g); this.quad.frustumCulled = false; this.sc.add(this.quad);
    const mat = (u, f) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), vertexShader: 'varying vec2 uv0; void main(){ uv0=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 uv0;\n' + f });
    const V2 = () => new THREE.Vector2(), DEPTH = 'uniform sampler2D tDepth; uniform vec2 nf; uniform vec2 lens; float dist(vec2 u){ float z=texture2D(tDepth,u).x*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x)); } vec3 spot(vec2 u){ float d=dist(u); return vec3((u*2.-1.)*lens*d,-d); }';
    this.mAO = mat({ tDepth: null, nf: V2(), lens: V2(), px: V2() }, DEPTH + `uniform vec2 px;
      void main(){ vec3 P=spot(uv0); float d=-P.z; if(d>90.){ gl_FragColor=vec4(1.,d,0.,1.); return; }
        vec3 l=P-spot(uv0-vec2(px.x,0.)), r=spot(uv0+vec2(px.x,0.))-P, b=P-spot(uv0-vec2(0.,px.y)), t=spot(uv0+vec2(0.,px.y))-P;
        vec3 N=normalize(cross(abs(l.z)<abs(r.z)?l:r, abs(b.z)<abs(t.z)?b:t));
        float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832, sum=0., R=1.1;
        for(int i=0;i<12;i++){ float k=(float(i)+.5)/12., w=a+float(i)*2.39996; vec2 o=vec2(cos(w),sin(w))*sqrt(k)*min(R/(d*lens.y)*.5,.16); o.x*=lens.y/lens.x;
          vec3 v=spot(uv0+o)-P; float L=length(v); sum+=max(0.,dot(v/max(L,1e-4),N)-.12-.004*d)*smoothstep(R*1.6,R*.3,L); }
        gl_FragColor=vec4(pow(clamp(1.-sum/12.*2.3,0.,1.),1.25),d,0.,1.); }`);
    this.mBlur = mat({ t: null, d: V2() }, `uniform sampler2D t; uniform vec2 d; void main(){ vec2 c=texture2D(t,uv0).xy; float s=c.x, w=1.; for(int i=-3;i<=3;i++){ if(i==0) continue; vec2 q=texture2D(t,uv0+d*float(i)).xy; float k=exp(-abs(q.y-c.y)/(.12+c.y*.045)); s+=q.x*k; w+=k; } gl_FragColor=vec4(s/w,c.y,0.,1.); }`);
    this.mDown = mat({ t: null, px: V2(), first: 0 }, `uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 o){ return min(texture2D(t,uv0+o*px).rgb,vec3(12.)); }
      void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625;
        if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.75,1.7,l); } gl_FragColor=vec4(c,1.); }`);
    this.mUp = mat({ t: null, px: V2(), k: 1 }, `uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) c+=texture2D(t,uv0+vec2(x,y)*px).rgb*(x==0?2.:1.)*(y==0?2.:1.); gl_FragColor=vec4(c/16.*k,1.); }`);
    this.mUp.blending = THREE.CustomBlending; this.mUp.blendSrc = this.mUp.blendDst = THREE.OneFactor; this.mUp.transparent = true;
    // Light shafts: smear the open sky away from the sun
    this.mRays = mat({ t: null, tDepth: null, sun: V2(), asp: 1 }, `uniform sampler2D t,tDepth; uniform vec2 sun; uniform float asp; void main(){ vec2 st=(sun-uv0)/24.; vec3 c=vec3(0.); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), w=1.; vec2 u=uv0+st*j;
        for(int i=0;i<24;i++){ if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ float open=step(.9985,texture2D(tDepth,u).x); vec2 q=(u-sun)*vec2(asp,1.); c+=min(texture2D(t,u).rgb,vec3(3.))*open*w*exp(-dot(q,q)*5.); } u+=st; w*=.965; } gl_FragColor=vec4(c/24.,1.); }`);
    this.mOut = mat({ t: null, tAO: null, tGlow: null, tRays: null, tDepth: null, nf: V2(), aoOn: 0, rays: 0, glow: .16, expo: 1, speed: 0, time: 0, wet: 0, night: 0, asp: 1 }, `uniform sampler2D t,tAO,tGlow,tRays; uniform float aoOn,rays,glow,expo,speed,time,wet,night,asp;
      vec3 film(vec3 c){ c*=.6*expo; c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
      void main(){ vec2 m=uv0-vec2(.5,.52); float e=dot(m,m); vec3 c;
        if(speed>.02){ c=vec3(0.); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); for(int i=0;i<6;i++) c+=texture2D(t,uv0-m*speed*e*(float(i)+j)/6.).rgb; c/=6.; } else c=texture2D(t,uv0).rgb;
        if(aoOn>.5){ vec2 q=texture2D(tAO,uv0).xy; float a=mix(q.x,1.,smoothstep(45.,90.,q.y)); c*=mix(vec3(.16,.17,.2),vec3(1.),a); }
        c+=texture2D(tGlow,uv0).rgb*glow; if(rays>.01) c+=texture2D(tRays,uv0).rgb*rays;
        c=film(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(c,c*c*(3.-2.*c),.2); c=mix(vec3(l),c,1.06);
        c*=mix(vec3(.96,1.,1.05),vec3(1.03,1.,.96),smoothstep(.05,.75,l)); c*=1.-smoothstep(.16,.62,e)*.42;
        c=mix(c*12.92,1.055*pow(max(c,0.),vec3(.41666))-.055,step(.0031308,c)); c+=(fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.018; gl_FragColor=vec4(c,1.); }`);
    this.size(2, 2);
  }
  size(w, h) {
    w = Math.max(2, Math.floor(w)); h = Math.max(2, Math.floor(h)); if (w === this.w && h === this.h) return; this.w = w; this.h = h; for (const t of this.all || []) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); }
    const rt = (a, b, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, ...o }); this.all.push(t); return t; }; this.all = [];
    this.main = rt(w, h, { depthBuffer: true, samples: this.lite ? 2 : 4 }); this.main.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.aoA = rt(w / 2, h / 2); this.aoB = rt(w / 2, h / 2); this.ray = rt(w / 4, h / 4); this.mips = []; for (let i = 0, a = w / 2, b = h / 2; i < (this.lite ? 5 : 6); i++, a /= 2, b /= 2) this.mips.push(rt(a, b));
  }
  pass(m, to, u) { for (const k in u) { const v = m.uniforms[k]; if (v.value && v.value.isVector2) v.value.set(...u[k]); else v.value = u[k]; } this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  render(scene, camera, o) {
    const r = this.r, D = this.main.depthTexture, nf = [camera.near, camera.far], ty = Math.tan(camera.fov * Math.PI / 360), lens = [ty * camera.aspect, ty], T = this.main.texture;
    r.setRenderTarget(this.main); r.render(scene, camera); const keep = r.autoClear; r.shadowMap.autoUpdate = false;
    if (this.ao) { this.pass(this.mAO, this.aoA, { tDepth: D, nf, lens, px: [1 / this.w, 1 / this.h] }); this.pass(this.mBlur, this.aoB, { t: this.aoA.texture, d: [2 / this.w, 0] }); this.pass(this.mBlur, this.aoA, { t: this.aoB.texture, d: [0, 2 / this.h] }); }
    let src = this.main; for (const [i, m] of this.mips.entries()) { this.pass(this.mDown, m, { t: src.texture, px: [1 / src.width, 1 / src.height], first: i ? 0 : 1 }); src = m; }
    r.autoClear = false; for (let i = this.mips.length - 1; i > 0; i--) this.pass(this.mUp, this.mips[i - 1], { t: this.mips[i].texture, px: [1 / this.mips[i].width, 1 / this.mips[i].height], k: .95 }); r.autoClear = keep;
    // Where the sun sits on screen
    const s = this.v || (this.v = new THREE.Vector3()); s.copy(o.sun).multiplyScalar(500).add(camera.position); camera.updateMatrixWorld(); const front = s.clone().applyMatrix4(camera.matrixWorldInverse).z < 0; s.project(camera);
    const rays = front ? o.rays * Math.max(0, 1 - Math.max(0, Math.max(Math.abs(s.x), Math.abs(s.y)) - 1) * 1.6) : 0; if (rays > .01) this.pass(this.mRays, this.ray, { t: T, tDepth: D, sun: [s.x / 2 + .5, s.y / 2 + .5], asp: camera.aspect });
    this.pass(this.mOut, null, { t: T, tAO: this.aoA.texture, tGlow: this.mips[0].texture, tRays: this.ray.texture, aoOn: this.ao ? 1 : 0, rays, glow: o.glow, expo: o.expo, speed: o.speed, time: o.time }); r.shadowMap.autoUpdate = true;
  }
}
