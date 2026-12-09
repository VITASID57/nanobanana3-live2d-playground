(() => {
  'use strict';

  const W = 832;
  const H = 1248;

  // Pixel-verified rig anchors in 832x1248 space
  const RIG = {
    headPivot: [426, 515],
    bodyPivot: [426, 1248],
    braidLeftPivot: [265, 65],
    braidRightPivot: [570, 65],
    eyeLeft:  { cx: 352,   cy: 305.5, rx: 40, ry: 11.2, irisCx: 354.5, irisCy: 304.5 },
    eyeRight: { cx: 495.5, cy: 305.5, rx: 40, ry: 11.2, irisCx: 492.5, irisCy: 304.5 },
    browLeft:  { cx: 381, cy: 266 },
    browRight: { cx: 468, cy: 266 },
    noseTip:   { cx: 426, cy: 374 },
    cheekLeft:  { cx: 328, cy: 384, r: 78 },
    cheekRight: { cx: 524, cy: 384, r: 78 },
    mouth: { cx: 431, cy: 434, rx: 48, ry: 22 },
    pendantCenter: { pivot: [430, 640], cx: 430, cy: 698, r: 74 },
    charmLeft:     { pivot: [62, 912],  cx: 62,  cy: 960, r: 62 },
    charmRight:    { pivot: [785, 912], cx: 785, cy: 960, r: 62 },
    haloCenter: [416, 360],
    haloRadius: 360,
  };

  // 15 Native RGBA layers (back -> front)
  const LAYERS_DEF = [
    { id: 'bg',              label: '暗夜星芒背景',       cols: 12, rows: 16, file: 'assets/parts/bg.png',              isBg: true },
    { id: 'body',            label: '哥特战衣躯干',       cols: 44, rows: 56, file: 'assets/parts/body.png' },
    { id: 'braid_left',      label: '左蓝麻花辫+粉链',    cols: 16, rows: 34, file: 'assets/parts/braid_left.png' },
    { id: 'braid_right',     label: '右白麻花辫+粉链',    cols: 16, rows: 34, file: 'assets/parts/braid_right.png' },
    { id: 'face_blank',      label: '蛋壳底脸+鼻钉耳扩',  cols: 36, rows: 36, file: 'assets/parts/face_blank.png' },
    { id: 'sclera_left',     label: '左眼白底',           cols: 16, rows: 12, file: 'assets/parts/sclera_left.png' },
    { id: 'iris_left',       label: '左翠绿瞳孔',         cols: 10, rows: 10, file: 'assets/parts/iris_left.png' },
    { id: 'eye_frame_left',  label: '左眼眶睫毛+星芒',    cols: 24, rows: 18, file: 'assets/parts/eye_frame_left.png' },
    { id: 'eye_closed_left', label: '左柔美闭眼层',       cols: 18, rows: 14, file: 'assets/parts/eye_closed_left.png' },
    { id: 'sclera_right',    label: '右眼白底',           cols: 16, rows: 12, file: 'assets/parts/sclera_right.png' },
    { id: 'iris_right',      label: '右翠绿瞳孔',         cols: 10, rows: 10, file: 'assets/parts/iris_right.png' },
    { id: 'eye_frame_right', label: '右眼眶睫毛+星芒',    cols: 24, rows: 18, file: 'assets/parts/eye_frame_right.png' },
    { id: 'eye_closed_right',label: '右柔美闭眼层',       cols: 18, rows: 14, file: 'assets/parts/eye_closed_right.png' },
    { id: 'brow_left',       label: '左深蓝圆点眉',       cols: 8,  rows: 8,  file: 'assets/parts/brow_left.png' },
    { id: 'brow_right',      label: '右银白圆点眉',       cols: 8,  rows: 8,  file: 'assets/parts/brow_right.png' },
    { id: 'mouth',           label: '水润双唇+垂直唇钉',  cols: 26, rows: 20, file: 'assets/parts/mouth.png' },
    { id: 'hair_front',      label: '前发刘海+长细鬓角',  cols: 26, rows: 32, file: 'assets/parts/hair_front.png' },
  ];

  const LAYER_RECTS = {
    bg:              [0, 0, W, H],
    body:            [0, 360, W, H],
    braid_left:      [90, 0, 340, 920],
    braid_right:     [500, 0, 760, 920],
    face_blank:      [215, 30, 635, 535],
    sclera_left:     [296, 282, 408, 330],
    iris_left:       [328, 282, 382, 330],
    eye_frame_left:  [268, 268, 414, 366],
    eye_closed_left: [268, 268, 414, 366],
    sclera_right:    [440, 282, 552, 330],
    iris_right:      [466, 282, 520, 330],
    eye_frame_right: [434, 268, 580, 366],
    eye_closed_right:[434, 268, 580, 366],
    brow_left:       [358, 244, 404, 288],
    brow_right:      [445, 244, 491, 288],
    mouth:           [368, 404, 494, 482],
    hair_front:      [180, 0, 670, 860],
  };

  const defaults = {
    headX: 0, headY: 0, headZ: 0,
    eyeL: 1, eyeR: 1,
    gazeX: 0, gazeY: 0,
    brow: 0,
    mouthOpen: 0, mouthSmile: 0,
    blush: 0.15,
    bodyX: 0,
    breathAmp: 1.0,
    braidPhys: 1.0,
    bustPhys: 1.10,
    wind: 0.18,
    blingAmp: 1.15,
  };

  const EXPRESSIONS = {
    default:   { eyeL: 1.0,  eyeR: 1.0,  brow: 0.0,   mouthOpen: 0.0,  mouthSmile: 0.05, blush: 0.15, headZ: 0.0 },
    smirk:     { eyeL: 0.78, eyeR: 0.84, brow: -0.45, mouthOpen: 0.04, mouthSmile: 0.85, blush: 0.20, headZ: -5.5 },
    shy:       { eyeL: 0.68, eyeR: 0.68, brow: 0.35,  mouthOpen: 0.10, mouthSmile: 0.25, blush: 0.92, headZ: 6.0 },
    angry:     { eyeL: 0.76, eyeR: 0.76, brow: -0.95, mouthOpen: 0.16, mouthSmile: -0.82, blush: 0.95, headZ: -4.5 },
    wink:      { eyeL: 1.0,  eyeR: 0.03, brow: 0.25,  mouthOpen: 0.22, mouthSmile: 0.72, blush: 0.45, headZ: 6.5 },
    surprised: { eyeL: 1.0,  eyeR: 1.0,  brow: 0.95,  mouthOpen: 0.78, mouthSmile: -0.1, blush: 0.32, headZ: -2.0 },
    sleep:     { eyeL: 0.02, eyeR: 0.02, brow: 0.10,  mouthOpen: 0.05, mouthSmile: 0.12, blush: 0.35, headZ: 8.5 },
  };

  const state = {
    base: { ...defaults },
    cur: { ...defaults },
    // 0: full head+eye track, 1: eyes-only track, 2: off
    gazeMode: 0,
    // Active toy tool: 'paw' | 'scorpion' | 'jellyEdit'
    tool: 'paw',
    scenePaused: false,
    proPanelOpen: false,
    autoBlink: true,
    breathOn: true,
    physicsOn: true,
    blingOn: true,
    showMesh: false,
    exploded: false,
    micOn: false,
    bgMode: 0,
    zoom: 1.0,
    panX: 0,
    panY: 0,
    mouseNX: 0,
    mouseNY: 0,
    pointerInStage: false,
    pointerSX: 0,
    pointerSY: 0,
    pointerDown: false,
    // Auto blink
    blinkTimer: 2.2,
    blinkPhase: 0,
    blinkVal: 1.0,
    motion: null,
    bounceY: 0,
    bounceVy: 0,
    // Grabs
    grabTarget: null,
    grabLastX: 0,
    grabLastY: 0,
    braidGrabL: 0,
    braidGrabR: 0,
    activeJelly: null,
    jellyEditAction: null,
    // Cheek pinch-pull with scorpion pincers!
    pinchSide: null, // 'left' | 'right'
    // Nose sting redness (0..1)
    noseRed: 0,
    noseRedTimer: 0,
    // Toy-specific animations
    pawTapAnim: 0, // 0..1 squash animation on paw click
    // Scorpion tickle & trail system
    tickleMeter: 0,
    tickleTimer: 0,
    lastTrailX: 0,
    lastTrailY: 0,
    // Naughty counter for tsundere counter-attack
    teaseCount: 0,
    teaseDecayTimer: 0,
    // Mic & Music audio
    micLevel: 0,
    musicPlaying: false,
    musicBass: 0,
    // Layer visibility
    visible: Object.fromEntries(LAYERS_DEF.map(l => [l.id, true])),
    // Temporary expression override
    pokeTimer: 0,
    pokeExpr: null,
    lastSpeech: '暗夜星境已开启，拿小玩具来逗我玩吧 ✦',
  };

  // Spring physics states
  const phys = {
    braidL: { a: 0, va: 0, b: 0, vb: 0 },
    braidR: { a: 0, va: 0, b: 0, vb: 0 },
    strandL: { x: 0, vx: 0 },
    strandR: { x: 0, vx: 0 },
    pendant: { a: 0, va: 0 },
    charmL:  { a: 0, va: 0 },
    charmR:  { a: 0, va: 0 },
    cheekL:  { dx: 0, dy: 0, vx: 0, vy: 0, grabDx: 0, grabDy: 0 },
    cheekR:  { dx: 0, dy: 0, vx: 0, vy: 0, grabDx: 0, grabDy: 0 },
    prevHeadX: 0,
    prevHeadZ: 0,
    prevBodyX: 0,
  };

  // Animated crawling black scorpion state (in stage screen coords)
  const scorpion = {
    x: 400, y: 400,
    angle: -Math.PI * 0.5,
    walkPhase: 0,
    stingTimer: 0, // >0 while lunging tail forward to sting!
    pinching: false,
    speed: 0,
  };

  // Soft pink paw prints stamped on bust/body (track jelly deformation & fade smoothly)
  const pawPrints = [];
  // Scorpion shimmering stardust crawl tracks left on body!
  const scorpionTrails = [];

  function stepSpring(obj, keyPos, keyVel, target, stiffness, damping, dt) {
    const force = (target - obj[keyPos]) * stiffness;
    obj[keyVel] = (obj[keyVel] + force * dt) * Math.exp(-damping * dt);
    obj[keyPos] += obj[keyVel] * dt;
  }

  // ==================== Jelly (Duang-Duang) Zones ====================
  let jellySeq = 1;
  function makeJellyZone(name, x, y, r, strength = 1.0) {
    return {
      id: jellySeq++,
      name,
      x, y, r, strength,
      dx: 0, dy: 0, vx: 0, vy: 0,
      squash: 0, vsquash: 0,
      grabDx: 0, grabDy: 0,
      isGrabbed: false,
    };
  }

  let jellyZones = [];
  function resetDefaultJellyZones() {
    jellySeq = 1;
    jellyZones = [
      makeJellyZone('左胸 Q 弹区', 306, 818, 138, 1.0),
      makeJellyZone('右胸 Q 弹区', 544, 818, 138, 1.0),
    ];
  }
  resetDefaultJellyZones();

  function impulseJelly(zone, ivx, ivy, isquash = 0.28, coupleNeighbors = true) {
    zone.vx += ivx;
    zone.vy += ivy;
    zone.vsquash += isquash;
    if (coupleNeighbors) {
      jellyZones.forEach(other => {
        if (other === zone) return;
        const dist = Math.hypot(other.x - zone.x, other.y - zone.y);
        if (dist < (zone.r + other.r) * 1.45) {
          other.vx += ivx * 0.34;
          other.vy += ivy * 0.42;
          other.vsquash += isquash * 0.38;
        }
      });
    }
  }

  function applyJellyDeform(x, y, amp) {
    if (amp <= 0.001 || jellyZones.length === 0) return [x, y];
    let ox = x;
    let oy = y;
    for (const z of jellyZones) {
      const rx = ox - z.x;
      const ry = oy - z.y;
      const d = Math.hypot(rx, ry);
      if (d >= z.r) continue;
      const u = d / z.r;
      const falloff = Math.pow(1 - u * u, 2.0) * z.strength * amp;
      const bulge = z.squash * Math.sin(u * Math.PI) * 0.34 * z.r * (1 - u) * amp;
      const invD = d > 0.001 ? 1 / d : 0;
      ox += z.dx * falloff + rx * invD * bulge;
      oy += z.dy * falloff - ry * invD * bulge * 0.85;
    }
    return [ox, oy];
  }

  function applyCheekPinchDeform(x, y) {
    let ox = x;
    let oy = y;
    const sides = [
      { anchor: RIG.cheekLeft,  p: phys.cheekL },
      { anchor: RIG.cheekRight, p: phys.cheekR },
    ];
    for (const { anchor, p } of sides) {
      if (Math.abs(p.dx) < 0.05 && Math.abs(p.dy) < 0.05) continue;
      const d = Math.hypot(ox - anchor.cx, oy - anchor.cy);
      if (d >= anchor.r * 1.35) continue;
      const u = d / (anchor.r * 1.35);
      // Smooth elastic skin-pull bell curve
      const w = Math.pow(1 - u * u, 2.2);
      ox += p.dx * w;
      oy += p.dy * w;
    }
    return [ox, oy];
  }

  function hitTestJellyZone(wx, wy) {
    let best = null;
    let bestD = Infinity;
    for (const z of jellyZones) {
      const d = Math.hypot(wx - z.x, wy - z.y);
      if (d <= z.r && d < bestD) {
        best = z;
        bestD = d;
      }
    }
    return best;
  }

  // ==================== DOM & Speech / Toast Helpers ====================
  const appEl = document.getElementById('app');
  const stageWrap = document.getElementById('stageWrap');
  const bgFxCanvas = document.getElementById('bgFxCanvas');
  const glCanvas = document.getElementById('glCanvas');
  const fgFxCanvas = document.getElementById('fgFxCanvas');
  const bgCtx = bgFxCanvas.getContext('2d');
  const fgCtx = fgFxCanvas.getContext('2d');
  const fpsBadge = document.getElementById('fpsBadge');
  const toastEl = document.getElementById('interactToast');
  const speechBubble = document.getElementById('speechBubble');
  const speechText = document.getElementById('speechText');
  const shutterFlash = document.getElementById('shutterFlash');
  const explodeStage = document.getElementById('explodeStage');
  const explodeScene = document.getElementById('explodeScene');
  const jellyToolbar = document.getElementById('jellyToolbar');
  const polaroidModal = document.getElementById('polaroidModal');
  const polaroidImg = document.getElementById('polaroidImg');
  const btnPolaroidSave = document.getElementById('btnPolaroidSave');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
  }

  let speechTimer = null;
  function sayLine(text, angry = false, duration = 2900) {
    state.lastSpeech = text;
    speechText.textContent = text;
    speechBubble.classList.toggle('angry', angry);
    speechBubble.classList.add('show');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => speechBubble.classList.remove('show'), duration);
  }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // ==================== WebGL Setup ====================
  const gl = glCanvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: true,
    preserveDrawingBuffer: true,
  });

  if (!gl) {
    showToast('当前浏览器不支持 WebGL');
    return;
  }

  const VS_SRC = `
    attribute vec2 aPos;
    attribute vec2 aUv;
    uniform vec2 uCanvasSize;
    uniform vec2 uViewOffset;
    uniform float uViewScale;
    varying vec2 vUv;
    varying vec2 vWorldPos;
    void main() {
      vUv = aUv;
      vWorldPos = aPos;
      vec2 screenPos = (aPos - vec2(${W * 0.5}, ${H * 0.5})) * uViewScale + uViewOffset + uCanvasSize * 0.5;
      vec2 clip = (screenPos / uCanvasSize) * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    }
  `;

  const FS_TEX = `
    precision mediump float;
    uniform sampler2D uTex;
    uniform float uOpacity;
    uniform float uClipActive;
    uniform vec4 uClipEllipse;
    uniform float uClipAngle;
    varying vec2 vUv;
    varying vec2 vWorldPos;
    void main() {
      vec4 col = texture2D(uTex, vUv);
      if (col.a < 0.004) discard;
      float alpha = col.a * uOpacity;
      if (uClipActive > 0.5) {
        vec2 d = vWorldPos - uClipEllipse.xy;
        float ca = cos(-uClipAngle);
        float sa = sin(-uClipAngle);
        vec2 rd = vec2(d.x * ca - d.y * sa, d.x * sa + d.y * ca);
        vec2 n = rd / max(uClipEllipse.zw, vec2(0.5, 0.5));
        float dist = length(n);
        float mask = 1.0 - smoothstep(0.86, 1.04, dist);
        alpha *= mask;
        if (alpha < 0.004) discard;
      }
      gl_FragColor = vec4(col.rgb, alpha);
    }
  `;

  const FS_COLOR = `
    precision mediump float;
    uniform vec4 uColor;
    void main() {
      gl_FragColor = uColor;
    }
  `;

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  function createProgram(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compileShader(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compileShader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    return p;
  }

  const progTex = createProgram(VS_SRC, FS_TEX);
  const progCol = createProgram(VS_SRC, FS_COLOR);

  const locTex = {
    aPos: gl.getAttribLocation(progTex, 'aPos'),
    aUv: gl.getAttribLocation(progTex, 'aUv'),
    uCanvasSize: gl.getUniformLocation(progTex, 'uCanvasSize'),
    uViewOffset: gl.getUniformLocation(progTex, 'uViewOffset'),
    uViewScale: gl.getUniformLocation(progTex, 'uViewScale'),
    uTex: gl.getUniformLocation(progTex, 'uTex'),
    uOpacity: gl.getUniformLocation(progTex, 'uOpacity'),
    uClipActive: gl.getUniformLocation(progTex, 'uClipActive'),
    uClipEllipse: gl.getUniformLocation(progTex, 'uClipEllipse'),
    uClipAngle: gl.getUniformLocation(progTex, 'uClipAngle'),
  };

  const locCol = {
    aPos: gl.getAttribLocation(progCol, 'aPos'),
    uCanvasSize: gl.getUniformLocation(progCol, 'uCanvasSize'),
    uViewOffset: gl.getUniformLocation(progCol, 'uViewOffset'),
    uViewScale: gl.getUniformLocation(progCol, 'uViewScale'),
    uColor: gl.getUniformLocation(progCol, 'uColor'),
  };

  function createGridMesh(cols, rows, rect = [0, 0, W, H]) {
    const [x0, y0, x1, y1] = rect;
    const count = (cols + 1) * (rows + 1);
    const restPos = new Float32Array(count * 2);
    const curPos = new Float32Array(count * 2);
    const uvs = new Float32Array(count * 2);

    let k = 0;
    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      const y = y0 + (y1 - y0) * v;
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        const x = x0 + (x1 - x0) * u;
        restPos[k] = x;
        restPos[k + 1] = y;
        curPos[k] = x;
        curPos[k + 1] = y;
        uvs[k] = x / W;
        uvs[k + 1] = y / H;
        k += 2;
      }
    }

    const triIndices = [];
    const lineIndices = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i0 = r * (cols + 1) + c;
        const i1 = i0 + 1;
        const i2 = i0 + (cols + 1);
        const i3 = i2 + 1;
        triIndices.push(i0, i2, i1, i1, i2, i3);
        lineIndices.push(i0, i1, i0, i2, i1, i2);
      }
    }

    const posBuf = gl.createBuffer();
    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);

    const triBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triIndices), gl.STATIC_DRAW);

    const lineBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lineBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(lineIndices), gl.STATIC_DRAW);

    return {
      cols, rows, count, restPos, curPos, uvs,
      posBuf, uvBuf, triBuf, lineBuf,
      triCount: triIndices.length,
      lineCount: lineIndices.length,
    };
  }

  function uploadTexture(imgOrCanvas) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgOrCanvas);
    return tex;
  }

  function createOralTexture() {
    const c = document.createElement('canvas');
    c.width = 160; c.height = 100;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(80, 62, 6, 80, 52, 64);
    grad.addColorStop(0, '#8f394c');
    grad.addColorStop(0.55, '#4c1625');
    grad.addColorStop(1, '#220811');
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(80, 50, 64, 36, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 160, 100);
    const tGrad = ctx.createLinearGradient(0, 14, 0, 36);
    tGrad.addColorStop(0, 'rgba(255, 246, 248, 0.92)');
    tGrad.addColorStop(1, 'rgba(235, 215, 224, 0.0)');
    ctx.fillStyle = tGrad;
    ctx.beginPath();
    ctx.ellipse(80, 20, 44, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return uploadTexture(c);
  }

  const oralMesh = createGridMesh(8, 6, [395, 422, 467, 452]);
  for (let i = 0; i < oralMesh.count; i++) {
    oralMesh.uvs[i * 2]     = (oralMesh.restPos[i * 2] - 395) / 72;
    oralMesh.uvs[i * 2 + 1] = (oralMesh.restPos[i * 2 + 1] - 422) / 30;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, oralMesh.uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, oralMesh.uvs, gl.STATIC_DRAW);
  const oralTex = createOralTexture();

  const layers = [];
  let loadedCount = 0;
  LAYERS_DEF.forEach(def => {
    const mesh = createGridMesh(def.cols, def.rows, LAYER_RECTS[def.id]);
    const layer = { ...def, mesh, tex: null, loaded: false };
    layers.push(layer);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      layer.tex = uploadTexture(img);
      layer.loaded = true;
      loadedCount++;
      if (loadedCount === LAYERS_DEF.length) {
        setTimeout(() => sayLine('选个底部小道具逗我玩吧～ 🐾猫爪 / 🦂小蝎子', false, 3500), 600);
      }
    };
    img.src = def.file + '?v=5';
  });

  // ==================== Deformation Engine ====================
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rotAround(x, y, px, py, rad) {
    const dx = x - px;
    const dy = y - py;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [px + dx * c - dy * s, py + dx * s + dy * c];
  }

  function transformHeadPoint(x, y, depthFactor, ctxP) {
    const { hx, hy, hzRad, bodyShiftX, breathOffset, bounce } = ctxP;
    const [px, py] = RIG.headPivot;
    const relX = (x - px) / 190.0;
    const relY = (y - 315.0) / 210.0;
    const paraX = hx * 1.18 * depthFactor;
    const paraY = hy * 1.08 * depthFactor;
    const turnNorm = hx / 25.0;
    const perspScaleX = 1.0 - Math.abs(turnNorm) * 0.055;
    const asymCurve = -turnNorm * relX * relX * 9.5;
    const pitchLift = -(hy / 20.0) * (relX * relX) * 6.0;
    let nx = px + (x - px) * perspScaleX + paraX + asymCurve;
    let ny = y + paraY + pitchLift + (hy / 20.0) * relY * 5.0;
    [nx, ny] = rotAround(nx, ny, px, py, hzRad);
    nx += bodyShiftX * 0.85;
    ny += breathOffset * 0.85 + bounce;
    return [nx, ny];
  }

  const runtimeInfo = {
    eyeClipL: [352, 305.5, 40, 11.2, 0],
    eyeClipR: [495.5, 305.5, 40, 11.2, 0],
    cheekL: [332, 374],
    cheekR: [518, 374],
    noseTip: [426, 374],
    pendantWorld: [430, 698],
  };

  function updateAllMeshes(time, dt) {
    const p = state.cur;
    const breathPhase = state.breathOn ? Math.sin(time * 1.85) * 0.5 + 0.5 : 0.35;
    const breathOffset = -breathPhase * 5.2 * p.breathAmp;

    const hx = p.headX;
    const hy = p.headY;
    const hzRad = (p.headZ * Math.PI) / 180;
    const bodyShiftX = p.bodyX * 1.9;
    const bodyTiltRad = (p.bodyX * 0.22 * Math.PI) / 180;
    const bounce = state.bounceY;

    const dHx = (hx - phys.prevHeadX) / Math.max(dt, 0.004);
    const dHz = (p.headZ - phys.prevHeadZ) / Math.max(dt, 0.004);
    const dBx = (p.bodyX - phys.prevBodyX) / Math.max(dt, 0.004);
    phys.prevHeadX = hx;
    phys.prevHeadZ = p.headZ;
    phys.prevBodyX = p.bodyX;

    const physScale = state.physicsOn ? 1.0 : 0.0;
    const totalWind = (Math.sin(time * 1.7) * 0.6 + Math.sin(time * 3.1 + 1.2) * 0.4 + 0.35) * p.wind;

    if (state.physicsOn) {
      // Corrected natural inertia sign: turning/swaying right swings hanging braids left (positive angle in Y-down canvas)
      const inertia = clamp(dHx * 0.0022 + dHz * 0.0028 + dBx * 0.003, -0.45, 0.45);
      const musicKick = state.musicBass * 0.22 * Math.sin(time * 8.0);

      // Left braid naturally hangs outward-left (+angle) and never clips inward between face & neck!
      const targetBL = clamp(Math.max(0, -hzRad * 0.35) + Math.max(-0.04, inertia) + totalWind * 0.20 + Math.abs(musicKick) + state.braidGrabL, -0.04, 0.72);
      // Right braid naturally hangs outward-right (-angle) and never clips inward between face & neck!
      const targetBR = clamp(Math.min(0, -hzRad * 0.35) + Math.min(0.04, inertia) - totalWind * 0.20 - Math.abs(musicKick) + state.braidGrabR, -0.72, 0.04);

      stepSpring(phys.braidL, 'a', 'va', targetBL, 38, 4.2, dt);
      stepSpring(phys.braidL, 'b', 'vb', phys.braidL.a * 1.28 + totalWind * 0.12, 24, 3.3, dt);
      stepSpring(phys.braidR, 'a', 'va', targetBR, 36, 4.1, dt);
      stepSpring(phys.braidR, 'b', 'vb', phys.braidR.a * 1.28 - totalWind * 0.12, 23, 3.2, dt);

      stepSpring(phys.strandL, 'x', 'vx', -hx * 0.32 + totalWind * 14 - inertia * 22, 52, 4.5, dt);
      stepSpring(phys.strandR, 'x', 'vx', -hx * 0.32 + totalWind * 16 - inertia * 22, 48, 4.3, dt);

      stepSpring(phys.pendant, 'a', 'va', -bodyTiltRad * 1.5 + inertia * 0.85 + totalWind * 0.12, 62, 3.8, dt);
      stepSpring(phys.charmL,  'a', 'va', -bodyTiltRad * 1.3 + inertia * 0.80 + totalWind * 0.16, 68, 4.0, dt);
      stepSpring(phys.charmR,  'a', 'va', -bodyTiltRad * 1.3 + inertia * 0.80 + totalWind * 0.16, 64, 4.0, dt);

      // Cheek pinch-pull spring (elastic rebound when scorpion releases cheek!)
      if (state.pinchSide === 'left') {
        stepSpring(phys.cheekL, 'dx', 'vx', phys.cheekL.grabDx, 320, 14, dt);
        stepSpring(phys.cheekL, 'dy', 'vy', phys.cheekL.grabDy, 320, 14, dt);
      } else {
        stepSpring(phys.cheekL, 'dx', 'vx', 0, 220, 5.2, dt);
        stepSpring(phys.cheekL, 'dy', 'vy', 0, 220, 5.2, dt);
      }
      if (state.pinchSide === 'right') {
        stepSpring(phys.cheekR, 'dx', 'vx', phys.cheekR.grabDx, 320, 14, dt);
        stepSpring(phys.cheekR, 'dy', 'vy', phys.cheekR.grabDy, 320, 14, dt);
      } else {
        stepSpring(phys.cheekR, 'dx', 'vx', 0, 220, 5.2, dt);
        stepSpring(phys.cheekR, 'dy', 'vy', 0, 220, 5.2, dt);
      }

      // Update every Jelly (Duang-Duang) zone spring
      for (const z of jellyZones) {
        if (z.isGrabbed) {
          stepSpring(z, 'dx', 'vx', z.grabDx, 320, 14.0, dt);
          stepSpring(z, 'dy', 'vy', z.grabDy, 320, 14.0, dt);
          const stretch = clamp(Math.hypot(z.dx, z.dy) / (z.r * 0.45), 0, 0.35);
          stepSpring(z, 'squash', 'vsquash', -stretch * 0.45, 220, 10.0, dt);
        } else {
          const ambX = -dBx * 0.14 - dHx * 0.025;
          const ambY = -state.bounceVy * 0.032 + breathOffset * 0.45 + state.musicBass * 14.0;
          stepSpring(z, 'dx', 'vx', ambX, 185, 4.3, dt);
          stepSpring(z, 'dy', 'vy', ambY, 175, 4.0, dt);
          stepSpring(z, 'squash', 'vsquash', state.musicBass * 0.14, 210, 4.4, dt);
        }
        const maxMove = z.r * 0.42;
        const mag = Math.hypot(z.dx, z.dy);
        if (mag > maxMove) {
          z.dx = (z.dx / mag) * maxMove;
          z.dy = (z.dy / mag) * maxMove;
        }
        z.squash = clamp(z.squash, -0.45, 0.45);
      }
    }

    const ctxP = { hx, hy, hzRad, bodyShiftX, breathOffset, bounce };

    const [elCx, elCy] = transformHeadPoint(RIG.eyeLeft.cx, RIG.eyeLeft.cy, 1.06, ctxP);
    const [erCx, erCy] = transformHeadPoint(RIG.eyeRight.cx, RIG.eyeRight.cy, 1.06, ctxP);
    const eyeLOpen = clamp(p.eyeL * state.blinkVal, 0.02, 1.0);
    const eyeROpen = clamp(p.eyeR * state.blinkVal, 0.02, 1.0);

    runtimeInfo.eyeClipL = [elCx, elCy + (1 - eyeLOpen) * 2.5, RIG.eyeLeft.rx * 0.94, Math.max(1.2, RIG.eyeLeft.ry * eyeLOpen * 1.05), hzRad];
    runtimeInfo.eyeClipR = [erCx, erCy + (1 - eyeROpen) * 2.5, RIG.eyeRight.rx * 0.94, Math.max(1.2, RIG.eyeRight.ry * eyeROpen * 1.05), hzRad];
    const [cLx, cLy] = applyCheekPinchDeform(332, 374);
    const [cRx, cRy] = applyCheekPinchDeform(518, 374);
    runtimeInfo.cheekL = transformHeadPoint(cLx, cLy, 0.96, ctxP);
    runtimeInfo.cheekR = transformHeadPoint(cRx, cRy, 0.96, ctxP);
    runtimeInfo.noseTip = transformHeadPoint(RIG.noseTip.cx, RIG.noseTip.cy, 1.12, ctxP);

    for (const layer of layers) {
      const m = layer.mesh;
      const src = m.restPos;
      const dst = m.curPos;
      const id = layer.id;

      if (id === 'bg') {
        const bgShiftX = -hx * 0.35 - bodyShiftX * 0.25;
        const bgShiftY = -hy * 0.30;
        for (let i = 0; i < m.count; i++) {
          const rx = src[i * 2];
          const ry = src[i * 2 + 1];
          const wave = Math.sin(time * 0.9 + ry * 0.008) * 1.8 * (state.blingOn ? 1 : 0);
          dst[i * 2] = (rx - W * 0.5) * 1.03 + W * 0.5 + bgShiftX + wave;
          dst[i * 2 + 1] = (ry - H * 0.5) * 1.03 + H * 0.5 + bgShiftY;
        }
        continue;
      }

      if (id === 'body') {
        const [bpx, bpy] = RIG.bodyPivot;
        const pC = RIG.pendantCenter;
        const cL = RIG.charmLeft;
        const cR = RIG.charmRight;

        for (let i = 0; i < m.count; i++) {
          let x = src[i * 2];
          let y = src[i * 2 + 1];

          const chestBand = smoothstep(1040, 620, y);
          const shoulderLift = breathOffset * chestBand;
          const chestExpand = breathPhase * 2.6 * p.breathAmp * smoothstep(1060, 740, y) * smoothstep(520, 660, y);
          x += ((x - 426) / 300) * chestExpand;
          y += shoulderLift;

          // Seamless solid neck bending following head turn, pitch & tilt
          const neckW = smoothstep(548, 430, y);
          if (neckW > 0.001) {
            const [hxPos, hyPos] = rotAround(x + hx * 0.85, y + hy * 0.65, RIG.headPivot[0], RIG.headPivot[1], hzRad * 0.72);
            x = x + (hxPos - x) * neckW;
            y = y + (hyPos - y) * neckW;
          }

          // Apply all Jelly (Duang-Duang) elastic zones!
          [x, y] = applyJellyDeform(x, y, p.bustPhys * physScale);

          // Center cross pendant pendulum swing
          const dPen = Math.hypot(x - pC.cx, y - pC.cy);
          const wPen = smoothstep(pC.r, 26, dPen) * smoothstep(632, 656, y) * physScale;
          if (wPen > 0.001) {
            const [rx, ry] = rotAround(x, y, pC.pivot[0], pC.pivot[1], phys.pendant.a * 0.58);
            x = x + (rx - x) * wPen;
            y = y + (ry - y) * wPen;
          }

          // Left & right arm star-charms pendulum swing
          const dCL = Math.hypot(x - cL.cx, y - cL.cy);
          const wCL = smoothstep(cL.r, 18, dCL) * smoothstep(906, 926, y) * physScale;
          if (wCL > 0.001) {
            const [rx, ry] = rotAround(x, y, cL.pivot[0], cL.pivot[1], phys.charmL.a * 0.65);
            x = x + (rx - x) * wCL;
            y = y + (ry - y) * wCL;
          }
          const dCR = Math.hypot(x - cR.cx, y - cR.cy);
          const wCR = smoothstep(cR.r, 18, dCR) * smoothstep(906, 926, y) * physScale;
          if (wCR > 0.001) {
            const [rx, ry] = rotAround(x, y, cR.pivot[0], cR.pivot[1], phys.charmR.a * 0.65);
            x = x + (rx - x) * wCR;
            y = y + (ry - y) * wCR;
          }

          [x, y] = rotAround(x, y, bpx, bpy, bodyTiltRad);
          const heightFactor = smoothstep(H, 520, y);
          x += bodyShiftX * heightFactor;
          y += bounce * (0.45 + 0.55 * heightFactor);

          dst[i * 2] = x;
          dst[i * 2 + 1] = y;
        }

        const [pxw, pyw] = rotAround(pC.cx, pC.cy, bpx, bpy, bodyTiltRad);
        runtimeInfo.pendantWorld = [pxw + bodyShiftX * 0.72, pyw + breathOffset * 0.8 + bounce * 0.8];
        continue;
      }

      if (id === 'braid_left' || id === 'braid_right') {
        const isL = id === 'braid_left';
        const pivot = isL ? RIG.braidLeftPivot : RIG.braidRightPivot;
        const sp = isL ? phys.braidL : phys.braidR;
        const amp = p.braidPhys * physScale;
        const [hpX, hpY] = transformHeadPoint(pivot[0], pivot[1], 0.68, ctxP);
        const dxPivot = hpX - pivot[0];
        const dyPivot = hpY - pivot[1];

        for (let i = 0; i < m.count; i++) {
          const rx = src[i * 2];
          const ry = src[i * 2 + 1];
          const t = clamp((ry - pivot[1]) / 780.0, 0, 1);
          // Clamp inward angle strictly so braids NEVER slip between cheek & neck!
          let rawAngle = hzRad * 0.22 + (sp.a * (0.35 + 0.65 * t) + sp.b * t * t * 0.58) * 0.52 * amp;
          const angle = isL ? clamp(rawAngle, -0.04, 0.58) : clamp(rawAngle, -0.58, 0.04);
          let [nx, ny] = rotAround(rx, ry, pivot[0], pivot[1], angle);
          const wave = Math.sin(time * 3.0 + t * 4.2 + (isL ? 0 : 1.7)) * (4.5 * p.wind * t * t) * amp;
          // Push slightly outward on turn rather than sliding inward behind face
          const outwardNudge = isL ? Math.min(0, -hx * 0.18 * t) : Math.max(0, -hx * 0.18 * t);
          nx += dxPivot + wave + outwardNudge;
          ny += dyPivot;
          dst[i * 2] = nx;
          dst[i * 2 + 1] = ny;
        }
        continue;
      }

      if (id === 'face_blank') {
        for (let i = 0; i < m.count; i++) {
          let rx = src[i * 2];
          let ry = src[i * 2 + 1];
          // Scorpion pincer cheek pull + custom jelly zones on face!
          [rx, ry] = applyCheekPinchDeform(rx, ry);
          [rx, ry] = applyJellyDeform(rx, ry, p.bustPhys * physScale);
          const distFromCenterX = Math.abs(rx - 426) / 170.0;
          const depth = 1.05 - smoothstep(0.35, 1.0, distFromCenterX) * 0.58;
          const [nx, ny] = transformHeadPoint(rx, ry, depth, ctxP);
          dst[i * 2] = nx;
          dst[i * 2 + 1] = ny;
        }
        continue;
      }

      if (id === 'sclera_left' || id === 'sclera_right') {
        const isL = id === 'sclera_left';
        const eye = isL ? RIG.eyeLeft : RIG.eyeRight;
        const open = isL ? eyeLOpen : eyeROpen;
        for (let i = 0; i < m.count; i++) {
          let rx = src[i * 2];
          let ry = eye.cy + (src[i * 2 + 1] - eye.cy) * open + (1 - open) * 2.5;
          const [nx, ny] = transformHeadPoint(rx, ry, 1.05, ctxP);
          dst[i * 2] = nx;
          dst[i * 2 + 1] = ny;
        }
        continue;
      }

      if (id === 'iris_left' || id === 'iris_right') {
        const shiftX = p.gazeX * 9.5;
        const shiftY = p.gazeY * 4.2;
        for (let i = 0; i < m.count; i++) {
          const rx = src[i * 2] + shiftX;
          const ry = src[i * 2 + 1] + shiftY;
          const [nx, ny] = transformHeadPoint(rx, ry, 1.07, ctxP);
          dst[i * 2] = nx;
          dst[i * 2 + 1] = ny;
        }
        continue;
      }

      if (id === 'eye_frame_left' || id === 'eye_frame_right') {
        const isL = id === 'eye_frame_left';
        const eye = isL ? RIG.eyeLeft : RIG.eyeRight;
        const open = isL ? eyeLOpen : eyeROpen;
        // Gentle partial close deformation before smoothly crossfading into hand-painted closed-eye layer!
        const closeAmt = clamp((1.0 - open) * 0.58, 0, 0.45);
        for (let i = 0; i < m.count; i++) {
          let rx = src[i * 2];
          let ry = src[i * 2 + 1];
          const nxNorm = (rx - eye.cx) / (eye.rx * 1.15);
          const horizW = Math.cos(clamp(nxNorm, -1, 1) * Math.PI * 0.5);
          const upperMask = smoothstep(eye.cy + 4, eye.cy - 14, ry) * smoothstep(eye.cy - 36, eye.cy - 12, ry);
          const lowerMask = smoothstep(eye.cy - 2, eye.cy + 10, ry) * smoothstep(eye.cy + 26, eye.cy + 10, ry);
          ry += upperMask * closeAmt * (11.0 * horizW);
          ry -= lowerMask * closeAmt * (3.0 * horizW);
          if (p.mouthSmile > 0.15) ry -= lowerMask * (p.mouthSmile - 0.15) * 2.2 * horizW;
          const [nx, ny] = transformHeadPoint(rx, ry, 1.08, ctxP);
          dst[i * 2] = nx;
          dst[i * 2 + 1] = ny;
        }
        continue;
      }

      if (id === 'eye_closed_left' || id === 'eye_closed_right') {
        const isL = id === 'eye_closed_left';
        const eye = isL ? RIG.eyeLeft : RIG.eyeRight;
        // Subtle happy curved arch when giggling or smiling with closed eyes!
        const smileLift = clamp(p.mouthSmile, 0, 1) * 3.0;
        for (let i = 0; i < m.count; i++) {
          let rx = src[i * 2];
          let ry = src[i * 2 + 1];
          if (smileLift > 0.05) {
            const nxNorm = (rx - eye.cx) / (eye.rx * 1.05);
            const arch = Math.cos(clamp(nxNorm, -1, 1) * Math.PI * 0.5);
            ry -= arch * smileLift;
          }
          const [nx, ny] = transformHeadPoint(rx, ry, 1.08, ctxP);
          dst[i * 2] = nx;
          dst[i * 2 + 1] = ny;
        }
        continue;
      }

      if (id === 'brow_left' || id === 'brow_right') {
        const isL = id === 'brow_left';
        const liftY = -p.brow * 8.5;
        const pinchX = p.brow < 0 ? (isL ? -p.brow * 3.2 : p.brow * 3.2) : 0;
        const asymY = (p.mouthSmile > 0.5 && isL) ? -2.2 * (p.mouthSmile - 0.5) : 0;
        for (let i = 0; i < m.count; i++) {
          const rx = src[i * 2] + pinchX;
          const ry = src[i * 2 + 1] + liftY + asymY;
          const [nx, ny] = transformHeadPoint(rx, ry, 1.10, ctxP);
          dst[i * 2] = nx;
          dst[i * 2 + 1] = ny;
        }
        continue;
      }

      if (id === 'mouth') {
        const mCx = RIG.mouth.cx;
        const mCy = RIG.mouth.cy;
        const open = clamp(p.mouthOpen, 0, 1);
        const smile = clamp(p.mouthSmile, -1, 1);
        // Subtle mouth skew when cheek is pinched & pulled!
        const cheekPullX = (phys.cheekL.dx + phys.cheekR.dx) * 0.16;

        for (let i = 0; i < m.count; i++) {
          let rx = src[i * 2] + cheekPullX;
          let ry = src[i * 2 + 1];
          const dx = rx - mCx;
          const absDx = Math.abs(dx);
          const centerBell = smoothstep(52, 8, absDx);
          const cornerW = smoothstep(14, 46, absDx) * smoothstep(62, 42, absDx);

          if (ry < mCy) {
            const upW = smoothstep(mCy - 24, mCy - 2, ry);
            ry -= open * 3.4 * centerBell * upW;
          } else {
            const lowW = smoothstep(mCy - 1, mCy + 4, ry);
            ry += open * 13.5 * (0.28 + 0.72 * centerBell) * lowW;
          }

          const smirkAsym = (smile > 0.35 && dx > 0) ? 1.28 : 1.0;
          ry -= smile * 6.8 * cornerW * smirkAsym;
          rx += Math.sign(dx) * smile * 3.5 * cornerW;
          rx -= dx * open * 0.08 * smoothstep(24, 0, Math.abs(ry - mCy));

          const [nx, ny] = transformHeadPoint(rx, ry, 1.09, ctxP);
          dst[i * 2] = nx;
          dst[i * 2 + 1] = ny;
        }
        continue;
      }

      if (id === 'hair_front') {
        const amp = p.braidPhys * physScale;
        for (let i = 0; i < m.count; i++) {
          let rx = src[i * 2];
          let ry = src[i * 2 + 1];
          const isLowerStrand = smoothstep(300, 440, ry);
          const depth = 1.20 - isLowerStrand * 0.12;
          if (isLowerStrand > 0.001) {
            const isLeftSide = rx < 426;
            const strandX = isLeftSide ? phys.strandL.x : phys.strandR.x;
            const t = clamp((ry - 310) / 480, 0, 1);
            const wave = Math.sin(time * 3.6 + t * 5.0 + (isLeftSide ? 0 : 2.1)) * (5.5 * p.wind + 1.2) * t;
            rx += (strandX * t * 0.85 + wave) * isLowerStrand * amp;
            [rx, ry] = applyCheekPinchDeform(rx, ry);
          } else {
            const bangTip = smoothstep(140, 260, ry) * smoothstep(320, 265, ry);
            rx += (Math.sin(time * 3.0 + rx * 0.03) * 2.6 * p.wind) * bangTip * amp;
          }
          const [nx, ny] = transformHeadPoint(rx, ry, depth, ctxP);
          dst[i * 2] = nx;
          dst[i * 2 + 1] = ny;
        }
        continue;
      }
    }

    // Oral cavity behind lips
    const open = clamp(p.mouthOpen, 0, 1);
    const mCx = RIG.mouth.cx + (phys.cheekL.dx + phys.cheekR.dx) * 0.14;
    const mCy = RIG.mouth.cy + 1.5;
    for (let i = 0; i < oralMesh.count; i++) {
      const u = oralMesh.uvs[i * 2] * 2 - 1;
      const v = oralMesh.uvs[i * 2 + 1] * 2 - 1;
      const rx = mCx + u * (24 + open * 8);
      const ry = mCy + open * 4.5 + v * (1.5 + open * 10.5);
      const [nx, ny] = transformHeadPoint(rx, ry, 1.07, ctxP);
      oralMesh.curPos[i * 2] = nx;
      oralMesh.curPos[i * 2 + 1] = ny;
    }
  }

  // ==================== BlingBling Starlight, Paw Prints, Scorpion & Blower FX ====================
  const stars = [];
  for (let i = 0; i < 64; i++) {
    stars.push({
      x: Math.random(), y: Math.random(),
      r: 0.8 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.8,
      tint: i % 5 === 0 ? '#ff9ad0' : (i % 3 === 0 ? '#7bb0ff' : '#f2f7ff'),
      fourPoint: i % 4 === 0,
      fg: i < 14,
      vy: -(0.004 + Math.random() * 0.012),
    });
  }
  const shootingStars = [];
  const burstParticles = [];

  function spawnBurst(screenX, screenY, count = 18, palette = ['#ff69b4', '#78aeff', '#ffffff']) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 45 + Math.random() * 145;
      burstParticles.push({
        x: screenX, y: screenY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 3 + Math.random() * 6,
        life: 1.0,
        decay: 1.1 + Math.random() * 0.8,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI,
      });
    }
  }

  function drawFourPointStar(ctx, x, y, r, color, alpha, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const inner = r * 0.22;
    for (let i = 0; i < 8; i++) {
      const rad = (i * Math.PI) / 4;
      const dist = i % 2 === 0 ? r : inner;
      if (i === 0) ctx.moveTo(Math.cos(rad) * dist, Math.sin(rad) * dist);
      else ctx.lineTo(Math.cos(rad) * dist, Math.sin(rad) * dist);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Soft blush-pink translucent cat paw print stamped on bust/skin!
  function drawPawPrintStamp(ctx, sx, sy, scale, rot, alpha) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Gentle pink aura glow under pad
    ctx.shadowColor = 'rgba(255, 132, 186, 0.55)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = 'rgba(255, 162, 204, 0.72)';

    // Main palm pad (cute rounded bean/heart shape)
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.bezierCurveTo(14, -12, 22, 2, 14, 14);
    ctx.bezierCurveTo(8, 20, 2, 16, 0, 14);
    ctx.bezierCurveTo(-2, 16, -8, 20, -14, 14);
    ctx.bezierCurveTo(-22, 2, -14, -12, 0, -10);
    ctx.closePath();
    ctx.fill();

    // 4 cute little toe beans
    const toes = [
      [-19, -15, 6.2, 8.2, -0.38],
      [-7.2, -25, 6.4, 8.8, -0.14],
      [7.2, -25, 6.4, 8.8, 0.14],
      [19, -15, 6.2, 8.2, 0.38],
    ];
    for (const [tx, ty, rx, ry, a] of toes) {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Cute gothic black cat paw cursor with soft pink toe beans!
  function drawCatPawCursor(ctx, x, y, tapAnim) {
    ctx.save();
    ctx.translate(x, y);
    const sc = 1.0 - tapAnim * 0.18;
    ctx.rotate(-0.22 + tapAnim * 0.14);
    ctx.scale(sc, sc);

    // Subtle rim glow
    ctx.shadowColor = 'rgba(244, 92, 162, 0.45)';
    ctx.shadowBlur = 12;

    // Fluffy dark-midnight cat paw silhouette
    const fur = ctx.createRadialGradient(-4, -4, 4, 0, 4, 34);
    fur.addColorStop(0, '#2a3048');
    fur.addColorStop(0.65, '#15192b');
    fur.addColorStop(1, '#090c17');
    ctx.fillStyle = fur;
    ctx.strokeStyle = 'rgba(220, 232, 255, 0.38)';
    ctx.lineWidth = 1.6;

    ctx.beginPath();
    ctx.arc(0, 8, 22, 0, Math.PI * 2);
    ctx.arc(-16, -9, 9.5, 0, Math.PI * 2);
    ctx.arc(-6, -16, 10, 0, Math.PI * 2);
    ctx.arc(6, -16, 10, 0, Math.PI * 2);
    ctx.arc(16, -9, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft rosy pink inner pads!
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff99c8';
    ctx.beginPath();
    ctx.ellipse(0, 10, 11.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    [[-15, -8, 4.2, 5.4, -0.35], [-5.5, -15, 4.4, 5.8, -0.1], [5.5, -15, 4.4, 5.8, 0.1], [15, -8, 4.2, 5.4, 0.35]].forEach(([tx, ty, rx, ry, a]) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  // Animated crawling black gothic scorpion (legs scuttle, tail curls & strikes, pincers clamp!)
  function drawBlackScorpion(ctx, x, y, angle, walkPhase, stingAmt, pinching, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI * 0.5); // Face forward along movement angle

    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 10;

    // 4 pairs of animated crawling legs
    ctx.strokeStyle = '#1b2036';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const phase = walkPhase + i * 1.45 + (side > 0 ? Math.PI : 0);
        const swing = Math.sin(phase) * 4.5;
        const baseY = -6 + i * 6.5;
        const kneeX = side * (16 + i * 1.2);
        const kneeY = baseY - 2 + swing * 0.5;
        const footX = side * (25 + (i === 1 || i === 2 ? 3 : 0));
        const footY = baseY + 5 + swing;
        ctx.beginPath();
        ctx.moveTo(side * 6, baseY);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(footX, footY);
        ctx.stroke();
      }
    }

    // Two articulated PINCERS (clamp inward when pinching cheek!)
    const clampAng = pinching ? 0.42 : (0.08 + Math.sin(time * 4.0) * 0.08);
    for (let side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 8, -12);
      ctx.rotate(side * (-0.28 + clampAng));
      // Arm segment
      ctx.strokeStyle = '#15192a';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(side * 9, -11);
      ctx.stroke();

      // Pincer claw (outer & inner jaw)
      ctx.translate(side * 9, -11);
      ctx.fillStyle = '#0e111f';
      ctx.strokeStyle = 'rgba(204, 218, 255, 0.52)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, -5, 5.2, 8.5, side * -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Open/closing scissor tips
      const jawGap = pinching ? 0.06 : 0.36;
      ctx.strokeStyle = '#d7e3ff';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(side * 2, -11);
      ctx.quadraticCurveTo(side * 6, -19, side * (pinching ? 0 : 2.5), -22);
      ctx.moveTo(side * -2, -11);
      ctx.quadraticCurveTo(side * -5, -18, side * (pinching ? 0.5 : -jawGap * 10), -21);
      ctx.stroke();
      ctx.restore();
    }

    // Glossy obsidian segmented body (cephalothorax + abdomen)
    const bodyGrad = ctx.createLinearGradient(-10, -14, 10, 18);
    bodyGrad.addColorStop(0, '#2a3352');
    bodyGrad.addColorStop(0.5, '#101423');
    bodyGrad.addColorStop(1, '#070911');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = 'rgba(186, 206, 255, 0.45)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 2, 9.5, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Segment lines + tiny shiny eyes
    ctx.strokeStyle = 'rgba(244, 92, 162, 0.35)';
    ctx.lineWidth = 1;
    for (let sy = -3; sy <= 11; sy += 4.5) {
      ctx.beginPath();
      ctx.moveTo(-7, sy);
      ctx.quadraticCurveTo(0, sy + 2, 7, sy);
      ctx.stroke();
    }
    ctx.fillStyle = '#ff69b4';
    ctx.beginPath();
    ctx.arc(-3, -10, 1.4, 0, Math.PI * 2);
    ctx.arc(3, -10, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Articulated arching TAIL + glowing magenta-silver STINGER!
    // When stingAmt > 0, the tail whips forward over the head to poke nose!
    const tailSway = Math.sin(time * 3.8) * 3.5;
    const lungeY = -stingAmt * 38;
    const segs = [
      [0, 17, 5.2],
      [tailSway * 0.3, 24 - stingAmt * 8, 4.5],
      [tailSway * 0.6, 28 - stingAmt * 20, 4.0],
      [tailSway * 0.8, 22 - stingAmt * 32, 3.6],
      [tailSway * 0.5, 11 + lungeY * 0.72, 3.8],
    ];
    for (const [sx, sy, sr] of segs) {
      ctx.fillStyle = '#14192c';
      ctx.strokeStyle = 'rgba(204, 218, 255, 0.48)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Sharp metallic pink-tipped stinger!
    const tipX = tailSway * 0.35;
    const tipY = 3 + lungeY * 0.92;
    ctx.strokeStyle = stingAmt > 0.2 ? '#ff5da8' : '#e6eeff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(segs[4][0], segs[4][1]);
    ctx.quadraticCurveTo(tipX + 4, tipY + 4, tipX, tipY - 6);
    ctx.stroke();

    ctx.restore();
  }

  // Cute gothic hair-blower cursor
  function drawBlowerCursor(ctx, x, y, blowing, pointRight) {
    ctx.save();
    ctx.translate(x, y);
    if (!pointRight) ctx.scale(-1, 1);
    ctx.rotate(blowing ? -0.14 : -0.05);
    ctx.shadowColor = 'rgba(82, 139, 255, 0.45)';
    ctx.shadowBlur = 12;

    // Nozzle barrel
    ctx.fillStyle = '#1b2442';
    ctx.strokeStyle = '#ff9bc9';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-18, -11, 32, 20, 8);
    ctx.fill();
    ctx.stroke();
    // Handle
    ctx.beginPath();
    ctx.roundRect(-10, 7, 11, 18, 4);
    ctx.fill();
    ctx.stroke();
    // Glowing nozzle ring
    ctx.fillStyle = blowing ? '#78aeff' : '#f45ca2';
    ctx.fillRect(11, -9, 5, 16);
    ctx.restore();
  }

  function worldToScreen(wx, wy, view) {
    return [
      (wx - W * 0.5) * view.scale + view.offsetX + view.cw * 0.5,
      (wy - H * 0.5) * view.scale + view.offsetY + view.ch * 0.5,
    ];
  }

  function screenToWorld(sx, sy, view) {
    return [
      (sx - view.cw * 0.5 - view.offsetX) / view.scale + W * 0.5,
      (sy - view.ch * 0.5 - view.offsetY) / view.scale + H * 0.5,
    ];
  }

  // ==================== Music Audio Spectrum Engine ====================
  let musicAudio = null;
  let musicCtx = null;
  let musicAnalyser = null;
  let musicFreqData = null;

  function loadMusicFile(file) {
    if (!file) return;
    stopMusic();
    const url = URL.createObjectURL(file);
    musicAudio = new Audio(url);
    musicAudio.loop = true;
    musicCtx = new (window.AudioContext || window.webkitAudioContext)();
    const src = musicCtx.createMediaElementSource(musicAudio);
    musicAnalyser = musicCtx.createAnalyser();
    musicAnalyser.fftSize = 128;
    musicAnalyser.smoothingTimeConstant = 0.78;
    src.connect(musicAnalyser);
    musicAnalyser.connect(musicCtx.destination);
    musicFreqData = new Uint8Array(musicAnalyser.frequencyBinCount);
    musicAudio.play().then(() => {
      state.musicPlaying = true;
      document.getElementById('btnMusic').classList.add('active');
      document.getElementById('musicPill').classList.remove('hidden');
      document.getElementById('musicName').textContent = file.name.replace(/\.[^/.]+$/, '');
      document.getElementById('btnMusicPlayPause').textContent = '暂停';
      sayLine('🎵 音浪星环启动！一起跟着鼓点摇起来～', false, 3000);
    }).catch(() => showToast('音频播放被浏览器拦截，请再点一次'));
  }

  function stopMusic() {
    if (musicAudio) { musicAudio.pause(); musicAudio = null; }
    if (musicCtx) { musicCtx.close(); musicCtx = null; }
    musicAnalyser = null;
    musicFreqData = null;
    state.musicPlaying = false;
    state.musicBass = 0;
    document.getElementById('btnMusic').classList.remove('active');
    document.getElementById('musicPill').classList.add('hidden');
  }

  // ==================== FX Canvas Renderer ====================
  function renderFxLayers(time, dt, view) {
    const cw = bgFxCanvas.width;
    const ch = bgFxCanvas.height;
    const dpr = view.dpr;
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgCtx.clearRect(0, 0, cw / dpr, ch / dpr);
    fgCtx.clearRect(0, 0, cw / dpr, ch / dpr);

    const vw = view.cw;
    const vh = view.ch;
    const amp = state.blingOn ? state.cur.blingAmp : 0;

    // 1. Background star-halo glow + Audio Spectrum Ring + shooting stars
    if ((amp > 0.01 || state.musicPlaying) && state.bgMode !== 2) {
      const [hcx, hcy] = worldToScreen(
        RIG.haloCenter[0] - state.cur.headX * 0.35,
        RIG.haloCenter[1] - state.cur.headY * 0.30,
        view
      );
      const hr = RIG.haloRadius * view.scale;
      const pulse = 0.72 + 0.28 * Math.sin(time * 1.6) + state.musicBass * 0.45;

      const aura = bgCtx.createRadialGradient(hcx, hcy, hr * 0.15, hcx, hcy, hr * 1.48);
      aura.addColorStop(0, `rgba(116, 166, 255, ${0.18 * Math.max(amp, 0.8) * pulse})`);
      aura.addColorStop(0.55, `rgba(244, 92, 162, ${0.095 * Math.max(amp, 0.8) * pulse})`);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      bgCtx.fillStyle = aura;
      bgCtx.fillRect(0, 0, vw, vh);

      // Slow rotating celestial ring
      bgCtx.save();
      bgCtx.translate(hcx, hcy);
      bgCtx.rotate(time * 0.14);
      bgCtx.strokeStyle = `rgba(216, 234, 255, ${0.22 * amp * pulse})`;
      bgCtx.lineWidth = 1.4;
      bgCtx.setLineDash([12, 18, 3, 18]);
      bgCtx.beginPath();
      bgCtx.arc(0, 0, hr * 1.03, 0, Math.PI * 2);
      bgCtx.stroke();
      bgCtx.setLineDash([]);

      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const tw = 0.35 + 0.65 * Math.pow(Math.sin(time * 2.2 + i * 1.3) * 0.5 + 0.5, 2);
        drawFourPointStar(bgCtx, Math.cos(a) * hr * 1.03, Math.sin(a) * hr * 1.03, (5 + (i % 2) * 3) * view.scale * Math.min(amp, 1.4), i % 2 ? '#ffb3dc' : '#eef5ff', tw * 0.85, time * 0.6);
      }
      bgCtx.restore();

      // Live Audio Spectrum Ring when music is playing!
      if (state.musicPlaying && musicFreqData) {
        const bars = 48;
        bgCtx.save();
        bgCtx.translate(hcx, hcy);
        for (let i = 0; i < bars; i++) {
          const ang = (i / bars) * Math.PI * 2 - Math.PI * 0.5;
          const v = musicFreqData[i % Math.min(32, musicFreqData.length)] / 255.0;
          const len = (6 + v * 58) * view.scale;
          const r0 = hr * 1.02;
          const r1 = r0 + len;
          bgCtx.strokeStyle = i % 2 === 0
            ? `rgba(244, 92, 162, ${0.42 + v * 0.55})`
            : `rgba(116, 178, 255, ${0.42 + v * 0.55})`;
          bgCtx.lineWidth = 3.2 * view.scale;
          bgCtx.lineCap = 'round';
          bgCtx.beginPath();
          bgCtx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
          bgCtx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          bgCtx.stroke();
        }
        bgCtx.restore();
      }

      if (Math.random() < dt * 0.25 * amp && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * vw * 0.85 + vw * 0.1,
          y: Math.random() * vh * 0.35,
          vx: -260 - Math.random() * 180,
          vy: 120 + Math.random() * 90,
          life: 1.0,
        });
      }
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 1.25;
        if (s.life <= 0) { shootingStars.splice(i, 1); continue; }
        const grad = bgCtx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.24, s.y - s.vy * 0.24);
        grad.addColorStop(0, `rgba(255, 240, 250, ${s.life * 0.85})`);
        grad.addColorStop(1, 'rgba(130, 180, 255, 0)');
        bgCtx.strokeStyle = grad;
        bgCtx.lineWidth = 1.8;
        bgCtx.beginPath();
        bgCtx.moveTo(s.x, s.y);
        bgCtx.lineTo(s.x - s.vx * 0.24, s.y - s.vy * 0.24);
        bgCtx.stroke();
      }
    }

    // 2. Ambient floating stardust
    if (amp > 0.01) {
      for (const st of stars) {
        st.y += st.vy * dt;
        if (st.y < -0.02) { st.y = 1.02; st.x = Math.random(); }
        const tw = Math.pow(Math.sin(time * st.speed + st.phase) * 0.5 + 0.5, 2.2);
        const alpha = tw * (st.fg ? 0.72 : 0.65) * Math.min(amp, 1.5);
        if (alpha < 0.04) continue;
        const ctx = st.fg ? fgCtx : bgCtx;
        if (!st.fg && state.bgMode === 2) continue;
        const sx = st.x * vw, sy = st.y * vh;
        if (st.fourPoint) drawFourPointStar(ctx, sx, sy, st.r * 3.1, st.tint, alpha, time * 0.4 + st.phase);
        else {
          ctx.fillStyle = st.tint;
          ctx.globalAlpha = alpha;
          ctx.beginPath(); ctx.arc(sx, sy, st.r, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      const [px, py] = worldToScreen(runtimeInfo.pendantWorld[0], runtimeInfo.pendantWorld[1], view);
      const penTwinkle = Math.pow(Math.sin(time * 2.6 + 0.5) * 0.5 + 0.5, 4.0);
      if (penTwinkle > 0.15) {
        drawFourPointStar(fgCtx, px, py - 8 * view.scale, (8 + penTwinkle * 11) * view.scale, '#ffd4ec', penTwinkle * 0.78 * Math.min(amp, 1.4), time * 0.5);
      }
    }

    // 3. Rosy cheek blush overlay (follows cheek pinch too!)
    const blushExcess = Math.max(0, state.cur.blush - 0.15);
    if (blushExcess > 0.01 && state.visible.face_blank) {
      [runtimeInfo.cheekL, runtimeInfo.cheekR].forEach(([cx, cy]) => {
        const [sx, sy] = worldToScreen(cx, cy, view);
        const rad = 54 * view.scale;
        const g = fgCtx.createRadialGradient(sx, sy, 2, sx, sy, rad);
        g.addColorStop(0, `rgba(255, 98, 148, ${blushExcess * 0.48})`);
        g.addColorStop(0.6, `rgba(255, 128, 170, ${blushExcess * 0.20})`);
        g.addColorStop(1, 'rgba(255, 128, 170, 0)');
        fgCtx.fillStyle = g;
        fgCtx.beginPath(); fgCtx.arc(sx, sy, rad, 0, Math.PI * 2); fgCtx.fill();
      });
    }

    // 4. Red stung nose-tip glow (from scorpion sting! Softly fades over several seconds)
    if (state.noseRed > 0.01 && state.visible.face_blank) {
      const [nsx, nsy] = worldToScreen(runtimeInfo.noseTip[0], runtimeInfo.noseTip[1], view);
      const rad = 26 * view.scale;
      const ng = fgCtx.createRadialGradient(nsx, nsy, 1, nsx, nsy, rad);
      ng.addColorStop(0, `rgba(255, 62, 102, ${state.noseRed * 0.78})`);
      ng.addColorStop(0.5, `rgba(255, 96, 132, ${state.noseRed * 0.42})`);
      ng.addColorStop(1, 'rgba(255, 96, 132, 0)');
      fgCtx.fillStyle = ng;
      fgCtx.beginPath(); fgCtx.arc(nsx, nsy, rad, 0, Math.PI * 2); fgCtx.fill();
    }

    // 5. Soft Pink Cat Paw Prints stamped on bust/body (track jelly bounce & fade gently!)
    for (let i = pawPrints.length - 1; i >= 0; i--) {
      const pp = pawPrints[i];
      pp.age += dt;
      if (pp.age >= pp.maxAge) { pawPrints.splice(i, 1); continue; }
      const lifeRatio = 1.0 - pp.age / pp.maxAge;
      const alpha = smoothstep(0.0, 0.12, pp.age) * Math.pow(lifeRatio, 1.35) * 0.82;
      // Follow underlying jelly zone displacement so paw print bounces WITH the bust!
      const [dx, dy] = applyJellyDeform(pp.wx, pp.wy, state.cur.bustPhys * (state.physicsOn ? 1 : 0));
      const [sx, sy] = worldToScreen(dx + state.cur.bodyX * 1.3, dy + state.bounceY * 0.75, view);
      drawPawPrintStamp(fgCtx, sx, sy, view.scale * 1.15, pp.rot, alpha);
    }

    // 6. Scorpion shimmering crawl tracks left on character's body (tiny dual footprints + soft stardust streak)
    for (let i = scorpionTrails.length - 1; i >= 0; i--) {
      const tr = scorpionTrails[i];
      tr.age += dt;
      if (tr.age >= tr.maxAge) { scorpionTrails.splice(i, 1); continue; }
      const ratio = 1.0 - tr.age / tr.maxAge;
      const alpha = smoothstep(0, 0.1, tr.age) * Math.pow(ratio, 1.5) * 0.72;
      const [dx, dy] = applyJellyDeform(tr.wx, tr.wy, state.cur.bustPhys * (state.physicsOn ? 1 : 0));
      const [sx, sy] = worldToScreen(dx + state.cur.bodyX * 1.1, dy + state.bounceY * 0.7, view);
      const perpX = -Math.sin(tr.ang) * 9 * view.scale;
      const perpY =  Math.cos(tr.ang) * 9 * view.scale;
      fgCtx.save();
      fgCtx.globalAlpha = alpha;
      // Subtle translucent dark-pink tail drag line
      fgCtx.fillStyle = 'rgba(255, 138, 198, 0.42)';
      fgCtx.beginPath(); fgCtx.arc(sx, sy, 2.2 * view.scale, 0, Math.PI * 2); fgCtx.fill();
      // Left & right tiny metallic stardust leg prints
      fgCtx.fillStyle = '#ffe2f2';
      fgCtx.beginPath(); fgCtx.arc(sx + perpX, sy + perpY, 1.8 * view.scale, 0, Math.PI * 2); fgCtx.fill();
      fgCtx.beginPath(); fgCtx.arc(sx - perpX, sy - perpY, 1.8 * view.scale, 0, Math.PI * 2); fgCtx.fill();
      fgCtx.restore();
    }

    // 7. Interactive burst particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const bp = burstParticles[i];
      bp.x += bp.vx * dt; bp.y += bp.vy * dt;
      bp.vy += 120 * dt; bp.vx *= Math.exp(-2.2 * dt);
      bp.life -= bp.decay * dt;
      if (bp.life <= 0) { burstParticles.splice(i, 1); continue; }
      drawFourPointStar(fgCtx, bp.x, bp.y, bp.size * bp.life * 1.4, bp.color, bp.life * 0.95, bp.rot + bp.life * 2);
    }

    // 8. Jelly Zone Editor Overlay
    if (state.tool === 'jellyEdit') {
      fgCtx.save();
      for (const z of jellyZones) {
        const [sx, sy] = worldToScreen(z.x + z.dx * 0.6, z.y + z.dy * 0.6, view);
        const sr = z.r * view.scale;
        const g = fgCtx.createRadialGradient(sx, sy, 4, sx, sy, sr);
        g.addColorStop(0, 'rgba(244, 92, 162, 0.28)');
        g.addColorStop(0.75, 'rgba(244, 92, 162, 0.12)');
        g.addColorStop(1, 'rgba(244, 92, 162, 0.02)');
        fgCtx.fillStyle = g;
        fgCtx.beginPath(); fgCtx.arc(sx, sy, sr, 0, Math.PI * 2); fgCtx.fill();

        fgCtx.strokeStyle = 'rgba(255, 130, 196, 0.92)';
        fgCtx.lineWidth = 2;
        fgCtx.setLineDash([7, 5]);
        fgCtx.beginPath(); fgCtx.arc(sx, sy, sr, 0, Math.PI * 2); fgCtx.stroke();
        fgCtx.setLineDash([]);

        fgCtx.fillStyle = '#ffffff'; fgCtx.strokeStyle = '#f45ca2'; fgCtx.lineWidth = 2.5;
        fgCtx.beginPath(); fgCtx.arc(sx, sy, 6, 0, Math.PI * 2); fgCtx.fill(); fgCtx.stroke();

        fgCtx.fillStyle = '#78aeff'; fgCtx.strokeStyle = '#ffffff'; fgCtx.lineWidth = 2;
        fgCtx.beginPath(); fgCtx.arc(sx + sr, sy, 6, 0, Math.PI * 2); fgCtx.fill(); fgCtx.stroke();

        fgCtx.font = '600 11px "PingFang SC", "Microsoft YaHei", sans-serif';
        const txt = `${z.name} (R:${Math.round(z.r)})`;
        const tw = fgCtx.measureText(txt).width;
        fgCtx.fillStyle = 'rgba(11, 16, 33, 0.85)';
        fgCtx.fillRect(sx - tw * 0.5 - 7, sy - sr - 24, tw + 14, 19);
        fgCtx.strokeStyle = 'rgba(244, 92, 162, 0.55)';
        fgCtx.lineWidth = 1;
        fgCtx.strokeRect(sx - tw * 0.5 - 7, sy - sr - 24, tw + 14, 19);
        fgCtx.fillStyle = '#fff';
        fgCtx.textAlign = 'center';
        fgCtx.fillText(txt, sx, sy - sr - 11);
      }
      fgCtx.restore();
    }

    // 9. Custom Animated Toy Cursor (Paw / Crawling Black Scorpion)
    if (state.pointerInStage && state.tool !== 'jellyEdit') {
      if (state.tool === 'paw') {
        drawCatPawCursor(fgCtx, state.pointerSX, state.pointerSY, state.pawTapAnim);
      } else if (state.tool === 'scorpion') {
        const [wx, wy] = screenToWorld(scorpion.x, scorpion.y, view);
        const nearNose = Math.hypot(wx - runtimeInfo.noseTip[0], wy - runtimeInfo.noseTip[1]) < 62;
        if (nearNose && !scorpion.pinching) {
          const [nsx, nsy] = worldToScreen(runtimeInfo.noseTip[0], runtimeInfo.noseTip[1], view);
          fgCtx.save();
          fgCtx.strokeStyle = 'rgba(255, 92, 148, 0.65)';
          fgCtx.lineWidth = 1.5;
          fgCtx.setLineDash([4, 4]);
          fgCtx.beginPath(); fgCtx.arc(nsx, nsy, 18 * view.scale, 0, Math.PI * 2); fgCtx.stroke();
          fgCtx.restore();
        }
        const stingAmt = scorpion.stingTimer > 0 ? Math.sin(clamp(scorpion.stingTimer / 0.36, 0, 1) * Math.PI) : 0;
        drawBlackScorpion(fgCtx, scorpion.x, scorpion.y, scorpion.angle, scorpion.walkPhase, stingAmt, scorpion.pinching, time);
      }
    }
  }

  // ==================== WebGL Render ====================
  function drawMeshTextured(mesh, tex, view, opacity = 1.0, clip = null) {
    if (!tex) return;
    gl.useProgram(progTex);
    gl.uniform2f(locTex.uCanvasSize, view.cw, view.ch);
    gl.uniform2f(locTex.uViewOffset, view.offsetX, view.offsetY);
    gl.uniform1f(locTex.uViewScale, view.scale);
    gl.uniform1f(locTex.uOpacity, opacity);

    if (clip) {
      gl.uniform1f(locTex.uClipActive, 1.0);
      gl.uniform4f(locTex.uClipEllipse, clip[0], clip[1], clip[2], clip[3]);
      gl.uniform1f(locTex.uClipAngle, clip[4]);
    } else {
      gl.uniform1f(locTex.uClipActive, 0.0);
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.curPos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(locTex.aPos);
    gl.vertexAttribPointer(locTex.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uvBuf);
    gl.enableVertexAttribArray(locTex.aUv);
    gl.vertexAttribPointer(locTex.aUv, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(locTex.uTex, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.triBuf);
    gl.drawElements(gl.TRIANGLES, mesh.triCount, gl.UNSIGNED_SHORT, 0);
  }

  function drawMeshWireframe(mesh, view, color) {
    gl.useProgram(progCol);
    gl.uniform2f(locCol.uCanvasSize, view.cw, view.ch);
    gl.uniform2f(locCol.uViewOffset, view.offsetX, view.offsetY);
    gl.uniform1f(locCol.uViewScale, view.scale);
    gl.uniform4f(locCol.uColor, color[0], color[1], color[2], color[3]);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
    gl.enableVertexAttribArray(locCol.aPos);
    gl.vertexAttribPointer(locCol.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.lineBuf);
    gl.drawElements(gl.LINES, mesh.lineCount, gl.UNSIGNED_SHORT, 0);
  }

  function getViewMetrics() {
    const rect = stageWrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, rect.width);
    const ch = Math.max(1, rect.height);
    const isMobile = window.innerWidth <= 960;
    let fitScale = Math.min(cw / W, ch / H) * 0.96;
    let extraOffY = 0;
    if (isMobile) {
      if (state.proPanelOpen) {
        // Keep Dudu's full head, braids & bust clearly visible in the upper 52% above the mobile Pro bottom sheet!
        const availH = Math.max(160, ch * 0.54);
        fitScale = Math.min(cw / W, availH / H) * 0.98;
        extraOffY = -ch * 0.215;
      } else {
        const availH = Math.max(200, ch - 68);
        fitScale = Math.min(cw / W, availH / H) * 0.96;
        extraOffY = -18;
      }
    }
    return { cw, ch, dpr, scale: fitScale * state.zoom, offsetX: state.panX, offsetY: state.panY + extraOffY };
  }

  function resizeCanvases() {
    const rect = stageWrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(rect.width * dpr));
    const ph = Math.max(1, Math.round(rect.height * dpr));
    [bgFxCanvas, glCanvas, fgFxCanvas].forEach(c => {
      if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    });
    gl.viewport(0, 0, pw, ph);
  }
  window.addEventListener('resize', resizeCanvases);
  resizeCanvases();

  function renderWebGL(view) {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const eyeLOpen = clamp(state.cur.eyeL * state.blinkVal, 0.02, 1.0);
    const eyeROpen = clamp(state.cur.eyeR * state.blinkVal, 0.02, 1.0);
    const openAlphaL = smoothstep(0.18, 0.56, eyeLOpen);
    const closedAlphaL = 1.0 - smoothstep(0.16, 0.50, eyeLOpen);
    const openAlphaR = smoothstep(0.18, 0.56, eyeROpen);
    const closedAlphaR = 1.0 - smoothstep(0.16, 0.50, eyeROpen);

    for (const layer of layers) {
      if (!layer.loaded || !state.visible[layer.id]) continue;
      if (layer.isBg && state.bgMode !== 0) continue;

      if (layer.id === 'mouth' && state.cur.mouthOpen > 0.025) {
        drawMeshTextured(oralMesh, oralTex, view, smoothstep(0.025, 0.16, state.cur.mouthOpen), null);
      }

      let opacity = 1.0;
      let clip = null;
      if (layer.id === 'sclera_left' || layer.id === 'iris_left' || layer.id === 'eye_frame_left') {
        opacity = openAlphaL;
        if (layer.id === 'iris_left') clip = runtimeInfo.eyeClipL;
      } else if (layer.id === 'eye_closed_left') {
        opacity = closedAlphaL;
      } else if (layer.id === 'sclera_right' || layer.id === 'iris_right' || layer.id === 'eye_frame_right') {
        opacity = openAlphaR;
        if (layer.id === 'iris_right') clip = runtimeInfo.eyeClipR;
      } else if (layer.id === 'eye_closed_right') {
        opacity = closedAlphaR;
      }

      if (opacity < 0.008) continue;
      drawMeshTextured(layer.mesh, layer.tex, view, opacity, clip);

      if (state.showMesh && !layer.isBg) {
        const isHair = layer.id.includes('braid') || layer.id.includes('hair');
        drawMeshWireframe(layer.mesh, view, isHair ? [0.96, 0.36, 0.64, 0.42] : [0.38, 0.72, 1.0, 0.36]);
      }
    }
  }

  // ==================== Polaroid Snapshot Composer ====================
  function takePolaroidSnapshot() {
    // Trigger white shutter flash
    shutterFlash.classList.add('flash');
    requestAnimationFrame(() => requestAnimationFrame(() => shutterFlash.classList.remove('flash')));

    const outW = 900;
    const outH = 1240;
    const pad = 42;
    const photoW = outW - pad * 2;
    const photoH = 1020;

    const c = document.createElement('canvas');
    c.width = outW;
    c.height = outH;
    const ctx = c.getContext('2d');

    // Elegant obsidian-starlight polaroid frame
    const frameGrad = ctx.createLinearGradient(0, 0, outW, outH);
    frameGrad.addColorStop(0, '#13192e');
    frameGrad.addColorStop(1, '#0a0e1d');
    ctx.fillStyle = frameGrad;
    ctx.fillRect(0, 0, outW, outH);

    // Subtle metallic pink-blue border
    ctx.strokeStyle = 'rgba(244, 92, 162, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, outW - 20, outH - 20);

    // Clip inner photo window
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, photoW, photoH, 14);
    ctx.clip();

    // Backdrop fill (seamlessly matches dark starry space on ultra-narrow mobile viewports)
    const bgGrad = ctx.createRadialGradient(outW * 0.5, pad + photoH * 0.34, 40, outW * 0.5, pad + photoH * 0.5, 680);
    bgGrad.addColorStop(0, '#1a2852');
    bgGrad.addColorStop(1, '#060914');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(pad, pad, photoW, photoH);

    // Frame exact character bounding box (0,0)-(W,H) so head & braids are NEVER cropped on mobile or desktop!
    const view = getViewMetrics();
    const srcW = glCanvas.width;
    const srcH = glCanvas.height;
    const [tlX, tlY] = worldToScreen(0, 0, view);
    const [brX, brY] = worldToScreen(W, H, view);
    const cx0 = tlX * view.dpr;
    const cy0 = tlY * view.dpr;
    const cx1 = brX * view.dpr;
    const cy1 = brY * view.dpr;
    const charH = Math.max(1, cy1 - cy0);
    const targetAspect = photoW / photoH;

    // Slight top headroom (2%) so crown halo & twin-braid rings breathe nicely
    const sh = charH * 1.03;
    const sw = sh * targetAspect;
    const sx = (cx0 + cx1) * 0.5 - sw * 0.5;
    const sy = cy0 - charH * 0.015;

    const csx = Math.max(0, sx);
    const csy = Math.max(0, sy);
    const cex = Math.min(srcW, sx + sw);
    const cey = Math.min(srcH, sy + sh);
    const csw = Math.max(1, cex - csx);
    const csh = Math.max(1, cey - csy);
    const scaleToOut = photoH / sh;
    const dx = pad + (csx - sx) * scaleToOut;
    const dy = pad + (csy - sy) * scaleToOut;
    const dw = csw * scaleToOut;
    const dh = csh * scaleToOut;

    ctx.drawImage(bgFxCanvas, csx, csy, csw, csh, dx, dy, dw, dh);
    ctx.drawImage(glCanvas,   csx, csy, csw, csh, dx, dy, dw, dh);
    ctx.drawImage(fgFxCanvas, csx, csy, csw, csh, dx, dy, dw, dh);
    ctx.restore();

    // Caption area at bottom of Polaroid
    ctx.fillStyle = '#f6f8ff';
    ctx.font = '600 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    const caption = state.lastSpeech.slice(0, 28);
    ctx.fillText(`✦  ${caption}  ✦`, outW * 0.5, pad + photoH + 66);

    const nowStr = new Date().toISOString().slice(0, 10);
    ctx.fillStyle = '#9aa9ce';
    ctx.font = '500 16px "Inter", system-ui, sans-serif';
    ctx.fillText(`DUDU · LIVE2D PLAYGROUND   |   ${nowStr}`, outW * 0.5, pad + photoH + 114);

    const dataUrl = c.toDataURL('image/png');
    polaroidImg.src = dataUrl;
    btnPolaroidSave.href = dataUrl;
    polaroidModal.classList.remove('hidden');
  }

  // ==================== Motions, Mic, 3D Explode ====================
  function triggerMotion(type) {
    const durations = { nod: 1.5, tilt: 2.0, talk: 3.4, breeze: 3.8, bounce: 1.1 };
    state.motion = { type, t: 0, duration: durations[type] || 2.0 };
    if (type === 'bounce') {
      state.bounceVy = -420;
      jellyZones.forEach(z => impulseJelly(z, 0, 340, 0.34, false));
      const v = getViewMetrics();
      const [sx, sy] = worldToScreen(426, 460, v);
      spawnBurst(sx, sy, 16);
    }
    document.querySelectorAll('#motionButtons .mode-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.motion === type);
    });
  }

  let micCtx = null, micAnalyser = null, micData = null, micStream = null;
  async function toggleMic() {
    const btn = document.getElementById('btnMic');
    if (state.micOn) {
      state.micOn = false; state.micLevel = 0;
      if (micStream) micStream.getTracks().forEach(t => t.stop());
      if (micCtx) micCtx.close();
      micStream = null; micCtx = null; micAnalyser = null;
      btn.classList.remove('active');
      showToast('已关闭麦克风对口型');
      return;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = micCtx.createMediaStreamSource(micStream);
      micAnalyser = micCtx.createAnalyser();
      micAnalyser.fftSize = 256;
      src.connect(micAnalyser);
      micData = new Uint8Array(micAnalyser.frequencyBinCount);
      state.micOn = true;
      btn.classList.add('active');
      sayLine('🎙️ 麦克风开啦，你说一句我跟着对口型～', false, 2600);
    } catch { showToast('麦克风权限未开启'); }
  }

  function sampleMic() {
    if (!state.micOn || !micAnalyser || !micData) return 0;
    micAnalyser.getByteTimeDomainData(micData);
    let sum = 0;
    for (let i = 0; i < micData.length; i++) { const v = (micData[i] - 128) / 128; sum += v * v; }
    const target = clamp((Math.sqrt(sum / micData.length) - 0.015) * 7.5, 0, 1);
    state.micLevel += (target - state.micLevel) * 0.35;
    return state.micLevel;
  }

  let explodeRotX = -9, explodeRotY = 26, explodeZoom = 0.86;
  function buildExplodedView() {
    explodeScene.innerHTML = '';
    const total = layers.length;
    layers.forEach((l, idx) => {
      const card = document.createElement('div');
      card.className = 'explode-card';
      card.style.transform = `translateZ(${(idx - (total - 1) * 0.5) * 32}px)`;
      const img = document.createElement('img');
      img.src = l.file + '?v=4';
      img.alt = l.label;
      const lbl = document.createElement('div');
      lbl.className = 'explode-label';
      lbl.textContent = `${String(idx + 1).padStart(2, '0')} · ${l.label}`;
      card.appendChild(img);
      card.appendChild(lbl);
      explodeScene.appendChild(card);
    });
    updateExplodeTransform();
  }
  function updateExplodeTransform() {
    explodeScene.style.transform = `scale(${explodeZoom}) rotateX(${explodeRotX}deg) rotateY(${explodeRotY}deg)`;
  }

  let explodeDrag = false, exLastX = 0, exLastY = 0;
  explodeStage.addEventListener('pointerdown', e => { explodeDrag = true; exLastX = e.clientX; exLastY = e.clientY; });
  window.addEventListener('pointermove', e => {
    if (!explodeDrag) return;
    explodeRotY += (e.clientX - exLastX) * 0.38;
    explodeRotX = clamp(explodeRotX - (e.clientY - exLastY) * 0.32, -45, 45);
    exLastX = e.clientX; exLastY = e.clientY;
    updateExplodeTransform();
  });
  window.addEventListener('pointerup', () => { explodeDrag = false; });
  explodeStage.addEventListener('wheel', e => {
    e.preventDefault();
    explodeZoom = clamp(explodeZoom * (e.deltaY > 0 ? 0.92 : 1.08), 0.55, 1.8);
    updateExplodeTransform();
  }, { passive: false });

  // ==================== Stage Pointer Interactions ====================
  let downTime = 0, downX = 0, downY = 0;
  let lastEditClickTime = 0, lastEditZoneId = -1;

  stageWrap.addEventListener('contextmenu', e => e.preventDefault());
  stageWrap.addEventListener('pointerenter', () => { state.pointerInStage = true; });
  stageWrap.addEventListener('pointerleave', () => {
    state.pointerInStage = false;
    state.blowerActive = false;
  });

  // Drag-and-drop MP3 onto stage!
  stageWrap.addEventListener('dragover', e => e.preventDefault());
  stageWrap.addEventListener('drop', e => {
    e.preventDefault();
    const f = e.dataTransfer?.files?.[0];
    if (f && f.type.startsWith('audio/')) loadMusicFile(f);
  });

  function registerTease(sx, sy) {
    state.teaseCount++;
    state.teaseDecayTimer = 6.0;
    if (state.teaseCount >= 5) {
      state.teaseCount = 0;
      state.pokeExpr = 'angry';
      state.pokeTimer = 2.8;
      state.bounceVy = -260;
      phys.braidL.va += 11;
      phys.braidR.va -= 11;
      spawnBurst(sx, sy, 34, ['#ff4f9a', '#528bff', '#ffffff']);
      sayLine('💢 差不多得了哈！天蝎星芒反击！！', true, 3000);
      return true;
    }
    return false;
  }

  stageWrap.addEventListener('pointerdown', e => {
    if (state.exploded) return;
    if (e.target.closest('.jelly-toolbar, .toy-dock, .music-pill, .explode-stage, .speech-bubble, .mobile-pro-bar, .left-panel, .right-panel')) return;
    stageWrap.setPointerCapture(e.pointerId);
    state.pointerInStage = true;
    state.pointerDown = true;
    downTime = performance.now();
    downX = e.clientX;
    downY = e.clientY;
    state.grabLastX = e.clientX;
    state.grabLastY = e.clientY;

    if (e.button === 2) { state.grabTarget = 'pan'; return; }

    const view = getViewMetrics();
    const rect = stageWrap.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    state.pointerSX = sx;
    state.pointerSY = sy;
    const [wx, wy] = screenToWorld(sx, sy, view);

    // ---- TOOL 1: JELLY ZONE EDITOR ----
    if (state.tool === 'jellyEdit') {
      for (const z of jellyZones) {
        const dCenter = Math.hypot(wx - z.x, wy - z.y);
        const dRim = Math.abs(dCenter - z.r);
        if (dRim < 18 / view.scale || Math.hypot(wx - (z.x + z.r), wy - z.y) < 20 / view.scale) {
          state.grabTarget = 'jelly_edit_resize';
          state.jellyEditAction = { mode: 'resize', zone: z };
          return;
        }
        if (dCenter < z.r * 0.85) {
          const now = performance.now();
          if (lastEditZoneId === z.id && now - lastEditClickTime < 340) {
            jellyZones = jellyZones.filter(item => item.id !== z.id);
            showToast(`已删除「${z.name}」`);
            lastEditZoneId = -1;
            return;
          }
          lastEditClickTime = now;
          lastEditZoneId = z.id;
          state.grabTarget = 'jelly_edit_move';
          state.jellyEditAction = { mode: 'move', zone: z, offX: z.x - wx, offY: z.y - wy };
          return;
        }
      }
      const nz = makeJellyZone(`Q 弹区 #${jellySeq}`, wx, wy, 48, 1.0);
      jellyZones.push(nz);
      state.grabTarget = 'jelly_edit_create';
      state.jellyEditAction = { mode: 'create', zone: nz };
      return;
    }

    // ---- TOOL 2: BLACK SCORPION (Sting Nose + Pincer Cheek Pull + Tickle Crawl!) ----
    if (state.tool === 'scorpion') {
      // Check Nose tip sting!
      if (Math.hypot(wx - runtimeInfo.noseTip[0], wy - runtimeInfo.noseTip[1]) < 54) {
        scorpion.stingTimer = 0.36;
        state.noseRed = 1.0;
        state.noseRedTimer = 7.5;
        state.pokeExpr = 'angry';
        state.pokeTimer = 3.2;
        state.bounceVy = -220;
        phys.braidL.va += 7;
        phys.braidR.va -= 7;
        spawnBurst(sx, sy, 22, ['#ff477e', '#ff9bc9', '#ffffff']);
        sayLine(pick([
          '嘶——！小蝎子居然敢蜇我鼻头？！💢',
          '痛啦！！鼻头都红了，坏蝎子快下去！💢',
          '喂！你指挥小蝎子蜇我鼻子干嘛呀！😤',
        ]), true, 3200);
        state.grabTarget = 'scorpion_sting';
        return;
      }

      // Check Left or Right Cheek for PINCER PINCH-PULL!
      if (wx > 255 && wx < 395 && wy > 325 && wy < 455) {
        state.pinchSide = 'left';
        scorpion.pinching = true;
        phys.cheekL.grabDx = 0;
        phys.cheekL.grabDy = 0;
        state.grabTarget = 'cheek_pinch';
        sayLine('唔…别用蝎子大钳子夹我脸颊啊！', true, 2200);
        return;
      }
      if (wx > 455 && wx < 595 && wy > 325 && wy < 455) {
        state.pinchSide = 'right';
        scorpion.pinching = true;
        phys.cheekR.grabDx = 0;
        phys.cheekR.grabDy = 0;
        state.grabTarget = 'cheek_pinch';
        sayLine('唔…大钳子松开啦，脸要被拉长了！', true, 2200);
        return;
      }

      // General scorpion poke -> quick tail whip
      scorpion.stingTimer = 0.28;
      spawnBurst(sx, sy, 10, ['#ff69b4', '#a6c4ff']);
      state.grabTarget = 'scorpion_crawl';
      return;
    }

    // ---- TOOL 4: CAT PAW PAT (Default!) ----
    state.pawTapAnim = 1.0;

    // Chest pendant priority
    if (Math.hypot(wx - 430, wy - 695) < 46) {
      state.grabTarget = 'pendant_click';
      return;
    }

    // Hit Jelly zone (bust / custom zones)
    const jz = hitTestJellyZone(wx, wy);
    if (jz) {
      state.grabTarget = 'jelly_drag';
      state.activeJelly = jz;
      jz.isGrabbed = true;
      jz.grabDx = 0;
      jz.grabDy = 0;
      return;
    }

    // Braids tug
    if (wx > 110 && wx < 285 && wy > 140 && wy < 820) {
      state.grabTarget = 'braid_left';
      sayLine('喂，别乱拽我蓝麻花辫呀～', false, 1800);
    } else if (wx > 560 && wx < 735 && wy > 140 && wy < 820) {
      state.grabTarget = 'braid_right';
      sayLine('银白辫子可是编了很久的！', false, 1800);
    } else {
      state.grabTarget = 'dragTrack';
    }
  });

  stageWrap.addEventListener('pointermove', e => {
    if (state.exploded) return;
    const rect = stageWrap.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    state.pointerInStage = true;
    state.pointerSX = sx;
    state.pointerSY = sy;
    state.mouseNX = clamp((sx / rect.width) * 2 - 1, -1, 1);
    state.mouseNY = clamp((sy / rect.height) * 2 - 1, -1, 1);

    const dx = e.clientX - state.grabLastX;
    const dy = e.clientY - state.grabLastY;
    state.grabLastX = e.clientX;
    state.grabLastY = e.clientY;

    if (state.grabTarget === 'pan') {
      state.panX += dx;
      state.panY += dy;
    } else if (state.grabTarget === 'cheek_pinch' && state.pinchSide) {
      const view = getViewMetrics();
      const wdx = (e.clientX - downX) / view.scale;
      const wdy = (e.clientY - downY) / view.scale;
      const sideSign = state.pinchSide === 'left' ? -1 : 1;
      // Encourage soft outward pulling (max ~36px) so cheek stretches cutely!
      const pullX = clamp(wdx, sideSign < 0 ? -40 : -14, sideSign > 0 ? 40 : 14);
      const pullY = clamp(wdy, -20, 24);
      const targetCheek = state.pinchSide === 'left' ? phys.cheekL : phys.cheekR;
      targetCheek.grabDx = pullX;
      targetCheek.grabDy = pullY;
    } else if (state.grabTarget && state.grabTarget.startsWith('jelly_edit_') && state.jellyEditAction) {
      const view = getViewMetrics();
      const [wx, wy] = screenToWorld(sx, sy, view);
      const act = state.jellyEditAction;
      if (act.mode === 'move') {
        act.zone.x = clamp(wx + act.offX, 20, W - 20);
        act.zone.y = clamp(wy + act.offY, 20, H - 20);
      } else if (act.mode === 'resize' || act.mode === 'create') {
        act.zone.r = clamp(Math.hypot(wx - act.zone.x, wy - act.zone.y), 32, 260);
      }
    } else if (state.grabTarget === 'jelly_drag' && state.activeJelly) {
      const view = getViewMetrics();
      const z = state.activeJelly;
      const wdx = (e.clientX - downX) / view.scale;
      const wdy = (e.clientY - downY) / view.scale;
      const maxPull = z.r * 0.36;
      const pullMag = Math.hypot(wdx, wdy);
      const scale = pullMag > maxPull ? maxPull / pullMag : 1.0;
      z.grabDx = wdx * scale;
      z.grabDy = wdy * scale;
    } else if (state.grabTarget === 'braid_left') {
      // Pull left outward (+) smoothly, never inward into face/neck!
      state.braidGrabL = clamp(state.braidGrabL - dx * 0.008, -0.02, 0.95);
    } else if (state.grabTarget === 'braid_right') {
      // Pull right outward (-) smoothly, never inward into face/neck!
      state.braidGrabR = clamp(state.braidGrabR - dx * 0.008, -0.95, 0.02);
    }
  });

  stageWrap.addEventListener('pointerup', e => {
    if (state.exploded) return;
    state.pointerDown = false;
    state.blowerActive = false;
    const elapsed = performance.now() - downTime;
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);

    if (state.grabTarget === 'cheek_pinch' && state.pinchSide) {
      const c = state.pinchSide === 'left' ? phys.cheekL : phys.cheekR;
      // Snappy elastic rebound on cheek release!
      c.vx -= c.grabDx * 8.0;
      c.vy -= c.grabDy * 8.0;
      c.grabDx = 0;
      c.grabDy = 0;
      state.pinchSide = null;
      scorpion.pinching = false;
      state.pokeExpr = 'angry';
      state.pokeTimer = 2.2;
      const rect = stageWrap.getBoundingClientRect();
      spawnBurst(e.clientX - rect.left, e.clientY - rect.top, 14, ['#ff7eb6', '#ffffff']);
      sayLine(pick(['哼！脸颊都被你扯红了啦！💢', '坏死了，拿蝎子钳子捏我脸！😤']), true, 2600);
      state.grabTarget = null;
      return;
    }

    if (state.grabTarget && state.grabTarget.startsWith('jelly_edit_')) {
      if (state.jellyEditAction && state.jellyEditAction.mode === 'create') {
        impulseJelly(state.jellyEditAction.zone, 0, 260, 0.32, false);
        showToast(`已创建「${state.jellyEditAction.zone.name}」`);
      }
      state.jellyEditAction = null;
      state.grabTarget = null;
      return;
    }

    if (state.grabTarget === 'jelly_drag' && state.activeJelly) {
      const z = state.activeJelly;
      z.isGrabbed = false;
      const view = getViewMetrics();
      const rect = stageWrap.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const [wx, wy] = screenToWorld(sx, sy, view);

      // Stamp a cute soft blush-pink cat paw print right where the paw patted!
      pawPrints.push({
        wx, wy,
        rot: (Math.random() - 0.5) * 0.55,
        age: 0,
        maxAge: 4.8,
      });
      if (pawPrints.length > 8) pawPrints.shift();

      if (elapsed < 280 && moved < 14) {
        const dirX = (z.x < 426 ? -1 : 1) * (120 + Math.random() * 90);
        impulseJelly(z, dirX, 440, 0.44, true);
        phys.pendant.va += (z.x < 426 ? 1 : -1) * 9;
        spawnBurst(sx, sy, 18, ['#ff99c8', '#ffc2e0', '#ffffff']);
        if (!registerTease(sx, sy)) {
          state.pokeExpr = Math.random() > 0.35 ? 'shy' : 'surprised';
          state.pokeTimer = 2.0;
          sayLine(pick([
            '呀…小猫爪拍在哪里呀！🐾💗',
            '喂！留了个粉粉的猫爪印在我身上欸… 😳',
            'duang~ 的声音都被听见了啦！别一直拍！',
          ]), false, 2400);
        }
      } else {
        impulseJelly(z, -z.grabDx * 9.5, -z.grabDy * 9.5, 0.40, true);
        phys.pendant.va += clamp(-z.grabDx * 0.25, -14, 14);
        spawnBurst(sx, sy, 16, ['#ff99c8', '#78aeff', '#ffffff']);
        if (!registerTease(sx, sy)) {
          state.pokeExpr = 'shy';
          state.pokeTimer = 2.2;
          sayLine('呜…还带按住揉一揉的嘛 😳🐾', false, 2400);
        }
      }
      z.grabDx = 0; z.grabDy = 0;
      state.activeJelly = null;
      state.grabTarget = null;
      return;
    }

    if (state.grabTarget === 'braid_left') state.braidGrabL = 0;
    else if (state.grabTarget === 'braid_right') state.braidGrabR = 0;

    if (elapsed < 260 && moved < 10 && e.button === 0 && state.tool === 'paw') {
      const view = getViewMetrics();
      const rect = stageWrap.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const [wx, wy] = screenToWorld(sx, sy, view);

      if (Math.hypot(wx - 430, wy - 695) < 58) {
        phys.pendant.va += (Math.random() > 0.5 ? 1 : -1) * 14;
        spawnBurst(sx, sy, 24);
        sayLine('✨ 喜欢我这个星芒吊坠吗？', false, 2200);
      } else if (Math.hypot(wx - 62, wy - 958) < 58) {
        phys.charmL.va += 15; spawnBurst(sx, sy, 18);
      } else if (Math.hypot(wx - 785, wy - 958) < 58) {
        phys.charmR.va -= 15; spawnBurst(sx, sy, 18);
      } else if (wx > 270 && wx < 580 && wy > 50 && wy < 235) {
        state.pokeExpr = 'shy'; state.pokeTimer = 2.2; state.bounceVy = -200;
        spawnBurst(sx, sy, 18, ['#ff99c8', '#ffffff']);
        sayLine(pick(['摸摸头还可以… 别把刘海揉乱哦 💗', '唔，猫爪摸头还怪舒服的～']), false, 2400);
      } else if (wx > 280 && wx < 570 && wy >= 235 && wy < 495) {
        state.pokeExpr = Math.random() > 0.45 ? 'smirk' : 'wink';
        state.pokeTimer = 2.0;
        phys.braidL.va += 4.5; phys.braidR.va -= 4.5;
        spawnBurst(sx, sy, 16);
        sayLine(state.pokeExpr === 'smirk' ? '怎么，想对我做什么呀 😏' : '给你一个 Wink 放电，接好了 😉✨', false, 2200);
      } else {
        state.bounceVy = -340;
        phys.pendant.va += 6;
        jellyZones.forEach(z => impulseJelly(z, 0, 220, 0.22, false));
        spawnBurst(sx, sy, 14);
      }
    }

    state.grabTarget = null;
  });

  stageWrap.addEventListener('wheel', e => {
    if (state.exploded) return;
    e.preventDefault();
    state.zoom = clamp(state.zoom * (e.deltaY > 0 ? 0.92 : 1.08), 0.6, 2.8);
  }, { passive: false });

  // ==================== UI & Tool Dock Wiring ====================
  function setTool(toolName) {
    state.tool = toolName;
    document.querySelectorAll('#toyDock .toy-btn[data-tool]').forEach(b => {
      b.classList.toggle('active', b.dataset.tool === toolName);
    });
    const isEdit = toolName === 'jellyEdit';
    jellyToolbar.classList.toggle('hidden', !isEdit);
    stageWrap.classList.toggle('custom-cursor', !isEdit);
    if (state.exploded && isEdit) toggleExplode();

    if (toolName === 'paw') showToast('🐾 猫爪拍拍：拍胸口留浅粉爪印＋duangduang 弹！');
    else if (toolName === 'scorpion') showToast('🦂 小蝎子：身上爬行留星尘足迹＋怕痒笑 · 点鼻尖蜇红 · 夹脸颊往外扯！');
    else if (toolName === 'jellyEdit') showToast('✨ 圈 Q 弹区：在空白处拖画新圆圈，双击删除');
  }
  // Start with custom cat paw cursor active!
  stageWrap.classList.add('custom-cursor');

  document.querySelectorAll('#toyDock .toy-btn[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => setTool(btn.dataset.tool));
  });

  document.getElementById('btnSnap').addEventListener('click', takePolaroidSnapshot);
  document.getElementById('btnPolaroidClose').addEventListener('click', () => polaroidModal.classList.add('hidden'));
  polaroidModal.addEventListener('click', e => { if (e.target === polaroidModal) polaroidModal.classList.add('hidden'); });

  document.getElementById('btnJellyDone').addEventListener('click', () => setTool('paw'));
  document.getElementById('btnJellyReset').addEventListener('click', () => {
    resetDefaultJellyZones();
    jellyZones.forEach(z => impulseJelly(z, 0, 240, 0.25, false));
    showToast('已还原左右胸口默认 Q 弹双区');
  });
  document.getElementById('btnJellyClear').addEventListener('click', () => {
    jellyZones = [];
    showToast('已清空所有 Q 弹区域');
  });

  // 3-way Gaze Follow Switch: Full / Eyes Only / Off
  const gazeLabels = ['👁️ 视线：全追随', '👁️ 视线：仅眼神', '👁️ 视线：已关闭'];
  const btnGazeMode = document.getElementById('btnGazeMode');
  btnGazeMode.addEventListener('click', () => {
    state.gazeMode = (state.gazeMode + 1) % 3;
    btnGazeMode.textContent = gazeLabels[state.gazeMode];
    btnGazeMode.classList.toggle('active', state.gazeMode !== 2);
    if (state.gazeMode === 1) sayLine('头不动，只用眼睛悄悄盯着你哦 👀', false, 2000);
    else if (state.gazeMode === 2) showToast('已关闭视线与转头跟随');
  });

  // Pro Panel Toggle (collapsed by default for clean shareable playground!)
  const btnProPanel = document.getElementById('btnProPanel');
  function setProPanelOpen(open) {
    state.proPanelOpen = !!open;
    appEl.classList.toggle('play-mode', !state.proPanelOpen);
    btnProPanel.classList.toggle('active', state.proPanelOpen);
    setTimeout(resizeCanvases, 300);
    resizeCanvases();
  }
  btnProPanel.addEventListener('click', () => setProPanelOpen(!state.proPanelOpen));

  const btnMobileProClose = document.getElementById('btnMobileProClose');
  if (btnMobileProClose) btnMobileProClose.addEventListener('click', () => setProPanelOpen(false));
  document.querySelectorAll('#mobileProBar .mob-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const isRight = tab.dataset.mobtab === 'right';
      appEl.classList.toggle('mob-pro-right', isRight);
      document.querySelectorAll('#mobileProBar .mob-tab').forEach(b => b.classList.toggle('active', b === tab));
    });
  });

  // Music Rhythm Mode
  const musicInput = document.getElementById('musicFileInput');
  document.getElementById('btnMusic').addEventListener('click', () => {
    if (state.musicPlaying) { stopMusic(); showToast('已关闭音浪律动'); }
    else musicInput.click();
  });
  musicInput.addEventListener('change', e => {
    const f = e.target.files?.[0];
    if (f) loadMusicFile(f);
    musicInput.value = '';
  });
  document.getElementById('btnMusicPlayPause').addEventListener('click', e => {
    if (!musicAudio) return;
    if (musicAudio.paused) { musicAudio.play(); state.musicPlaying = true; e.target.textContent = '暂停'; }
    else { musicAudio.pause(); state.musicPlaying = false; e.target.textContent = '继续'; }
  });
  document.getElementById('btnMusicStop').addEventListener('click', stopMusic);

  // Sliders & Layer Checklist
  const sliderMap = [
    ['pHeadX', 'vHeadX', 'headX', 1], ['pHeadY', 'vHeadY', 'headY', 1], ['pHeadZ', 'vHeadZ', 'headZ', 1],
    ['pEyeL', 'vEyeL', 'eyeL', 2], ['pEyeR', 'vEyeR', 'eyeR', 2],
    ['pGazeX', 'vGazeX', 'gazeX', 2], ['pGazeY', 'vGazeY', 'gazeY', 2],
    ['pBrow', 'vBrow', 'brow', 2], ['pMouthOpen', 'vMouthOpen', 'mouthOpen', 2],
    ['pMouthSmile', 'vMouthSmile', 'mouthSmile', 2], ['pBlush', 'vBlush', 'blush', 2],
    ['pBodyX', 'vBodyX', 'bodyX', 1], ['pBreathAmp', 'vBreathAmp', 'breathAmp', 2],
    ['pBraidPhys', 'vBraidPhys', 'braidPhys', 2], ['pBustPhys', 'vBustPhys', 'bustPhys', 2],
    ['pWind', 'vWind', 'wind', 2], ['pBlingAmp', 'vBlingAmp', 'blingAmp', 2],
  ];
  const sliderEls = {};
  sliderMap.forEach(([id, vid, key, dec]) => {
    const inp = document.getElementById(id);
    const val = document.getElementById(vid);
    sliderEls[key] = { inp, val, dec };
    inp.addEventListener('input', () => {
      state.base[key] = parseFloat(inp.value);
      val.textContent = state.base[key].toFixed(dec);
    });
  });

  function syncSlidersUI(srcObj) {
    if (!state.proPanelOpen) return;
    sliderMap.forEach(([, , key, dec]) => {
      const s = sliderEls[key];
      if (!s) return;
      if (document.activeElement !== s.inp) s.inp.value = srcObj[key];
      s.val.textContent = srcObj[key].toFixed(dec);
    });
  }

  function applyExpression(name) {
    const preset = EXPRESSIONS[name];
    if (!preset) return;
    Object.entries(preset).forEach(([k, v]) => { state.base[k] = v; });
    document.querySelectorAll('#exprButtons .mode-btn').forEach(b => b.classList.toggle('active', b.dataset.expr === name));
  }
  document.querySelectorAll('#exprButtons .mode-btn').forEach(btn => btn.addEventListener('click', () => applyExpression(btn.dataset.expr)));
  document.querySelectorAll('#motionButtons .mode-btn').forEach(btn => btn.addEventListener('click', () => triggerMotion(btn.dataset.motion)));

  function bindToggle(id, prop) {
    const btn = document.getElementById(id);
    btn.addEventListener('click', () => { state[prop] = !state[prop]; btn.classList.toggle('active', state[prop]); });
  }
  bindToggle('btnAutoBlink', 'autoBlink');
  bindToggle('btnBreath', 'breathOn');
  bindToggle('btnPhysics', 'physicsOn');
  bindToggle('btnBling', 'blingOn');
  bindToggle('btnMesh', 'showMesh');
  document.getElementById('btnMic').addEventListener('click', toggleMic);

  const btnExplode = document.getElementById('btnExplode');
  function toggleExplode() {
    state.exploded = !state.exploded;
    if (btnExplode) btnExplode.classList.toggle('active', state.exploded);
    if (explodeStage) explodeStage.classList.toggle('hidden', !state.exploded);
    if (state.exploded) stageWrap.classList.remove('custom-cursor');
    else if (state.tool !== 'jellyEdit') stageWrap.classList.add('custom-cursor');
  }
  if (btnExplode) btnExplode.addEventListener('click', toggleExplode);

  const bgModeLabels = ['背景：星芒暗夜', '背景：极简深空', '背景：透明抠像'];
  const bgModeClasses = ['bg-starry', 'bg-void', 'bg-checker'];
  const btnBgMode = document.getElementById('btnBgMode');
  btnBgMode.addEventListener('click', () => {
    state.bgMode = (state.bgMode + 1) % 3;
    btnBgMode.textContent = bgModeLabels[state.bgMode];
    appEl.classList.remove('bg-starry', 'bg-void', 'bg-checker');
    appEl.classList.add(bgModeClasses[state.bgMode]);
  });

  document.getElementById('btnResetView').addEventListener('click', () => { state.zoom = 1; state.panX = 0; state.panY = 0; });
  document.getElementById('btnResetParams').addEventListener('click', () => {
    Object.assign(state.base, defaults);
    applyExpression('default');
    state.motion = null;
    state.noseRed = 0;
    document.querySelectorAll('#motionButtons .mode-btn').forEach(b => b.classList.remove('active'));
  });

  const layerListEl = document.getElementById('layerList');
  [...LAYERS_DEF].reverse().forEach(def => {
    const row = document.createElement('label');
    row.className = 'layer-item';
    row.innerHTML = `<span class="layer-left"><input type="checkbox" checked data-layer="${def.id}" /><span>${def.label}</span></span><span class="layer-meta">${def.cols}×${def.rows}</span>`;
    row.querySelector('input').addEventListener('change', e => { state.visible[def.id] = e.target.checked; });
    layerListEl.appendChild(row);
  });

  // ==================== Main Loop ====================
  let lastTime = performance.now();
  let fpsFrames = 0, fpsAcc = 0;

  const TICKLE_LINES = [
    '唔哈哈… 别顺着锁骨爬呀，好痒！！😆',
    '哈哈哈停下啦！小蝎子八条腿挠得好痒～ 🤭',
    '喂！别在我身上乱爬，真的怕痒啦哈哈哈！',
    '呜哇好痒好痒… 再爬我要把它弹飞了哦！😆✨',
    '嘶哈哈… 冰冰凉凉的小爪子在走来走去干嘛啦～',
    '别挠啦哈哈哈！再挠我要笑没力气了 🐾',
  ];

  function tick(now) {
    requestAnimationFrame(tick);
    if (state.scenePaused) { lastTime = now; return; }
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now / 1000;

    fpsFrames++; fpsAcc += dt;
    if (fpsAcc >= 0.4) {
      fpsBadge.textContent = `${Math.round(fpsFrames / fpsAcc)} FPS`;
      fpsFrames = 0; fpsAcc = 0;
    }

    // Smoothly decay paw tap anim, scorpion sting, nose redness, tease & tickle
    state.pawTapAnim = Math.max(0, state.pawTapAnim - dt * 6.5);
    if (scorpion.stingTimer > 0) scorpion.stingTimer = Math.max(0, scorpion.stingTimer - dt);
    if (state.noseRedTimer > 0) {
      state.noseRedTimer -= dt;
      state.noseRed = clamp(state.noseRedTimer / 2.2, 0, 1);
    } else {
      state.noseRed = 0;
    }
    if (state.teaseDecayTimer > 0) {
      state.teaseDecayTimer -= dt;
      if (state.teaseDecayTimer <= 0) state.teaseCount = 0;
    }
    if (state.tickleTimer > 0) {
      state.tickleTimer = Math.max(0, state.tickleTimer - dt);
    }
    state.tickleMeter = Math.max(0, state.tickleMeter - dt * 0.42);

    // Update crawling black scorpion smoothly chasing pointer + leave stardust trail + tickle giggle!
    if (state.tool === 'scorpion' && state.pointerInStage) {
      const dx = state.pointerSX - scorpion.x;
      const dy = state.pointerSY - scorpion.y;
      const dist = Math.hypot(dx, dy);
      const followRate = scorpion.pinching ? 0.55 : 0.24;
      scorpion.x += dx * followRate;
      scorpion.y += dy * followRate;
      if (dist > 1.5 && !scorpion.pinching) {
        const targetAng = Math.atan2(dy, dx);
        let diff = targetAng - scorpion.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        scorpion.angle += diff * 0.22;
        scorpion.walkPhase += Math.min(dist * 0.16, 1.8);

        // Leave tiny shimmering crawl tracks when walking over Dudu's body/skin!
        const viewNow = getViewMetrics();
        const [wx, wy] = screenToWorld(scorpion.x, scorpion.y, viewNow);
        const onBody = wx > 130 && wx < 710 && wy > 505 && wy < 1190;
        const onFace = wx > 270 && wx < 580 && wy > 235 && wy < 505;
        if (onBody || onFace) {
          const stepDist = Math.hypot(wx - state.lastTrailX, wy - state.lastTrailY);
          if (stepDist > 16) {
            state.lastTrailX = wx;
            state.lastTrailY = wy;
            scorpionTrails.push({ wx, wy, ang: scorpion.angle, age: 0, maxAge: 2.8 });
            if (scorpionTrails.length > 42) scorpionTrails.shift();
          }
        }

        // Sensitive ticklish zones: collarbone/neck, upper chest, shoulders, waist!
        const inTickleZone =
          (wx > 180 && wx < 660 && wy > 520 && wy < 880) ||
          (wx > 230 && wx < 610 && wy >= 880 && wy < 1120);
        if (inTickleZone && dist > 3.0) {
          state.tickleMeter += dt * 1.65;
          if (state.tickleMeter >= 1.0 && state.tickleTimer <= 0.15) {
            state.tickleMeter = 0.2;
            state.tickleTimer = 2.4;
            sayLine(pick(TICKLE_LINES), false, 2600);
          }
        }
      } else {
        scorpion.walkPhase += dt * 1.5;
      }
    }

    // Music bass beat extraction
    if (state.musicPlaying && musicAnalyser && musicFreqData) {
      musicAnalyser.getByteFrequencyData(musicFreqData);
      let bassSum = 0;
      for (let i = 0; i < 6; i++) bassSum += musicFreqData[i];
      const rawBass = clamp((bassSum / (6 * 255) - 0.35) * 1.9, 0, 1);
      state.musicBass += (rawBass - state.musicBass) * 0.35;
    } else {
      state.musicBass *= 0.85;
    }

    // Bounce spring
    const bounceForce = -state.bounceY * 140;
    state.bounceVy = (state.bounceVy + bounceForce * dt) * Math.exp(-7.5 * dt);
    state.bounceY += state.bounceVy * dt;

    // Auto blink
    if (state.autoBlink && state.base.eyeL > 0.3 && state.base.eyeR > 0.3 && state.tickleTimer <= 0) {
      if (state.blinkPhase === 0) {
        state.blinkTimer -= dt;
        if (state.blinkTimer <= 0) { state.blinkPhase = 1; state.blinkTimer = 0; }
        state.blinkVal = 1.0;
      } else {
        state.blinkTimer += dt;
        const dur = 0.16;
        if (state.blinkTimer < dur * 0.45) state.blinkVal = 1.0 - state.blinkTimer / (dur * 0.45);
        else if (state.blinkTimer < dur) state.blinkVal = (state.blinkTimer - dur * 0.45) / (dur * 0.55);
        else { state.blinkVal = 1.0; state.blinkPhase = 0; state.blinkTimer = 2.6 + Math.random() * 3.4; }
      }
    } else {
      state.blinkVal = 1.0;
    }

    const tgt = { ...state.base };

    if (state.pokeTimer > 0 && state.pokeExpr) {
      state.pokeTimer -= dt;
      const pk = EXPRESSIONS[state.pokeExpr];
      if (pk) Object.entries(pk).forEach(([k, v]) => { tgt[k] = v; });
      if (state.pokeTimer <= 0) state.pokeExpr = null;
    }

    // Cheek-pinch cute squint & pout while scorpion pincers are pulling cheek!
    if (state.pinchSide) {
      if (state.pinchSide === 'left') tgt.eyeL = 0.32;
      else tgt.eyeR = 0.32;
      tgt.brow = -0.65;
      tgt.mouthSmile = -0.55;
      tgt.mouthOpen = 0.18;
      tgt.blush = 0.88;
      tgt.headZ = state.pinchSide === 'left' ? -6.5 : 6.5;
    }

    // Ticklish giggle animation when scorpion crawls across collarbone/waist!
    if (state.tickleTimer > 0) {
      const env = smoothstep(0, 0.35, state.tickleTimer);
      const giggleOsc = Math.sin(t * 16.0);
      tgt.eyeL = 0.06; // Happy curved closed eyes (uses hand-painted closed-eye layer!)
      tgt.eyeR = 0.06;
      tgt.brow = 0.32;
      tgt.mouthSmile = 0.92;
      tgt.mouthOpen = clamp(0.28 + Math.abs(giggleOsc) * 0.34, 0, 0.68) * env;
      tgt.blush = Math.max(tgt.blush, 0.78);
      tgt.headZ += Math.sin(t * 9.5) * 6.5 * env;
      tgt.bodyX += Math.sin(t * 9.5 + 0.6) * 2.8 * env;
    }

    // 3-Mode Gaze / Head Tracking!
    if (!state.exploded && state.tool !== 'jellyEdit') {
      if (state.gazeMode === 0) {
        // Full head + eyes tracking
        tgt.headX = clamp(tgt.headX + state.mouseNX * 16.5, -25, 25);
        tgt.headY = clamp(tgt.headY + state.mouseNY * 11.5, -20, 20);
        tgt.headZ = clamp(tgt.headZ + state.mouseNX * 5.2, -20, 20);
        tgt.gazeX = clamp(tgt.gazeX + state.mouseNX * 0.85, -1, 1);
        tgt.gazeY = clamp(tgt.gazeY + state.mouseNY * 0.72, -1, 1);
        tgt.bodyX = clamp(tgt.bodyX + state.mouseNX * 3.2, -10, 10);
      } else if (state.gazeMode === 1) {
        // Eyes-only cool side-eye tracking!
        tgt.gazeX = clamp(tgt.gazeX + state.mouseNX * 0.96, -1, 1);
        tgt.gazeY = clamp(tgt.gazeY + state.mouseNY * 0.82, -1, 1);
      }
    }

    // Subtle idle life + music beat nodding
    tgt.headX += Math.sin(t * 0.65) * 1.3;
    tgt.headY += Math.cos(t * 0.48) * 0.85 + state.musicBass * 8.5;
    tgt.headZ += Math.sin(t * 0.52 + 1.0) * 0.85 + state.musicBass * Math.sin(t * 6.0) * 5.5;

    if (state.motion) {
      state.motion.t += dt;
      const mt = state.motion.t;
      const dur = state.motion.duration;
      const env = Math.sin(clamp(mt / dur, 0, 1) * Math.PI);
      if (state.motion.type === 'nod') tgt.headY += Math.sin(mt * 7.5) * 13.0 * env;
      else if (state.motion.type === 'tilt') { tgt.headZ += Math.sin(mt * 2.8) * 15.0 * env; tgt.headX += Math.sin(mt * 2.8) * 6.0 * env; }
      else if (state.motion.type === 'talk') {
        const talkWave = Math.abs(Math.sin(mt * 9.5) * 0.55 + Math.sin(mt * 14.3) * 0.45);
        tgt.mouthOpen = clamp(tgt.mouthOpen + talkWave * 0.72 * env, 0, 1);
        tgt.headY += Math.sin(mt * 4.5) * 3.5 * env;
      } else if (state.motion.type === 'breeze') {
        tgt.wind = clamp(tgt.wind + 1.15 * env, 0, 1.5);
        tgt.headZ += Math.sin(mt * 2.2) * 4.0 * env;
      }
      if (mt >= dur) {
        state.motion = null;
        document.querySelectorAll('#motionButtons .mode-btn').forEach(b => b.classList.remove('active'));
      }
    }

    if (state.micOn) tgt.mouthOpen = clamp(Math.max(tgt.mouthOpen, sampleMic()), 0, 1);

    const lerpFast = 1 - Math.exp(-14 * dt);
    const lerpMed  = 1 - Math.exp(-8.5 * dt);
    Object.keys(tgt).forEach(k => {
      const rate = (k === 'mouthOpen' || k === 'eyeL' || k === 'eyeR' || k === 'gazeX' || k === 'gazeY') ? lerpFast : lerpMed;
      state.cur[k] += (tgt[k] - state.cur[k]) * rate;
    });

    syncSlidersUI(state.cur);
    const view = getViewMetrics();
    updateAllMeshes(t, dt);
    renderWebGL(view);
    renderFxLayers(t, dt, view);
  }

  window.DuduLive2D = {
    setPaused(v) { state.scenePaused = !!v; if (!v) resizeCanvases(); },
    resize: resizeCanvases,
  };

  requestAnimationFrame(tick);
})();
