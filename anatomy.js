(() => {
  'use strict';

  const stage = document.getElementById('anatomyStage');
  const glCanvas = document.getElementById('anatGlCanvas');
  const hudCanvas = document.getElementById('anatHudCanvas');
  if (!stage || !glCanvas || !hudCanvas) return;

  const gl = glCanvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  const hud = hudCanvas.getContext('2d');
  if (!gl) return;

  // 9 Museum-Grade Translucent Art Specimen Layers (back -> front in 3D Z depth)
  const ANAT_LAYERS = [
    {
      id: 'sky',
      code: '09',
      en: 'DEEP NIGHT SKY',
      zh: '深空暗夜底幕',
      file: 'assets/anatomy/anat_sky_deep.png',
      zBase: -2.00,
      frameCol: [0.35, 0.52, 0.92, 0.24],
      labelDir: 'bottom',
      opacity: 1.0,
      visible: true,
      feather: true,
    },
    {
      id: 'halo',
      code: '08',
      en: 'CELESTIAL HALO & ARRAY',
      zh: '星环雾气 · 魔法阵',
      file: 'assets/anatomy/anat_halo_mist.png',
      zBase: -1.50,
      frameCol: [0.68, 0.80, 1.0, 0.36],
      labelDir: 'top',
      opacity: 1.0,
      visible: true,
      feather: true,
    },
    {
      id: 'glass',
      code: '07',
      en: 'SMOKY GLASS SHELL',
      zh: '烟熏琉璃透光躯壳',
      file: 'assets/anatomy/anat_glass_shell.png',
      zBase: -0.96,
      frameCol: [0.68, 0.56, 0.98, 0.52],
      labelDir: 'bottom',
      opacity: 0.92,
      visible: true,
    },
    {
      id: 'veins',
      code: '06',
      en: 'CELESTIAL VEINS',
      zh: '蓝白星河光脉',
      file: 'assets/anatomy/anat_veins_only.png',
      zBase: -0.46,
      frameCol: [0.42, 0.74, 1.0, 0.48],
      labelDir: 'top',
      opacity: 1.0,
      visible: true,
    },
    {
      id: 'lungs',
      code: '05',
      en: 'NEBULA LUNGS',
      zh: '蓝白星云双肺',
      file: 'assets/anatomy/anat_lungs_only.png',
      zBase: 0.02,
      frameCol: [0.55, 0.84, 1.0, 0.58],
      labelDir: 'bottom',
      opacity: 1.0,
      visible: true,
    },
    {
      id: 'bones',
      code: '04',
      en: 'DUAL CRYSTAL BONES',
      zh: '蓝白阴阳水晶骨',
      file: 'assets/anatomy/anat_bones_only.png',
      zBase: 0.50,
      frameCol: [0.76, 0.88, 1.0, 0.65],
      labelDir: 'top',
      opacity: 1.0,
      visible: true,
    },
    {
      id: 'heart',
      code: '03',
      en: 'ROSE CRYSTAL HEART',
      zh: '玫粉水晶心脏',
      file: 'assets/anatomy/anat_heart.png',
      zBase: 0.98,
      frameCol: [0.98, 0.38, 0.68, 0.85],
      labelDir: 'bottom',
      opacity: 1.0,
      visible: true,
    },
    {
      id: 'armor',
      code: '02',
      en: 'GOTHIC COUTURE',
      zh: '蓝白哥特战衣',
      file: 'assets/anatomy/anat_armor.png',
      zBase: 1.48,
      frameCol: [0.94, 0.46, 0.74, 0.56],
      labelDir: 'top',
      opacity: 1.0,
      visible: true,
      isArmor: true,
    },
    {
      id: 'ornaments',
      code: '01',
      en: 'CHAINS & SCORPION',
      zh: '悬空链饰 · 天蝎扣',
      file: 'assets/anatomy/anat_ornaments.png',
      zBase: 1.98,
      frameCol: [1.0, 0.52, 0.78, 0.72],
      labelDir: 'right',
      opacity: 1.0,
      visible: true,
      isArmor: true,
    },
  ];

  // 2:3 vertical specimen plane
  const PW = 2.0;
  const PH = 3.0;
  const HEART_UV = [419.6 / 832.0, 337.9 / 1248.0];
  const HEART_3D = [(HEART_UV[0] - 0.5) * PW, (0.5 - HEART_UV[1]) * PH];

  // Default state matches user's preferred gallery angle:
  // 3D Exploded Spread (100% depth, 100% armor opacity, elegant right-front side view!)
  const aState = {
    active: false,
    mode: 'explode',
    rotY: 0.56,
    rotX: 0.05,
    tgtRotY: 0.56,
    tgtRotX: 0.05,
    camDist: 6.45,
    tgtCamDist: 6.45,
    explode: 1.0,
    tgtExplode: 1.0,
    armorAlpha: 1.0,
    tgtArmorAlpha: 1.0,
    lensActive: false,
    lensU: 0.5,
    lensV: 0.34,
    lensRadius: 0.21,
    scanV: 0.35,
    heartBoost: 0,
    heartPhase: 0,
    showLabels: true,
    dragging: false,
    lastX: 0,
    lastY: 0,
    downTime: 0,
    downX: 0,
    downY: 0,
  };

  const heartPulses = [];
  const bgStars = [];
  for (let i = 0; i < 64; i++) {
    bgStars.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2.0,
      phase: Math.random() * Math.PI * 2,
      speed: 1.1 + Math.random() * 2.4,
      tint: i % 4 === 0 ? '#ff9ad0' : (i % 3 === 0 ? '#7bb0ff' : '#f2f7ff'),
      four: i % 5 === 0,
      vy: -(0.003 + Math.random() * 0.01),
    });
  }

  // ==================== 4x4 Matrix Math ====================
  function mat4Mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        o[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad * 0.5);
    const nf = 1.0 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0,
    ]);
  }

  function mat4Translate(x, y, z) {
    return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  }

  function mat4RotX(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  }

  function mat4RotY(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  }

  function projectPoint(m, x, y, z, cw, ch) {
    const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
    const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
    const cw4 = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (cw4 <= 0.001) return null;
    return [(cx / cw4 * 0.5 + 0.5) * cw, (0.5 - cy / cw4 * 0.5) * ch];
  }

  // ==================== Shaders ====================
  const VS = `
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uMvp;
    varying vec2 vUv;
    void main() {
      vUv = aUv;
      gl_Position = uMvp * vec4(aPos, 1.0);
    }
  `;

  const FS = `
    precision mediump float;
    uniform sampler2D uTex;
    uniform float uOpacity;
    uniform float uGlowBoost;
    uniform float uFeatherEdge;
    uniform float uXrayMode;
    uniform vec2 uLensUv;
    uniform float uLensRadius;
    uniform float uScanV;
    uniform float uTime;
    varying vec2 vUv;

    void main() {
      vec4 col = texture2D(uTex, vUv);
      if (col.a < 0.004) discard;
      float alpha = col.a * uOpacity;

      if (uFeatherEdge > 0.5) {
        float fx = min(smoothstep(0.0, 0.14, vUv.x), smoothstep(1.0, 0.86, vUv.x));
        float fy = min(smoothstep(0.0, 0.05, vUv.y), smoothstep(1.0, 0.94, vUv.y));
        alpha *= fx * fy;
      }

      vec3 rgb = col.rgb * (1.0 + uGlowBoost);

      if (uXrayMode > 0.5 && uXrayMode < 1.5) {
        vec2 diff = (vUv - uLensUv) * vec2(1.0, 1.5);
        float d = length(diff);
        float hole = smoothstep(uLensRadius * 0.68, uLensRadius * 1.04, d);
        float rim = smoothstep(uLensRadius * 0.72, uLensRadius * 0.96, d) *
                    (1.0 - smoothstep(uLensRadius * 0.96, uLensRadius * 1.18, d));
        vec3 rimCol = mix(vec3(0.98, 0.36, 0.68), vec3(0.46, 0.76, 1.0), 0.5 + 0.5 * sin(uTime * 3.0 + atan(diff.y, diff.x) * 3.0));
        rgb = mix(rgb, rimCol * 1.45, rim * 0.85);
        alpha *= mix(0.03, 1.0, hole);
        alpha = max(alpha, rim * col.a * 0.88);
      } else if (uXrayMode >= 1.5) {
        float dy = abs(vUv.y - uScanV);
        float bandHalf = 0.13;
        float hole = smoothstep(bandHalf * 0.55, bandHalf * 1.05, dy);
        float rim = smoothstep(bandHalf * 0.70, bandHalf * 0.98, dy) *
                    (1.0 - smoothstep(bandHalf * 0.98, bandHalf * 1.25, dy));
        vec3 rimCol = mix(vec3(0.48, 0.80, 1.0), vec3(0.98, 0.38, 0.70), 0.5 + 0.5 * sin(vUv.x * 10.0 + uTime * 4.0));
        rgb = mix(rgb, rimCol * 1.55, rim * 0.90);
        alpha *= mix(0.02, 1.0, hole);
        alpha = max(alpha, rim * col.a * 0.90);
      }

      if (alpha < 0.004) discard;
      gl_FragColor = vec4(rgb, alpha);
    }
  `;

  const FS_LINE = `
    precision mediump float;
    uniform vec4 uColor;
    void main() { gl_FragColor = uColor; }
  `;

  function makeShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  function makeProg(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, makeShader(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, makeShader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    return p;
  }

  const prog = makeProg(VS, FS);
  const progLine = makeProg(VS, FS_LINE);

  const loc = {
    aPos: gl.getAttribLocation(prog, 'aPos'),
    aUv: gl.getAttribLocation(prog, 'aUv'),
    uMvp: gl.getUniformLocation(prog, 'uMvp'),
    uTex: gl.getUniformLocation(prog, 'uTex'),
    uOpacity: gl.getUniformLocation(prog, 'uOpacity'),
    uGlowBoost: gl.getUniformLocation(prog, 'uGlowBoost'),
    uFeatherEdge: gl.getUniformLocation(prog, 'uFeatherEdge'),
    uXrayMode: gl.getUniformLocation(prog, 'uXrayMode'),
    uLensUv: gl.getUniformLocation(prog, 'uLensUv'),
    uLensRadius: gl.getUniformLocation(prog, 'uLensRadius'),
    uScanV: gl.getUniformLocation(prog, 'uScanV'),
    uTime: gl.getUniformLocation(prog, 'uTime'),
  };
  const locLine = {
    aPos: gl.getAttribLocation(progLine, 'aPos'),
    uMvp: gl.getUniformLocation(progLine, 'uMvp'),
    uColor: gl.getUniformLocation(progLine, 'uColor'),
  };

  const hw = PW * 0.5, hh = PH * 0.5;
  const quadPosBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadPosBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-hw, hh, 0, hw, hh, 0, -hw, -hh, 0, hw, -hh, 0]), gl.STATIC_DRAW);

  const quadUvBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadUvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);

  const frameBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, frameBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -hw, hh, 0, hw, hh, 0,
     hw, hh, 0, hw, -hh, 0,
     hw, -hh, 0, -hw, -hh, 0,
    -hw, -hh, 0, -hw, hh, 0,
  ]), gl.STATIC_DRAW);

  const layerObjs = ANAT_LAYERS.map(def => {
    const obj = { ...def, tex: null, loaded: false };
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      obj.tex = tex;
      obj.loaded = true;
    };
    img.src = def.file + '?v=2';
    return obj;
  });

  // ==================== Mode Presets & UI ====================
  const sliderExplode = document.getElementById('anatExplode');
  const valExplode = document.getElementById('vAnatExplode');
  const sliderArmor = document.getElementById('anatArmorAlpha');
  const valArmor = document.getElementById('vAnatArmor');
  const bpmEl = document.getElementById('anatBpmVal');

  function setAnatMode(mode) {
    aState.mode = mode;
    document.querySelectorAll('#anatModeDock .toy-btn[data-amode]').forEach(b => {
      b.classList.toggle('active', b.dataset.amode === mode);
    });
    if (mode === 'explode') {
      aState.tgtExplode = 1.0;
      aState.tgtArmorAlpha = 1.0;
      aState.tgtRotY = 0.56;
      aState.tgtRotX = 0.05;
      aState.tgtCamDist = 6.45;
    } else if (mode === 'xray') {
      aState.tgtExplode = 0.0;
      aState.tgtArmorAlpha = 1.0;
      aState.tgtRotY = 0.0;
      aState.tgtRotX = 0.0;
      aState.tgtCamDist = 4.25;
      aState.lensActive = true;
    } else if (mode === 'scan') {
      aState.tgtExplode = 0.0;
      aState.tgtArmorAlpha = 1.0;
      aState.tgtRotY = 0.08;
      aState.tgtRotX = 0.02;
      aState.tgtCamDist = 4.25;
    } else if (mode === 'crystal') {
      aState.tgtExplode = 0.14;
      aState.tgtArmorAlpha = 0.0;
      aState.tgtRotY = 0.14;
      aState.tgtRotX = 0.03;
      aState.tgtCamDist = 4.40;
    }
    if (sliderExplode) {
      sliderExplode.value = Math.round(aState.tgtExplode * 100);
      valExplode.textContent = `${sliderExplode.value}%`;
    }
    if (sliderArmor) {
      sliderArmor.value = Math.round(aState.tgtArmorAlpha * 100);
      valArmor.textContent = `${sliderArmor.value}%`;
    }
  }

  document.querySelectorAll('#anatModeDock .toy-btn[data-amode]').forEach(btn => {
    btn.addEventListener('click', () => setAnatMode(btn.dataset.amode));
  });

  if (sliderExplode) {
    sliderExplode.addEventListener('input', () => {
      aState.tgtExplode = parseFloat(sliderExplode.value) / 100;
      valExplode.textContent = `${sliderExplode.value}%`;
      if (aState.tgtExplode > 0.25 && Math.abs(aState.tgtRotY) < 0.12) aState.tgtRotY = 0.52;
    });
  }
  if (sliderArmor) {
    sliderArmor.addEventListener('input', () => {
      aState.tgtArmorAlpha = parseFloat(sliderArmor.value) / 100;
      valArmor.textContent = `${sliderArmor.value}%`;
    });
  }

  const btnAnatLabels = document.getElementById('btnAnatLabels');
  if (btnAnatLabels) {
    btnAnatLabels.addEventListener('click', () => {
      aState.showLabels = !aState.showLabels;
      btnAnatLabels.classList.toggle('active', aState.showLabels);
    });
  }
  const btnAnatHeartPulse = document.getElementById('btnAnatHeart');
  if (btnAnatHeartPulse) btnAnatHeartPulse.addEventListener('click', triggerHeartBurst);

  // Mobile-only HUD drawer toggle (keeps 3D canvas 100% unobstructed by default on phones!)
  const btnAnatMobileHud = document.getElementById('btnAnatMobileHud');
  const btnAnatMobileClose = document.getElementById('btnAnatMobileClose');
  function setMobileAnatHud(open) {
    stage.classList.toggle('mob-hud-open', !!open);
    if (btnAnatMobileHud) btnAnatMobileHud.classList.toggle('active', !!open);
  }
  if (btnAnatMobileHud) {
    btnAnatMobileHud.addEventListener('click', () => {
      setMobileAnatHud(!stage.classList.contains('mob-hud-open'));
    });
  }
  if (btnAnatMobileClose) {
    btnAnatMobileClose.addEventListener('click', () => setMobileAnatHud(false));
  }

  function triggerHeartBurst() {
    aState.heartBoost = 1.0;
    const rect = stage.getBoundingClientRect();
    const mvp = buildCurrentVP(rect.width, rect.height);
    const heartLayer = layerObjs.find(x => x.id === 'heart');
    const hz = (heartLayer ? heartLayer.zBase : 0.98) * aState.explode;
    const pt = projectPoint(mvp, HEART_3D[0], HEART_3D[1], hz, rect.width, rect.height);
    if (pt) {
      for (let k = 0; k < 3; k++) {
        heartPulses.push({ x: pt[0], y: pt[1], r: 10 + k * 14, life: 1.0 - k * 0.18, color: k % 2 === 0 ? '#ff5ca8' : '#78b4ff' });
      }
    }
  }

  const anatLayersList = document.getElementById('anatLayerToggles');
  if (anatLayersList) {
    [...layerObjs].reverse().forEach(l => {
      const chip = document.createElement('button');
      chip.className = 'anat-chip active';
      chip.textContent = `${l.code} ${l.zh}`;
      chip.addEventListener('click', () => {
        l.visible = !l.visible;
        chip.classList.toggle('active', l.visible);
      });
      anatLayersList.appendChild(chip);
    });
  }

  // ==================== Orbit & X-Ray Interactions ====================
  function updateLensFromPointer(clientX, clientY) {
    const rect = stage.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const vp = buildCurrentVP(rect.width, rect.height);
    const tl = projectPoint(vp, -hw,  hh, 1.48 * aState.explode, rect.width, rect.height);
    const br = projectPoint(vp,  hw, -hh, 1.48 * aState.explode, rect.width, rect.height);
    if (tl && br) {
      const u = (sx - tl[0]) / Math.max(1, br[0] - tl[0]);
      const v = (sy - tl[1]) / Math.max(1, br[1] - tl[1]);
      aState.lensU = Math.max(0, Math.min(1, u));
      aState.lensV = Math.max(0, Math.min(1, v));
      aState.lensActive = (u > -0.15 && u < 1.15 && v > -0.15 && v < 1.15);
    }
  }

  // Multi-touch pinch-to-zoom + 1-finger orbit/X-ray tracking
  const activePointers = new Map();
  let pinchStartDist = 0;
  let pinchStartCam = 6.45;

  stage.addEventListener('pointerdown', e => {
    if (!aState.active) return;
    if (e.target.closest('.anat-hud-panel, .toy-dock, .anat-top-chips, .anat-hud-drawer')) return;
    stage.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      pinchStartDist = Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
      pinchStartCam = aState.tgtCamDist;
      aState.dragging = false;
      return;
    }
    aState.dragging = true;
    aState.lastX = e.clientX;
    aState.lastY = e.clientY;
    aState.downTime = performance.now();
    aState.downX = e.clientX;
    aState.downY = e.clientY;
    updateLensFromPointer(e.clientX, e.clientY);
  });

  stage.addEventListener('pointermove', e => {
    if (!aState.active) return;
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      const curDist = Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
      const ratio = pinchStartDist / curDist;
      aState.tgtCamDist = Math.max(2.6, Math.min(8.5, pinchStartCam * ratio));
      return;
    }
    updateLensFromPointer(e.clientX, e.clientY);
    if (!aState.dragging) return;
    const dx = e.clientX - aState.lastX;
    const dy = e.clientY - aState.lastY;
    aState.lastX = e.clientX;
    aState.lastY = e.clientY;
    aState.tgtRotY = Math.max(-1.28, Math.min(1.28, aState.tgtRotY + dx * 0.0065));
    aState.tgtRotX = Math.max(-0.52, Math.min(0.52, aState.tgtRotX + dy * 0.0055));
  });

  function onPointerEnd(e) {
    activePointers.delete(e.pointerId);
    if (!aState.active) return;
    const wasDragging = aState.dragging;
    aState.dragging = false;
    if (!wasDragging || activePointers.size > 0) return;
    const elapsed = performance.now() - aState.downTime;
    const moved = Math.hypot(e.clientX - aState.downX, e.clientY - aState.downY);
    if (elapsed < 260 && moved < 10) {
      const rect = stage.getBoundingClientRect();
      const vp = buildCurrentVP(rect.width, rect.height);
      const heartLayer = layerObjs.find(x => x.id === 'heart');
      const hz = (heartLayer ? heartLayer.zBase : 0.98) * aState.explode;
      const hp = projectPoint(vp, HEART_3D[0], HEART_3D[1], hz, rect.width, rect.height);
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      if (hp && Math.hypot(sx - hp[0], sy - hp[1]) < 95) triggerHeartBurst();
    }
  }
  stage.addEventListener('pointerup', onPointerEnd);
  stage.addEventListener('pointercancel', onPointerEnd);

  stage.addEventListener('wheel', e => {
    if (!aState.active) return;
    e.preventDefault();
    aState.tgtCamDist = Math.max(2.6, Math.min(8.5, aState.tgtCamDist * (e.deltaY > 0 ? 1.07 : 0.93)));
  }, { passive: false });

  function resize() {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(rect.width * dpr));
    const ph = Math.max(1, Math.round(rect.height * dpr));
    if (glCanvas.width !== pw || glCanvas.height !== ph) {
      glCanvas.width = pw; glCanvas.height = ph;
      hudCanvas.width = pw; hudCanvas.height = ph;
    }
    gl.viewport(0, 0, pw, ph);
  }
  window.addEventListener('resize', resize);

  function getResponsiveCam(cw, ch) {
    const aspect = Math.max(0.4, cw / Math.max(1, ch));
    // Smoothly pull back on narrow portrait phones so all 9 exploded slices fit cleanly inside screen width
    const portraitBoost = aspect < 0.92 ? (1.0 + (0.92 - Math.max(0.42, aspect)) * (0.65 + 0.55 * aState.explode)) : 1.0;
    const mobHudOpen = cw <= 960 && stage.classList.contains('mob-hud-open');
    const camY = mobHudOpen ? 0.52 : (cw <= 960 ? 0.22 : 0.14);
    return { aspect, effDist: aState.camDist * portraitBoost, camY };
  }

  function buildCurrentVP(cw, ch) {
    const { aspect, effDist, camY } = getResponsiveCam(cw, ch);
    const proj = mat4Perspective(42 * Math.PI / 180, aspect, 0.1, 35.0);
    const view = mat4Mul(mat4Translate(0, camY, -effDist), mat4Mul(mat4RotX(aState.rotX), mat4RotY(aState.rotY)));
    return mat4Mul(proj, view);
  }

  function heartbeatCurve(phase) {
    const p = phase % 1.0;
    return Math.exp(-Math.pow((p - 0.12) / 0.045, 2)) + 0.68 * Math.exp(-Math.pow((p - 0.28) / 0.055, 2));
  }

  function drawFourStar(ctx, x, y, r, color, alpha, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const inner = r * 0.22;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const d = i % 2 === 0 ? r : inner;
      if (i === 0) ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d);
      else ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ==================== 3D Render Loop ====================
  let lastT = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    if (!aState.active) { lastT = now; return; }
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    const t = now / 1000;

    resize();
    const rect = stage.getBoundingClientRect();
    const cw = Math.max(1, rect.width);
    const ch = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const k = 1 - Math.exp(-8.5 * dt);
    aState.rotY += (aState.tgtRotY - aState.rotY) * k;
    aState.rotX += (aState.tgtRotX - aState.rotX) * k;
    aState.camDist += (aState.tgtCamDist - aState.camDist) * k;
    aState.explode += (aState.tgtExplode - aState.explode) * k;
    aState.armorAlpha += (aState.tgtArmorAlpha - aState.armorAlpha) * k;

    const idleY = aState.dragging ? 0 : Math.sin(t * 0.42) * 0.04;
    const idleX = aState.dragging ? 0 : Math.cos(t * 0.34) * 0.015;

    aState.heartBoost = Math.max(0, aState.heartBoost - dt * 0.32);
    const liveBpm = 72 + aState.heartBoost * 46;
    aState.heartPhase += (liveBpm / 60) * dt;
    const beat = heartbeatCurve(aState.heartPhase);
    const breath = Math.sin(t * 1.65) * 0.5 + 0.5;
    if (bpmEl) bpmEl.textContent = `${Math.round(liveBpm)} BPM`;

    aState.scanV = 0.14 + (Math.sin(t * 0.85) * 0.5 + 0.5) * 0.72;

    const { aspect, effDist, camY } = getResponsiveCam(cw, ch);
    const proj = mat4Perspective(42 * Math.PI / 180, aspect, 0.1, 35.0);
    const view = mat4Mul(
      mat4Translate(0, camY, -effDist),
      mat4Mul(mat4RotX(aState.rotX + idleX), mat4RotY(aState.rotY + idleY))
    );
    const vp = mat4Mul(proj, view);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    for (const l of layerObjs) {
      if (!l.loaded || !l.visible) continue;
      const z = l.zBase * aState.explode;
      let op = l.opacity;
      let glow = 0.0;
      let model = mat4Translate(0, 0, z);

      if (l.id === 'heart') {
        const sc = 1.0 + beat * (0.048 + aState.heartBoost * 0.04);
        model = new Float32Array([
          sc, 0, 0, 0,
          0, sc, 0, 0,
          0, 0, 1, 0,
          HEART_3D[0] * (1 - sc), HEART_3D[1] * (1 - sc), z, 1,
        ]);
        glow = beat * (0.48 + aState.heartBoost * 0.50);
      } else if (l.id === 'lungs') {
        const scX = 1.0 + breath * 0.020;
        const scY = 1.0 + breath * 0.012;
        model = new Float32Array([
          scX, 0, 0, 0,
          0, scY, 0, 0,
          0, 0, 1, 0,
          0, 0.28 * (1 - scY), z, 1,
        ]);
        glow = breath * 0.25 + beat * 0.10;
      } else if (l.id === 'veins') {
        glow = beat * 0.26 + breath * 0.10;
      } else if (l.id === 'halo') {
        glow = 0.12 + breath * 0.16;
      } else if (l.isArmor) {
        op = aState.armorAlpha;
        if (op < 0.01) continue;
      }

      const mvp = mat4Mul(vp, model);
      gl.useProgram(prog);
      gl.uniformMatrix4fv(loc.uMvp, false, mvp);
      gl.uniform1f(loc.uOpacity, op);
      gl.uniform1f(loc.uGlowBoost, glow);
      gl.uniform1f(loc.uFeatherEdge, l.feather ? 1.0 : 0.0);

      let xm = 0.0;
      if (l.isArmor && aState.mode === 'xray' && aState.lensActive && aState.explode < 0.35) xm = 1.0;
      else if (l.isArmor && aState.mode === 'scan' && aState.explode < 0.35) xm = 2.0;
      gl.uniform1f(loc.uXrayMode, xm);
      gl.uniform2f(loc.uLensUv, aState.lensU, aState.lensV);
      gl.uniform1f(loc.uLensRadius, aState.lensRadius);
      gl.uniform1f(loc.uScanV, aState.scanV);
      gl.uniform1f(loc.uTime, t);

      gl.bindBuffer(gl.ARRAY_BUFFER, quadPosBuf);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, quadUvBuf);
      gl.enableVertexAttribArray(loc.aUv);
      gl.vertexAttribPointer(loc.aUv, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, l.tex);
      gl.uniform1i(loc.uTex, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (aState.explode > 0.08) {
        const rimAlpha = Math.min(1, (aState.explode - 0.08) * 2.2) * l.frameCol[3];
        gl.useProgram(progLine);
        gl.uniformMatrix4fv(locLine.uMvp, false, mvp);
        gl.uniform4f(locLine.uColor, l.frameCol[0], l.frameCol[1], l.frameCol[2], rimAlpha);
        gl.bindBuffer(gl.ARRAY_BUFFER, frameBuf);
        gl.enableVertexAttribArray(locLine.aPos);
        gl.vertexAttribPointer(locLine.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.LINES, 0, 8);
      }
    }

    // ---- 2D Exhibition HUD ----
    hud.setTransform(dpr, 0, 0, dpr, 0, 0);
    hud.clearRect(0, 0, cw, ch);

    for (const st of bgStars) {
      st.y += st.vy * dt;
      if (st.y < -0.02) { st.y = 1.02; st.x = Math.random(); }
      const tw = Math.pow(Math.sin(t * st.speed + st.phase) * 0.5 + 0.5, 2.2);
      if (tw < 0.08) continue;
      if (st.four) drawFourStar(hud, st.x * cw, st.y * ch, st.r * 3.2, st.tint, tw * 0.65, t * 0.35 + st.phase);
      else {
        hud.fillStyle = st.tint;
        hud.globalAlpha = tw * 0.55;
        hud.beginPath(); hud.arc(st.x * cw, st.y * ch, st.r, 0, Math.PI * 2); hud.fill();
        hud.globalAlpha = 1;
      }
    }

    // Heart starlight pulse glow
    const heartLayer = layerObjs.find(x => x.id === 'heart');
    const heartPt = projectPoint(vp, HEART_3D[0], HEART_3D[1], (heartLayer ? heartLayer.zBase : 0.98) * aState.explode, cw, ch);
    const heartVis = (aState.mode === 'crystal' || aState.explode > 0.22 || aState.armorAlpha < 0.7 || aState.mode === 'xray' || aState.mode === 'scan');
    if (heartPt && heartVis && heartLayer && heartLayer.visible) {
      const auraR = 24 + beat * 34 + aState.heartBoost * 24;
      const hg = hud.createRadialGradient(heartPt[0], heartPt[1], 2, heartPt[0], heartPt[1], auraR);
      hg.addColorStop(0, `rgba(255, 110, 185, ${0.34 * beat + 0.10})`);
      hg.addColorStop(0.55, `rgba(244, 92, 162, ${0.14 * beat})`);
      hg.addColorStop(1, 'rgba(244, 92, 162, 0)');
      hud.fillStyle = hg;
      hud.beginPath(); hud.arc(heartPt[0], heartPt[1], auraR, 0, Math.PI * 2); hud.fill();
      if (beat > 0.52) drawFourStar(hud, heartPt[0], heartPt[1], 9 + beat * 12, '#ffe0f2', beat * 0.85, t * 0.8);
    }

    for (let i = heartPulses.length - 1; i >= 0; i--) {
      const hp = heartPulses[i];
      hp.r += dt * 210; hp.life -= dt * 1.15;
      if (hp.life <= 0) { heartPulses.splice(i, 1); continue; }
      hud.save();
      hud.strokeStyle = hp.color;
      hud.globalAlpha = Math.max(0, hp.life) * 0.75;
      hud.lineWidth = 2.0;
      hud.beginPath(); hud.arc(hp.x, hp.y, hp.r, 0, Math.PI * 2); hud.stroke();
      hud.restore();
    }

    // Clean Non-Overlapping Museum Index Callouts (anchored cleanly along TOP & BOTTOM borders of each 3D slice!)
    if (aState.showLabels && aState.explode > 0.28) {
      const lblAlpha = Math.min(1, (aState.explode - 0.28) * 2.6);
      const isCompact = cw < 720;
      hud.save();
      hud.globalAlpha = lblAlpha;
      layerObjs.forEach((l, idx) => {
        if (!l.visible) return;
        const z = l.zBase * aState.explode;
        if (l.labelDir === 'right' && !isCompact) {
          const anchorPt = projectPoint(vp, hw, 0.25, z, cw, ch);
          if (!anchorPt) return;
          const ax = anchorPt[0];
          const ay = anchorPt[1];
          const tx = Math.min(cw - 125, ax + 48);
          hud.strokeStyle = 'rgba(255, 148, 206, 0.75)';
          hud.lineWidth = 1.1;
          hud.beginPath();
          hud.moveTo(ax, ay);
          hud.lineTo(tx, ay);
          hud.stroke();
          hud.fillStyle = '#ff9bc9';
          hud.beginPath(); hud.arc(ax, ay, 2.6, 0, Math.PI * 2); hud.fill();
          hud.textAlign = 'left';
          hud.font = '700 9.5px "Inter", system-ui, sans-serif';
          hud.fillStyle = '#ff9bc9';
          hud.fillText(`${l.code} · ${l.en}`, tx + 8, ay - 3);
          hud.font = '500 10.5px "PingFang SC", "Microsoft YaHei", sans-serif';
          hud.fillStyle = '#edf3ff';
          hud.fillText(l.zh, tx + 8, ay + 11);
          return;
        }
        const isTop = l.labelDir === 'right' ? false : (l.labelDir === 'top');
        const anchorPt = projectPoint(vp, 0, isTop ? hh : -hh, z, cw, ch);
        if (!anchorPt) return;

        // Clean alternating high/low tiers separately for top & bottom groups so adjacent labels never touch on 390px phones
        const groupRank = isTop ? Math.floor((idx - 1) / 2) : Math.floor(idx / 2);
        const stagger = isCompact ? ((groupRank % 2) * 30) : ((groupRank % 2) * 16);
        const stem = (isTop ? -1 : 1) * ((isCompact ? 14 : 24) + stagger);
        const ax = anchorPt[0];
        const ay = anchorPt[1];
        const minTop = isCompact ? 28 : 82;
        const maxBot = isCompact ? (ch - 96) : (ch - 102);
        const ty = isTop ? Math.max(minTop, ay + stem) : Math.min(maxBot, ay + stem);
        const tx = Math.max(38, Math.min(cw - 38, ax));

        hud.strokeStyle = l.id === 'heart' ? 'rgba(255, 110, 185, 0.85)' : 'rgba(186, 212, 255, 0.55)';
        hud.lineWidth = 1.1;
        hud.beginPath();
        hud.moveTo(ax, ay);
        hud.lineTo(tx, ty);
        hud.stroke();

        hud.fillStyle = l.id === 'heart' ? '#ff69b4' : '#dbe8ff';
        hud.beginPath(); hud.arc(ax, ay, 2.4, 0, Math.PI * 2); hud.fill();

        hud.textAlign = 'center';
        hud.font = isCompact ? '700 8.5px "Inter", system-ui, sans-serif' : '700 9.5px "Inter", system-ui, sans-serif';
        hud.fillStyle = l.id === 'heart' ? '#ff9bc9' : '#9fc0ff';
        hud.fillText(`${l.code}`, tx, isTop ? ty - 12 : ty + 10);

        hud.font = isCompact ? '500 9.5px "PingFang SC", "Microsoft YaHei", sans-serif' : '500 10.5px "PingFang SC", "Microsoft YaHei", sans-serif';
        hud.fillStyle = '#edf3ff';
        const shortZh = isCompact ? l.zh.split(' · ')[0] : l.zh;
        hud.fillText(shortZh, tx, isTop ? ty - 2 : ty + 21);
      });
      hud.restore();
    }

    // X-Ray reticle ring
    if (aState.mode === 'xray' && aState.lensActive && aState.explode < 0.35) {
      const lx = (aState.lensU - 0.5) * PW;
      const ly = (0.5 - aState.lensV) * PH;
      const pCenter = projectPoint(vp, lx, ly, 1.48 * aState.explode, cw, ch);
      const pEdge = projectPoint(vp, lx + aState.lensRadius * PW, ly, 1.48 * aState.explode, cw, ch);
      if (pCenter && pEdge) {
        const sr = Math.abs(pEdge[0] - pCenter[0]);
        hud.save();
        hud.translate(pCenter[0], pCenter[1]);
        hud.rotate(t * 0.45);
        hud.strokeStyle = 'rgba(255, 160, 214, 0.55)';
        hud.lineWidth = 1.2;
        hud.setLineDash([6, 8]);
        hud.beginPath(); hud.arc(0, 0, sr * 1.03, 0, Math.PI * 2); hud.stroke();
        hud.setLineDash([]);
        drawFourStar(hud, sr * 1.03, 0, 6, '#ffe4f4', 0.9, 0);
        drawFourStar(hud, -sr * 1.03, 0, 6, '#b8d8ff', 0.9, 0);
        hud.restore();
      }
    }
  }

  window.DuduAnatomy = {
    setActive(on) {
      aState.active = !!on;
      if (on) resize();
    },
    setMode: setAnatMode,
    triggerHeartBurst,
  };

  requestAnimationFrame(tick);
})();
