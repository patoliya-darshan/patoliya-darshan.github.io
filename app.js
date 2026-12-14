(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = Math.random, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;

/* Hero: one set of light points that rearranges itself into a portrait and five apps */
const hero = $('#hero'), cv = $('#dots');
const small = innerWidth < 760, N = small ? 8000 : 15000;
const gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: calm });

// A shape writes x, y, z, size, r, g, b for every point
const make = fn => { const a = new Float32Array(N * 7); for (let i = 0; i < N; i++) a.set(fn(i), i * 7); return a; };
const hex = h => [1, 3, 5].map(k => parseInt(h.substr(k, 2), 16) / 255);
const dust = c => { const a = R() * TAU, r = 1.15 + R() * 1.1; return [Math.cos(a) * r, Math.sin(a) * r * .85, (R() - .5) * 1.4, .16 + R() * .16, ...c]; };

// Turns a drawing into points: every lit pixel is a place a point may sit
function drawing(w, h, height, draw, place) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); draw(x);
  const d = x.getImageData(0, 0, w, h).data, hit = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4; if (d[k + 3] > 90) hit.push([(i / w - .5) * height * w / h, (.5 - j / h) * height, d[k] / 255, d[k + 1] / 255, d[k + 2] / 255]); }
  return make(i => place(hit[R() * hit.length | 0], i));
}

function lens() {
  const gold = hex('#ffc21a'), pale = hex('#fff0c2'), red = hex('#ff5a3c');
  return make(i => {
    const k = i % 20, a = R() * TAU;
    if (k < 6) { const t = Math.round(a / TAU * 64) / 64 * TAU; return [Math.cos(t) * .95, Math.sin(t) * .95, -.55 + R() * .6, .34, ...gold]; }
    if (k < 10) { const r = [.95, .8, .74][k % 3]; return [Math.cos(a) * r, Math.sin(a) * r, .1 - (k % 3) * .06, .5, ...pale]; }
    if (k < 18) { // seven aperture blades
      const b = (i % 7) / 7 * TAU, u = R(), e = R() ** 3 * .12, p = [Math.cos(b) * .72, Math.sin(b) * .72], q = [Math.cos(b + 1.75) * .34, Math.sin(b + 1.75) * .34];
      return [mix(p[0], q[0], u) * (1 + e), mix(p[1], q[1], u) * (1 + e), -.08 + u * .05, .5, ...gold];
    }
    if (k < 19) return [1.02 + R() * .03, .58 + R() * .05, .05, .6, ...red];
    return dust(gold);
  });
}
function phone() {
  const blue = hex('#6f8dff');
  return drawing(200, 400, 2, x => {
    x.lineWidth = 9; x.strokeStyle = '#8ea6ff'; x.beginPath(); x.roundRect(8, 8, 184, 384, 30); x.stroke();
    x.lineCap = 'round'; x.lineWidth = 15; x.strokeStyle = '#3350b8'; x.beginPath(); x.arc(100, 145, 55, 2.5, 6.9); x.stroke();
    x.strokeStyle = '#ffffff'; x.beginPath(); x.arc(100, 145, 55, 2.5, 6.35); x.stroke();
    x.fillStyle = '#fff'; x.font = '800 44px Archivo, Arial'; x.textAlign = 'center'; x.fillText('97', 100, 161);
    [240, 278, 316].forEach((y, i) => { x.fillStyle = '#6f8dff'; x.fillRect(34, y, 84, 9); x.fillStyle = i == 1 ? '#ffc857' : '#62e6a5'; x.fillRect(142, y - 2, 24, 13); });
  }, (p, i) => i % 14 == 0 ? dust(blue) : [p[0], p[1], Math.abs(p[0]) > .44 || Math.abs(p[1]) > .93 ? (R() - .5) * .2 : .1, .42, p[2], p[3], p[4]]);
}
function invoice() {
  const lilac = hex('#b7a8ff');
  return drawing(280, 380, 1.9, x => {
    x.lineWidth = 6; x.strokeStyle = '#cfc6ff'; x.beginPath(); x.moveTo(8, 8); x.lineTo(210, 8); x.lineTo(272, 70); x.lineTo(272, 372); x.lineTo(8, 372); x.closePath(); x.moveTo(210, 8); x.lineTo(210, 70); x.lineTo(272, 70); x.stroke();
    x.fillStyle = '#fff'; x.font = '700 92px Arial'; x.fillText('₹', 34, 118);
    x.fillStyle = '#8f7dff'; [165, 200, 235].forEach((y, i) => { x.fillRect(36, y, 110 - i * 18, 9); x.fillRect(198, y, 46, 9); });
    x.fillStyle = '#cfc6ff'; x.fillRect(36, 272, 208, 4); x.fillStyle = '#ffb59c'; x.fillRect(36, 305, 70, 18); x.fillRect(172, 305, 72, 18);
  }, (p, i) => i % 14 == 0 ? dust(lilac) : [p[0], p[1], .12 * Math.sin(p[1] * 2.6) + (i % 5 == 0 ? -.16 : 0), i % 5 == 0 ? .2 : .42, p[2], p[3], p[4]]);
}
function tower() {
  const cols = ['#8e7bff', '#b58cff', '#e58fd8', '#ff9fb0', '#ffb59c', '#ffd9b0', '#fff2d8'].map(hex);
  return make(i => {
    if (i % 16 == 0) return dust(cols[1]);
    const n = i % 7, w = .62 - n * .035, ox = [0, .03, -.03, .05, 0, .07, .2][n], oz = [0, .02, .05, 0, -.04, 0, .02][n], y = -.82 + n * .235 + (n == 6 ? .2 : 0), h = .19;
    let u = R() * 2 - 1, v = R() * 2 - 1, f = i % 5, q = [0, 0, 0];
    if (R() < .45) v = Math.sign(v); // crisp edges
    if (f < 2) q = [u * w, h, v * w]; else if (f == 2 || f == 4) q = R() < .5 ? [u * w, v > 0 ? h : 0, w] : [w, v > 0 ? h : 0, u * w]; else q = [R() < .5 ? w : -w, R() * h, R() < .5 ? w : -w];
    const X = q[0] + ox, Z = q[2] + oz, c = .707, Y = y + q[1];
    const x2 = (X - Z) * c, z2 = (X + Z) * c, t = .5;
    return [x2, Y * Math.cos(t) - z2 * Math.sin(t) + .1, Y * Math.sin(t) + z2 * Math.cos(t), .4, ...cols[n]];
  });
}
function sprout() {
  const leafy = hex('#a6e36b');
  return drawing(360, 400, 2, x => {
    const leaf = (s, y, w, h) => { x.save(); x.translate(180, y); x.scale(s, 1); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(w * .1, -h, w * .7, -h * 1.15, w, -h); x.bezierCurveTo(w * .95, -h * .3, w * .5, h * .12, 0, 0); x.fillStyle = s > 0 ? '#5fae38' : '#7cc94c'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#d9ffb0'; x.stroke(); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(w * .45, -h * .3, w * .86, -h * .88); x.stroke(); x.restore(); };
    x.lineWidth = 12; x.lineCap = 'round'; x.strokeStyle = '#a6e36b'; x.beginPath(); x.moveTo(180, 345); x.quadraticCurveTo(172, 250, 180, 180); x.stroke();
    leaf(1, 225, 160, 130); leaf(-1, 180, 150, 125);
    x.lineWidth = 9; x.strokeStyle = '#e0a15c'; [0, 1, 2].forEach(i => { x.beginPath(); x.ellipse(180, 352 + i * 12, 120 - i * 34, 16, 0, Math.PI, TAU); x.stroke(); });
  }, (p, i) => i % 14 == 0 ? dust(leafy) : [p[0], p[1], .35 * Math.abs(p[0]) - .1 + (R() - .5) * .04, .4, p[2], p[3], p[4]]);
}
function face(img) {
  const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, w, h).data, hit = []; let lit = 0;
  for (let k = 0; k < d.length; k += 4) if (d[k] >= 18) lit++;
  const step = Math.sqrt(lit / (N * .94)); // fit the grid to the number of points we have
  for (let y = 0; y < h; y += step) for (let z = 0; z < w; z += step) {
    const j = clamp(y + (R() - .5) * step * .12, 0, h - 1), i = clamp(z + (R() - .5) * step * .12, 0, w - 1);
    const l = d[((j | 0) * w + (i | 0)) * 4] / 255; if (l < .07) continue;
    const u = i / w, left = clamp((.49 - u) * 5, 0, 1), right = clamp((u - .51) * 5, 0, 1);
    const b = .55 + l * .75; // coral light from the left, blue from the right
    hit.push([(u - .5) * 2.1 * w / h, (.5 - j / h) * 2.1, (l - .4) * .34, .16 + l * .5, mix(1, .42, right) * b, mix(mix(.96, .45, left), .6, right) * b, mix(.94, .3, left) * mix(1, 1.15, right) * b]);
  }
  for (let i = hit.length - 1; i > 0; i--) { const k = R() * (i + 1) | 0; [hit[i], hit[k]] = [hit[k], hit[i]]; }
  return make(i => hit[i] || dust([.55, .6, .8]));
}

function startDots(img) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec3 p;attribute vec4 c;uniform vec2 res,mid,rot;uniform vec3 mouse;uniform float unit,time,burst,dpr;varying vec3 col;varying float fade;
void main(){vec3 q=p;q+=.007*sin(time*1.3+p.yzx*9.);float h=fract(sin(dot(p.xy,vec2(12.9,78.2)))*43758.5);
q+=burst*vec3(p.x*1.6+(h-.5)*1.5,(h-.3)*2.2,h*2.2);
float a=cos(rot.x),b=sin(rot.x);q.xz=vec2(a*q.x+b*q.z,a*q.z-b*q.x);a=cos(rot.y);b=sin(rot.y);q.yz=vec2(a*q.y-b*q.z,a*q.z+b*q.y);
float w=3.6/max(.5,3.6-q.z);vec2 s=mid+vec2(q.x,-q.y)*unit*w;vec2 d=s-mouse.xy;float l=length(d);float f=exp(-l*l/(unit*unit*.05))*mouse.z;
s+=d/max(l,1.)*f*unit*.2;gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0.,1.);gl_PointSize=max(1.,c.x*unit*.0205*w*(1.+f*.9)*dpr);col=c.yzw+f*.2;fade=1.-burst*.75;}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec3 col;varying float fade;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col,smoothstep(.5,.34,d)*fade);}`));
  gl.linkProgram(pr); gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const U = n => gl.getUniformLocation(pr, n), u = Object.fromEntries(['res', 'mid', 'rot', 'mouse', 'unit', 'time', 'burst', 'dpr'].map(n => [n, U(n)]));

  const shapes = [face(img), lens(), phone(), invoice(), tower(), sprout()];
  shapes.slice(1).forEach((s, n) => { for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) s[i * 7 + j] *= n == 3 ? .74 : .84; });
  const tilt = [0, -.5, -.42, .4, 0, -.2];
  const cur = new Float32Array(shapes[0]), vel = new Float32Array(N * 3), pull = Float32Array.from({ length: N }, () => .018 + R() * .03);
  if (!calm) for (let i = 0; i < N; i++) { cur[i * 7] += (R() - .5) * .5; cur[i * 7 + 1] += (R() - .5) * .5; cur[i * 7 + 2] += (R() - .5) * 1.6; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, cur, gl.DYNAMIC_DRAW);
  [['p', 3, 0], ['c', 4, 12]].forEach(([n, s, o]) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 28, o); });

  let W, H, D, now = 0, hold = calm, raf = 0, seen = true, last = 0, left = 6500, rx = 0, ry = 0, mx = 0, my = 0, ms = 0, over = false, px = 0, py = 0, steps = 0, debt = 0;
  const size = () => { D = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight; cv.width = W * D; cv.height = H * D; gl.viewport(0, 0, cv.width, cv.height); draw(0); };
  function draw(t) {
    const wide = W >= 760 && (W > 1100 || innerWidth > innerHeight), T = shapes[now];
    for (let n = calm ? 0 : steps; n > 0; n--) for (let i = 0; i < N; i++) {
      const a = i * 7, b = i * 3, k = pull[i];
      for (let j = 0; j < 3; j++) { vel[b + j] = (vel[b + j] + (T[a + j] - cur[a + j]) * k) * .82; cur[a + j] += vel[b + j]; }
      for (let j = 3; j < 7; j++) cur[a + j] += (T[a + j] - cur[a + j]) * .07;
    }
    if (calm) cur.set(T);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, cur);
    const nx = over ? px / W - .5 : 0, ny = over ? py / H - .5 : 0, sway = calm ? 0 : Math.sin(t / 1900) * (now ? .28 : .1);
    ry = mix(ry, tilt[now] + sway + nx * .7, .05); rx = mix(rx, ny * .4, .05); ms = mix(ms, over ? 1 : 0, .08); mx = mix(mx, px, .25); my = mix(my, py, .25);
    const unit = wide ? Math.min(H * .43, W * .27) : Math.min(H * .235, W * .46, 330);
    const mid = wide ? [W * .74, H * .49] : [W * .5, H * .29];
    gl.uniform2f(u.res, W, H); gl.uniform2f(u.mid, ...mid); gl.uniform2f(u.rot, calm ? tilt[now] : ry, rx); gl.uniform3f(u.mouse, mx, my, ms);
    gl.uniform1f(u.unit, unit); gl.uniform1f(u.time, calm ? 0 : t / 1000); gl.uniform1f(u.burst, calm ? 0 : clamp(scrollY / H * 1.25 - .12, 0, 1));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.dpr, D);
    gl.drawArrays(gl.POINTS, 0, N);
  }
  const dots = $$('[data-shape]');
  function go(n) { now = n; left = n ? 4200 : 6500; dots.forEach((b, i) => b.setAttribute('aria-pressed', i == n)); if (calm) draw(0); }
  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(t - last, 100); last = t;
    debt += dt; steps = Math.min(3, debt / 16 | 0); debt %= 16; // same speed on 60 and 120 Hz screens
    if (!hold && scrollY < H * .3 && (left -= dt) < 0) go((now + 1) % 6);
    draw(t); steps = 0;
  }
  let stopped = false;
  const run = () => { const on = seen && !document.hidden && !calm && !stopped; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
  const pause = $('#pause');
  const setPause = v => { stopped = v; pause.classList.toggle('off', v); pause.setAttribute('aria-label', v ? 'Play animation' : 'Pause animation'); run(); };
  if (calm) pause.hidden = true;
  pause.onclick = () => { if (stopped) hold = false; setPause(!stopped); };
  dots.forEach((b, i) => b.onclick = () => { hold = true; go(i); if (stopped) setPause(false); });
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; if (!over) { mx = px; my = py; } over = true; });
  ['pointerleave', 'pointercancel'].forEach(n => hero.addEventListener(n, () => over = false));
  hero.addEventListener('pointerup', e => { if (e.pointerType != 'mouse') over = false; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(hero);
  document.addEventListener('visibilitychange', run);
  new ResizeObserver(size).observe(hero);
  cv.addEventListener('webglcontextlost', () => { root.classList.remove('gl'); seen = false; run(); });
  size(); root.classList.add('gl'); run();
}
if (gl) { const im = new Image(); im.onload = () => Promise.race([document.fonts.load('800 44px Archivo'), new Promise(r => setTimeout(r, 1200))]).finally(() => { try { startDots(im); } catch (e) { console.error(e); } }); im.src = '/img/portrait-dots.webp'; }

/* CineCam dial: turns the white balance of the picture inside the phone */
const dial = $('#dial'), tint = $('#tint'); let wb = 5600;
function setWb(v) {
  wb = clamp(v, 2500, 9500); const k = Math.round(wb / 50) * 50, c = (wb - 5600) / 3900;
  $('#wbOut').textContent = k + ' K'; $('#hudWb').textContent = k + 'K';
  dial.style.setProperty('--x', `calc(50% + ${-(wb - 5600) / 12}px)`);
  dial.setAttribute('aria-valuenow', k); dial.setAttribute('aria-valuetext', k + ' kelvin');
  tint.style.background = c < 0 ? `rgba(40,110,255,${-c})` : `rgba(255,130,20,${c})`;
}
let grab = null;
dial.addEventListener('pointerdown', e => { grab = [e.clientX, wb]; dial.setPointerCapture(e.pointerId); });
dial.addEventListener('pointermove', e => { if (grab) setWb(grab[1] - (e.clientX - grab[0]) * 12); });
['pointerup', 'pointercancel'].forEach(n => dial.addEventListener(n, () => grab = null));
dial.addEventListener('keydown', e => { const s = { ArrowRight: 100, ArrowUp: 100, ArrowLeft: -100, ArrowDown: -100, PageUp: 500, PageDown: -500 }[e.key]; if (s) { e.preventDefault(); setWb(wb + s); } if (e.key == 'Home') { e.preventDefault(); setWb(2500); } if (e.key == 'End') { e.preventDefault(); setWb(9500); } });
setWb(5600);

/* Five apps: solid phones that turn as you scroll */
const show = $('#show'), stage = $('#stage'), apps = $$('.app'), picks = $$('[data-app]'), phones = $$('.phone');
phones.forEach(p => { for (let k = 0; k < 7; k++) { const i = document.createElement('i'); i.style.transform = `translateZ(${-2 - k * 3}px)`; p.prepend(i); } });
const bg = apps.map(a => getComputedStyle(a).getPropertyValue('--bg')), fg = apps.map(a => getComputedStyle(a).getPropertyValue('--fg'));
let at = -1, tx = 0, ty = 0, gx = 0, gy = 0, spin = 0, vis = false;
const pin = () => { root.classList.toggle('pin', innerHeight >= (innerWidth < 760 ? 620 : 600) && !calm); if (!root.classList.contains('pin')) phones.forEach(p => p.style.cssText = ''); };
const pos = () => { const r = show.getBoundingClientRect(); return clamp(-r.top / (r.height - stage.offsetHeight) * 5 - .5, -.5, 4.5); };
function pick(n) { if (n == at) return; at = n; apps.forEach((a, i) => a.classList.toggle('on', i == n)); show.style.backgroundColor = bg[n]; stage.style.setProperty('--ring', fg[n]); picks.forEach((b, i) => i == n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
function turn(t) {
  if (!root.classList.contains('pin')) return;
  const p = pos(), n = clamp(Math.round(p), 0, 4), W = stage.clientWidth, wide = W >= 760; pick(n);
  gx = mix(gx, tx, .08); gy = mix(gy, ty, .08);
  phones.forEach((el, i) => {
    const raw = i - p, dead = Math.sign(raw) * Math.max(0, Math.abs(raw) - .22) / .78, d = dead, far = Math.abs(d);
    const a = apps[i]; a.style.zIndex = i == n ? 5 : 4 - Math.round(far);
    el.style.visibility = far > 1.5 ? 'hidden' : 'visible'; if (far > 1.5) return;
    const bob = Math.sin(t / 1100 + i) * 7, x = d > 0 ? d * W * (wide ? .46 : 1.05) : d * W * .05, y = d < 0 ? d * innerHeight * 1.45 : 0;
    el.style.transform = `perspective(1500px) translate3d(${x}px,${y + bob}px,${-far * 260}px) rotateY(${-18 + gx * 34 - d * 62}deg) rotateX(${5 - gy * 22 + (d < 0 ? -d * 35 : 0)}deg) rotateZ(${d * 7}deg)`;
  });
}
const tick = t => { if (!vis || document.hidden) { spin = 0; return; } turn(t); spin = requestAnimationFrame(tick); };
const wake = () => { if (vis && !spin && !document.hidden) spin = requestAnimationFrame(tick); };
pin(); turn(0);
let lastW = innerWidth; // phones change height when the address bar hides, so only a new width re-checks the layout
addEventListener('resize', () => { if (innerWidth != lastW || innerWidth >= 760) { lastW = innerWidth; pin(); } });
new IntersectionObserver(([e]) => { vis = e.isIntersecting && !calm; wake(); }).observe($('#apps'));
document.addEventListener('visibilitychange', wake);
stage.addEventListener('pointermove', e => { if (e.pointerType != 'mouse') return; tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
stage.addEventListener('pointerleave', () => tx = ty = 0);
const jump = i => { const r = show.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i + .5) / 5 }); };
picks.forEach((b, i) => b.onclick = () => jump(i));
apps.forEach((a, i) => a.addEventListener('focusin', () => { if (root.classList.contains('pin') && i != at) jump(i); }));

/* Headings stretch open and the years count up as you scroll */
const kin = $$('.kin'), jobs = $('#jobs'), job = [...jobs.children], year = $('#year');
const nowYear = new Date().getFullYear() + new Date().getMonth() / 12;
function onScroll() {
  const H = innerHeight;
  kin.forEach(h => { const r = h.getBoundingClientRect(); if (r.bottom > -50 && r.top < H + 50) h.style.fontStretch = mix(62, 112, clamp(1 - (r.top - H * .25) / (H * .75), 0, 1)) + '%'; });
  const r = jobs.getBoundingClientRect(); if (r.bottom < -H || r.top > H * 2) return;
  const line = H * (innerWidth < 760 ? .45 : .5); jobs.style.setProperty('--p', clamp((line - r.top) / r.height, 0, 1));
  let y = 2021;
  job.forEach(li => { const b = li.getBoundingClientRect(), t = (line - b.top) / b.height; li.classList.toggle('on', t >= 0 && t < 1); if (t >= 0) y = mix(+li.dataset.from, li.dataset.to == 'now' ? nowYear : +li.dataset.to, clamp(t * 1.15, 0, 1)); });
  year.textContent = Math.floor(y);
}
if (calm) year.textContent = '2021 to now', year.style.cssText = 'position:static;font-size:clamp(2.5rem,7vw,6rem);letter-spacing:-.03em';
else { let due = 0; const ask = () => due ||= requestAnimationFrame(() => { due = 0; onScroll(); }); jobs.classList.add('live'); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); onScroll(); }

/* Company apps: one row is always open */
const rows = $$('.row'); let wait = 0;
const open = row => rows.forEach(r => { r.classList.toggle('open', r == row); r.querySelector('button').setAttribute('aria-expanded', r == row); });
rows.forEach(r => {
  r.querySelector('button').onclick = () => open(r);
  r.addEventListener('pointerenter', e => { clearTimeout(wait); if (e.pointerType == 'mouse') wait = setTimeout(() => open(r), 140); });
  r.addEventListener('pointerleave', () => clearTimeout(wait));
});

/* Skills: light up the apps that use the chosen one */
const chips = $$('#chips button'), cells = $$('#grid li'), words = new Intl.ListFormat('en-GB', { type: 'conjunction' });
function choose(b) {
  const keys = b.dataset.in.split(' '), hit = cells.filter(c => keys.includes(c.dataset.k));
  chips.forEach(c => c.setAttribute('aria-pressed', c == b)); cells.forEach(c => c.classList.toggle('lit', hit.includes(c)));
  $('#used').textContent = b.textContent + ': ' + words.format(hit.map(c => c.textContent));
}
$('#grid').classList.add('live'); choose(chips[0]);
chips.forEach(b => { b.onclick = () => choose(b); b.addEventListener('pointerenter', e => { if (e.pointerType == 'mouse') choose(b); }); });

/* Contact: five apps and a ring of points orbit the portrait */
const orbit = $('#orbit'), [backC, frontC] = orbit.querySelectorAll('canvas'), bx = backC.getContext('2d'), fx = frontC.getContext('2d'), moons = $$('.moon');
const ring = Array.from({ length: innerWidth < 760 ? 420 : 900 }, (_, i) => ({ a: R() * TAU, r: 1 + (R() + R() - 1) * .16, y: (R() - .5) * .05, s: .8 + R() * 2, v: .8 + R() * .4, w: i % 4 == 0 }));
let oW = 0, oH = 0, oLive = false, oRaf = 0, oTilt = 0, oAim = 0;
function sizeOrbit() { const d = Math.min(devicePixelRatio || 1, 2); oW = backC.clientWidth; oH = backC.clientHeight; [backC, frontC].forEach(c => { c.width = oW * d; c.height = oH * d; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); }); drawOrbit(0); }
function drawOrbit(t) {
  const rx = Math.min(orbit.clientWidth * (innerWidth < 760 ? .43 : .52), oH * .56), cx = oW / 2, cy = oH * .62; oTilt = mix(oTilt, oAim, .05);
  const at = (a, r, y) => { const X = Math.cos(a) * r, Z = Math.sin(a) * r, lean = -.16 + oTilt * .25; return [cx + X * rx, cy + Z * rx * .26 + X * rx * lean + y * rx, Z]; };
  bx.clearRect(0, 0, oW, oH); fx.clearRect(0, 0, oW, oH);
  ring.forEach(p => { const [x, y, z] = at(p.a + t * .00022 * p.v, p.r, p.y), c = z > 0 ? fx : bx, s = p.s * (1 + z * .4); c.fillStyle = p.w ? '#fff4ee' : '#1d0800'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); });
  const off = (oW - orbit.clientWidth) / 2;
  moons.forEach((m, i) => { const [x, y, z] = at(i / 5 * TAU + .5 + t * .00022, 1, 0); m.style.zIndex = z > 0 ? 4 : 1; m.style.transform = `translate(${x - off - orbit.clientWidth / 2}px,${y - orbit.clientHeight / 2}px) scale(${1 + z * .28})`; });
}
const spinOrbit = t => { oRaf = 0; if (!oLive || document.hidden) return; drawOrbit(t); oRaf = requestAnimationFrame(spinOrbit); };
const goOrbit = () => { if (oLive && !oRaf && !calm && !document.hidden) oRaf = requestAnimationFrame(spinOrbit); };
new ResizeObserver(sizeOrbit).observe(orbit);
new IntersectionObserver(([e]) => { oLive = e.isIntersecting; goOrbit(); }).observe(orbit);
document.addEventListener('visibilitychange', goOrbit);
$('#contact').addEventListener('pointermove', e => { if (e.pointerType == 'mouse') oAim = e.clientX / innerWidth * 2 - 1; });

const copy = $('#copy');
copy.onclick = async () => { try { await navigator.clipboard.writeText('drpatoliyaa@gmail.com'); copy.textContent = 'Address copied'; } catch { copy.textContent = 'Copy failed, please select it'; } setTimeout(() => copy.textContent = 'Copy address', 2500); };
})();
