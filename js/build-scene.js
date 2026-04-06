/**
 * PlayCanvas 3D Lego Build Scene — Multi-Blueprint
 * Supports: truck, racecar, spaceship, castle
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

  // ===== BLUEPRINTS =====

  // Monster truck — 50 bricks
  // Monster Truck — 50 bricks: cylinder wheels, slopes, grounded
  var BLUEPRINT_TRUCK = [
    // Lego Technic wheels — front pair (2)
    [0,0,0,'RED','wheel'], [0,0,1,'RED','wheel'],
    // Lego Technic wheels — rear pair (2)
    [5,0,0,'RED','wheel'], [5,0,1,'RED','wheel'],
    // Frame — layer 1 (8 bricks)
    [1,1,0,'BLUE'], [1,1,1,'BLUE'], [2,1,0,'BLUE'], [2,1,1,'BLUE'],
    [3,1,0,'BLUE'], [3,1,1,'BLUE'], [4,1,0,'BLUE'], [4,1,1,'BLUE'],
    // Body floor — layer 2 (10 bricks)
    [1,2,0,'RED'], [1,2,1,'RED'], [2,2,0,'RED'], [2,2,1,'RED'],
    [3,2,0,'RED'], [3,2,1,'RED'], [4,2,0,'RED'], [4,2,1,'RED'],
    [5,2,0,'RED'], [5,2,1,'RED'],
    // Body sides — layer 3 (6 bricks)
    [1,3,0,'RED'], [1,3,1,'RED'],
    [2,3,0,'YELLOW'], [2,3,1,'YELLOW'],
    [3,3,0,'YELLOW'], [3,3,1,'YELLOW'],
    // Front slope (2)
    [5,3,0,'RED','slope'], [5,3,1,'RED','slope'],
    // Cab — layer 4 (4 bricks)
    [2,4,0,'BLUE'], [2,4,1,'BLUE'], [3,4,0,'BLUE'], [3,4,1,'BLUE'],
    // Windshield — slope (2)
    [4,4,0,'WHITE','slope'], [4,4,1,'WHITE','slope'],
    // Roof — slope (2)
    [2,5,0,'WHITE','slope'], [2,5,1,'WHITE','slope'],
    // Front bumper — cylinder (2)
    [6,2,0,'ORANGE','cylinder'], [6,2,1,'ORANGE','cylinder'],
    // Exhaust pipes (2)
    [1,4,0,'DARK','cylinder'], [1,4,1,'DARK','cylinder'],
    // Rear fender (2)
    [0,2,0,'RED'], [0,2,1,'RED'],
    // Headlights (2)
    [6,3,0,'YELLOW','cylinder'], [6,3,1,'YELLOW','cylinder'],
    // Rear lights (2)
    [0,3,0,'RED','cylinder'], [0,3,1,'RED','cylinder'],
    // Roll cage (2)
    [4,4,0,'DARK'], [4,4,1,'DARK'],
  ];

  // Race Car — 50 bricks: sleek with slopes, cylinder wheels, aero parts
  var BLUEPRINT_RACECAR = [
    // Wheels — small Technic style (4)
    [0,0,0,'BLUE','wheel_sm'], [0,0,1,'BLUE','wheel_sm'],
    [7,0,0,'BLUE','wheel_sm'], [7,0,1,'BLUE','wheel_sm'],
    // Chassis (8)
    [1,1,0,'BLUE'], [1,1,1,'BLUE'], [2,1,0,'BLUE'], [2,1,1,'BLUE'],
    [3,1,0,'BLUE'], [3,1,1,'BLUE'], [4,1,0,'BLUE'], [4,1,1,'BLUE'],
    // Body floor (10)
    [1,2,0,'RED'], [1,2,1,'RED'], [2,2,0,'RED'], [2,2,1,'RED'],
    [3,2,0,'RED'], [3,2,1,'RED'], [4,2,0,'RED'], [4,2,1,'RED'],
    [5,2,0,'RED'], [5,2,1,'RED'],
    // Nose slopes (2)
    [0,2,0,'RED','slope'], [0,2,1,'RED','slope'],
    // Body sides (4)
    [1,3,0,'RED'], [1,3,1,'RED'], [5,3,0,'RED'], [5,3,1,'RED'],
    // Cockpit (4)
    [2,3,0,'BLUE'], [2,3,1,'BLUE'], [3,3,0,'BLUE'], [3,3,1,'BLUE'],
    // Windshield — slope (2)
    [4,3,0,'WHITE','slope'], [4,3,1,'WHITE','slope'],
    // Tail (4)
    [6,2,0,'RED'], [6,2,1,'RED'], [7,2,0,'RED','slope'], [7,2,1,'RED','slope'],
    // Rear spoiler — thin (4)
    [6,3,0,'BLUE','thin'], [6,3,1,'BLUE','thin'],
    [7,3,0,'DARK','thin'], [7,3,1,'DARK','thin'],
    // Air intake — cylinder (2)
    [3,4,0,'DARK','cylinder'], [3,4,1,'DARK','cylinder'],
    // Side mirrors — thin (2)
    [2,4,0,'WHITE','thin'], [2,4,1,'WHITE','thin'],
    // Headlights — cylinder (2)
    [0,3,0,'YELLOW','cylinder'], [0,3,1,'YELLOW','cylinder'],
    // Rear diffuser (2)
    [7,1,0,'DARK'], [7,1,1,'DARK'],
  ];

  // Spaceship — 30 bricks: Tintin Moon Rocket style — tall, checkered red/white, fins
  var BLUEPRINT_SPACESHIP = [
    // === Flame exhaust — layer 0 (1) ===
    [1,0,0,'ORANGE','cone_down'],
    // === Engine base — layer 1 (1) ===
    [1,1,0,'DARK','cylinder'],
    // === Fins at base — layer 1-2, 4 directions (4) ===
    [0,1,0,'RED','slope'], [2,1,0,'RED','slope_r'],
    [1,1,-1,'RED','slope'], [1,1,1,'RED','slope_r'],
    // === Body — checkered red/white tower, layers 2-9 (16) ===
    // Layer 2 — red
    [1,2,0,'RED','cylinder'],
    // Layer 3 — white
    [1,3,0,'WHITE','cylinder'],
    // Layer 4 — red
    [1,4,0,'RED','cylinder'],
    // Layer 5 — white
    [1,5,0,'WHITE','cylinder'],
    // Layer 6 — red
    [1,6,0,'RED','cylinder'],
    // Layer 7 — white (cockpit window)
    [1,7,0,'WHITE','cylinder'],
    // Layer 8 — red
    [1,8,0,'RED','cylinder'],
    // Layer 9 — white
    [1,9,0,'WHITE','cylinder'],
    // === Nose cone — top (1) ===
    [1,14,0,'RED','cone'],
    // === Antenna tip (1) ===
    [1,15,0,'YELLOW','flag'],
    // === Landing legs — layer 0, 3 directions (3) ===
    [0,0,0,'DARK'], [2,0,0,'DARK'], [1,0,1,'DARK'],
    // === Extra body height — layers 10-13 for taller rocket (4) ===
    [1,10,0,'WHITE','cylinder'],
    [1,11,0,'RED','cylinder'],
    [1,12,0,'WHITE','cylinder'],
    [1,13,0,'RED','cylinder'],
    // === Nose cone moved up — layer 14 (already have one at 10, replace) ===
    // === Landing struts — wider base (4) ===
    [0,0,1,'DARK'], [-1,0,0,'DARK'], [2,0,1,'DARK'], [3,0,0,'DARK'],
    // === Fin supports — layer 2 (4) ===
    [0,2,0,'DARK'], [2,2,0,'DARK'], [1,2,-1,'DARK'], [1,2,1,'DARK'],
  ];

  // Castle — 50 bricks: everything grounded, round towers, cone roofs, arch gate, flags
  var BLUEPRINT_CASTLE = [
    // === Foundation — layer 0: full perimeter grounded (14 bricks) ===
    [0,0,0,'DARK','cylinder'], [1,0,0,'DARK'], [2,0,0,'DARK'], [3,0,0,'DARK'], [4,0,0,'DARK'], [5,0,0,'DARK','cylinder'],
    [0,0,3,'DARK','cylinder'], [1,0,3,'DARK'], [2,0,3,'DARK'], [3,0,3,'DARK'], [4,0,3,'DARK'], [5,0,3,'DARK','cylinder'],
    [0,0,1,'DARK'], [0,0,2,'DARK'], [5,0,1,'DARK'], [5,0,2,'DARK'],
    // === Walls — layer 1 (10 bricks) ===
    [1,1,0,'BLUE'], [4,1,0,'BLUE'],
    [2,1,0,'YELLOW','arch'], [3,1,0,'YELLOW','arch'],
    [0,1,1,'BLUE'], [0,1,2,'BLUE'], [5,1,1,'BLUE'], [5,1,2,'BLUE'],
    [2,1,3,'BLUE'], [3,1,3,'BLUE'],
    // === Corner towers — layer 1 (4 bricks) ===
    [0,1,0,'DARK','cylinder'], [5,1,0,'DARK','cylinder'], [0,1,3,'DARK','cylinder'], [5,1,3,'DARK','cylinder'],
    // === Walls + towers — layer 2 (8 bricks) ===
    [1,2,0,'BLUE'], [4,2,0,'BLUE'],
    [0,2,0,'DARK','cylinder'], [5,2,0,'DARK','cylinder'], [0,2,3,'DARK','cylinder'], [5,2,3,'DARK','cylinder'],
    [2,2,3,'BLUE'], [3,2,3,'BLUE'],
    // === Tower cone roofs — layer 3 (4 bricks) ===
    [0,3,0,'RED','cone'], [5,3,0,'RED','cone'], [0,3,3,'RED','cone'], [5,3,3,'RED','cone'],
    // === Tower flags — layer 4 (4 bricks) ===
    [0,4,0,'YELLOW','flag'], [5,4,0,'YELLOW','flag'], [0,4,3,'YELLOW','flag'], [5,4,3,'YELLOW','flag'],
    // === Central keep (4 bricks) ===
    [2,1,1,'WHITE'], [3,1,1,'WHITE'],
    [2,2,1,'RED','slope'], [3,2,1,'RED','slope'],
  ];

  var BLUEPRINTS = {
    truck: BLUEPRINT_TRUCK,
    racecar: BLUEPRINT_RACECAR,
    spaceship: BLUEPRINT_SPACESHIP,
    castle: BLUEPRINT_CASTLE
  };

  // Center offsets per blueprint
  function getCenter(blueprint) {
    var minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (var i = 0; i < blueprint.length; i++) {
      var b = blueprint[i];
      if (b[0] < minX) minX = b[0];
      if (b[0] > maxX) maxX = b[0];
      if (b[2] < minZ) minZ = b[2];
      if (b[2] > maxZ) maxZ = b[2];
    }
    return {
      x: ((minX + maxX) / 2) * GRID_X,
      z: ((minZ + maxZ) / 2) * GRID_Z
    };
  }

  var app, cameraEntity;
  var brickCount = 0;
  var brickEntities = [];
  var animations = [];
  var materialCache = {};
  var currentBlueprint = null;
  var centerOffset = { x: 0, z: 0 };

  // Camera orbit
  var orbitYaw = 45, orbitPitch = -25, orbitDist = 16;
  var targetCenter = { x: 0, y: 2.5, z: 0 };
  var dragging = false, lastPtrX = 0, lastPtrY = 0;
  var lastDragTime = 0;

  function getMaterial(colorName) {
    if (materialCache[colorName]) return materialCache[colorName];
    var c = COLORS[colorName];
    if (!c) c = COLORS.WHITE;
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
      x: gx * GRID_X - centerOffset.x,
      y: gy * GRID_Y + BRICK_H * 0.5,
      z: gz * GRID_Z - centerOffset.z
    };
  }

  function createBrickEntity(pos, colorName, shape) {
    var mat = getMaterial(colorName);
    var brick = new pc.Entity('brick');

    if (shape === 'cone') {
      // Cone / pointed top (nose, tower roof)
      var cone = new pc.Entity('cone');
      cone.addComponent('render', { type: 'cone', material: mat });
      cone.setLocalScale(BRICK_W * 1.2, BRICK_H * 2.5, BRICK_D * 1.2);
      brick.addChild(cone);
    } else if (shape === 'cone_down') {
      // Cone pointing downward (flame, exhaust)
      var coneD = new pc.Entity('cone');
      coneD.addComponent('render', { type: 'cone', material: mat });
      coneD.setLocalScale(BRICK_W * 1.2, BRICK_H * 2.5, BRICK_D * 1.2);
      coneD.setLocalEulerAngles(0, 0, 180);
      brick.addChild(coneD);
    } else if (shape === 'cylinder') {
      // Round tower piece
      var cyl = new pc.Entity('cyl');
      cyl.addComponent('render', { type: 'cylinder', material: mat });
      cyl.setLocalScale(BRICK_W * 0.9, BRICK_H, BRICK_D * 0.9);
      brick.addChild(cyl);
      // Single stud on top
      var cs = new pc.Entity('stud');
      cs.addComponent('render', { type: 'cylinder', material: mat });
      cs.setLocalScale(STUD_R * 2, STUD_H, STUD_R * 2);
      cs.setLocalPosition(0, BRICK_H * 0.5 + STUD_H * 0.5, 0);
      brick.addChild(cs);
    } else if (shape === 'wheel') {
      // Lego Technic style wheel — big fat tire (dark) + colored hub + axle
      // Outer tire — big & chunky
      var tire = new pc.Entity('tire');
      tire.addComponent('render', { type: 'cylinder', material: getMaterial('DARK') });
      tire.setLocalScale(BRICK_W * 1.6, BRICK_D * 1.2, BRICK_W * 1.6);
      tire.setLocalEulerAngles(90, 0, 0);
      brick.addChild(tire);
      // Hub cap (colored)
      var hub = new pc.Entity('hub');
      hub.addComponent('render', { type: 'cylinder', material: mat });
      hub.setLocalScale(BRICK_W * 0.7, BRICK_D * 1.25, BRICK_W * 0.7);
      hub.setLocalEulerAngles(90, 0, 0);
      brick.addChild(hub);
      // Axle center dot
      var axle = new pc.Entity('axle');
      axle.addComponent('render', { type: 'cylinder', material: getMaterial('WHITE') });
      axle.setLocalScale(BRICK_W * 0.2, BRICK_D * 1.3, BRICK_W * 0.2);
      axle.setLocalEulerAngles(90, 0, 0);
      brick.addChild(axle);
    } else if (shape === 'wheel_sm') {
      // Small Lego Technic wheel — for race cars / lighter vehicles
      var tireSm = new pc.Entity('tire');
      tireSm.addComponent('render', { type: 'cylinder', material: getMaterial('DARK') });
      tireSm.setLocalScale(BRICK_W * 1.0, BRICK_D * 0.9, BRICK_W * 1.0);
      tireSm.setLocalEulerAngles(90, 0, 0);
      brick.addChild(tireSm);
      var hubSm = new pc.Entity('hub');
      hubSm.addComponent('render', { type: 'cylinder', material: mat });
      hubSm.setLocalScale(BRICK_W * 0.5, BRICK_D * 0.95, BRICK_W * 0.5);
      hubSm.setLocalEulerAngles(90, 0, 0);
      brick.addChild(hubSm);
      var axleSm = new pc.Entity('axle');
      axleSm.addComponent('render', { type: 'cylinder', material: getMaterial('WHITE') });
      axleSm.setLocalScale(BRICK_W * 0.15, BRICK_D * 1.0, BRICK_W * 0.15);
      axleSm.setLocalEulerAngles(90, 0, 0);
      brick.addChild(axleSm);
    } else if (shape === 'arch') {
      // Arch gate — two thin pillars on sides + arch beam on top, center is open
      // Left pillar
      var pillarL = new pc.Entity('pillarL');
      pillarL.addComponent('render', { type: 'box', material: mat });
      pillarL.setLocalScale(BRICK_W * 0.2, BRICK_H, BRICK_D);
      pillarL.setLocalPosition(-BRICK_W * 0.4, 0, 0);
      brick.addChild(pillarL);
      // Right pillar
      var pillarR = new pc.Entity('pillarR');
      pillarR.addComponent('render', { type: 'box', material: mat });
      pillarR.setLocalScale(BRICK_W * 0.2, BRICK_H, BRICK_D);
      pillarR.setLocalPosition(BRICK_W * 0.4, 0, 0);
      brick.addChild(pillarR);
      // Top beam (lintel)
      var lintel = new pc.Entity('lintel');
      lintel.addComponent('render', { type: 'box', material: mat });
      lintel.setLocalScale(BRICK_W, BRICK_H * 0.25, BRICK_D);
      lintel.setLocalPosition(0, BRICK_H * 0.375, 0);
      brick.addChild(lintel);
    } else if (shape === 'flag') {
      // Flag on a pole
      var pole = new pc.Entity('pole');
      pole.addComponent('render', { type: 'cylinder', material: getMaterial('DARK') });
      pole.setLocalScale(0.08, BRICK_H * 2, 0.08);
      brick.addChild(pole);
      var flag = new pc.Entity('flag');
      flag.addComponent('render', { type: 'box', material: mat });
      flag.setLocalScale(BRICK_W * 0.6, BRICK_H * 0.6, 0.06);
      flag.setLocalPosition(BRICK_W * 0.3, BRICK_H * 0.4, 0);
      brick.addChild(flag);
    } else if (shape === 'slope') {
      // Slope / roof piece — angled left
      var slopeBody = new pc.Entity('slope');
      slopeBody.addComponent('render', { type: 'box', material: mat });
      slopeBody.setLocalScale(BRICK_W, BRICK_H, BRICK_D);
      slopeBody.setLocalEulerAngles(0, 0, -15);
      brick.addChild(slopeBody);
    } else if (shape === 'slope_r') {
      // Slope mirrored — angled right (for opposite fin)
      var slopeR = new pc.Entity('slope');
      slopeR.addComponent('render', { type: 'box', material: mat });
      slopeR.setLocalScale(BRICK_W, BRICK_H, BRICK_D);
      slopeR.setLocalEulerAngles(0, 0, 15);
      brick.addChild(slopeR);
    } else if (shape === 'thin') {
      // Thin wall / plate piece (half height)
      var thinBody = new pc.Entity('thin');
      thinBody.addComponent('render', { type: 'box', material: mat });
      thinBody.setLocalScale(BRICK_W, BRICK_H * 0.5, BRICK_D);
      brick.addChild(thinBody);
    } else {
      // Standard brick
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
    }

    brick.setPosition(pos.x, pos.y, pos.z);
    app.root.addChild(brick);
    return brick;
  }

  function createBaseplate() {
    var mat = getMaterial('GREEN');
    var plate = new pc.Entity('baseplate');
    plate.addComponent('render', { type: 'box', material: mat });
    plate.setLocalScale(14, 0.3, 6);
    plate.setPosition(0, -0.15, 0);
    app.root.addChild(plate);

    // Stud dots on baseplate
    var studMat = new pc.StandardMaterial();
    studMat.diffuse = new pc.Color(0.0, 0.56, 0.2);
    studMat.shininess = 50;
    studMat.update();
    for (var sx = -6; sx <= 6; sx += 1) {
      for (var sz = -2; sz <= 2; sz += 1) {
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

  function initBuildScene(canvasId, blueprintId) {
    // Cleanup any existing scene
    destroyBuildScene();

    blueprintId = blueprintId || 'truck';
    currentBlueprint = BLUEPRINTS[blueprintId] || BLUEPRINTS.truck;
    centerOffset = getCenter(currentBlueprint);

    // Adjust camera distance based on blueprint
    if (blueprintId === 'castle') {
      orbitDist = 18;
      targetCenter = { x: 0, y: 3, z: 0 };
    } else if (blueprintId === 'spaceship') {
      orbitDist = 24;
      targetCenter = { x: 0, y: 7, z: 0 };
    } else {
      orbitDist = 16;
      targetCenter = { x: 0, y: 2.5, z: 0 };
    }

    orbitYaw = 45;
    orbitPitch = -25;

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

    // Fill light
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
      if (app) app.resizeCanvas();
    });

    app.start();
    brickCount = 0;
    brickEntities = [];
    animations = [];
  }

  function addBrick() {
    if (!currentBlueprint || brickCount >= currentBlueprint.length) return brickCount;

    var bp = currentBlueprint[brickCount];
    var pos = gridToWorld(bp[0], bp[1], bp[2]);
    var colorName = bp[3];
    var shape = bp[4] || null;
    var dropHeight = 12;

    var entity = createBrickEntity(
      { x: pos.x, y: pos.y + dropHeight, z: pos.z },
      colorName,
      shape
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

  // Pre-place bricks without animation (for loading saved progress)
  function preplaceBricks(count) {
    if (!currentBlueprint) return;
    var toPlace = Math.min(count, currentBlueprint.length);
    for (var i = brickCount; i < toPlace; i++) {
      var bp = currentBlueprint[i];
      var pos = gridToWorld(bp[0], bp[1], bp[2]);
      var entity = createBrickEntity(pos, bp[3], bp[4] || null);
      brickEntities.push(entity);
      brickCount++;
    }
  }

  function getBrickCount() {
    return brickCount;
  }

  function getTotalBricks() {
    return currentBlueprint ? currentBlueprint.length : 0;
  }

  function resetBuild() {
    for (var i = 0; i < brickEntities.length; i++) {
      brickEntities[i].destroy();
    }
    brickEntities = [];
    animations = [];
    brickCount = 0;
  }

  function destroyBuildScene() {
    if (app) {
      try {
        app.destroy();
      } catch (e) { /* ignore */ }
      app = null;
    }
    cameraEntity = null;
    brickEntities = [];
    animations = [];
    brickCount = 0;
    materialCache = {};
    currentBlueprint = null;
  }

  // Expose API
  window.initBuildScene = initBuildScene;
  window.addBrick = addBrick;
  window.preplaceBricks = preplaceBricks;
  window.getBrickCount = getBrickCount;
  window.getTotalBricks = getTotalBricks;
  window.resetBuild = resetBuild;
  window.destroyBuildScene = destroyBuildScene;

})();
