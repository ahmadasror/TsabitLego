/**
 * PlayCanvas 3D Lego Build Scene
 * Builds a monster truck from 50 colorful Lego bricks
 */
(function () {
  'use strict';

  // Brick geometry
  var BRICK_W = 1.6, BRICK_H = 0.96, BRICK_D = 0.8;
  var STUD_R = 0.24, STUD_H = 0.17;
  var GRID_X = 1.7, GRID_Y = BRICK_H, GRID_Z = 0.9;

  // Lego colors [r, g, b]
  var COLORS = {
    RED:    [0.89, 0.00, 0.04],
    BLUE:   [0.00, 0.34, 0.72],
    YELLOW: [1.00, 0.84, 0.00],
    GREEN:  [0.00, 0.52, 0.17],
    WHITE:  [0.95, 0.95, 0.95],
    DARK:   [0.20, 0.20, 0.20],
    ORANGE: [1.00, 0.42, 0.21]
  };

  // Monster truck blueprint — 50 bricks [gridX, gridY, gridZ, colorName]
  // Built bottom-up: wheels → frame → body → cab → roof
  var BLUEPRINT = [
    // Wheels — layer 0-1 (8 bricks)
    [0,0,0,'DARK'], [0,0,1,'DARK'], [0,1,0,'DARK'], [0,1,1,'DARK'],
    [5,0,0,'DARK'], [5,0,1,'DARK'], [5,1,0,'DARK'], [5,1,1,'DARK'],
    // Frame — layer 1 (8 bricks)
    [1,1,0,'BLUE'], [1,1,1,'BLUE'], [2,1,0,'BLUE'], [2,1,1,'BLUE'],
    [3,1,0,'BLUE'], [3,1,1,'BLUE'], [4,1,0,'BLUE'], [4,1,1,'BLUE'],
    // Body floor — layer 2 (12 bricks)
    [0,2,0,'RED'], [0,2,1,'RED'], [1,2,0,'RED'], [1,2,1,'RED'],
    [2,2,0,'RED'], [2,2,1,'RED'], [3,2,0,'RED'], [3,2,1,'RED'],
    [4,2,0,'RED'], [4,2,1,'RED'], [5,2,0,'RED'], [5,2,1,'RED'],
    // Body walls — layer 3 (12 bricks)
    [0,3,0,'RED'],    [0,3,1,'RED'],    [5,3,0,'RED'],    [5,3,1,'RED'],
    [1,3,0,'YELLOW'], [1,3,1,'YELLOW'], [2,3,0,'YELLOW'], [2,3,1,'YELLOW'],
    [3,3,0,'YELLOW'], [3,3,1,'YELLOW'], [4,3,0,'YELLOW'], [4,3,1,'YELLOW'],
    // Cab — layer 4 (6 bricks)
    [1,4,0,'BLUE'], [1,4,1,'BLUE'], [2,4,0,'BLUE'], [2,4,1,'BLUE'],
    [3,4,0,'BLUE'], [3,4,1,'BLUE'],
    // Roof — layer 5 (2 bricks)
    [2,5,0,'WHITE'], [2,5,1,'WHITE'],
    // Front bumper (2 bricks)
    [6,2,0,'ORANGE'], [6,2,1,'ORANGE']
  ];

  // Center offset so truck is at origin
  var CENTER_X = 3 * GRID_X;
  var CENTER_Z = 0.5 * GRID_Z;

  var app, cameraEntity;
  var brickCount = 0;
  var brickEntities = [];
  var animations = [];
  var materialCache = {};

  // Camera orbit
  var orbitYaw = 45, orbitPitch = -25, orbitDist = 16;
  var targetCenter = { x: 0, y: 2.5, z: 0 };
  var dragging = false, lastPtrX = 0, lastPtrY = 0;
  var lastDragTime = 0;

  function getMaterial(colorName) {
    if (materialCache[colorName]) return materialCache[colorName];
    var c = COLORS[colorName];
    var mat = new pc.StandardMaterial();
    mat.diffuse = new pc.Color(c[0], c[1], c[2]);
    mat.specular = new pc.Color(0.3, 0.3, 0.3);
    mat.shininess = 70;
    mat.update();
    materialCache[colorName] = mat;
    return mat;
  }

  function gridToWorld(gx, gy, gz) {
    return {
      x: gx * GRID_X - CENTER_X,
      y: gy * GRID_Y + BRICK_H * 0.5,
      z: gz * GRID_Z - CENTER_Z
    };
  }

  function createBrickEntity(pos, colorName) {
    var mat = getMaterial(colorName);
    var brick = new pc.Entity('brick');

    // Main body
    var body = new pc.Entity('body');
    body.addComponent('render', { type: 'box', material: mat });
    body.setLocalScale(BRICK_W, BRICK_H, BRICK_D);
    brick.addChild(body);

    // Two studs on top
    for (var s = 0; s < 2; s++) {
      var stud = new pc.Entity('stud' + s);
      stud.addComponent('render', { type: 'cylinder', material: mat });
      stud.setLocalScale(STUD_R * 2, STUD_H, STUD_R * 2);
      stud.setLocalPosition((s === 0 ? -0.4 : 0.4), BRICK_H * 0.5 + STUD_H * 0.5, 0);
      brick.addChild(stud);
    }

    brick.setPosition(pos.x, pos.y, pos.z);
    app.root.addChild(brick);
    return brick;
  }

  function createBaseplate() {
    var mat = getMaterial('GREEN');
    var plate = new pc.Entity('baseplate');
    plate.addComponent('render', { type: 'box', material: mat });
    plate.setLocalScale(14, 0.3, 4);
    plate.setPosition(0, -0.15, 0);
    app.root.addChild(plate);

    // Stud dots on baseplate (simplified — just a grid of small cylinders)
    var studMat = new pc.StandardMaterial();
    studMat.diffuse = new pc.Color(0.0, 0.56, 0.2);
    studMat.shininess = 50;
    studMat.update();
    for (var sx = -6; sx <= 6; sx += 1) {
      for (var sz = -1; sz <= 1; sz += 1) {
        var dot = new pc.Entity('dot');
        dot.addComponent('render', { type: 'cylinder', material: studMat });
        dot.setLocalScale(0.4, 0.1, 0.4);
        dot.setPosition(sx * 0.85, 0.05, sz * 0.85);
        app.root.addChild(dot);
      }
    }
  }

  function bounceOut(t) {
    if (t < 1 / 2.75) {
      return 7.5625 * t * t;
    } else if (t < 2 / 2.75) {
      t -= 1.5 / 2.75;
      return 7.5625 * t * t + 0.75;
    } else if (t < 2.5 / 2.75) {
      t -= 2.25 / 2.75;
      return 7.5625 * t * t + 0.9375;
    } else {
      t -= 2.625 / 2.75;
      return 7.5625 * t * t + 0.984375;
    }
  }

  function updateCamera() {
    var pitchRad = orbitPitch * Math.PI / 180;
    var yawRad = orbitYaw * Math.PI / 180;
    var cx = orbitDist * Math.cos(pitchRad) * Math.sin(yawRad);
    var cy = orbitDist * -Math.sin(pitchRad);
    var cz = orbitDist * Math.cos(pitchRad) * Math.cos(yawRad);
    cameraEntity.setPosition(
      targetCenter.x + cx,
      targetCenter.y + cy,
      targetCenter.z + cz
    );
    cameraEntity.lookAt(targetCenter.x, targetCenter.y, targetCenter.z);
  }

  function setupInput(canvas) {
    canvas.style.touchAction = 'none';

    canvas.addEventListener('pointerdown', function (e) {
      dragging = true;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastPtrX;
      var dy = e.clientY - lastPtrY;
      orbitYaw += dx * 0.4;
      orbitPitch = Math.max(-80, Math.min(10, orbitPitch + dy * 0.4));
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      lastDragTime = performance.now();
    });

    canvas.addEventListener('pointerup', function () { dragging = false; });
    canvas.addEventListener('pointerleave', function () { dragging = false; });

    // Mouse wheel zoom
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      orbitDist = Math.max(8, Math.min(30, orbitDist + e.deltaY * 0.02));
    }, { passive: false });
  }

  // ---- Public API ----

  function initBuildScene(canvasId) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) { console.error('Canvas not found: ' + canvasId); return; }

    app = new pc.Application(canvas, {
      mouse: new pc.Mouse(canvas),
      touch: ('ontouchstart' in window) ? new pc.TouchDevice(canvas) : null
    });

    app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
    app.setCanvasResolution(pc.RESOLUTION_AUTO);

    // Camera
    cameraEntity = new pc.Entity('camera');
    cameraEntity.addComponent('camera', {
      clearColor: new pc.Color(0.08, 0.08, 0.15),
      fov: 45,
      nearClip: 0.1,
      farClip: 100
    });
    app.root.addChild(cameraEntity);
    updateCamera();

    // Ambient light
    app.scene.ambientLight = new pc.Color(0.3, 0.28, 0.24);

    // Directional light with soft shadows
    var light = new pc.Entity('light');
    light.addComponent('light', {
      type: 'directional',
      color: new pc.Color(1, 0.95, 0.88),
      intensity: 1.0,
      castShadows: true,
      shadowBias: 0.2,
      normalOffsetBias: 0.05,
      shadowResolution: 512,
      shadowDistance: 30
    });
    light.setEulerAngles(45, 135, 0);
    app.root.addChild(light);

    // Fill light (no shadows, opposite side)
    var fill = new pc.Entity('fill');
    fill.addComponent('light', {
      type: 'directional',
      color: new pc.Color(0.6, 0.7, 1.0),
      intensity: 0.3,
      castShadows: false
    });
    fill.setEulerAngles(30, -45, 0);
    app.root.addChild(fill);

    // Green baseplate
    createBaseplate();

    // Input
    setupInput(canvas);

    // Update loop
    app.on('update', function (dt) {
      // Animate falling bricks
      for (var i = animations.length - 1; i >= 0; i--) {
        var a = animations[i];
        a.elapsed += dt;
        var t = Math.min(a.elapsed / a.duration, 1);
        var eased = bounceOut(t);
        var y = a.startY + (a.targetY - a.startY) * eased;
        a.entity.setPosition(a.x, y, a.z);
        if (t >= 1) animations.splice(i, 1);
      }

      // Auto-rotate when idle
      if (!dragging && performance.now() - lastDragTime > 3000) {
        orbitYaw += dt * 8;
      }

      updateCamera();
    });

    // Handle resize
    window.addEventListener('resize', function () {
      app.resizeCanvas();
    });

    app.start();
  }

  function addBrick() {
    if (brickCount >= BLUEPRINT.length) return brickCount;

    var bp = BLUEPRINT[brickCount];
    var pos = gridToWorld(bp[0], bp[1], bp[2]);
    var colorName = bp[3];
    var dropHeight = 12;

    var entity = createBrickEntity(
      { x: pos.x, y: pos.y + dropHeight, z: pos.z },
      colorName
    );

    animations.push({
      entity: entity,
      x: pos.x,
      z: pos.z,
      startY: pos.y + dropHeight,
      targetY: pos.y,
      elapsed: 0,
      duration: 0.6
    });

    brickEntities.push(entity);
    brickCount++;
    return brickCount;
  }

  function getBrickCount() {
    return brickCount;
  }

  function resetBuild() {
    for (var i = 0; i < brickEntities.length; i++) {
      brickEntities[i].destroy();
    }
    brickEntities = [];
    animations = [];
    brickCount = 0;
  }

  // Expose API
  window.initBuildScene = initBuildScene;
  window.addBrick = addBrick;
  window.getBrickCount = getBrickCount;
  window.resetBuild = resetBuild;

})();
