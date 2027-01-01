// زهرة منوّرة، تكتب «بحبك يا حنين» بالورد، وبعدها قلب، وبعدها وشها. كله بالكود (three.js)
window.Flowers = (() => {
  let T, R3, scene, cam, mat, geo, mesh, lotus, lMat, fMat, tMat, halo, embers, flies, canvas, post, live = false, first = 0, state = 0, t0 = 0, tS = 0, done, W = 1, H = 1, V = [], total = 0;
  let aim = [0, 0], cur = [0, 0], slow = 0, bad = 0, frames = 0, clock = 0, prev = 0, phase = 0, press = 0, pull = 0, moved = 0, down = null;
  const rnd = Math.random, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), PI = Math.PI;
  const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  const wait = () => new Promise(r => setTimeout(r));

  /* ---- thousands of flowers, each knows its place in the word, the heart and the face ---- */
  const buildFlowers = () => {
    const P = window.PETALS, n = P.n, m = P.m, free = 120, N = n + free;
    const fb = bytes(P.face), wb = bytes(P.word), hb = bytes(P.heart), I = (b, k) => new Int16Array(b, 0, k * 3);
    const fp = I(fb, n), fs = new Uint8Array(fb, 6 * n, 2 * n), fc = new Uint8Array(fb, 8 * n, 3 * n);
    const wp = I(wb, m), wn = new Int8Array(wb, 6 * m, 3 * m), ws = new Uint8Array(wb, 9 * m, 2 * m), hp = I(hb, m), hn = new Int8Array(hb, 6 * m, 3 * m), hs = new Uint8Array(hb, 9 * m, 2 * m);
    const A = {}, set = (k, i, v) => A[k].set(v, i * v.length); [['iW', 3], ['iH', 3], ['iF', 3], ['nW', 3], ['nH', 3], ['iA', 3], ['iC', 3], ['iS', 4], ['iR', 4], ['iL', 2]].forEach(([k, c]) => A[k] = new Float32Array(N * c));
    const at = (a, i, q) => [a[i * 3] / q, a[i * 3 + 1] / q, a[i * 3 + 2] / q];
    for (let i = 0; i < N; i++) {
      const fr = i >= m && i < m + free, f = i < m ? i : i - free, r = rnd(), v = rnd();
      if (fr) {
        const a = rnd() * 6.3, d = 1.1 + rnd() * 1.7, p = [Math.cos(a) * d, rnd() * 4.8 - 2.4, -.15 - rnd() * 1.4], c = [.55 + v * .35, .03 + v * .16, .08 + v * .16], s = .03 + rnd() * .035;
        set('iW', i, p); set('iH', i, p); set('iF', i, p); set('nW', i, [0, 0, 1]); set('nH', i, [0, 0, 1]); set('iA', i, c); set('iC', i, c); set('iS', i, [s, s, s, .8]); set('iR', i, [rnd(), rnd(), rnd(), -1]); set('iL', i, [1, 1]); continue;
      }
      const main = i < m, k = main ? i : rnd() * m | 0;
      set('iW', i, at(wp, k, 16000)); set('iH', i, at(hp, k, 16000)); set('iF', i, at(fp, f, 16000)); set('nW', i, at(wn, k, 127)); set('nH', i, at(hn, k, 127));
      set('iA', i, main && i < P.acc[1] ? [1.08, .60 + v * .12, .43 + v * .12] : r < .035 ? [.98, .46 + v * .12, .44 + v * .1] : r < .25 ? [.78 + v * .16, .13 + v * .17, .21 + v * .13] : [.36 + v * .56, .008 + v * .045, .03 + v * .07]);
      set('iC', i, [fc[f * 3] / 255, fc[f * 3 + 1] / 255, fc[f * 3 + 2] / 255]);
      set('iS', i, [main ? ws[i * 2] / 2040 : 0, main ? hs[i * 2] / 2040 : 0, fs[f * 2] / 2550, fs[f * 2 + 1] / 255]); set('iR', i, [rnd(), rnd(), rnd(), main && i < P.acc[1] ? 1 : 0]);
      set('iL', i, [ws[k * 2 + 1] / 255, hs[k * 2 + 1] / 255]);
    }
    const pt = [], idx = [];
    for (let p = 0; p < 5; p++) { const b = pt.length / 4; for (const r of [0, .5, 1]) for (const k of [-1, 1]) pt.push(r, k, p / 5 * 6.2832, 0); for (const o of [0, 2]) idx.push(b + o, b + o + 2, b + o + 1, b + o + 1, b + o + 2, b + o + 3); }
    for (let p = 0; p < 4; p++) { const b = pt.length / 4; for (const r of [0, 1]) for (const k of [-1, 1]) pt.push(r, k, p * 1.71 + .5, 1); idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    geo = new T.InstancedBufferGeometry(); geo.setIndex(idx); geo.instanceCount = first = m + free; total = N; geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(pt.length / 4 * 3), 3)); geo.setAttribute('pt', new T.Float32BufferAttribute(pt, 4));
    for (const k in A) geo.setAttribute(k, new T.InstancedBufferAttribute(A[k], A[k].length / N));
    mat = new T.ShaderMaterial({
      side: T.DoubleSide, alphaToCoverage: true, extensions: { derivatives: true }, uniforms: { uT: { value: 0 }, u1: { value: 0 }, u2: { value: 0 }, uB: { value: 0 }, uO: { value: 0 }, uLi: { value: 1 }, uGrow: { value: 1 }, uL: { value: new T.Vector3() }, uP: { value: new T.Vector3(9, 9, 0) } },
      vertexShader: `
      attribute vec4 pt,iS,iR;attribute vec3 iW,iH,iF,nW,nH,iA,iC;attribute vec2 iL;uniform float uT,u1,u2,uB,uO,uLi,uGrow;uniform vec3 uL,uP;varying vec3 vC,vG;varying vec2 vP;varying float vK,vS,vM;
      void main(){
        float fr=step(iR.w,-.5),ph=iR.x*6.2832,m1=smoothstep(iR.y*.42,iR.y*.42+.58,u1),m2=smoothstep(iR.z*.40,iR.z*.40+.60,u2),g1=sin(m1*3.14159),g2=sin(m2*3.14159);
        vec3 a=iW,h=iH*(1.+uB*(.035+.03*smoothstep(1.,-1.,iH.y))),f=iF;a.z+=sin(uT*.9+a.x*2.2)*.014;f.z+=sin(uT*1.1+f.x*2.6+f.y*1.8)*.012;
        vec3 p=mix(a,h,m1);float w=g1*(1.2+iR.x*1.7),c=cos(w),s=sin(w);p.xz=mat2(c,-s,s,c)*p.xz;p+=vec3(sin(ph),.6*cos(ph*2.),cos(ph))*g1*(.18+.5*iR.y);
        p=mix(p,f,m2);vec3 o=normalize(iH+vec3(sin(ph),cos(ph*2.),sin(ph*3.))*.4);p+=o*g2*(.55+iR.x*1.5)+vec3(sin(m2*5.+ph),cos(m2*4.+ph),sin(m2*3.+ph*2.))*g2*.42;
        vec3 n=normalize(mix(mix(nW,nH,m1),vec3(sin(ph)*.34,cos(ph*1.7)*.34,1.),m2)+vec3(sin(ph*3.),cos(ph*5.),0.)*.22*(1.-m2));
        float gr=clamp((1.05-iW.y)/2.,0.,1.)*.62+iR.x*.06,sz=mix(mix(iS.x,iS.y,m1),iS.z*uGrow,m2)*smoothstep(gr,gr+.32,uO);
        if(fr>.5){p=iW;p.y=mod(p.y-uT*(.05+iR.x*.08)+2.4,4.8)-2.4;p.x+=sin(uT*.5+ph)*.16;n=normalize(vec3(sin(uT*.7+ph),cos(uT*.6+ph*2.),.6));sz=iS.x*smoothstep(0.,.4,uO)*step(pt.z,.01)*(1.-pt.w);}
        vec2 away=p.xy-uP.xy;float push=exp(-dot(away,away)*26.)*uP.z*(1.-fr);p.xy+=normalize(away+1e-4)*push*.13;p.z+=push*.16;
        sz*=1.+.45*(g1+g2);float K=mix(iS.w*m2,1.,fr*.5),r=pt.x,sp=ph+pt.z+(g1+g2)*4.+push*1.5+fr*uT*.6;
        float z1=.62*r-.42*r*r,d1=.62-.84*r,z2=.20*r+.10*r*pt.y*pt.y,d2=.20;vec3 q,l;
        if(pt.w<.5){q=vec3(r,pt.y*mix(.36,.52,K),mix(z1,z2,K));l=normalize(vec3(-mix(d1,d2,K),-pt.y*.28,1.));}
        else{q=vec3(r*1.05,pt.y*.030*(1.-.4*r),(1.25*r-.5*r*r))*(1.-K);l=vec3(0.,0.,1.);}
        sz*=smoothstep(.45,1.15,-(viewMatrix*modelMatrix*vec4(p,1.)).z);float cs=cos(sp),sn=sin(sp);mat2 M=mat2(cs,sn,-sn,cs);q.xy=M*q.xy;l.xy=M*l.xy;
        vec3 u=normalize(cross(n,vec3(.31,.9,.22))),v=cross(n,u);vec3 X=p+(u*q.x+v*q.y+n*q.z)*sz,N=normalize(u*l.x+v*l.y+n*l.z);
        vec4 mw=modelMatrix*vec4(X,1.),mv=viewMatrix*mw;gl_Position=projectionMatrix*mv;vec3 Nw=normalize(mat3(modelMatrix)*N),nw=normalize(mat3(modelMatrix)*n);
        float key=max(0.,dot(Nw,normalize(vec3(-.35,.5,.79)))*.6+.4),fc=smoothstep(-.25,.75,nw.z),lay=mix(iL.x,iL.y,m1),ao=mix(.26,1.,lay)*mix(.34,1.,fc);
        vec3 L=uL-mw.xyz;float d=dot(L,L),lw=max(0.,dot(Nw,L/sqrt(d+.001))*.6+.4)*uLi/(1.+1.7*d);
        vec3 li=vec3(.085,.06,.075)+vec3(1.,.93,.92)*key*.72*ao+vec3(1.,.70,.50)*lw*1.55*mix(.5,1.,lay);
        vec3 alb=mix(iA,iC,m2),red=alb*li;red+=vec3(.9,.10,.16)*pow(1.-abs(nw.z),3.)*.30*lay;red=1.-exp(-red*1.45);
        vec3 fce=iC*(.70+.17*key)+iC*vec3(1.,.70,.5)*lw*.10;vC=mix(red,fce,m2);if(fr>.5)vC=iA*(.35+.5*key);
        vC*=1.+push*.8;vG=mix(vec3(1.,.70,.34),vC,.35);vP=vec2(r,pt.y);vK=K;vS=pt.w;vM=m2;}`,
      fragmentShader: `varying vec3 vC,vG;varying vec2 vP;varying float vK,vS,vM;
      void main(){float t=vP.x,u=abs(vP.y);if(vS>.5){gl_FragColor=vec4(mix(vC*.9,vG,smoothstep(.55,1.,t)*.75),1.);return;}
        float a=max(pow(max(sin(3.1416*pow(t,.62)),0.),.78),.42*(1.-smoothstep(.0,.3,t))),b=t>.58?sqrt(max(0.,1.-pow((t-.58)/.42,2.))):mix(.42,1.,smoothstep(0.,.58,t)),e=mix(a,b,vK);
        float fw=max(fwidth(vP.y),.02),al=clamp((e-u)/fw+.5,0.,1.);if(al<.06)discard;float ed=u/max(e,.02);
        vec3 c=vC*mix(vec3(.30,.085,.075),vec3(1.16),smoothstep(.02,.66,t));c*=.80+.20*smoothstep(0.,.28,u);c*=1.-.10*smoothstep(.1,1.,sin(vP.y*13.)*.5+.5)*(1.-t);c+=vC*.36*smoothstep(.62,1.,ed)*t;c+=vC*.22*smoothstep(.7,1.,t);c=mix(c,vG*.55,(1.-smoothstep(.02,.13,t))*.6);
        vec3 f=vC*mix(.80,1.05,smoothstep(.0,.5,t));f+=vC*.10*smoothstep(.6,1.,ed)*t;c=mix(c,f,vM*mix(.72,1.,vK));gl_FragColor=vec4(c,al);}` });
    mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
  };

  /* ---- the one light: a glowing lotus with golden threads ---- */
  const LV = `attribute vec3 q,nq,uvr;attribute vec2 aa;uniform float uOpen;varying vec3 vN,vU;varying float vR;
    vec3 place(vec3 v,float k){float c=cos(k),s=sin(k);vec2 r=vec2(v.x*c-v.y*s,v.x*s+v.y*c);return vec3(cos(aa.x)*r.x-sin(aa.x)*v.z,r.y,sin(aa.x)*r.x+cos(aa.x)*v.z);}`;
  const buildLotus = () => {
    lotus = new T.Group(); const q = [], nq = [], aa = [], uvr = [], idx = [];
    [[17, .06, .56, .098, .55], [15, .34, .53, .094, .42], [13, .68, .45, .082, .30], [9, 1.05, .34, .064, .2]].forEach(([c, phi, L, w, curl], ri) => { for (let k = 0; k < c; k++) {
      const az = (k + ri * .5) / c * 6.2832 + (rnd() - .5) * .07, l = L * (.92 + rnd() * .16), ph = phi + (rnd() - .5) * .1, base = q.length / 3, R = 10; let r = .02, h = .015 * ri;
      for (let i = 0; i <= R; i++) {
        const u = i / R, th = ph + curl * (u - .3) * 1.3, hw = w * Math.pow(Math.max(Math.sin(PI * Math.pow(u * .97 + .03, .8)), 0), .8);
        for (let j = -2; j <= 2; j++) { const v = j / 2, cup = .62 * hw * v * v; q.push(r - Math.sin(th) * cup, h + Math.cos(th) * cup, v * hw); const s = -v * .62, z = Math.hypot(1, s); nq.push(-Math.sin(th) / z, Math.cos(th) / z, s / z); aa.push(az, ph); uvr.push(u, v, ri); }
        r += Math.cos(th) * l / R; h += Math.sin(th) * l / R;
      }
      for (let i = 0; i < R; i++) for (let j = 0; j < 4; j++) { const a = base + i * 5 + j; idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
    } });
    const F = (a, c) => new T.Float32BufferAttribute(a, c), g = new T.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', F(new Float32Array(q.length), 3)); g.setAttribute('q', F(q, 3)); g.setAttribute('nq', F(nq, 3)); g.setAttribute('aa', F(aa, 2)); g.setAttribute('uvr', F(uvr, 3));
    const un = { uOpen: { value: 0 }, uB: { value: 0 }, uA: { value: 1 }, uPx: { value: 1 } };
    lMat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: un, vertexShader: LV + `void main(){float k=(1.-uOpen)*(1.42-aa.y)*.95;vec3 P=place(q,k);vN=normalize(mat3(modelMatrix)*place(nq,k));vU=uvr;vR=length(P.xz);gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}`,
      fragmentShader: `uniform float uB;varying vec3 vN,vU;varying float vR;void main(){float u=vU.x,v=abs(vU.y);vec3 N=gl_FrontFacing?vN:-vN;float key=max(0.,dot(N,normalize(vec3(-.3,.75,.6)))*.55+.45);
        vec3 c=mix(vec3(.90,.36,.38),vec3(1.,.76,.64),smoothstep(.05,.45,u));c=mix(c,vec3(1.,.94,.86),smoothstep(.40,.95,u));c*=1.-.30*v*v*(1.-.6*u);c*=(.54+.40*key)*mix(.76,1.,smoothstep(0.,.6,u))*mix(.88,1.,smoothstep(0.,2.,vU.z));c+=vec3(.085,.030,.018);c*=.90+.10*smoothstep(0.,.30,v);c+=vec3(1.,.50,.26)*exp(-vR*8.5)*(.62+.45*uB);c*=1.+.10*uB;gl_FragColor=vec4(c,1.);}` });
    const pm = new T.Mesh(g, lMat); pm.frustumCulled = false; lotus.add(pm);
    /* golden threads */
    const lq = [], la = [], lu = [], tq = [], ta = [], tu = [];
    for (let k = 0; k < 130; k++) { const az = rnd() * 6.2832, L = .46 + rnd() * .34, lean = .05 + .42 * rnd() * rnd(), S = 9; let o = null; for (let i = 0; i <= S; i++) { const u = i / S, c = [.02 + L * lean * Math.pow(u, 1.7) * 1.15, .03 + L * u * (1 - .10 * u), 0]; if (o) { lq.push(...o, ...c); la.push(az, 1.4, az, 1.4); lu.push((i - 1) / S, 0, 0, u, 0, 0); } o = c; } tq.push(...o); ta.push(az, 1.4); tu.push(1, rnd(), 0); }
    const mk = (a, b, c) => { const x = new T.BufferGeometry(); x.setAttribute('position', F(new Float32Array(a.length), 3)); x.setAttribute('q', F(a, 3)); x.setAttribute('nq', F(new Float32Array(a.length), 3)); x.setAttribute('aa', F(b, 2)); x.setAttribute('uvr', F(c, 3)); return x; };
    const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: un };
    fMat = new T.ShaderMaterial({ ...add, vertexShader: LV + `void main(){vU=uvr;gl_Position=projectionMatrix*modelViewMatrix*vec4(place(q*vec3(1.,1.,1.)*smoothstep(.35,1.,uOpen),0.),1.);}`, fragmentShader: `uniform float uA,uB;varying vec3 vU;void main(){gl_FragColor=vec4(mix(vec3(.95,.42,.22),vec3(1.,.88,.62),vU.x)*(.34+.62*vU.x+.25*uB),uA);}` });
    tMat = new T.ShaderMaterial({ ...add, vertexShader: LV + `uniform float uPx,uB;void main(){vU=uvr;vec4 m=modelViewMatrix*vec4(place(q*smoothstep(.35,1.,uOpen),0.),1.);gl_Position=projectionMatrix*m;gl_PointSize=uPx*(.020+.012*uvr.y+.008*uB)/-m.z*smoothstep(.5,1.,uOpen);}`, fragmentShader: `uniform float uA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.86,.55)*pow(max(0.,1.-d),1.6)*1.5,uA);}` });
    const ls = new T.LineSegments(mk(lq, la, lu), fMat), ps = new T.Points(mk(tq, ta, tu), tMat); ls.frustumCulled = ps.frustumCulled = false; lotus.add(ls, ps);
    halo = new T.Sprite(new T.SpriteMaterial({ map: spr([[0, 'rgba(255,196,140,.75)'], [.22, 'rgba(255,140,90,.30)'], [.55, 'rgba(190,40,50,.10)'], [1, 'rgba(0,0,0,0)']]), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); halo.scale.set(2.4, 2.4, 1); halo.position.y = .2; lotus.add(halo); scene.add(lotus);
  };
  const spr = stops => { const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, c]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(k); };

  const buildAir = () => {
    embers = [0, 1, 2].map(k => { const p = new Float32Array(56 * 3).map((_, j) => (rnd() - .5) * (j % 3 === 2 ? 3 : j % 3 ? 5.4 : 4.4)), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const e = new T.Points(g, new T.PointsMaterial({ map: spr([[0, 'rgba(255,236,190,1)'], [.2, 'rgba(255,196,110,.7)'], [1, 'rgba(0,0,0,0)']]), size: [.03, .045, .075][k], blending: T.AdditiveBlending, depthWrite: false, transparent: true })); scene.add(e); return e; });
    const c = document.createElement('canvas'); c.width = c.height = 96; { const g = c.getContext('2d'), q = g.createRadialGradient(4, 50, 4, 20, 48, 86); q.addColorStop(0, '#fff3e6'); q.addColorStop(.4, '#ff9a8c'); q.addColorStop(1, '#a01230'); g.fillStyle = q; g.strokeStyle = '#ffe0d0'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, 50); g.bezierCurveTo(20, 2, 84, -2, 90, 20); g.bezierCurveTo(92, 40, 60, 52, 34, 52); g.bezierCurveTo(66, 54, 72, 78, 54, 90); g.bezierCurveTo(34, 98, 12, 74, 2, 50); g.fill(); g.stroke(); g.globalAlpha = .5; for (const [x, y] of [[80, 14], [72, 34], [52, 80]]) { g.beginPath(); g.moveTo(4, 50); g.quadraticCurveTo(30, y, x, y); g.stroke(); } }
    const wt = new T.CanvasTexture(c), wg = new T.PlaneGeometry(1, 1); wg.translate(.5, 0, 0); flies = [];
    for (let k = 0; k < 9; k++) { const f = new T.Group(), mk = () => new T.Mesh(wg, new T.MeshBasicMaterial({ map: wt, transparent: true, side: T.DoubleSide, depthWrite: false, opacity: 0 })), l = mk(), q = mk(), s = k % 2 ? 1 : -1; q.scale.x = -1; f.add(l, q); f.u = { x: s * (.82 + rnd() * .3), y: rnd() * 2.1 - .8, z: .3 + rnd() * .4, p: rnd() * 6.3, s: .07 + rnd() * .05, l, q }; scene.add(f); flies.push(f); }
  };

  /* ---- soft lens glow ---- */
  const buildPost = () => {
    if (!R3.capabilities.isWebGL2) return;
    const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: false, stencilBuffer: false }, full = new T.WebGLMultisampleRenderTarget(4, 4, { ...o, depthBuffer: true }), a = new T.WebGLRenderTarget(4, 4, o), b = new T.WebGLRenderTarget(4, 4, o), c = new T.WebGLRenderTarget(4, 4, o), d = new T.WebGLRenderTarget(4, 4, o);
    const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', S = (fs, u) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    const bright = S('varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int y=0;y<4;y++)for(int x=0;x<4;x++)c+=texture2D(t,v+(vec2(float(x),float(y))-1.5)*p).rgb;c/=16.;float l=max(c.r,max(c.g,c.b)),k=dot(c,vec3(.25,.6,.15));gl_FragColor=vec4(c*smoothstep(.80,1.02,k*.55+l*.45)*1.25,1.);}', { t: { value: null }, p: { value: new T.Vector2() } });
    const blur = S('varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*.196;c+=(texture2D(t,v+p*1.41).rgb+texture2D(t,v-p*1.41).rgb)*.297;c+=(texture2D(t,v+p*3.29).rgb+texture2D(t,v-p*3.29).rgb)*.094;c+=(texture2D(t,v+p*5.18).rgb+texture2D(t,v-p*5.18).rgb)*.011;gl_FragColor=vec4(c,1.);}', { t: { value: null }, p: { value: new T.Vector2() } });
    const out = S('varying vec2 v;uniform sampler2D s,a,b;uniform float f,n;void main(){vec3 c=texture2D(s,v).rgb+texture2D(a,v).rgb*.40+texture2D(b,v).rgb*.70;c+=vec3(1.,.62,.40)*f;vec2 q=(v-.5)*vec2(1.,1.12);c*=1.-.42*smoothstep(.34,.86,length(q));c=min(c,1.)+(fract(sin(dot(gl_FragCoord.xy+n,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;gl_FragColor=vec4(c,1.);}', { s: { value: null }, a: { value: null }, b: { value: null }, f: { value: 0 }, n: { value: 0 } });
    const qs = new T.Scene(), qc = new T.Camera(), quad = new T.Mesh(new T.PlaneGeometry(2, 2), out); quad.frustumCulled = false; qs.add(quad);
    const run = (m, to) => { quad.material = m; R3.setRenderTarget(to); R3.render(qs, qc); };
    post = { size(w, h) { full.setSize(w, h); [a, b].forEach(r => r.setSize(w >> 2, h >> 2)); [c, d].forEach(r => r.setSize(w >> 4, h >> 4)); bright.uniforms.p.value.set(1 / w, 1 / h); this.w = w; this.h = h; },
      draw(f) { R3.setRenderTarget(full); R3.render(scene, cam); bright.uniforms.t.value = full.texture; run(bright, a); const B = (x, y, w, h, z) => { blur.uniforms.t.value = x.texture; blur.uniforms.p.value.set(1 / w, 0); run(blur, z); blur.uniforms.t.value = z.texture; blur.uniforms.p.value.set(0, 1 / h); run(blur, y); };
        B(a, a, this.w >> 2, this.h >> 2, b); B(a, c, this.w >> 4, this.h >> 4, d); B(c, c, this.w >> 4, this.h >> 4, d); out.uniforms.s.value = full.texture; out.uniforms.a.value = a.texture; out.uniforms.b.value = c.texture; out.uniforms.f.value = f; out.uniforms.n.value = clock * 60 % 97; run(out, null); } };
  };

  /* ---- framing: everything fits between the words above and the bottom edge ---- */
  const LOT = [[0, .95, .06], [0, .80, .16], [.53, .67, .36]];
  const fit = () => {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; const pr = Math.min(devicePixelRatio || 1, slow ? 1.1 : 1.75); R3.setPixelRatio(pr); R3.setSize(W, H, false); if (post) post.size(W * pr | 0, H * pr | 0);
    if (tMat) tMat.uniforms.uPx.value = H * pr / (2 * Math.tan(cam.fov * PI / 360));
    cam.aspect = W / H; const t = Math.tan(cam.fov * PI / 360), bp = document.getElementById('bp'), top = Math.max(H * .1, bp ? bp.offsetTop + bp.offsetHeight : 0) + 8;
    V = [[-.95, 1.72, 2.5, H * .975], [-1.12, 1.62, 2.62, H * .975], [-1.18, 1.22, 2.33, H - 92]].map(([lo, hi, w, bot]) => { const k = Math.min((bot - top) / (hi - lo), W / w); return [H / (2 * t * k), (hi + lo) / 2 - (H / 2 - (top + bot) / 2) / k]; }); cam.updateProjectionMatrix();
  };
  const count = () => { const k = [1, .72, .72, .5][slow]; geo.instanceCount = state > 1 ? total * k | 0 : first; mat.uniforms.uGrow.value = 1 / Math.sqrt(k); };
  const beat = t => { const q = ((t % 1) + 1) % 1; return Math.exp(-(((q - .12) / .055) ** 2)) + .6 * Math.exp(-(((q - .34) / .07) ** 2)); };
  const ray = new Float32Array(3);
  const frame = now => {
    if (!live) return; requestAnimationFrame(frame);
    const gap = now - prev, dt = Math.min(.25, gap / 1000 || .016); prev = now; clock += dt;
    if (++frames > 20) { bad = gap > 45 ? bad + 1 : Math.max(0, bad - .08); if (bad > 14 && slow < 3) { bad = 0; slow++; if (slow === 2) post = null; count(); fit(); } }
    const s = (now - tS) / 1000, u1 = state ? state > 1 ? 1 : clamp(s / 3.3) : 0, u2 = state > 1 ? clamp((s - .9) / 4.3) : 0, e1 = ease(u1), e2 = ease(clamp(u2 * 1.05));
    const sync = Flowers.sync && Flowers.sync(); phase = sync == null ? phase + dt * .95 : sync; const b = beat(phase) * (state === 1 ? e1 : state ? 1 - e2 * .7 : .35);
    const dive = state > 1 ? ease(clamp(s / 1.5)) * (1 - ease(clamp((s - 1.6) / 3))) : 0, grow = clamp((clock - .75) / 2.1);
    press += ((down ? 1 : 0) - press) * .12; cur[0] += (aim[0] - cur[0]) * .06; cur[1] += (aim[1] - cur[1]) * .06;
    const D = mix(mix(V[0][0], V[1][0], e1), V[2][0], e2), Y = mix(mix(V[0][1], V[1][1], e1), V[2][1], e2), lx = mix(mix(LOT[0][0], LOT[1][0], e1), LOT[2][0], e2), ly = mix(mix(LOT[0][1], LOT[1][1], e1) + b * .02, LOT[2][1], e2) + Math.sin(e1 * PI) * .22, lz = mix(mix(LOT[0][2], LOT[1][2], e1), LOT[2][2], e2);
    const cy = mix(Y, LOT[1][1] + .12, dive); cam.position.set(cur[0] * .55 * (1 - dive), cy - cur[1] * .3 * (1 - dive) + dive * .10, mix(D, 1.02, dive)); cam.lookAt(0, cy, 0);
    const ry = Math.sin(clock * .45) * mix(mix(.10, .17, e1), .10, e2) + cur[0] * .10; mesh.rotation.y = ry; mesh.rotation.x = Math.sin(clock * .33) * .035;
    lotus.position.set(lx, ly, lz); lotus.scale.setScalar(mix(mix(.84, 1.0, e1), .42, e2) * (1 + b * .03)); lotus.rotation.set(mix(.16, 1.12, e2), clock * .05, mix(0, -.42, e2)); halo.material.opacity = mix(.46, .20, e2) + b * .2;
    const lu = lMat.uniforms; lu.uOpen.value = ease(clamp(clock / 1.5)) * (.94 + .06 * Math.sin(clock * .8)); lu.uB.value = b; lu.uA.value = .85;
    const u = mat.uniforms; u.uT.value = clock; u.u1.value = u1; u.u2.value = u2; u.uB.value = b; u.uO.value = grow * 1.05; u.uLi.value = ease(clamp(clock / 1.2)) * (1 + b * .45) * mix(1, .8, e2); u.uL.value.set(lx, ly + .12, lz + .42);
    if (down) { const k = 2 * D * Math.tan(cam.fov * PI / 360) / H; ray[0] += ((down[0] - W / 2) * k + cam.position.x - ray[0]) * .3; ray[1] += (-(down[1] - H / 2) * k + cam.position.y - ray[1]) * .3; } u.uP.value.set(ray[0], ray[1], press * (1 - dive));
    embers.forEach((e, k) => { e.rotation.y = clock * (.02 + k * .012); e.position.y = Math.sin(clock * .2 + k) * .12; e.material.opacity = (.55 + .4 * Math.sin(clock * (1.1 + k * .5) + k * 2)) * clamp(clock); });
    const fo = state > 1 ? clamp((s - 4.4) / 1.6) : 0; flies.forEach(f => { const v = f.u, a = Math.sin(clock * 11 + v.p) * .95; f.visible = fo > 0; f.position.set(v.x + Math.sin(clock * .7 + v.p) * .13, v.y + Math.sin(clock * .9 + v.p * 2) * .16, v.z); f.rotation.set(-.35, Math.sin(clock * .5 + v.p) * .5, Math.sin(clock * .6 + v.p) * .45); f.scale.setScalar(v.s); v.l.rotation.y = -a; v.q.rotation.y = a; v.l.material.opacity = v.q.material.opacity = fo * .92; });
    if (post) post.draw(Math.pow(dive, 5) * .10); else { R3.setRenderTarget(null); R3.render(scene, cam); }
    if (done && ((state === 1 && s > 3.1) || (state === 2 && s > 5.1))) { const f = done; done = null; f(state); }
  };
  const load = () => new Promise((ok, no) => { if (window.THREE) return ok(); const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  let ready;
  return {
    sync: null,
    init(c) {
      return ready = ready || load().then(async () => {
        canvas = c; T = window.THREE; R3 = new T.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' }); R3.setClearColor(0x060204, 1);
        scene = new T.Scene(); cam = new T.PerspectiveCamera(38, 1, .03, 40); buildFlowers(); await wait(); buildLotus(); await wait(); buildAir(); buildPost(); fit(); await wait(); R3.compile(scene, cam); addEventListener('resize', () => live && fit());
        const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        c.addEventListener('pointerdown', e => { down = at(e); moved = 0; const k = V.length ? 2 * V[Math.min(state, 2)][0] * Math.tan(cam.fov * PI / 360) / H : 0; ray[0] = (down[0] - W / 2) * k; ray[1] = -(down[1] - H / 2) * k + cam.position.y; c.setPointerCapture && c.setPointerCapture(e.pointerId); });
        c.addEventListener('pointermove', e => { const p = at(e); aim = [p[0] / W * 2 - 1, p[1] / H * 2 - 1]; if (down) { moved += Math.hypot(p[0] - down[0], p[1] - down[1]); down = p; } });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => c.addEventListener(k, () => { down = null; })); return true;
      });
    },
    show() { live = true; state = 0; count(); clock = 0; frames = bad = 0; done = null; down = null; prev = t0 = performance.now(); fit(); requestAnimationFrame(frame); },
    /* a tap moves on: word -> heart -> her face. A drag only plays with the flowers. */
    go(f) { if (moved > 14 || done || state > 1 || performance.now() - t0 < 2300) { moved = 0; return 0; } state++; count(); tS = performance.now(); done = f; return state; },
    hide() { live = false; },
    stats: () => ({ slow, post: !!post, state })
  };
})();
