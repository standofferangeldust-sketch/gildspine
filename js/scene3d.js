/* ==========================================================================
   GILDSPINE — Stay Gold
   js/scene3d.js  ·  Золотая роза с шипами — ювелирный артефакт из тьмы

   • Intro Reveal (2.8 с): экран начинается с бархатной тьмы #050507; роза и
     орбитальное кольцо шипов проступают через FogExp2 и нарастание света,
     совершая медленный разворот навстречу зрителю.
   • Чистое насыщенное золото: MeshStandardMaterial 0xD4AF37, emissive 0x261B05,
     emissiveIntensity 0.25, metalness 0.88, roughness 0.22; в глубине бутона —
     тёмные «ювелирные» тени (вершинная окклюзия), без ухода в бронзу.
   • Chiaroscuro: тёплый ключевой свет #FFE299, контровой #FFF0C2 сзади-сверху,
     едва заметный багровый отсвет #4A0A10 снизу.
   • Золотые пылинки (THREE.Points, #E5C158): до 60 на телефоне и 120 на ПК.
   • Роза дышит, медленно вращается и наклоняется за курсором / касанием.
   • setPixelRatio(min(devicePixelRatio, 2)); рендер на паузе вне экрана.

   Подключение (после three.min.js r149):
     <script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js" defer></script>
     <script src="js/scene3d.js" defer></script>
   Холст: #hero-canvas, #scene3d, canvas[data-scene="hero"] или canvas в hero-секции.
   API: GildspineScene.init(canvas) → { destroy() }
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineScene) return;

  var doc = document;
  var INTRO = 2.8;                                   // длительность появления из темноты, сек
  var BG = 0x050507;                                 // бархатная тьма
  var IS_MOBILE = window.innerWidth < 768 || !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  /* ------------------------------------------------------------------------
     УТИЛИТЫ
     ------------------------------------------------------------------------ */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function smoother(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }

  /* ------------------------------------------------------------------------
     ПРОЦЕДУРНАЯ ГЕОМЕТРИЯ (чистые функции)
     ------------------------------------------------------------------------ */
  var GOLDEN_ANGLE = 2.399963229728653;

  // сетка поверхности: u — вдоль лепестка, v — поперёк; shade — «ювелирная» затенённость вершины
  function addGrid(out, uSeg, vSeg, fn, shadeFn) {
    var base = out.positions.length / 3;
    var iu;
    var iv;
    for (iu = 0; iu <= uSeg; iu++) {
      for (iv = 0; iv <= vSeg; iv++) {
        var u = iu / uSeg;
        var v = (iv / vSeg) * 2 - 1;
        var p = fn(u, v, iu);
        out.positions.push(p[0], p[1], p[2]);
        if (out.colors) {
          var s = shadeFn ? shadeFn(u, v) : 1;
          out.colors.push(s, s, s);
        }
      }
    }
    var row = vSeg + 1;
    for (iu = 0; iu < uSeg; iu++) {
      for (iv = 0; iv < vSeg; iv++) {
        var a = base + iu * row + iv;
        var b = a + 1;
        var c = a + row;
        var d = c + 1;
        out.indices.push(a, c, b, b, c, d);
      }
    }
  }

  function petalWidth(u, p) {
    var base = 0.5 + 0.5 * smooth(0, 0.5, u);
    var e = lerp(2.0, 1.15, p);
    var k = lerp(0.5, 0.9, p);
    var tip = u <= 0.58 ? 1 : Math.pow(Math.max(0, 1 - Math.pow((u - 0.58) / 0.42, e)), k);
    return base * tip;
  }

  // пять ярусов: заострённый центр → объём → внешние лепестки с S-образным отгибом кромки
  var TIERS = [
    { count: 3, r0: 0.04, rMid: 0.15, rTip: 0.02, y0: 0.3, yTop: 2.36, omega: 1.5, point: 1.0, roll: 0.0, ruffle: 0.0, neck: 0.0, rollY: 0.0 },
    { count: 5, r0: 0.10, rMid: 0.32, rTip: 0.08, y0: 0.12, yTop: 2.32, omega: 1.3, point: 0.65, roll: 0.01, ruffle: 0.0, neck: 0.0, rollY: 0.0 },
    { count: 6, r0: 0.18, rMid: 0.57, rTip: 0.42, y0: 0.0, yTop: 2.26, omega: 1.1, point: 0.3, roll: 0.03, ruffle: 0.0, neck: 0.0, rollY: 0.0 },
    { count: 6, r0: 0.26, rMid: 0.77, rTip: 0.84, y0: -0.09, yTop: 2.16, omega: 0.95, point: 0.0, roll: 0.05, ruffle: 0.02, neck: 0.06, rollY: 0.12 },
    { count: 6, r0: 0.3, rMid: 0.84, rTip: 0.92, y0: -0.15, yTop: 2.2, omega: 0.84, point: 0.0, roll: 0.08, ruffle: 0.03, neck: 0.1, rollY: 0.22 }
  ];

  function addRosePetal(out, o) {
    var T = o.T;
    var mr = [];
    var my = [];
    for (var iu = 0; iu <= o.uSeg; iu++) {
      var u = iu / o.uSeg;
      var a = Math.sin(Math.PI / 2 * smooth(0, 0.72, u));          // округлые «бока бокала»
      var close = smoother((u - 0.5) / 0.5);
      var bump = Math.sin(Math.PI * clamp((u - 0.6) / 0.3, 0, 1));
      mr.push(T.r0 + (T.rMid - T.r0) * a + (T.rTip - T.rMid) * close - T.neck * bump * bump + o.off);
      my.push(T.y0 + (T.yTop - T.y0) * (0.82 * u + 0.18 * Math.sin(u * Math.PI / 2)) - T.rollY * Math.pow(smooth(0.78, 1, u), 2));
    }
    addGrid(out, o.uSeg, o.vSeg, function (uu, v, i) {
      var phi = o.az + v * T.omega * petalWidth(uu, T.point);
      var rr = mr[i] + T.roll * v * v * Math.pow(uu, 2.2) + T.ruffle * Math.sin(v * 6 + o.phase) * Math.pow(uu, 3);
      var yy = my[i] - T.roll * 0.5 * v * v * Math.pow(uu, 2);
      return [rr * Math.sin(phi), yy, rr * Math.cos(phi)];
    }, function (uu, v) {
      // тёмные тени у основания и в глубине бутона, яркие кромки — золото остаётся чистым
      var depth = 0.78 + 0.22 * (o.tier / 4);
      var base = (0.26 + 0.74 * smooth(0, 0.72, uu)) * depth;
      var edge = Math.max(smooth(0.78, 1, Math.abs(v)), smooth(0.84, 1, uu));
      return Math.min(1.12, base + 0.3 * edge);
    });
  }

  function addSepal(out, az, uSeg, vSeg) {
    addGrid(out, uSeg, vSeg, function (u, v) {
      var r = 0.26 + 0.6 * Math.pow(u, 0.9);
      var y = -0.2 - 0.85 * Math.pow(u, 1.3);
      var phi = az + v * 0.32 * Math.sin(Math.PI * Math.pow(u, 0.6)) * (1 - u * 0.5);
      return [r * Math.sin(phi), y, r * Math.cos(phi)];
    }, function (u) { return 0.4 + 0.6 * u; });
  }

  function roseHeadData(uSeg, vSeg) {
    var out = { positions: [], indices: [], colors: [] };
    var index = 0;
    TIERS.forEach(function (T, tier) {
      for (var j = 0; j < T.count; j++) {
        addRosePetal(out, {
          T: T, tier: tier, az: index * GOLDEN_ANGLE, off: (j - (T.count - 1) / 2) * 0.036,
          phase: index * 1.7, uSeg: uSeg, vSeg: vSeg
        });
        index++;
      }
    });
    for (var s = 0; s < 5; s++) addSepal(out, s * (Math.PI * 2 / 5) + 0.3, Math.max(10, uSeg >> 1), Math.max(6, vSeg >> 1));
    return out;
  }

  function leafData(uSeg, vSeg) {
    var out = { positions: [], indices: [] };
    addGrid(out, uSeg, vSeg, function (u, v) {
      var w = 0.3 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.85);
      var saw = (u * 16) % 1 - 0.5;
      w *= 1 + 0.16 * saw * Math.abs(v);
      return [u * 1.25, 0.27 * u - 0.58 * u * u + 0.35 * Math.abs(v) * w, v * w];
    });
    return out;
  }

  function toGeometry(THREE, data) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(data.positions), 3));
    if (data.colors && data.colors.length) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(data.colors), 3));
    g.setIndex(data.indices);
    g.computeVertexNormals();
    return g;
  }

  // стебель с плавным сужением вверх
  function stemGeometry(THREE, curve, seg, radial, rTop, rBottom) {
    var frames = curve.computeFrenetFrames(seg, false);
    var pos = [];
    var idx = [];
    var i;
    var j;
    for (i = 0; i <= seg; i++) {
      var P = curve.getPointAt(i / seg);
      var r = lerp(rTop, rBottom, i / seg);
      var N = frames.normals[i];
      var B = frames.binormals[i];
      for (j = 0; j <= radial; j++) {
        var a = (j / radial) * Math.PI * 2;
        var c = Math.cos(a);
        var s = Math.sin(a);
        pos.push(P.x + r * (c * N.x + s * B.x), P.y + r * (c * N.y + s * B.y), P.z + r * (c * N.z + s * B.z));
      }
    }
    var row = radial + 1;
    for (i = 0; i < seg; i++) {
      for (j = 0; j < radial; j++) {
        var a0 = i * row + j;
        idx.push(a0, a0 + row, a0 + 1, a0 + 1, a0 + row, a0 + row + 1);
      }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return { geometry: g, frames: frames };
  }

  /* ------------------------------------------------------------------------
     ТЕКСТУРЫ: «студийное» окружение для золота и мягкая пылинка
     ------------------------------------------------------------------------ */
  function envTexture(THREE) {
    var c = doc.createElement('canvas');
    c.width = 512;
    c.height = 256;
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#2a2113');
    bg.addColorStop(0.5, '#0b0907');
    bg.addColorStop(1, '#050507');
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 256);
    function box(x, y, w, h, color, alpha) {
      var gr = g.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, Math.max(w, h) / 1.4);
      gr.addColorStop(0, 'rgba(' + color + ',' + alpha + ')');
      gr.addColorStop(1, 'rgba(' + color + ',0)');
      g.fillStyle = gr;
      g.fillRect(x - 40, y - 40, w + 80, h + 80);
    }
    box(70, 40, 110, 60, '255,226,153', 1);       // тёплый софтбокс спереди-сбоку
    box(330, 24, 90, 44, '255,240,194', 0.9);     // контровой софтбокс сзади-сверху
    box(220, 176, 120, 40, '74,10,16', 0.7);      // едва заметный багровый отсвет снизу
    var t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    return t;
  }

  function dustSprite(THREE) {
    var c = doc.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  /* ------------------------------------------------------------------------
     ПОИСК ХОЛСТА
     ------------------------------------------------------------------------ */
  function findCanvas() {
    var sels = ['#hero-canvas', '#scene3d', 'canvas[data-scene="hero"]', 'canvas.hero__canvas', '.hero__canvas', '.hero-canvas', '.hero canvas', '#hero canvas'];
    for (var i = 0; i < sels.length; i++) {
      var n = doc.querySelector(sels[i]);
      if (!n) continue;
      if (n.tagName === 'CANVAS') return n;
      var cv = doc.createElement('canvas');                        // нашли контейнер — создаём холст внутри
      cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none';
      if (window.getComputedStyle(n).position === 'static') n.style.position = 'relative';
      n.insertBefore(cv, n.firstChild);
      return cv;
    }
    return null;
  }

  /* ------------------------------------------------------------------------
     СЦЕНА
     ------------------------------------------------------------------------ */
  function init(canvas) {
    var THREE = window.THREE;
    if (!THREE || !canvas) return null;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (err) {
      return null;                                                  // нет WebGL — остаётся CSS-фон hero
    }
    renderer.setClearColor(BG, 0);

    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(BG, 0.62);                        // старт: густая тьма
    var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);

    /* ---- окружение для металла ---- */
    var envTex = envTexture(THREE);
    var pmrem = new THREE.PMREMGenerator(renderer);
    var envRT = pmrem.fromEquirectangular(envTex);
    scene.environment = envRT.texture;
    envTex.dispose();
    pmrem.dispose();

    /* ---- материалы: насыщенное золото ---- */
    function goldMaterial(vertexColors) {
      return new THREE.MeshStandardMaterial({
        color: 0xD4AF37,
        emissive: 0x261B05,
        emissiveIntensity: 0.25,
        metalness: 0.88,
        roughness: 0.22,
        side: THREE.DoubleSide,
        vertexColors: !!vertexColors,
        envMap: envRT.texture,
        envMapIntensity: 0
      });
    }
    var petalMat = goldMaterial(true);
    var plainMat = goldMaterial(false);
    var mats = [petalMat, plainMat];

    /* ---- свет: Chiaroscuro ---- */
    var ambient = new THREE.AmbientLight(0x0a0806, 0.15);
    var key = new THREE.DirectionalLight(0xFFE299, 0);              // тёплый ключевой — спереди-сбоку
    key.position.set(3.5, 2.6, 6);
    var rim = new THREE.DirectionalLight(0xFFF0C2, 0);              // контровой — сзади-сверху
    rim.position.set(-2.2, 5, -5.5);
    var blood = new THREE.PointLight(0x4A0A10, 0, 16);              // едва заметный багровый — снизу
    blood.position.set(0, -3.6, 2.4);
    scene.add(ambient, key, rim, blood);
    var KEY_I = 2.3;
    var RIM_I = 2.9;
    var BLOOD_I = 1.6;

    /* ---- роза ---- */
    var rose = new THREE.Group();
    scene.add(rose);
    var plant = new THREE.Group();
    plant.position.y = -0.1;
    rose.add(plant);

    var uSeg = IS_MOBILE ? 24 : 28;
    var vSeg = IS_MOBILE ? 16 : 20;
    plant.add(new THREE.Mesh(toGeometry(THREE, roseHeadData(uSeg, vSeg)), petalMat));

    var hip = new THREE.Mesh(new THREE.SphereGeometry(0.3, IS_MOBILE ? 36 : 48, IS_MOBILE ? 24 : 32), plainMat);
    hip.scale.set(1, 0.85, 1);
    hip.position.y = -0.36;
    plant.add(hip);

    var curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0.05, -0.85, 0.04), new THREE.Vector3(-0.09, -1.45, -0.05),
      new THREE.Vector3(0.12, -2.05, 0.06), new THREE.Vector3(0.04, -2.4, -0.03), new THREE.Vector3(0, -2.7, 0)
    ]);
    var segs = IS_MOBILE ? 64 : 96;
    var stem = stemGeometry(THREE, curve, segs, IS_MOBILE ? 20 : 28, 0.055, 0.09);
    plant.add(new THREE.Mesh(stem.geometry, plainMat));

    // острые шипы на стебле
    var coneGeo = new THREE.ConeGeometry(1, 1, 24, 4, false);
    var yAxis = new THREE.Vector3(0, 1, 0);
    var thorns = IS_MOBILE ? 6 : 7;
    for (var k = 0; k < thorns; k++) {
      var s = lerp(0.14, 0.9, k / (thorns - 1));
      var idx = Math.round(s * segs);
      var ang = k * GOLDEN_ANGLE + 0.4;
      var N = stem.frames.normals[idx];
      var B = stem.frames.binormals[idx];
      var T = stem.frames.tangents[idx];
      var out = new THREE.Vector3().addScaledVector(N, Math.cos(ang)).addScaledVector(B, Math.sin(ang)).normalize();
      var dir = out.clone().multiplyScalar(0.95).addScaledVector(T, 0.55).normalize();
      var len = lerp(0.3, 0.5, s);
      var thorn = new THREE.Mesh(coneGeo, plainMat);
      thorn.scale.set(lerp(0.06, 0.1, s), len, lerp(0.06, 0.1, s));
      thorn.quaternion.setFromUnitVectors(yAxis, dir);
      thorn.position.copy(curve.getPointAt(s)).addScaledVector(out, lerp(0.055, 0.09, s) * 0.8).addScaledVector(dir, len * 0.5 - 0.02);
      plant.add(thorn);
    }

    // два листа
    var leafGeoBase = toGeometry(THREE, leafData(IS_MOBILE ? 36 : 48, 8));
    [{ s: 0.36, a: 0.6 }, { s: 0.6, a: 0.6 + Math.PI }].forEach(function (lp) {
      var gi = Math.round(lp.s * segs);
      var N2 = stem.frames.normals[gi];
      var B2 = stem.frames.binormals[gi];
      var T2 = stem.frames.tangents[gi].clone().negate();
      var o2 = new THREE.Vector3().addScaledVector(N2, Math.cos(lp.a)).addScaledVector(B2, Math.sin(lp.a)).normalize();
      var X = o2.clone().multiplyScalar(0.9).addScaledVector(T2, 0.45).normalize();
      var Z = new THREE.Vector3().crossVectors(X, T2).normalize();
      var Y = new THREE.Vector3().crossVectors(Z, X);
      var m = new THREE.Matrix4().makeBasis(X, Y, Z);
      m.setPosition(curve.getPointAt(lp.s).addScaledVector(o2, 0.06));
      var g = leafGeoBase.clone();
      g.applyMatrix4(m);
      plant.add(new THREE.Mesh(g, plainMat));
    });

    /* ---- орбитальное кольцо шипов ---- */
    var RING_R = 2.4;
    var ringTilt = new THREE.Group();
    ringTilt.position.y = 1.0;                                      // центр бутона
    ringTilt.rotation.x = 1.2;
    ringTilt.rotation.z = 0.32;
    var ringSpin = new THREE.Group();
    ringTilt.add(ringSpin);
    var band = new THREE.Mesh(new THREE.TorusGeometry(RING_R, 0.014, 10, IS_MOBILE ? 192 : 256), plainMat);
    band.rotation.x = Math.PI / 2;
    ringSpin.add(band);
    var N_SPIKES = IS_MOBILE ? 22 : 30;
    var spikes = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.24, 12, 1), plainMat, N_SPIKES);
    var dummy = new THREE.Object3D();
    for (var i = 0; i < N_SPIKES; i++) {
      var a = (i / N_SPIKES) * Math.PI * 2;
      var dir2 = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      dummy.position.set(dir2.x * (RING_R + 0.06), 0, dir2.z * (RING_R + 0.06));
      dummy.quaternion.setFromUnitVectors(yAxis, dir2);             // шипы смотрят наружу
      dummy.scale.setScalar(0.7 + 0.5 * Math.abs(Math.sin(i * 1.9)));
      dummy.updateMatrix();
      spikes.setMatrixAt(i, dummy.matrix);
    }
    spikes.instanceMatrix.needsUpdate = true;
    ringSpin.add(spikes);
    rose.add(ringTilt);

    /* ---- золотые пылинки ---- */
    var N_DUST = IS_MOBILE ? 60 : 120;
    var dPos = new Float32Array(N_DUST * 3);
    var dBase = new Float32Array(N_DUST * 3);
    var dPh = new Float32Array(N_DUST);
    for (var d = 0; d < N_DUST; d++) {
      var rr = 2.2 + Math.random() * 3.4;
      var th = Math.random() * Math.PI * 2;
      var ph = Math.acos(2 * Math.random() - 1);
      dBase[d * 3] = rr * Math.sin(ph) * Math.cos(th) * 1.1;
      dBase[d * 3 + 1] = rr * Math.cos(ph) * 1.1 + 0.4;
      dBase[d * 3 + 2] = rr * Math.sin(ph) * Math.sin(th);
      dPh[d] = Math.random() * 6.28;
      dPos[d * 3] = dBase[d * 3];
      dPos[d * 3 + 1] = dBase[d * 3 + 1];
      dPos[d * 3 + 2] = dBase[d * 3 + 2];
    }
    var dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    var dSprite = dustSprite(THREE);
    var dMat = new THREE.PointsMaterial({
      color: 0xE5C158, map: dSprite, size: IS_MOBILE ? 0.11 : 0.09, sizeAttenuation: true, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    });
    var dust = new THREE.Points(dGeo, dMat);
    scene.add(dust);

    /* ---- размеры и кадр ---- */
    var camDist = 10;
    function layout() {
      var parent = canvas.parentElement;
      var w = Math.max(1, (parent && parent.clientWidth) || canvas.clientWidth || window.innerWidth);
      var h = Math.max(1, (parent && parent.clientHeight) || canvas.clientHeight || window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));     // чёткость без перегрева телефона
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      var tanHalf = Math.tan((camera.fov * Math.PI / 180) / 2);
      var needH = 7.0;                                              // высота розы вместе со стеблем
      var needW = 5.6;                                              // ширина кольца с запасом
      camDist = Math.max(needH / (2 * tanHalf), needW / (2 * tanHalf * camera.aspect));
      camera.updateProjectionMatrix();
    }

    /* ---- ввод: наклон за курсором / касанием ---- */
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    function onMove(e) {
      ptr.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      ptr.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    }
    function onTouch(e) {
      if (!e.touches || !e.touches.length) return;
      onMove(e.touches[0]);
    }
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchstart', onTouch, { passive: true });

    /* ---- анимация ---- */
    var skipIntro = reduced();
    var time = skipIntro ? INTRO : 0;
    var spin = 0;
    var running = false;
    var raf = 0;
    var last = 0;
    var inView = true;
    var vis = !doc.hidden;

    function frameState(dt) {
      time += dt;
      var e = smoother(time / INTRO);                               // 0 → 1 за 2.8 с

      // появление из темноты: туман, свет, отражения, пылинки
      scene.fog.density = lerp(0.62, 0.032, e);
      key.intensity = KEY_I * e;
      rim.intensity = RIM_I * e * e;
      blood.intensity = BLOOD_I * e;
      mats.forEach(function (m) { m.envMapIntensity = 1.05 * e; });
      dMat.opacity = 0.85 * smooth(0.35, 1, e);

      // сглаженный указатель
      var k = 1 - Math.exp(-dt * 3.2);
      ptr.x += (ptr.tx - ptr.x) * k;
      ptr.y += (ptr.ty - ptr.y) * k;

      // величественный разворот навстречу зрителю + медленное вращение и дыхание
      spin += dt * 0.12 * (skipIntro ? 0 : 1);
      rose.rotation.y = -1.25 * (1 - e) + spin + ptr.x * 0.42;
      rose.rotation.x = 0.2 + ptr.y * 0.18;
      var breath = 1 + 0.018 * Math.sin(time * 1.1);
      rose.scale.setScalar(lerp(0.9, 1, e) * breath);
      ringSpin.rotation.y += dt * 0.22;
      camera.position.set(0, 0.35, camDist * (1 + 0.12 * (1 - e)));
      camera.lookAt(0, 0.25, 0);

      // пылинки медленно дрейфуют вверх
      if (!skipIntro) {
        for (var i = 0; i < N_DUST; i++) {
          var y = dBase[i * 3 + 1] + ((time * 0.05 + dPh[i]) % 1) * 0.6;
          dPos[i * 3] = dBase[i * 3] + Math.sin(time * 0.3 + dPh[i]) * 0.18;
          dPos[i * 3 + 1] = y;
          dPos[i * 3 + 2] = dBase[i * 3 + 2] + Math.cos(time * 0.25 + dPh[i]) * 0.18;
        }
        dGeo.attributes.position.needsUpdate = true;
      }
    }

    function render() { renderer.render(scene, camera); }

    function frame(now) {
      if (!running) return;
      raf = window.requestAnimationFrame(frame);
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      frameState(dt);
      render();
    }

    function sync() {
      var should = inView && vis && !skipIntro;
      if (should && !running) { running = true; last = performance.now(); raf = window.requestAnimationFrame(frame); }
      else if (!should && running) { running = false; window.cancelAnimationFrame(raf); }
    }

    layout();
    frameState(0);
    render();
    sync();

    var ro = null;
    var io = null;
    var rt = 0;
    function onResize() {
      window.clearTimeout(rt);
      rt = window.setTimeout(function () { layout(); if (!running) { frameState(0); render(); } }, 100);
    }
    if (typeof window.ResizeObserver === 'function' && canvas.parentElement) {
      ro = new window.ResizeObserver(onResize);
      ro.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', onResize);
    }
    if (typeof window.IntersectionObserver === 'function') {
      io = new window.IntersectionObserver(function (en) { inView = en[0].isIntersecting; sync(); }, { threshold: 0 });
      io.observe(canvas);
    }
    function onVis() { vis = !doc.hidden; sync(); }
    doc.addEventListener('visibilitychange', onVis);
    function onLost(e) { e.preventDefault(); running = false; window.cancelAnimationFrame(raf); }
    function onRestored() { sync(); }
    canvas.addEventListener('webglcontextlost', onLost, false);
    canvas.addEventListener('webglcontextrestored', onRestored, false);

    function destroy() {
      running = false;
      window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); else window.removeEventListener('resize', onResize);
      if (io) io.disconnect();
      doc.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchstart', onTouch);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        ms.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
      });
      envRT.dispose();
      renderer.dispose();
    }

    return { destroy: destroy };
  }

  /* ------------------------------------------------------------------------
     АВТОЗАПУСК: ждём Three.js и находим холст hero
     ------------------------------------------------------------------------ */
  var instance = null;
  function boot() {
    if (instance) return;
    var canvas = findCanvas();
    if (!canvas) return;
    var tries = 0;
    (function wait() {
      if (window.THREE) { instance = init(canvas); return; }
      if (++tries > 120) return;                                    // Three.js не загрузился — остаётся CSS-фон
      window.setTimeout(wait, 100);
    })();
  }

  window.GildspineScene = {
    version: '2.0.0',
    init: function (canvas) {
      if (instance) instance.destroy();
      instance = init(canvas || findCanvas());
      return instance;
    }
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
