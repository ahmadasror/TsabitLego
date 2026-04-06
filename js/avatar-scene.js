/**
 * PlayCanvas 3D Lego Minifigure Avatar
 * Renders cute Lego-style characters with idle animations and drag-to-rotate
 * Supports multiple character variants via AVATAR_CHARACTERS config
 */
(function () {
  'use strict';

  var app, cameraEntity, minifigureRoot;
  var orbitYaw = 20, orbitPitch = -10, orbitDist = 6;
  var dragging = false, lastPtrX = 0, lastPtrY = 0;
  var lastDragTime = 0;
  var elapsed = 0;
  var materialCache = {};
  var BLACK = [0.08, 0.08, 0.08];
  var WHITE = [0.95, 0.95, 0.95];

  // Character variant definitions
  var AVATAR_CHARACTERS = [
    {
      id: 'boy',
      name: 'Builder Boy',
      skin: [1.0, 0.82, 0.0],
      torso: [0.89, 0.0, 0.04],
      legs: [0.0, 0.34, 0.72],
      hair: [0.35, 0.2, 0.1],
      hairStyle: 'short',
      badge: [1.0, 0.84, 0.0],
      platform: [0.0, 0.52, 0.17],
    },
    {
      id: 'girl',
      name: 'Cool Girl',
      skin: [1.0, 0.82, 0.0],
      torso: [0.6, 0.2, 0.7],
      legs: [0.55, 0.0, 0.65],
      hair: [0.15, 0.08, 0.05],
      hairStyle: 'pigtails',
      badge: [1.0, 0.6, 0.8],
      platform: [0.6, 0.2, 0.7],
    },
    {
      id: 'ninja',
      name: 'Ninja',
      skin: [1.0, 0.82, 0.0],
      torso: [0.12, 0.12, 0.14],
      legs: [0.1, 0.1, 0.12],
      hair: [0.08, 0.08, 0.08],
      hairStyle: 'mask',
      badge: [0.8, 0.0, 0.0],
      platform: [0.12, 0.12, 0.14],
    },
    {
      id: 'princess',
      name: 'Princess',
      skin: [1.0, 0.82, 0.0],
      torso: [1.0, 0.5, 0.6],
      legs: [0.95, 0.4, 0.55],
      hair: [0.85, 0.65, 0.1],
      hairStyle: 'long',
      badge: [1.0, 0.85, 0.0],
      platform: [1.0, 0.5, 0.6],
      crown: true,
    },
    {
      id: 'robot',
      name: 'Robot',
      skin: [0.7, 0.72, 0.75],
      torso: [0.45, 0.48, 0.52],
      legs: [0.35, 0.37, 0.4],
      hair: [0.5, 0.52, 0.55],
      hairStyle: 'antenna',
      badge: [0.0, 0.8, 1.0],
      platform: [0.45, 0.48, 0.52],
    },
    {
      id: 'astronaut',
      name: 'Astronaut',
      skin: [1.0, 0.82, 0.0],
      torso: [0.92, 0.92, 0.95],
      legs: [0.85, 0.85, 0.88],
      hair: [0.25, 0.15, 0.08],
      hairStyle: 'helmet',
      badge: [0.0, 0.34, 0.72],
      platform: [0.0, 0.34, 0.72],
    },
  ];

  window.AVATAR_CHARACTERS = AVATAR_CHARACTERS;

  function getMat(rgb, shininess) {
    var key = rgb.join(',') + (shininess || 70);
    if (materialCache[key]) return materialCache[key];
    var mat = new pc.StandardMaterial();
    mat.diffuse = new pc.Color(rgb[0], rgb[1], rgb[2]);
    mat.specular = new pc.Color(0.25, 0.25, 0.25);
    mat.shininess = shininess || 70;
    mat.update();
    materialCache[key] = mat;
    return mat;
  }

  function addBox(parent, name, mat, sx, sy, sz, px, py, pz) {
    var e = new pc.Entity(name);
    e.addComponent('render', { type: 'box', material: mat });
    e.setLocalScale(sx, sy, sz);
    e.setLocalPosition(px || 0, py || 0, pz || 0);
    parent.addChild(e);
    return e;
  }

  function addCylinder(parent, name, mat, r, h, px, py, pz) {
    var e = new pc.Entity(name);
    e.addComponent('render', { type: 'cylinder', material: mat });
    e.setLocalScale(r * 2, h, r * 2);
    e.setLocalPosition(px || 0, py || 0, pz || 0);
    parent.addChild(e);
    return e;
  }

  function addSphere(parent, name, mat, r, px, py, pz) {
    var e = new pc.Entity(name);
    e.addComponent('render', { type: 'sphere', material: mat });
    e.setLocalScale(r * 2, r * 2, r * 2);
    e.setLocalPosition(px || 0, py || 0, pz || 0);
    parent.addChild(e);
    return e;
  }

  // Arms pivot entities for wave animation
  var leftArmPivot, rightArmPivot;

  function buildHairShort(root, hairMat) {
    addCylinder(root, 'hair-top', hairMat, 0.4, 0.2, 0, 1.93, 0);
    addBox(root, 'hair-side-L', hairMat, 0.1, 0.35, 0.42, -0.36, 1.7, -0.02);
    addBox(root, 'hair-side-R', hairMat, 0.1, 0.35, 0.42, 0.36, 1.7, -0.02);
    addBox(root, 'hair-front', hairMat, 0.6, 0.12, 0.1, 0, 1.85, 0.34);
    addBox(root, 'hair-back', hairMat, 0.7, 0.4, 0.1, 0, 1.72, -0.34);
  }

  function buildHairPigtails(root, hairMat) {
    addCylinder(root, 'hair-top', hairMat, 0.4, 0.18, 0, 1.93, 0);
    addBox(root, 'hair-front', hairMat, 0.65, 0.1, 0.1, 0, 1.87, 0.34);
    addBox(root, 'hair-back', hairMat, 0.7, 0.35, 0.1, 0, 1.72, -0.34);
    // Pigtails
    addCylinder(root, 'pigtail-L', hairMat, 0.12, 0.5, -0.45, 1.55, -0.1);
    addSphere(root, 'pigtail-L-end', hairMat, 0.13, -0.45, 1.28, -0.1);
    addCylinder(root, 'pigtail-R', hairMat, 0.12, 0.5, 0.45, 1.55, -0.1);
    addSphere(root, 'pigtail-R-end', hairMat, 0.13, 0.45, 1.28, -0.1);
  }

  function buildHairLong(root, hairMat) {
    addCylinder(root, 'hair-top', hairMat, 0.42, 0.2, 0, 1.93, 0);
    addBox(root, 'hair-side-L', hairMat, 0.1, 0.6, 0.42, -0.38, 1.55, -0.02);
    addBox(root, 'hair-side-R', hairMat, 0.1, 0.6, 0.42, 0.38, 1.55, -0.02);
    addBox(root, 'hair-front', hairMat, 0.65, 0.1, 0.1, 0, 1.87, 0.34);
    addBox(root, 'hair-back', hairMat, 0.74, 0.7, 0.12, 0, 1.52, -0.34);
  }

  function buildMask(root, hairMat, skinMat) {
    // Ninja mask wraps around head
    addCylinder(root, 'mask-wrap', hairMat, 0.4, 0.55, 0, 1.6, 0);
    // Eye slit opening
    addBox(root, 'mask-slit', skinMat, 0.5, 0.12, 0.06, 0, 1.65, 0.36);
  }

  function buildHelmet(root, helmetMat) {
    // Dome helmet
    addSphere(root, 'helmet-dome', helmetMat, 0.46, 0, 1.72, 0);
    // Visor
    var visorMat = getMat([0.3, 0.6, 0.9], 95);
    addBox(root, 'visor', visorMat, 0.55, 0.25, 0.08, 0, 1.6, 0.4);
    // Chin guard
    addBox(root, 'chin-guard', helmetMat, 0.6, 0.08, 0.35, 0, 1.4, 0.1);
  }

  function buildAntenna(root, hairMat) {
    // Flat top
    addBox(root, 'robot-top', hairMat, 0.7, 0.08, 0.7, 0, 1.88, 0);
    // Antenna stalk
    addCylinder(root, 'antenna-stalk', getMat([0.6, 0.62, 0.65]), 0.04, 0.35, 0, 2.1, 0);
    // Antenna ball
    addSphere(root, 'antenna-ball', getMat([1.0, 0.0, 0.0]), 0.07, 0, 2.3, 0);
    // Side panels
    addBox(root, 'panel-L', hairMat, 0.08, 0.3, 0.3, -0.38, 1.65, 0);
    addBox(root, 'panel-R', hairMat, 0.08, 0.3, 0.3, 0.38, 1.65, 0);
  }

  function buildMinifigure(config) {
    config = config || AVATAR_CHARACTERS[0];
    var root = new pc.Entity('minifigure');

    var SKIN = config.skin;
    var TORSO = config.torso;
    var LEGS = config.legs;
    var HAIR = config.hair;
    var HANDS = config.skin;

    // === LEGS ===
    var legMat = getMat(LEGS);
    addBox(root, 'leg-L', legMat, 0.38, 0.55, 0.4, -0.2, 0.275, 0);
    addBox(root, 'leg-R', legMat, 0.38, 0.55, 0.4, 0.2, 0.275, 0);
    addBox(root, 'hip', legMat, 0.8, 0.12, 0.4, 0, 0.55, 0);

    // === TORSO ===
    var torsoMat = getMat(TORSO);
    addBox(root, 'torso', torsoMat, 0.9, 0.65, 0.45, 0, 0.94, 0);
    addCylinder(root, 'neck', getMat(SKIN), 0.12, 0.08, 0, 1.3, 0);

    // Badge
    var badgeMat = getMat(config.badge, 60);
    addBox(root, 'badge', badgeMat, 0.18, 0.18, 0.01, -0.15, 1.0, 0.23);

    // Belt
    addBox(root, 'belt', getMat([0.15, 0.15, 0.15]), 0.88, 0.06, 0.46, 0, 0.64, 0);

    // === ARMS ===
    leftArmPivot = new pc.Entity('arm-pivot-L');
    leftArmPivot.setLocalPosition(-0.55, 1.15, 0);
    root.addChild(leftArmPivot);
    var armMat = getMat(TORSO);
    addBox(leftArmPivot, 'arm-L', armMat, 0.22, 0.5, 0.25, 0, -0.25, 0);
    addCylinder(leftArmPivot, 'hand-L', getMat(HANDS), 0.09, 0.15, 0, -0.55, 0.08);

    rightArmPivot = new pc.Entity('arm-pivot-R');
    rightArmPivot.setLocalPosition(0.55, 1.15, 0);
    root.addChild(rightArmPivot);
    addBox(rightArmPivot, 'arm-R', armMat, 0.22, 0.5, 0.25, 0, -0.25, 0);
    addCylinder(rightArmPivot, 'hand-R', getMat(HANDS), 0.09, 0.15, 0, -0.55, 0.08);

    // === HEAD ===
    var headMat = getMat(SKIN);
    addCylinder(root, 'head', headMat, 0.38, 0.52, 0, 1.6, 0);

    // Stud on top (hidden if helmet/mask)
    if (config.hairStyle !== 'helmet' && config.hairStyle !== 'mask') {
      addCylinder(root, 'head-stud', headMat, 0.14, 0.1, 0, 1.91, 0);
    }

    // === HAIR / HEADGEAR ===
    var hairMat = getMat(HAIR);
    switch (config.hairStyle) {
      case 'pigtails': buildHairPigtails(root, hairMat); break;
      case 'long':     buildHairLong(root, hairMat); break;
      case 'mask':     buildMask(root, hairMat, headMat); break;
      case 'helmet':   buildHelmet(root, getMat(TORSO)); break;
      case 'antenna':  buildAntenna(root, hairMat); break;
      default:         buildHairShort(root, hairMat); break;
    }

    // Crown for princess
    if (config.crown) {
      var crownMat = getMat([1.0, 0.85, 0.0], 90);
      addCylinder(root, 'crown-base', crownMat, 0.3, 0.1, 0, 2.0, 0);
      addBox(root, 'crown-pt1', crownMat, 0.08, 0.14, 0.08, -0.15, 2.12, 0);
      addBox(root, 'crown-pt2', crownMat, 0.08, 0.18, 0.08, 0, 2.14, 0);
      addBox(root, 'crown-pt3', crownMat, 0.08, 0.14, 0.08, 0.15, 2.12, 0);
      // Gem
      addSphere(root, 'crown-gem', getMat([0.8, 0.0, 0.2], 95), 0.04, 0, 2.18, 0.04);
    }

    // === FACE ===
    var blackMat = getMat(BLACK, 90);
    var whiteMat = getMat(WHITE, 90);

    if (config.hairStyle === 'mask') {
      // Ninja: only eyes visible through slit
      addSphere(root, 'eye-L', whiteMat, 0.06, -0.12, 1.65, 0.38);
      addSphere(root, 'eye-R', whiteMat, 0.06, 0.12, 1.65, 0.38);
      addSphere(root, 'pupil-L', blackMat, 0.035, -0.12, 1.65, 0.4);
      addSphere(root, 'pupil-R', blackMat, 0.035, 0.12, 1.65, 0.4);
    } else if (config.hairStyle === 'antenna') {
      // Robot: square eyes, no smile
      addBox(root, 'eye-L', getMat([0.0, 0.8, 1.0], 90), 0.1, 0.1, 0.02, -0.12, 1.65, 0.37);
      addBox(root, 'eye-R', getMat([0.0, 0.8, 1.0], 90), 0.1, 0.1, 0.02, 0.12, 1.65, 0.37);
      // Mouth grill
      addBox(root, 'mouth1', getMat([0.3, 0.32, 0.35]), 0.2, 0.02, 0.02, 0, 1.52, 0.37);
      addBox(root, 'mouth2', getMat([0.3, 0.32, 0.35]), 0.2, 0.02, 0.02, 0, 1.49, 0.37);
    } else {
      // Normal face
      addSphere(root, 'eye-L', blackMat, 0.055, -0.12, 1.65, 0.35);
      addSphere(root, 'eye-R', blackMat, 0.055, 0.12, 1.65, 0.35);
      addSphere(root, 'eyeW-L', whiteMat, 0.07, -0.12, 1.65, 0.33);
      addSphere(root, 'eyeW-R', whiteMat, 0.07, 0.12, 1.65, 0.33);

      var smileMat = getMat([0.85, 0.15, 0.1], 60);
      addBox(root, 'smile', smileMat, 0.2, 0.035, 0.02, 0, 1.5, 0.37);
      addBox(root, 'smile-L', smileMat, 0.04, 0.04, 0.02, -0.12, 1.52, 0.37);
      addBox(root, 'smile-R', smileMat, 0.04, 0.04, 0.02, 0.12, 1.52, 0.37);
    }

    return root;
  }

  function updateCamera() {
    var pitchRad = orbitPitch * Math.PI / 180;
    var yawRad = orbitYaw * Math.PI / 180;
    var cx = orbitDist * Math.cos(pitchRad) * Math.sin(yawRad);
    var cy = orbitDist * -Math.sin(pitchRad);
    var cz = orbitDist * Math.cos(pitchRad) * Math.cos(yawRad);
    var ty = 1.1;
    cameraEntity.setPosition(cx, ty + cy, cz);
    cameraEntity.lookAt(0, ty, 0);
  }

  function setupInput(canvas) {
    canvas.style.touchAction = 'none';

    canvas.addEventListener('pointerdown', function (e) {
      dragging = true;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      e.preventDefault();
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastPtrX;
      var dy = e.clientY - lastPtrY;
      orbitYaw += dx * 0.5;
      orbitPitch = Math.max(-40, Math.min(20, orbitPitch + dy * 0.4));
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      lastDragTime = performance.now();
    });

    canvas.addEventListener('pointerup', function () { dragging = false; });
    canvas.addEventListener('pointerleave', function () { dragging = false; });
  }

  var animPhase = 'idle';
  var waveTimer = 0;
  var idleTimer = 0;
  var nextWaveAt = 4;

  function animateMinifigure(dt) {
    elapsed += dt;
    idleTimer += dt;

    var bounce = Math.sin(elapsed * 2.5) * 0.04;
    minifigureRoot.setPosition(0, bounce, 0);

    var sway = Math.sin(elapsed * 1.5) * 1.5;
    minifigureRoot.setEulerAngles(0, sway, 0);

    var armSwing = Math.sin(elapsed * 2.0) * 8;

    if (animPhase === 'idle') {
      leftArmPivot.setEulerAngles(armSwing, 0, 0);
      rightArmPivot.setEulerAngles(-armSwing, 0, 0);

      if (idleTimer > nextWaveAt) {
        animPhase = 'wave';
        waveTimer = 0;
      }
    } else if (animPhase === 'wave') {
      waveTimer += dt;
      var waveDuration = 2.0;

      if (waveTimer < waveDuration) {
        var waveProgress = waveTimer / waveDuration;
        var waveUp = Math.sin(waveProgress * Math.PI) * -120;
        var waveSwing = Math.sin(waveTimer * 8) * 20;
        rightArmPivot.setEulerAngles(waveUp, 0, waveSwing);
        leftArmPivot.setEulerAngles(5, 0, 0);
      } else {
        animPhase = 'idle';
        idleTimer = 0;
        nextWaveAt = 3 + Math.random() * 4;
      }
    }

    if (!dragging && performance.now() - lastDragTime > 2500) {
      orbitYaw += dt * 12;
    }

    updateCamera();
  }

  // --- Public API ---

  function initAvatarScene(canvasId, characterId) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) { console.error('Canvas not found: ' + canvasId); return; }

    var config = AVATAR_CHARACTERS[0];
    if (characterId) {
      var found = AVATAR_CHARACTERS.find(function (c) { return c.id === characterId; });
      if (found) config = found;
    }

    app = new pc.Application(canvas, {
      mouse: new pc.Mouse(canvas),
      touch: ('ontouchstart' in window) ? new pc.TouchDevice(canvas) : null
    });

    app.setCanvasFillMode(pc.FILLMODE_NONE);
    app.setCanvasResolution(pc.RESOLUTION_AUTO);

    cameraEntity = new pc.Entity('camera');
    cameraEntity.addComponent('camera', {
      clearColor: new pc.Color(0, 0, 0, 0),
      fov: 38,
      nearClip: 0.1,
      farClip: 50
    });
    app.root.addChild(cameraEntity);
    updateCamera();

    app.scene.ambientLight = new pc.Color(0.4, 0.38, 0.35);

    var light = new pc.Entity('light');
    light.addComponent('light', {
      type: 'directional',
      color: new pc.Color(1, 0.97, 0.92),
      intensity: 1.1,
      castShadows: true,
      shadowBias: 0.15,
      normalOffsetBias: 0.05,
      shadowResolution: 512,
      shadowDistance: 20
    });
    light.setEulerAngles(40, 50, 0);
    app.root.addChild(light);

    var fill = new pc.Entity('fill');
    fill.addComponent('light', {
      type: 'directional',
      color: new pc.Color(0.5, 0.6, 1.0),
      intensity: 0.35,
      castShadows: false
    });
    fill.setEulerAngles(20, -120, 0);
    app.root.addChild(fill);

    var rim = new pc.Entity('rim');
    rim.addComponent('light', {
      type: 'directional',
      color: new pc.Color(1.0, 0.85, 0.5),
      intensity: 0.3,
      castShadows: false
    });
    rim.setEulerAngles(-10, 180, 0);
    app.root.addChild(rim);

    // Platform colored per character
    var platMat = getMat(config.platform);
    var platform = new pc.Entity('platform');
    platform.addComponent('render', { type: 'cylinder', material: platMat });
    platform.setLocalScale(1.4, 0.12, 1.4);
    platform.setPosition(0, -0.06, 0);
    app.root.addChild(platform);

    var studMat = getMat(config.platform.map(function (v) { return Math.min(v + 0.08, 1.0); }), 50);
    var studPositions = [[-0.25, 0.01, -0.25], [0.25, 0.01, -0.25], [-0.25, 0.01, 0.25], [0.25, 0.01, 0.25]];
    for (var i = 0; i < studPositions.length; i++) {
      var stud = new pc.Entity('plat-stud');
      stud.addComponent('render', { type: 'cylinder', material: studMat });
      stud.setLocalScale(0.24, 0.08, 0.24);
      stud.setPosition(studPositions[i][0], studPositions[i][1], studPositions[i][2]);
      app.root.addChild(stud);
    }

    minifigureRoot = buildMinifigure(config);
    app.root.addChild(minifigureRoot);

    setupInput(canvas);

    app.on('update', function (dt) {
      animateMinifigure(dt);
    });

    window.addEventListener('resize', function () {
      app.resizeCanvas();
    });

    app.start();
    return app;
  }

  function destroyAvatarScene() {
    if (app) {
      app.destroy();
      app = null;
      cameraEntity = null;
      minifigureRoot = null;
      materialCache = {};
      leftArmPivot = null;
      rightArmPivot = null;
      elapsed = 0;
      idleTimer = 0;
      waveTimer = 0;
      animPhase = 'idle';
      dragging = false;
    }
  }

  window.initAvatarScene = initAvatarScene;
  window.destroyAvatarScene = destroyAvatarScene;

})();
