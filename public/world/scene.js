/* The one continuous picture behind the page.
   A world is a ball with dotted land on it, with ships on its seas. A globe of 25,000 worlds is itself a ball with dotted land on it.
   The same 25,000 grains then stream down the branches of the map.
   Last, every place on the globe opens into a ring. The rings are the circles of a sphere in four dimensions (the Hopf map), so each one is linked through every other one.
   draw(view) paints one frame. All positions are in pixels from the middle of the screen unless noted. Nothing here knows about scrolling. */
(function () {
  'use strict';
  const G = window.GX, rad = Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const RG = 222, EDGE = 1.0527, NEAR = 3.2;             // radius of the globe of worlds, ball edge for a ball drawn in perspective, distance that counts as "inside a world"
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  /* rotation that brings (lon, lat) to the front, column by column */
  const spin = (lon, lat) => { const a = lon * rad, b = lat * rad, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return [ca, -sa * sb, sa * cb, 0, cb, sb, -sa, -ca * sb, ca * cb]; };
  const turn = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];

  /* land as a lookup */
  const LAND = window.LAND, bits = atob(LAND.bits);
  const isLand = (la, lo) => { const c = Math.min(LAND.h - 1, Math.floor((90 - la) / 180 * LAND.h)) * LAND.w + (Math.floor((lo + 180) / 360 * LAND.w) % LAND.w); return (bits.charCodeAt(c >> 3) & (128 >> (c & 7))) !== 0; };
  /* evenly spread points over the land */
  function landPoints(n) {
    const out = [], ll = [], ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) { const la = Math.asin(1 - (i + 0.5) / n * 2) / rad; if (la < -60) continue; const lo = ((i * ga / rad) % 360) - 180; if (isLand(la, lo)) { const v = G.dir(la, lo); out.push(v[0], v[1], v[2]); ll.push(la, lo); } }
    return { v: out, ll };
  }
  const many = landPoints(100000), N = 25000, dirs = Float32Array.from(many.v.slice(0, N * 3)), latlon = many.ll;

  const f3 = c => `vec3(${c.map(x => (x / 255).toFixed(4)).join(',')})`;
  const HEAT = `vec3 heat(float v){vec3 c=${f3(G.STOPS[0][1])};${G.STOPS.slice(1).map((s, i) => `c=mix(c,${f3(s[1])},clamp((v-(${G.STOPS[i][0].toFixed(2)}))/${(s[0] - G.STOPS[i][0]).toFixed(2)},0.,1.));`).join('')}return c;}`;
  const INK = 'vec3(.051,.078,.09)';
  const BALL = `uniform sampler2D uLand;
    float land(vec3 n){return texture(uLand,vec2(atan(n.x,n.z)/6.2831853+.5,.5-asin(clamp(n.y,-1.,1.))/3.14159265)).r;}
    vec3 lit(vec3 base,vec3 n){float l=dot(n,normalize(vec3(-.42,.62,.66)));return base*(.60+.46*max(l,0.))+vec3(1.)*.16*pow(max(l,0.),9.)-vec3(.05)*(1.-n.z);}`;

  function make(cv) {
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const cover = gl.getParameter(gl.SAMPLES) > 1;
    const prog = (vs, fs) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); }
      return { p, u };
    };
    const buf = (arr, use) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, use || gl.STATIC_DRAW); return b; };
    const vao = list => { const v = gl.createVertexArray(); gl.bindVertexArray(v); list.forEach(([p, name, b, size, div]) => { const l = gl.getAttribLocation(p.p, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); if (div) gl.vertexAttribDivisor(l, div); }); gl.bindVertexArray(null); return v; };

    /* ---- page colour, and the dark outside it ---- */
    const pBg = prog(`in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}`, `uniform vec2 uHalf;uniform float uDpr;uniform vec3 uDisc,uFlood,uOld,uNew;uniform float uOut,uHalo;uniform vec4 uRip[3];out vec4 o;
      void main(){vec2 p=gl_FragCoord.xy/uDpr-uHalf;vec3 page=mix(uOld,uNew,1.-smoothstep(uFlood.z-1.,uFlood.z+1.,length(p-uFlood.xy)));
      float d=length(p-uDisc.xy)-uDisc.z;float r=length(p)/length(uHalf);
      vec3 sky=mix(vec3(.052,.079,.092),vec3(.020,.032,.040),smoothstep(.0,1.,r));
      sky+=page*(.34*exp(-max(d,0.)/(uDisc.z*.22+6.))+.10*exp(-max(d,0.)/(uDisc.z*1.1+20.)))*uHalo;
      for(int i=0;i<3;i++){float e=length(p-uRip[i].xy)-uRip[i].z;float w=1.2+uRip[i].z*.012;sky+=mix(vec3(.6,.75,.8),page,.6)*uRip[i].w*(exp(-e*e/(w*w))+.25*exp(-max(-e,0.)/(uRip[i].z*.25+1.))*step(e,0.));}
      vec3 c=mix(page,sky,smoothstep(-1.,1.,d)*step(.0005,uOut));
      c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c,1.);}`);
    const vBg = vao([[pBg, 'q', buf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2]]);
    const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

    /* ---- one ball: the dark sea under the globe of worlds, or the world being looked at ---- */
    const pBall = prog(`in vec2 q;uniform vec2 uHalf,uC;uniform float uR;out vec2 v;out vec2 s;void main(){v=q*(1.+2./uR);s=uC+v*uR;gl_Position=vec4(s/uHalf,0.,1.);}`,
      `${BALL}in vec2 v;in vec2 s;uniform float uR,uKind,uOut,uAlpha,uSolid;uniform vec2 uFade;uniform vec3 uCol;uniform mat3 uTurn;out vec4 o;
      void main(){float r=length(v);float a=clamp((1.-r)*uR+.5,0.,1.)*uAlpha;if(a<=0.)discard;vec3 n=vec3(v,sqrt(max(0.,1.-r*r)));
      if(uKind<.5){float rim=pow(1.-n.z,3.);vec3 c=mix(vec3(.050,.078,.092),vec3(.088,.128,.147),smoothstep(-.7,1.,dot(n,normalize(vec3(-.5,.6,.5)))));c+=vec3(.20,.30,.34)*rim*(.25+.75*smoothstep(-.6,.9,n.y-n.x));o=vec4(c*a,a);return;}
      float h=length(v-vec2(-.28,.44));vec3 inside=mix(uCol,vec3(1.),mix(.92,.10,smoothstep(0.,1.25,h)));inside*=1.-.10*smoothstep(.72,1.,r);
      vec3 outside=lit(uCol,n);if(uSolid>.001)outside=mix(outside,${INK},land(transpose(uTurn)*n)*.78*uSolid);
      a*=mix(smoothstep(uFade.x,uFade.y,s.x),1.,uOut);vec3 c=mix(inside,outside,uOut);o=vec4(c*a,a);}`);
    const vBall = vao([[pBall, 'q', quad, 2]]);

    /* ---- the 25,000 worlds ---- */
    const seeds = new Float32Array(N); { let x = 1; for (let i = 0; i < N; i++) { x = (x * 16807) % 2147483647; seeds[i] = x / 2147483647; } }
    const pW = prog(`in vec2 q;in vec3 P;in vec3 X;in float val;in float seed;in float lum;
      uniform vec2 uHalf,uC;uniform mat3 uG;uniform float uCam,uF,uM,uGrain,uMin,uT,uOff,uSwirl;uniform int uHide;out vec2 v;out float vR;out vec3 vCol;out vec2 vRot;
      ${HEAT}
      void main(){vec3 n=uG*P;vec3 g=n*${RG.toFixed(1)};float e=clamp(uM*1.7-seed*.7,0.,1.);e=e*e*(3.-2.*e);
        float k=uF/uCam;vec3 x=vec3((X.xy-uC)/k,X.z/k);
        vec3 p=mix(g,x,e);float a=sin(3.14159*e);p+=a*uSwirl*vec3(sin(seed*41.+uT*.3),.55+.6*cos(seed*63.),.9*sin(seed*97.));
        float w=uCam-p.z;float hz=${RG.toFixed(1)}/uCam;float vis=mix(smoothstep(0.,.10,(n.z-hz)/(1.-hz)),1.,smoothstep(0.,.3,e));
        float r=uF/max(w,.5);r=max(mix(r,uGrain,e),uMin)*vis*step(.6,w)*mix(1.,.5+.75*lum,uOff)*smoothstep(0.,.12,mix(1.,lum,e));if(gl_InstanceID==uHide)r=0.;
        vR=r;v=q*(1.+1./max(r,.6));vec2 c=uC+p.xy*uF/max(w,.5);gl_Position=vec4((c+v*r)/uHalf,1.-2./max(w,1.),1.);if(r<=0.)gl_Position=vec4(2.,2.,2.,1.);
        vCol=mix(heat(val),vec3(.17,.25,.29)+.04*seed,(1.-clamp(lum,0.,1.))*uOff);
        float t=seed*6.2831+uT*.22;vRot=vec2(cos(t),sin(t));}`,
      `${BALL}in vec2 v;in float vR;in vec3 vCol;in vec2 vRot;out vec4 o;
      void main(){float r=length(v);float a=clamp((1.-r)*vR+.5,0.,1.);if(a<${cover ? '.02' : '.5'})discard;vec3 n=vec3(v,sqrt(max(0.,1.-min(r*r,1.))));
      vec3 c=lit(vCol,n);if(vR>4.)c=mix(c,${INK},land(vec3(n.x*vRot.x+n.z*vRot.y,n.y,-n.x*vRot.y+n.z*vRot.x))*.78*smoothstep(4.,10.,vR));o=vec4(c,a);}`);
    const bP = buf(dirs), bS = buf(seeds), bX = buf(new Float32Array(N * 3), gl.DYNAMIC_DRAW), bV = buf(new Float32Array(N), gl.DYNAMIC_DRAW), bL = buf(new Float32Array(N).fill(1), gl.DYNAMIC_DRAW);
    const vW = vao([[pW, 'q', quad, 2], [pW, 'P', bP, 3, 1], [pW, 'X', bX, 3, 1], [pW, 'val', bV, 1, 1], [pW, 'seed', bS, 1, 1], [pW, 'lum', bL, 1, 1]]);

    /* ---- dots of land on the world being looked at, and the lines across it ---- */
    const D = NEAR.toFixed(1), FRAG = `in float vA;in float vC;uniform vec3 uCol;out vec4 o;void main(){float a=vA*(1.-smoothstep(.36,.5,length(gl_PointCoord-.5)));vec3 c=mix(uCol,vec3(1.),vC);o=vec4(c*a,a);}`;
    const HEAD = `in vec4 a;uniform mat3 uTurn;uniform vec2 uHalf,uC,uFade;uniform float uR,uP,uOut,uAlpha;out float vA;out float vC;vec3 place(vec3 a){vec3 p=uTurn*a;return vec3(p.xy*(${D}/(${D}-p.z)),p.z);}
      float side(float x){return mix(smoothstep(uFade.x,uFade.y,x),1.,uOut);}float menu(float y){return 1.-smoothstep(uHalf.y-92.,uHalf.y-60.,y);}`;
    const pDot = prog(HEAD + `uniform vec3 uE[3];uniform vec2 uW[3];void main(){float d=0.;for(int i=0;i<3;i++){float q=(acos(clamp(dot(a.xyz,uE[i]),-1.,1.))-uW[i].x)/.1;d+=uW[i].y*exp(-q*q);}
      vec3 p=place(a.xyz*(1.+d));vec2 s=uC+p.xy*uR;gl_Position=vec4(s/uHalf,0.,1.);vA=mix(.07,.88,smoothstep(.26,.46,p.z))*side(s.x)*uAlpha;vC=clamp(d*7.,0.,1.);gl_PointSize=uP*(.8+.4*a.w)*(1.+d*9.)*(.72+.4*max(p.z,0.));}`, FRAG);
    const pArc = prog(HEAD + `uniform float uT,uM,uHead,uSize;void main(){vec3 p=place(a.xyz);vec2 s=uC+p.xy*uR;gl_Position=vec4(s/uHalf,0.,1.);float hid=step(length(p.xy),${EDGE})*(1.-smoothstep(.2,.4,p.z));float v;float z=1.;
      if(uM<.5){float q=fract(a.w*2.-uT);v=.16+.8*smoothstep(.8,1.,q);z=.62+.8*smoothstep(.8,1.,q);vC=0.;}
      else{float on=step(a.w,uHead);float nr=1.-smoothstep(0.,.05,uHead-a.w);v=on;z=1.+1.5*nr*on*step(uHead,.999);vC=nr*on*step(uHead,.999);float q=fract(a.w-uT*.9);float glint=smoothstep(.94,1.,q)*step(.999,uHead);z+=glint*.9;vC=max(vC,glint);}
      vA=v*(1.-hid*.96)*side(s.x)*menu(s.y)*uAlpha;gl_PointSize=uP*uSize*z;}`, FRAG);
    const dotSet = n => { const p = landPoints(n).v, m = p.length / 3, a = new Float32Array(m * 4); for (let i = 0; i < m; i++) { a[i * 4] = p[i * 3]; a[i * 4 + 1] = p[i * 3 + 1]; a[i * 4 + 2] = p[i * 3 + 2]; a[i * 4 + 3] = seeds[i % N]; } return { v: vao([[pDot, 'a', buf(a), 4]]), n: m }; };
    let dots = null, dotN = 0;
    function arc(a, b, lift, n) {
      const w = Math.acos(clamp(dot(a, b), -1, 1)) || 1e-4, s = Math.sin(w), out = new Float32Array((n + 1) * 4), h = lift + 0.24 * w / Math.PI;
      for (let i = 0; i <= n; i++) { const t = i / n, p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s, r = 1 + h * Math.sin(Math.PI * t); out.set([(a[0] * p + b[0] * q) * r, (a[1] * p + b[1] * q) * r, (a[2] * p + b[2] * q) * r, t], i * 4); }
      return out;
    }
    const line = (a, b, lift, n) => { const b0 = buf(arc(a, b, lift, n)); return { b: b0, v: vao([[pArc, 'a', b0, 4]]), n: n + 1 }; };

    /* ---- ships: they follow sea lanes, wait where a strait is shut, and take the long way round ---- */
    const ASIA = [[31, 122.5], [27, 121], [21.5, 115], [10, 110], [1.2, 104.3], [5.8, 96], [5.6, 80]], RED = [[12.4, 52], [12.6, 43.3], [20, 38.6], [27.5, 34.2], [30, 32.5]], MED = [[32.2, 31.5], [34.5, 22], [37.3, 10.5], [36, -5.6], [37, -9.6], [43.6, -10], [49, -5], [51.2, 1.8]];
    const CAPE = [[5.6, 80], [-12, 62], [-29, 38], [-35.8, 22], [-33, 15], [-8, -4], [9, -19], [28, -16], [43.6, -10.5], [49, -5], [51.2, 1.8]], GULF = [[29, 49.5], [26.6, 52.5], [26.5, 56.4], [24.5, 59]];
    const flip = a => a.slice().reverse(), LANES = [
      { p: ASIA.concat(RED, MED), n: 80, at: [30, 32.5], by: 'suez' }, { p: flip(ASIA.concat(RED, MED)), n: 60, at: [30, 32.5], by: 'suez' }, { p: ASIA.concat(CAPE), n: 90, on: 'suez' }, { p: flip(ASIA.concat(CAPE)), n: 60, on: 'suez' },
      { p: GULF.concat([[12, 68], [5.6, 80]], flip(ASIA).slice(1)), n: 74, at: [26.5, 56.4], by: 'hormuz', off: 'fusion' }, { p: GULF.concat([[19, 71.5]]), n: 26, at: [26.5, 56.4], by: 'hormuz', off: 'fusion' }, { p: GULF.concat(RED.slice(0), MED), n: 30, at: [26.5, 56.4], by: 'hormuz', off: 'suez' },
      { p: [[31, 122.5], [36, 142], [46, 170], [46, -160], [40, -135], [33.6, -118.5]], n: 60 }, { p: [[24.3, 122], [34, 141], [44, 170], [44, -160], [38, -130], [37.7, -123]], n: 34, off: 'taiwan' },
      { p: [[40.4, -73.5], [44, -50], [49.5, -12], [50.2, -1], [51.8, 3]], n: 36 }, { p: [[29, -94], [24.5, -82.5], [30, -76], [44, -35], [49.5, -8], [51.2, 1.8]], n: 30 }, { p: [[-24.2, -45.8], [-8, -33], [15, -24], [43.6, -11], [49, -5], [51.2, 1.8]], n: 26 },
      { p: [[-24.2, -45.8], [-36, 10], [-36.5, 24], [-20, 65], [-7, 104.8], [2, 107], [21.5, 115], [31, 122.5]], n: 34 }, { p: [[-20, 117], [-9, 116], [3, 121], [20, 121.8], [31, 122.5]], n: 30 }, { p: [[35, 140.5], [15, 146], [-10, 156], [-33.8, 152]], n: 20 }
    ];
    const TAIL = 4; let shipN = 0; LANES.forEach((l, li) => {
      const v = l.p.map(q => G.dir(q[0], q[1])), cum = [0]; for (let i = 1; i < v.length; i++) cum.push(cum[i - 1] + Math.acos(clamp(dot(v[i - 1], v[i]), -1, 1))); const T = cum[cum.length - 1], M = 260; l.t = new Float32Array((M + 1) * 3); l.len = T; l.ub = 1; let bd = -2;
      for (let i = 0, k = 0; i <= M; i++) { const s = T * i / M; while (k < v.length - 2 && s > cum[k + 1]) k++; const w = cum[k + 1] - cum[k], f = (s - cum[k]) / w, a = Math.sin((1 - f) * w) / Math.sin(w), b = Math.sin(f * w) / Math.sin(w); for (let c = 0; c < 3; c++) l.t[i * 3 + c] = v[k][c] * a + v[k + 1][c] * b; }
      if (l.at) { const g = G.dir(l.at[0], l.at[1]); for (let i = 0; i <= M; i++) { const d = l.t[i * 3] * g[0] + l.t[i * 3 + 1] * g[1] + l.t[i * 3 + 2] * g[2]; if (d > bd) { bd = d; l.ub = i / M; } } }
      l.u = Float32Array.from({ length: l.n }, (_, i) => (i + seeds[li * 97 + i]) / l.n); l.a = new Float32Array(l.n).fill(l.on ? 0 : 1); l.s = Float32Array.from({ length: l.n }, (_, i) => 0.8 + 0.4 * seeds[li * 31 + i + 500]); shipN += l.n;
    });
    const shipA = new Float32Array(shipN * TAIL * 4), bShip = buf(shipA, gl.DYNAMIC_DRAW), pShip = prog(HEAD + `void main(){vec3 p=place(a.xyz*1.006);vec2 s=uC+p.xy*uR;gl_Position=vec4(s/uHalf,0.,1.);vA=clamp(a.w,0.,1.)*smoothstep(.28,.5,p.z)*side(s.x)*uAlpha;vC=0.;gl_PointSize=uP*(.45+.55*a.w)*(.7+.4*max(p.z,0.));}`, FRAG), vShip = vao([[pShip, 'a', bShip, 4]]);
    function sail(dt, ev) {
      let o = 0; LANES.forEach(l => { const shut = l.by ? clamp(ev[l.by] || 0, 0, 1) : 0, show = clamp((l.on ? clamp((ev[l.on] || 0) * 1.3, 0, 1) : 1) - (l.off ? ev[l.off] || 0 : 0), 0, 1), v = 0.115 / l.len;
        for (let i = 0; i < l.n; i++) { let u = l.u[i]; const line = l.ub - 0.004 - 0.075 * seeds[i * 13 + 7], before = l.by && u < l.ub, go = v * l.s[i] * dt * (before ? 1 - 0.55 * shut : 1); let still = false;
          if (before && shut > 0.7 && u + go > line) { still = true; if (u < line) u = line; } else u += go; if (u > 1) { u -= 1; l.a[i] = 0; } l.u[i] = u; const edge = Math.min(1, u * 25, (1 - u) * 25); l.a[i] += (show - l.a[i]) * Math.min(1, dt * 1.6);
          for (let k = 0; k < TAIL; k++) { const q = clamp(u - (still ? 0 : k * 0.0085 / l.len), 0, 1) * 260, j = Math.min(259, Math.floor(q)), f = q - j, t = l.t; for (let c = 0; c < 3; c++) shipA[o++] = t[j * 3 + c] * (1 - f) + t[j * 3 + 3 + c] * f; shipA[o++] = l.a[i] * edge * (1 - k * 0.27); } } });
      gl.bindBuffer(gl.ARRAY_BUFFER, bShip); gl.bufferSubData(gl.ARRAY_BUFFER, 0, shipA);
    }

    /* ---- what each event draws on and around the planet, all in the same dots. a.w runs along the shape, and a glint follows it.
       A shape can turn about its own axis, and the asteroid flies in along its trail ---- */
    const pFut = prog(HEAD + `uniform float uT,uOn,uB;uniform vec3 uO;void main(){vec3 p=place(a.xyz+uO);vec2 s=uC+p.xy*uR;gl_Position=vec4(s/uHalf,0.,1.);float ins=step(length(p.xy),${EDGE}),hid=ins*(1.-smoothstep(.12,.36,p.z));
      float q=fract(a.w-uT),g=smoothstep(.86,1.,q);vA=(uB+(1.-uB)*g)*(1.-hid)*mix(1.,.45,(1.-ins)*step(p.z,0.))*side(s.x)*menu(s.y)*uAlpha;vC=max(uOn*(1.-ins),0.);gl_PointSize=uP*(.55+.75*uB+(1.7-1.45*uB)*g)*(.9+.35*p.z);}`, FRAG);
    const SOLID = { orbit: 0.86, fusion: 0.8, hearts: 0.8, taiwan: 0.86, farms: 0.74, asteroid: 0.3, rock: 0.95, monsoon: 0.66, metals: 0.66, hormuz: 0.9, suez: 0.5, robots: 0.66, rates: 0.42 }, futs = {}, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const spot = id => { const e = G.event(id); return G.dir(e.lat, e.lon); }, D0 = (la, lo) => G.dir(la, lo);
    /* a flat place floating over a spot: x and y along the ground, h from the middle of the planet */
    const over = c => { const u = unit(cross([0, 1, 0], c)), v = cross(c, u); return (x, y, h) => [u[0] * x + v[0] * y + c[0] * h, u[1] * x + v[1] * y + c[1] * h, u[2] * x + v[2] * y + c[2] * h]; };
    const hoop = n => { const u = unit(cross(n, [0, 0, 1])), v = cross(n, u); return (t, r, h) => [0, 1, 2].map(i => (u[i] * Math.cos(t) + v[i] * Math.sin(t)) * r + n[i] * h); };
    const CITY = [[25.2, 55.3], [28.6, 77.2], [1.3, 103.8], [35.7, 139.7], [51.5, -0.1], [40.7, -74], [34, -118], [-23.5, -46.6], [-33.9, 151.2], [6.5, 3.4], [30, 31.2], [19, 72.8], [22.3, 114.2], [48.9, 2.3], [55.7, 37.6], [-26.2, 28], [19.4, -99.1], [41, 29]];
    const TRIP = q => { const o = spot('asteroid'), n = unit(cross(o, [0.35, 1, 0.1])), w = cross(n, o), a = -2.5 * q, r = 1.36 + 1.5 * q * q; return [0, 1, 2].map(i => (o[i] * Math.cos(a) + w[i] * Math.sin(a)) * r + n[i] * 0.5 * q); };
    const FUT = {
      /* now */
      hormuz(put) {                                                                /* oil that cannot leave piles up round the Gulf */
        [[29.3, 47.9], [26.6, 50.1], [25.2, 51.5], [24.2, 54.2], [29, 50.8], [27, 53.6], [30.3, 48.4]].forEach((q, k) => { const p = over(D0(q[0], q[1])), n = 9 + (k * 5 % 7); for (let h = 0; h < n; h++) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28318; put(p(0.0105 * Math.cos(a), 0.0105 * Math.sin(a), 1.008 + h * 0.013), h / n * 0.8 + k * 0.11); } });
      },
      rates(put) {                                                                 /* cheap money runs out of New York */
        const c = spot('rates'), p = over(c); [0.045, 0.08, 0.115].forEach((r, k) => { const n = 60 + k * 50; for (let i = 0; i < n; i++) put(p(r * Math.cos(i / n * 6.28318), r * Math.sin(i / n * 6.28318), 1.07 - k * 0.018), k * 0.12); });
        CITY.concat([[37.8, -122.4], [43.7, -79.4], [-34.6, -58.4], [-1.3, 36.8], [31.2, 121.5], [37.5, 127], [59.3, 18], [13, 77.6]]).forEach((q, k) => { const d = D0(q[0], q[1]); if (dot(d, c) < 0.98) along(put, c, d, 0.03, 96, k * 0.13); });
      },
      taiwan(put) {                                                                /* one big chip over the island */
        const p = over(spot('taiwan')), s = 0.0106, h = 1.17; for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const m = Math.max(Math.abs(i), Math.abs(j)); if (m >= 11 || m <= 4 || ((i % 4 === 0 || j % 4 === 0) && m < 11 && m > 5)) put(p(i * s, j * s, h), m / 12 * 0.8); }
        for (let e = 0; e < 4; e++) for (let i = -4; i <= 4; i++) for (let k = 0; k < 5; k++) { const a = i * 0.028, b = 0.139 + k * 0.009, q = e & 1 ? b : -b; put(e < 2 ? p(q, a, h) : p(a, q, h), 0.82 + k * 0.03); } for (let k = 0; k < 15; k++) put(p(0, 0, 1.01 + k * 0.0107), k * 0.05);
      },
      suez(put) {                                                                  /* the long way round Africa */
        const v = [[5.6, 80], [-12, 62], [-29, 38], [-35.8, 22], [-33, 15], [-8, -4], [9, -19], [28, -16], [43.6, -10.5], [49, -5]].map(q => D0(q[0], q[1])); for (let k = 0; k < v.length - 1; k++) { const w = Math.acos(clamp(dot(v[k], v[k + 1]), -1, 1)), n = Math.round(w / 0.0125); for (let i = 0; i < n; i++) { const f = i / n, a = Math.sin((1 - f) * w) / Math.sin(w), b = Math.sin(f * w) / Math.sin(w); put([0, 1, 2].map(c => (v[k][c] * a + v[k + 1][c] * b) * 1.012), (k + f) * 0.32); } }
      },
      monsoon(put) {                                                               /* one great turning cloud, and the rain under it */
        const c = spot('monsoon'), p = over(c); let s = 1; const R = () => (s = s * 16807 % 2147483647) / 2147483647 - 0.5; for (let k = 0; k < 4; k++) for (let i = 0; i < 300; i++) { const q = i / 300, r = 0.018 + 0.25 * q, t = k * 1.5708 - q * 4.6, w = 0.006 + 0.026 * q; put(p(r * Math.cos(t) + R() * w * 1.6, r * Math.sin(t) + R() * w * 1.6, 1.105 - 0.03 * q + R() * 0.012), q * 1.6 + k * 0.25); }
        for (let i = 0; i < 130; i++) { const r = 0.225 * Math.sqrt((i + 0.5) / 130), t = i * 2.39996; for (let k = 0; k < 6; k++) put(p(r * Math.cos(t), r * Math.sin(t), 1.07 - k * 0.0112), i * 0.618 + k * 0.045); } return { n: c, w: 0.32 };
      },
      agents(put) { const c = spot('agents'); CITY.concat([[47.6, -122.3], [41.9, -87.6], [30.3, -97.7], [43.7, -79.4], [53.3, -6.3], [52.5, 13.4], [59.3, 18], [13, 77.6], [17.4, 78.5], [14.6, 121], [31.2, 121.5], [37.5, 127], [-37.8, 145], [-34.6, -58.4], [4.7, -74], [-1.3, 36.8]]).forEach((q, k) => along(put, c, D0(q[0], q[1]), 0.02, 74, k * 0.21)); CITY.forEach((q, k) => { const p = over(D0(q[0], q[1])); for (let i = 0; i < 16; i++) put(p(((i & 3) - 1.5) * 0.013, ((i >> 2) - 1.5) * 0.013, 1.012), k * 0.17 + i * 0.03); }); },
      metals(put) {                                                                /* the mine is full, and every line out of it is cut */
        const c = spot('metals'), p = over(c); for (let h = 0; h < 11; h++) { const r = 0.1 * (1 - h / 11) + 0.004, n = Math.round(r * 380) + 3; for (let i = 0; i < n; i++) put(p(r * Math.cos(i / n * 6.28318 + h), r * Math.sin(i / n * 6.28318 + h), 1.01 + h * 0.0095), h * 0.07); }
        [[35.7, 139.7], [37.5, 127], [24.8, 121], [52.5, 13.4], [48.1, 11.6], [42.3, -83], [47.6, -122.3], [28.6, 77.2], [51.5, -0.1], [55.7, 37.6], [-33.9, 151.2], [21, 105.8]].forEach((q, k) => { const a = arc(c, D0(q[0], q[1]), 0.05, 90); for (let i = 5; i <= 90; i++) if (i < 34 || (i > 40 && i % 9 === 0)) put([a[i * 4], a[i * 4 + 1], a[i * 4 + 2]], i < 34 ? i / 90 + k * 0.1 : 0); });
      },
      peace(put) {                                                                 /* one unbroken line through every capital */
        const v = [[46.2, 6.1], [52.5, 13.4], [55.7, 37.6], [41.7, 44.8], [35.7, 51.4], [28.6, 77.2], [39.9, 116.4], [37.5, 127], [35.7, 139.7], [-6.2, 106.8], [-35.3, 149.1], [-0.2, -78.5], [38.9, -77], [-15.8, -47.9], [9, 7.5], [-1.3, 36.8], [31.8, 35.2], [38.7, -9.1]].map(q => D0(q[0], q[1])); v.forEach((a, i) => { for (let k = 0; k < 2; k++) along(put, a, v[(i + 1) % v.length], 0.018 + k * 0.022, 84, i * 0.4 + k * 0.5); });
      },
      /* next */
      orbit(put) {                                                                 /* a ring of factories */
        const n = unit([0.18, 0.95, 0.245]), at = hoop(n);
        [1.33, 1.37, 1.41].forEach((r, k) => { for (let i = 0; i < 620; i++) { const t = i / 620 * 6.28318; put(at(t, r, 0), i / 620 * 3 + k * 0.33); } });
        for (let k = 0; k < 14; k++) { const t0 = k / 14 * 6.28318; for (let i = 0; i < 9; i++) for (let j = -2; j <= 2; j++) put(at(t0 + (i - 4) * 0.011, 1.37 + j * 0.012, 0), k / 14 * 3); for (let i = -9; i <= 9; i++) if (Math.abs(i) > 2) for (let j = -1; j <= 1; j++) put(at(t0 + j * 0.016, 1.37, i * 0.013), k / 14 * 3 + Math.abs(i) * 0.02); } return { n, w: 0.045 };
      },
      fusion(put) {                                                                /* a small sun over France, and power running out of it */
        const c = spot('fusion'), u = unit(cross(c, [0, 1, 0])), v = cross(c, u); for (let i = 0; i < 2600; i++) { const t = i * 2.39996, f = i * 0.7548777 % 1 * 6.28318, r = 0.19 + 0.066 * Math.cos(f), h = 1.2 + 0.066 * Math.sin(f); put([0, 1, 2].map(k => (u[k] * Math.cos(t) + v[k] * Math.sin(t)) * r + c[k] * h), (t / 6.28318) % 1 * 2 + f * 0.1); }
        [[25, 55], [30, 31], [19, 72.8], [-34, 18.4], [34, -118], [-12, -77], [-32, 115.8], [24.7, 46.7], [33.6, -7.6], [40.7, -74], [31.2, 121.5], [59, 18]].forEach((q, k) => along(put, c, D0(q[0], q[1]), 0.03, 90, k * 0.13));
      },
      flight(put) {                                                                /* flights between every big city */
        const C = CITY.map(q => D0(q[0], q[1])); let k = 0;
        C.forEach((a, i) => C.forEach((b, j) => { if (j > i && dot(a, b) > -0.35 && (i * 7 + j * 5) % 3) along(put, i % 2 ? a : b, i % 2 ? b : a, 0.035, 56, (k++ * 0.618) % 1); }));
      },
      robots(put) {                                                                /* a column of robots on every stretch of land, waking outwards from Tokyo */
        const o = spot('robots'), p = landPoints(2600).v; for (let i = 0; i < p.length; i += 3) { const v = [p[i], p[i + 1], p[i + 2]], d = Math.acos(clamp(dot(v, o), -1, 1)) / Math.PI, h = 3 + (i * 7919 % 7); for (let k = 0; k < h; k++) put(v.map(q => q * (1.012 + k * 0.014)), 3 - d * 3); }
      },
      hearts(put) {                                                                /* a double helix once round the planet */
        const n = unit([0.116, 0.92, -0.41]), at = hoop(n);
        for (let s = 0; s < 2; s++) for (let i = 0; i < 1300; i++) { const t = i / 1300 * 6.28318, f = t * 13 + s * Math.PI; put(at(t, 1.34 + 0.075 * Math.cos(f), 0.075 * Math.sin(f)), i / 1300 * 4); }
        for (let i = 0; i < 104; i++) { const t = i / 104 * 6.28318, f = t * 13; for (let k = -4; k <= 4; k++) put(at(t, 1.34 + 0.075 * Math.cos(f) * k / 5, 0.075 * Math.sin(f) * k / 5), i / 104 * 4); } return { n, w: -0.05 };
      },
      think(put) {                                                                 /* one thought reaching everywhere */
        const o = spot('think'), p = landPoints(330).v; for (let i = 0, k = 0; i < p.length; i += 3, k++) along(put, o, [p[i], p[i + 1], p[i + 2]], 0.03 + (k % 5) * 0.02, 64, (k * 0.618) % 1);
      },
      farms(put) {                                                                 /* food towers: floors of seeds, one above the other */
        const floor = (c, h, R, n, w) => { const p = over(c); for (let i = 0; i < n; i++) { const r = R * Math.sqrt((i + 0.5) / n), t = i * 2.39996; put(p(r * Math.cos(t), r * Math.sin(t), h), r / R * 0.6 + w); } };
        for (let k = 0; k < 6; k++) floor(spot('farms'), 1.05 + k * 0.05, 0.19 - k * 0.021, 300 - k * 34, k * 0.14);
        CITY.concat([[-12, -77], [15, 30], [40, 116], [50, 20], [-3, -60]]).forEach((q, k) => { for (let f = 0; f < 3; f++) floor(D0(q[0], q[1]), 1.03 + f * 0.028, 0.05 - f * 0.009, 58 - f * 14, k * 0.17 + f * 0.1); });
      },
      asteroid(put) { for (let i = 0; i < 760; i++) { const q = 0.06 + i / 760 * 0.94, p = TRIP(q); put(p.map((v, k) => v + 0.012 * Math.sin(i * (2.1 + k))), i / 760 * 2.5); } },
      rock(put) { const c = TRIP(0); for (let i = 0; i < 1500; i++) { const z = 1 - (i + 0.5) / 750, r = Math.sqrt(1 - z * z), t = i * 2.39996, d = [r * Math.cos(t), z, r * Math.sin(t)], b = 0.165 * (1 + 0.16 * Math.sin(d[0] * 3.1 + 1) * Math.cos(d[1] * 3.7) + 0.11 * Math.sin(d[2] * 6.3 + d[0] * 4) - 0.2 * Math.exp(-14 * (1 - dot(d, [0.55, 0.45, 0.7]))) - 0.17 * Math.exp(-20 * (1 - dot(d, [-0.4, -0.2, 0.89])))); put([0, 1, 2].map(k => c[k] + d[k] * b * (k === 0 ? 1.25 : 0.92)), t * 0.02); } }
    };
    function along(put, a, b, lift, n, w0) { const q = arc(a, b, lift, n); for (let i = 0; i <= n; i++) put([q[i * 4], q[i * 4 + 1], q[i * 4 + 2]], w0 + i / n); }
    /* built when first needed, and again when the event has moved to another country */
    function fut(id) {
      const e = id === 'rock' ? 0 : G.event(id), key = e ? e.lat + ',' + e.lon : ''; if (futs[id] && futs[id].key === key) return futs[id]; const o = [], turnBy = FUT[id]((p, w) => o.push(p[0], p[1], p[2], ((w % 1) + 1) % 1)) || null;
      return futs[id] = { v: vao([[pFut, 'a', buf(new Float32Array(o)), 4]]), n: o.length / 4, key, by: turnBy };
    }
    /* column by column: turn about an axis, then as the planet turns */
    const about = (n, a) => { const c = Math.cos(a), s = Math.sin(a), k = 1 - c, x = n[0], y = n[1], z = n[2]; return [c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k]; };
    const both = (m, r) => [0, 3, 6].flatMap(j => turn(m, [r[j], r[j + 1], r[j + 2]]));

    /* ---- the thin branches under the streams ---- */
    const bLine = gl.createBuffer(); let lineN = 0; const pLine = prog(`in vec3 a;uniform vec2 uHalf,uAt;uniform float uZ,uGrow;out float vA;void main(){gl_Position=vec4((uAt+vec2(a.x,-a.y)*uZ)/uHalf,0.,1.);vA=smoothstep(a.z-.25,a.z,uGrow);}`, `in float vA;uniform vec4 uCol;out vec4 o;void main(){float a=vA*uCol.a;o=vec4(uCol.rgb*a,a);}`), vLine = vao([[pLine, 'a', bLine, 3]]);
    let hits = [];

    const tex = gl.createTexture(), px = new Uint8Array(LAND.w * LAND.h); for (let i = 0; i < px.length; i++) px[i] = bits.charCodeAt(i >> 3) & (128 >> (i & 7)) ? 255 : 0;
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, LAND.w, LAND.h, 0, gl.RED, gl.UNSIGNED_BYTE, px);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    let W = 1, H = 1, dpr = 1;
    const c01 = c => [c[0] / 255, c[1] / 255, c[2] / 255], ORDER = [1, 0, 0, 0, 1, 0, 0, 0, 1];

    function resize(w, h, d) { W = w; H = h; dpr = d; const x = Math.round(w * d), y = Math.round(h * d); if (cv.width !== x || cv.height !== y) { cv.width = x; cv.height = y; } }

    /* where the world being looked at is on screen, and how far out the camera has gone (0 inside, 1 outside) */
    function look(v) {
      const F = NEAR * v.R, cam = RG + v.d, m = spin(v.gLon, v.gLat), p = turn(m, [dirs[v.focus * 3], dirs[v.focus * 3 + 1], dirs[v.focus * 3 + 2]]).map(x => x * RG), w = cam - p[2];
      const q = clamp(Math.log(v.d / NEAR) / Math.log(12 / NEAR), 0, 1), R = F / w, out = q * q * (3 - 2 * q);
      const x = v.cx + p[0] * F / w, y = v.cy + p[1] * F / w;
      return { F, cam, m, R, out, x, y, q, disc: R * EDGE * Math.pow(1.5 * Math.hypot(W, H) / v.R, 1 - q) };
    }

    /* ---- light: beams along the branches, a glow, and the rings of the last level. All of it is added to the dark ---- */
    const vNone = gl.createVertexArray(), SHINE = `in float vS;in vec4 vC;out vec4 o;void main(){float e=vS*vS;o=vec4(vC.rgb*vC.a*(.42*exp(-e*4.5)*(1.-e)+.8*exp(-e*42.)),0.);}`;
    const LIGHT = `vec3 light(float u){vec3 c=mix(vec3(1.,.16,.04),vec3(1.,.50,.12),smoothstep(0.,.22,u));c=mix(c,vec3(1.,.86,.58),smoothstep(.2,.48,u));c=mix(c,vec3(.72,.90,1.),smoothstep(.48,.72,u));return mix(c,vec3(.10,.42,1.),smoothstep(.74,1.,u));}`;
    const pGlow = prog(`void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`,
      `uniform vec2 uHalf,uC;uniform float uDpr;uniform vec4 uG;out vec4 o;void main(){float d=length(gl_FragCoord.xy/uDpr-uHalf-uC);float c=uG.y/(1.+pow(d/uG.x,2.));float h=(d-uG.z)/(1.3+uG.z*.012);float r=uG.w*(1.3*exp(-h*h)+.42*exp(-max(h,-h*3.)*.09));o=vec4(vec3(1.,.56,.24)*c+vec3(.8,.95,1.)*c*c+vec3(1.,.78,.52)*r,0.);}`);
    const bBeam = gl.createBuffer(); let beamN = 0; const pBeam = prog(`in vec4 a;in vec3 b;uniform vec2 uHalf;uniform float uI;out float vS;out vec4 vC;${LIGHT}void main(){gl_Position=vec4((a.xy+a.zw)/uHalf,0.,1.);vS=b.x;vC=vec4(light(b.y),b.z*uI);}`, SHINE);
    const vBeam = gl.createVertexArray(); gl.bindVertexArray(vBeam); gl.bindBuffer(gl.ARRAY_BUFFER, bBeam); [['a', 4, 0], ['b', 3, 16]].forEach(q => { const l = gl.getAttribLocation(pBeam.p, q[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, q[1], gl.FLOAT, false, 28, q[2]); });
    /* a ring is a circle: middle and two arms come ready from the page, ten numbers a ring, so the card only bends one strip */
    const SEG = 112, strip = new Float32Array((SEG + 1) * 8); for (let i = 0; i <= SEG; i++) { const t = i / SEG * Math.PI * 2; strip.set([Math.cos(t), Math.sin(t), i / SEG, -1, Math.cos(t), Math.sin(t), i / SEG, 1], i * 8); }
    const bRing = gl.createBuffer(); let ringN = 0; const pRing = prog(`in vec4 k,fa,fb;in vec2 fc;uniform vec2 uHalf,uC;uniform float uS,uCam,uT,uW,uI;out float vS;out vec4 vC;${LIGHT}
      void main(){vec3 p=fa.xyz*(fa.w+k.x)+fb.xyz*k.y,n=fb.xyz*k.x-fa.xyz*k.y;float w=uCam-p.z,g=uCam/max(w,.25);vec2 a=p.xy*g,d=normalize(n.xy*g+p.xy*n.z*g/max(w,.25)+vec2(1e-6));
        float x=fract(k.z-uT*(.045+.05*fc.y)+fc.y),px=clamp(uW*g,1.,30.),x2=x*x,x8=x2*x2*x2*x2;vS=k.w;gl_Position=vec4((uC+a*uS+vec2(-d.y,d.x)*k.w*px)/uHalf,0.,1.);
        vC=vec4(mix(light(fc.x),vec3(1.),.6*x8*x8),uI*fb.w*smoothstep(.4,2.,w)*(.16+1.7*x8)*(.3+.7*uW/px)*(.34+.66*smoothstep(.25,1.7,length(a))));}`, SHINE);
    const vRing = vao([[pRing, 'k', buf(strip), 4]]); gl.bindVertexArray(vRing); gl.bindBuffer(gl.ARRAY_BUFFER, bRing); [['fa', 4, 0], ['fb', 4, 16], ['fc', 2, 32]].forEach(q => { const l = gl.getAttribLocation(pRing.p, q[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, q[1], gl.FLOAT, false, 40, q[2]); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null);
    function shine(v) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); let P;
      if (v.glow && (v.glow[3] > 0.004 || v.glow[5] > 0.004)) { P = pGlow; gl.useProgram(P.p); gl.uniform2f(P.u.uHalf, W / 2, H / 2); gl.uniform1f(P.u.uDpr, dpr); gl.uniform2f(P.u.uC, v.glow[0], v.glow[1]); gl.uniform4f(P.u.uG, v.glow[2], v.glow[3], v.glow[4], v.glow[5]); gl.bindVertexArray(vNone); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      if (v.beam > 0.004 && beamN) { P = pBeam; gl.useProgram(P.p); gl.uniform2f(P.u.uHalf, W / 2, H / 2); gl.uniform1f(P.u.uI, v.beam); gl.bindVertexArray(vBeam); gl.drawArrays(gl.TRIANGLE_STRIP, 0, beamN); }
      if (v.ring && ringN && v.ring.i > 0.004) { const r = v.ring; P = pRing; gl.useProgram(P.p); gl.uniform2f(P.u.uHalf, W / 2, H / 2); gl.uniform2f(P.u.uC, r.x, r.y); gl.uniform1f(P.u.uS, r.s); gl.uniform1f(P.u.uCam, r.cam); gl.uniform1f(P.u.uT, v.t); gl.uniform1f(P.u.uW, r.w); gl.uniform1f(P.u.uI, r.i); gl.bindVertexArray(vRing); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, ringN); }
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    function disc(v, x, y, r) { const P = pDisc; gl.useProgram(P.p); gl.uniform2f(P.u.uHalf, W / 2, H / 2); gl.uniform1f(P.u.uDpr, dpr); gl.uniform3f(P.u.uDisc, x, y, r); gl.uniform3f(P.u.uFlood, v.flood[0], v.flood[1], v.flood[2]); gl.uniform3fv(P.u.uOld, c01(v.old)); gl.uniform3fv(P.u.uNew, c01(v.page)); gl.bindVertexArray(vDisc); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function world(v, w) {
      const fade = [v.fade[0] - W / 2, v.fade[1] - W / 2], turnM = spin(w.lon, w.lat), dotA = smooth(14, 44, w.R) * w.a, big = Math.max(w.R, v.R) > 230; let P = pBall;
      gl.useProgram(P.p); gl.uniform2f(P.u.uHalf, W / 2, H / 2); gl.uniform2f(P.u.uC, w.x, w.y); gl.uniform1f(P.u.uR, w.R * EDGE); gl.uniform1f(P.u.uKind, 1); gl.uniform1f(P.u.uAlpha, w.a); gl.uniform1f(P.u.uOut, w.out); gl.uniform1f(P.u.uSolid, 1 - smooth(14, 44, w.R)); gl.uniform2fv(P.u.uFade, fade); gl.uniform3fv(P.u.uCol, c01(v.page)); gl.uniformMatrix3fv(P.u.uTurn, false, turnM);
      gl.bindVertexArray(vBall); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const base = q => { gl.useProgram(q.p); gl.uniformMatrix3fv(q.u.uTurn, false, turnM); gl.uniform2f(q.u.uHalf, W / 2, H / 2); gl.uniform2f(q.u.uC, w.x, w.y); gl.uniform2fv(q.u.uFade, fade); gl.uniform1f(q.u.uR, w.R); gl.uniform1f(q.u.uOut, w.keep); };
      if (!dots) { dotN = v.R > 230 ? 78000 : 46000; dots = dotSet(dotN); }
      if (dotA > 0.01) {
        base(pDot); P = pDot; gl.uniform1f(P.u.uP, clamp(w.R / (dotN > 5e4 ? 122 : 100), 0.7, 4.5) * dpr); gl.uniform1f(P.u.uAlpha, dotA); gl.uniform3f(P.u.uCol, 0.051, 0.078, 0.09);
        gl.uniform3fv(P.u.uE, v.waves.flatMap(q => [q[0], q[1], q[2]])); gl.uniform2fv(P.u.uW, v.waves.flatMap(q => [q[3], q[4]])); gl.bindVertexArray(dots.v); gl.drawArrays(gl.POINTS, 0, dots.n);
      }
      if (w.life > 0.01 && w.R > 40) { base(pShip); P = pShip; gl.uniform1f(P.u.uP, clamp(w.R / 92, 1.5, 5) * dpr); gl.uniform1f(P.u.uAlpha, w.life * w.a); gl.uniform3f(P.u.uCol, 0.02, 0.22, 0.92); gl.bindVertexArray(vShip); gl.drawArrays(gl.POINTS, 0, shipN * TAIL); }
      if (v.fut && w.R > 26) v.fut.forEach(q => { if (q[1] * w.life < 0.01) return; shape(q[0], q[1], q[2]); if (q[0] === 'asteroid') shape('rock', q[1], q[2]); });
      function shape(id, a, come) {
        const f = fut(id); base(pFut); P = pFut; if (f.by) gl.uniformMatrix3fv(P.u.uTurn, false, both(turnM, about(f.by.n, v.t * f.by.w))); let o = [0, 0, 0]; if (id === 'rock') { const p = TRIP(1 - smooth(0, 1, come === undefined ? 1 : come)), z = TRIP(0); o = [p[0] - z[0], p[1] - z[1], p[2] - z[2]]; }
        gl.uniform3f(P.u.uO, o[0], o[1], o[2]); gl.uniform1f(P.u.uP, clamp(w.R / 118, 1.1, 3.4) * dpr); gl.uniform1f(P.u.uAlpha, a * w.life * w.a); gl.uniform1f(P.u.uT, (v.t * 0.16) % 1); gl.uniform1f(P.u.uOn, v.m > 0.5 ? 1 : 0); gl.uniform1f(P.u.uB, SOLID[id] || 0.36); gl.uniform3f(P.u.uCol, 0.02, 0.05, 0.065); gl.bindVertexArray(f.v); gl.drawArrays(gl.POINTS, 0, f.n);
      }
      if (w.arcs && w.life > 0.01) {
        base(pArc); P = pArc; gl.uniform1f(P.u.uP, dpr * clamp(w.R / 200, 0.5, 1)); gl.uniform1f(P.u.uAlpha, w.life); gl.uniform1f(P.u.uM, 1); gl.uniform3f(P.u.uCol, 0.05, 0.078, 0.09);
        hits.forEach((h, i) => { gl.uniform1f(P.u.uT, (v.t / 3.4 + i * 0.17) % 1000); gl.uniform1f(P.u.uHead, clamp(v.day / h.r, 0, 1)); gl.uniform1f(P.u.uSize, 2.2 + 3.2 * h.big); gl.bindVertexArray(h.v); gl.drawArrays(gl.POINTS, 0, h.n); });
      }
    }

    function draw(v) {
      const L = look(v), detail = L.R > 11 && v.m < 0.02;
      gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      let P = pBg; gl.useProgram(P.p); gl.uniform2f(P.u.uHalf, W / 2, H / 2); gl.uniform1f(P.u.uDpr, dpr); gl.uniform3f(P.u.uDisc, L.x, L.y, detail ? L.disc : 0.001); gl.uniform3f(P.u.uFlood, v.flood[0], v.flood[1], v.flood[2]);
      gl.uniform3fv(P.u.uOld, c01(v.old)); gl.uniform3fv(P.u.uNew, c01(v.page)); gl.uniform1f(P.u.uOut, L.q); gl.uniform1f(P.u.uHalo, detail ? smooth(11, 30, L.R) : 0); gl.uniform4fv(P.u.uRip, v.rip);
      /* the page colour hides everything while the camera is inside a world, so skip the rest */
      gl.bindVertexArray(vBg);
      const outside = L.q > 0.001;
      if (outside) {
        /* outside: dark first, then the worlds, then the page colour shrinking back to one ball */
        gl.uniform3f(P.u.uDisc, L.x, L.y, 0.001); gl.uniform1f(P.u.uHalo, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const sea = (1 - smooth(0, 0.55, v.m)) * v.sea;
        if (sea > 0.004) { P = pBall; gl.useProgram(P.p); gl.uniform2f(P.u.uHalf, W / 2, H / 2); gl.uniform2f(P.u.uC, v.cx, v.cy); gl.uniform1f(P.u.uR, L.F * RG / Math.sqrt(L.cam * L.cam - RG * RG)); gl.uniform1f(P.u.uKind, 0); gl.uniform1f(P.u.uAlpha, sea); gl.bindVertexArray(vBall); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        /* the map: the planet, the thin branches, the light on them */
        if (v.earth && v.earth.a > 0.004) world(v, Object.assign({ keep: 1, life: v.earth.a, arcs: false }, v.earth));
        if (v.cam && v.cam.a > 0.004 && lineN) { P = pLine; gl.useProgram(P.p); gl.uniform2f(P.u.uHalf, W / 2, H / 2); gl.uniform2f(P.u.uAt, v.cam.x, v.cam.y); gl.uniform1f(P.u.uZ, v.cam.z); gl.uniform1f(P.u.uGrow, v.cam.grow); gl.uniform4f(P.u.uCol, v.cam.c[0], v.cam.c[1], v.cam.c[2], v.cam.a); gl.bindVertexArray(vLine); gl.drawArrays(gl.LINES, 0, lineN); }
        shine(v);
        gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); if (cover) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        P = pW; gl.useProgram(P.p); gl.uniform2f(P.u.uHalf, W / 2, H / 2); gl.uniform2f(P.u.uC, v.cx, v.cy); gl.uniformMatrix3fv(P.u.uG, false, L.m); gl.uniform1f(P.u.uCam, L.cam); gl.uniform1f(P.u.uF, L.F); gl.uniform1f(P.u.uM, v.m);
        gl.uniform1f(P.u.uGrain, v.grain); gl.uniform1f(P.u.uMin, 0.75); gl.uniform1f(P.u.uT, v.t); gl.uniform1f(P.u.uOff, v.off); gl.uniform1f(P.u.uSwirl, v.swirl); gl.uniform1i(P.u.uHide, detail ? v.focus : -1);
        gl.bindVertexArray(vW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        if (v.balls && v.balls.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); P = pBall; gl.useProgram(P.p); gl.uniform2f(P.u.uHalf, W / 2, H / 2); gl.uniform1f(P.u.uKind, 1); gl.uniform1f(P.u.uOut, 1); gl.uniform1f(P.u.uSolid, 0); gl.uniform2f(P.u.uFade, -1e5, -9e4); gl.uniformMatrix3fv(P.u.uTurn, false, ORDER); gl.bindVertexArray(vBall); v.balls.forEach(b => { if (b[2] < 0.4) return; gl.uniform2f(P.u.uC, b[0], b[1]); gl.uniform1f(P.u.uR, b[2]); gl.uniform1f(P.u.uAlpha, b[4]); gl.uniform3fv(P.u.uCol, b[3]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); gl.disable(gl.BLEND); }
      } else gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (!detail) return L;
      const keep = smooth(0, 0.3, L.q);
      /* the page colour on its way in or out */
      if (outside && L.q < 1) disc(v, L.x, L.y, L.disc);
      world(v, { x: L.x, y: L.y, R: L.R, lon: v.lon, lat: v.lat, a: 1, out: Math.max(keep * L.out, L.out), keep, life: 1 - smooth(0.05, 0.75, L.q), arcs: true });
      return L;
    }
    const pDisc = prog(`in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}`, `uniform vec2 uHalf;uniform float uDpr;uniform vec3 uDisc,uFlood,uOld,uNew;out vec4 o;
      void main(){vec2 p=gl_FragCoord.xy/uDpr-uHalf;float d=length(p-uDisc.xy)-uDisc.z;vec3 page=mix(uOld,uNew,1.-smoothstep(uFlood.z-1.,uFlood.z+1.,length(p-uFlood.xy)));
      float a=1.-smoothstep(-1.,1.,d);float g=.30*exp(-max(d,0.)/(uDisc.z*.2+6.));a=max(a,g);o=vec4(page*a,a);}`);
    const vDisc = vao([[pDisc, 'q', buf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2]]);

    return {
      gl, resize, draw, look, sail, prep: id => { fut(id); if (id === 'asteroid') fut('rock'); },
      setLines(a) { gl.bindBuffer(gl.ARRAY_BUFFER, bLine); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); lineN = a.length / 3; },
      setRings(a, n) { gl.bindBuffer(gl.ARRAY_BUFFER, bRing); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); ringN = n; },
      setBeams(a, n) { gl.bindBuffer(gl.ARRAY_BUFFER, bBeam); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); beamN = n; },
      setLum(a) { gl.bindBuffer(gl.ARRAY_BUFFER, bL); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a); },
      setHits(list) { hits.forEach(h => { gl.deleteBuffer(h.b); gl.deleteVertexArray(h.v); }); hits = list.map(h => Object.assign(line(h.from, h.to, 0.05, 260), { r: h.r, big: h.big })); },
      setX(a) { gl.bindBuffer(gl.ARRAY_BUFFER, bX); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a); },
      setVal(a) { gl.bindBuffer(gl.ARRAY_BUFFER, bV); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a); }
    };
  }
  window.GCScene = { make, isLand, N, dirs, latlon, RG, NEAR, EDGE, spin, turn };
})();
