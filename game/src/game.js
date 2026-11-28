// Gobble Run — the game itself: state machine, spawning, collisions,
// the farmer chase, scoring and the main loop. Everything else (bird,
// farmer, world, input, HUD, sound) is a tool this file conducts.
'use strict';

// Small deterministic RNG so screenshot poses and playtests are repeatable.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Game {
  constructor() {
    const { renderer, scene, camera } = buildScene();
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.world = new World(scene);

    this.turkey = buildTurkey();
    scene.add(this.turkey.group);
    this.farmer = buildFarmer();
    scene.add(this.farmer.group);

    this.obstacles = [];   // { mesh, lane, kind, resolved }
    this.pickups = [];     // { mesh, lane, taken }
    this.state = 'title';  // title | running | caught | escaped
    this.frozen = false;   // screenshot poses freeze the action
    this.time = 0;
    this.shake = 0;

    this.bindControls();
    this.resetRun();
    Hud.showTitle();
    this.poseFromUrl();

    this.last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.tick(dt);
      this.renderer.render(this.scene, this.camera);
    };
    requestAnimationFrame(loop);
  }

  bindControls() {
    Input.on('left', () => { if (this.state === 'running') this.moveLane(-1); });
    Input.on('right', () => { if (this.state === 'running') this.moveLane(1); });
    Input.on('jump', () => {
      if (this.state === 'running') this.jump();
      else this.confirm();
    });
    Input.on('duck', () => { if (this.state === 'running') this.duck(); });
    Input.on('confirm', () => this.confirm());
    document.getElementById('btn-start').addEventListener('click', () => this.startRun());
    document.getElementById('btn-again-caught').addEventListener('click', () => this.startRun());
    document.getElementById('btn-again-escaped').addEventListener('click', () => this.startRun());
  }

  confirm() {
    if (this.state !== 'running') this.startRun();
  }

  resetRun() {
    for (const o of this.obstacles) this.scene.remove(o.mesh);
    for (const p of this.pickups) this.scene.remove(p.mesh);
    this.obstacles = [];
    this.pickups = [];

    const params = new URLSearchParams(location.search);
    this.rand = mulberry32(Number(params.get('seed') || 20261126));

    this.lane = 1;
    this.turkeyX = CONFIG.laneX[1];
    this.jumpHeight = 0;
    this.jumpVelocity = 0;
    this.duckTimer = 0;
    this.distance = 0;
    this.score = 0;
    this.cornCount = 0;
    this.feathers = CONFIG.startFeathers;
    this.farmerGap = CONFIG.farmerStartGap;
    this.invulnerableUntil = 0;
    this.nextSpawnIn = 30;
    this.zone = 'farm';
    if (this.world.zone !== 'farm') this.world.refreshProps('farm');
    this.turkey.group.position.set(this.turkeyX, 0, 0);
    this.farmer.group.position.set(this.turkeyX, 0, this.farmerGap);
  }

  startRun() {
    SoundFX.unlock();
    this.resetRun();
    this.state = 'running';
    Hud.startRun();
    SoundFX.gobble();
  }

  moveLane(dir) {
    const next = Math.max(0, Math.min(2, this.lane + dir));
    if (next !== this.lane) {
      this.lane = next;
      SoundFX.duck();
    }
  }

  jump() {
    if (this.jumpHeight <= 0.001) {
      this.jumpVelocity = CONFIG.jumpVelocity;
      SoundFX.jump();
    }
  }

  duck() {
    if (this.jumpHeight <= 0.001) {
      this.duckTimer = CONFIG.duckSeconds;
      SoundFX.duck();
    }
  }

  speed() {
    return Math.min(CONFIG.maxSpeed, CONFIG.startSpeed + this.distance * CONFIG.speedRampPerMeter);
  }

  // Drops one row of trouble ahead: one or two lanes blocked (never all
  // three), kinds mixed so the player must read, jump, duck and weave.
  spawnRow() {
    const z = -150;
    const roll = this.rand();
    if (roll < 0.22) {
      // A line of corn in one lane instead of trouble: a reward for weaving.
      const lane = Math.floor(this.rand() * 3);
      for (let i = 0; i < 3; i++) {
        const mesh = makeCorn();
        mesh.position.set(CONFIG.laneX[lane], 0.85, z - i * 3.2);
        this.scene.add(mesh);
        this.pickups.push({ mesh, lane, taken: false });
      }
      return;
    }
    const kinds = ['oven', 'knife', 'cleaver', 'hay'];
    const blockedCount = this.rand() < 0.45 ? 2 : 1;
    const lanes = [0, 1, 2].sort(() => this.rand() - 0.5).slice(0, blockedCount);
    for (const lane of lanes) {
      const kind = kinds[Math.floor(this.rand() * kinds.length)];
      const mesh = OBSTACLE_FACTORIES[kind]();
      mesh.position.set(CONFIG.laneX[lane], 0, z);
      this.scene.add(mesh);
      this.obstacles.push({ mesh, lane, kind, resolved: false });
    }
  }

  hitObstacle(ob) {
    this.feathers -= 1;
    this.farmerGap = Math.max(0, this.farmerGap - CONFIG.farmerStumbleGain);
    this.invulnerableUntil = this.time + 1.4;
    this.shake = 0.5;
    SoundFX.hit();
    Hud.showToast(ob.kind === 'oven' ? '💥 INTO THE OVEN!' : ob.kind === 'cleaver' ? '💥 CLIPPED BY THE CLEAVER!' : ob.kind === 'knife' ? '💥 STABBED BY THE KNIFE!' : '💥 INTO THE HAY!');
    if (this.feathers <= 0) this.endRun('caught');
  }

  endRun(kind) {
    this.state = kind;
    if (kind === 'caught') SoundFX.caught(); else SoundFX.escaped();
    Hud.showEnd(kind, { score: Math.floor(this.score), distance: this.distance, corn: this.cornCount });
  }

  tick(dt) {
    this.time += dt;
    const running = this.state === 'running' && !this.frozen;
    const speed = running ? this.speed() : 0;

    if (running) {
      this.distance += speed * dt;
      this.score += speed * dt * CONFIG.scorePerMeter;

      // Zone change: the farmyard gives way to the kitchen.
      if (this.zone === 'farm' && this.distance >= CONFIG.kitchenStartsAt) {
        this.zone = 'kitchen';
        this.world.refreshProps('kitchen');
        Hud.showToast('🍳 INTO THE KITCHEN — NEARLY THERE!');
      }
      if (this.distance >= CONFIG.escapeDistance) {
        this.endRun('escaped');
      }

      // Spawning.
      this.nextSpawnIn -= speed * dt;
      if (this.nextSpawnIn <= 0) {
        this.spawnRow();
        const t = Math.min(1, this.distance / CONFIG.escapeDistance);
        this.nextSpawnIn = CONFIG.spawnGapStart + (CONFIG.spawnGapMin - CONFIG.spawnGapStart) * t + this.rand() * 6;
      }

      // Farmer drift: clean running slowly opens the gap again.
      this.farmerGap = Math.min(CONFIG.farmerMaxGap, this.farmerGap + CONFIG.farmerDriftPerSecond * dt);
      if (this.farmerGap <= CONFIG.farmerCatchGap) this.endRun('caught');
    }

    // Turkey physics and lane movement.
    const targetX = CONFIG.laneX[this.lane];
    this.turkeyX += (targetX - this.turkeyX) * Math.min(1, dt * 11);
    if (this.jumpVelocity !== 0 || this.jumpHeight > 0) {
      this.jumpHeight += this.jumpVelocity * dt;
      this.jumpVelocity -= CONFIG.gravity * dt;
      if (this.jumpHeight <= 0) { this.jumpHeight = 0; this.jumpVelocity = 0; }
    }
    this.duckTimer = Math.max(0, this.duckTimer - dt);
    const ducking = this.duckTimer > 0;

    const panic = 1 - Math.max(0, Math.min(1, this.farmerGap / CONFIG.farmerMaxGap));
    this.turkey.group.position.x = this.turkeyX;
    animateTurkey(this.turkey, {
      jumpHeight: this.jumpHeight,
      ducking,
      lean: (targetX - this.turkeyX) * 0.4,
      panic,
    }, this.time);

    // The farmer matches the turkey's lane with a lag, rendered half a
    // lane to the turkey's left and at a compressed distance, so he is
    // always in frame looming behind without hiding the bird: a figure
    // on the horizon when far, right at its tail when close.
    const farmerTargetX = this.turkeyX - 1.25;
    this.farmer.group.position.x += (farmerTargetX - this.farmer.group.position.x) * Math.min(1, dt * 3.2);
    this.farmer.group.position.z = Math.min(8.6, this.farmerGap * 0.45 + 2.6);
    this.farmer.group.visible = this.state !== 'title';
    animateFarmer(this.farmer, this.time, running ? 0.7 : 0.2);

    // Stream the world and the obstacles.
    if (running) this.world.update(dt, speed);
    this.updateObstacles(dt, speed, ducking);
    this.updatePickups(dt, speed);

    // Camera: follows the lane a little, shakes on a hit.
    this.shake = Math.max(0, this.shake - dt);
    const shakeX = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 0.5 : 0;
    this.camera.position.x = this.turkeyX * 0.38 + shakeX;
    this.camera.position.y = 5.0 + this.jumpHeight * 0.25 + (this.shake > 0 ? (Math.random() - 0.5) * this.shake * 0.3 : 0);
    this.camera.lookAt(this.turkeyX * 0.5, 1.0, -10);

    if (this.state === 'running') {
      Hud.update({
        score: Math.floor(this.score),
        distance: this.distance,
        feathers: this.feathers,
        farmerGap: this.farmerGap,
        zone: this.zone,
      });
    }
  }

  updateObstacles(dt, speed, ducking) {
    const invulnerable = this.time < this.invulnerableUntil;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const ob = this.obstacles[i];
      ob.mesh.position.z += speed * dt;
      const z = ob.mesh.position.z;

      if (!ob.resolved && z > -0.9 && z < 0.9 && ob.lane === this.lane) {
        ob.resolved = true;
        const cleared =
          ob.kind === 'knife' ? this.jumpHeight > 0.55 :
          ob.kind === 'cleaver' ? ducking :
          false; // ovens and hay bales can only be dodged by lane
        if (!cleared && !invulnerable) {
          this.hitObstacle(ob);
        } else if (cleared) {
          this.score += CONFIG.nearMissScore;
          SoundFX.nearMiss();
          Hud.showToast(ob.kind === 'knife' ? '✨ OVER THE KNIFE! +10' : '✨ UNDER THE CLEAVER! +10');
        }
      }
      if (z > 14) {
        this.scene.remove(ob.mesh);
        this.obstacles.splice(i, 1);
      }
    }
    // Blink while invulnerable after a hit.
    this.turkey.group.visible = !invulnerable || Math.floor(this.time * 12) % 2 === 0;
  }

  updatePickups(dt, speed) {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.mesh.position.z += speed * dt;
      p.mesh.rotation.y += dt * 3;
      const z = p.mesh.position.z;
      if (!p.taken && z > -0.9 && z < 0.9 && p.lane === this.lane && this.jumpHeight < 1.3) {
        p.taken = true;
        this.cornCount += 1;
        this.score += CONFIG.cornScore;
        this.farmerGap = Math.min(CONFIG.farmerMaxGap, this.farmerGap + CONFIG.farmerCornLoss);
        SoundFX.corn();
        Hud.showToast('🌽 +25 CORN!');
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);
        continue;
      }
      if (z > 14) {
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);
      }
    }
  }

  // Screenshot poses: ?shot=play|caught|escaped freezes a composed frame
  // so the maker's screenshots are real renders of composed game states.
  poseFromUrl() {
    const shot = new URLSearchParams(location.search).get('shot');
    if (!shot || shot === 'start') return;
    this.resetRun();
    this.state = 'running';
    Hud.startRun();

    if (shot === 'play' || shot === 'caught') {
      // Mid-kitchen drama: an oven to dodge, a knife underfoot, corn ahead,
      // and the farmer right on the turkey's tail feathers.
      this.distance = 512;
      this.zone = 'kitchen';
      this.world.refreshProps('kitchen');
      this.score = 684;
      this.cornCount = 9;
      this.feathers = 2;
      this.farmerGap = shot === 'caught' ? 2.2 : 5.5;
      this.placeObstacle('oven', 2, -16);
      this.placeObstacle('knife', 1, -7);
      this.placeObstacle('cleaver', 0, -26);
      const corn = makeCorn();
      corn.position.set(CONFIG.laneX[1], 0.85, -12);
      this.scene.add(corn);
      this.pickups.push({ mesh: corn, lane: 1, taken: false });
      this.farmer.group.position.z = this.farmerGap + 1.6;
    }
    if (shot === 'caught') {
      this.endRun('caught');
    } else if (shot === 'escaped') {
      this.distance = CONFIG.escapeDistance;
      this.score = 1240;
      this.cornCount = 17;
      this.endRun('escaped');
    }
    Hud.update({
      score: Math.floor(this.score), distance: this.distance,
      feathers: this.feathers, farmerGap: this.farmerGap, zone: this.zone,
    });
    this.frozen = true;
  }

  placeObstacle(kind, lane, z) {
    const mesh = OBSTACLE_FACTORIES[kind]();
    mesh.position.set(CONFIG.laneX[lane], 0, z);
    this.scene.add(mesh);
    this.obstacles.push({ mesh, lane, kind, resolved: true });
  }
}

window.addEventListener('load', () => new Game());
