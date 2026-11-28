// Gobble Run — the world: scene, lights, the scrolling track, and every
// prop and obstacle factory. The turkey stays at z=0; the world streams
// toward the camera. Farmyard first (fences, hay, trees, a barn), then the
// kitchen (tiles, counters, hanging pans) once the run crosses into it.
'use strict';

function lambert(color) {
  return new THREE.MeshLambertMaterial({ color });
}

// A canvas texture of speckled dirt for the farm track.
function makeDirtTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#b5651d';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = Math.random() > 0.5 ? '#a55a18' : '#c4742a';
    g.fillRect(Math.random() * 128, Math.random() * 128, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  return tex;
}

// A canvas texture of cream-and-terracotta kitchen tiles.
function makeTileTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      g.fillStyle = (x + y) % 2 ? '#e8dcc8' : '#c96f4a';
      g.fillRect(x * 32, y * 32, 32, 32);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  return tex;
}

function buildScene() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = false;
  document.getElementById('stage').appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CONFIG.colors.skyFarm);
  scene.fog = new THREE.Fog(CONFIG.colors.fogFarm, 30, 130);

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 300);
  camera.position.set(0, 5.0, 10.6);
  camera.lookAt(0, 1.0, -10);

  const sun = new THREE.DirectionalLight(0xfff2d8, 1.15);
  sun.position.set(6, 14, 4);
  scene.add(sun);
  scene.add(new THREE.AmbientLight(0xffe0b3, 0.75));

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { renderer, scene, camera };
}

// --- Side props ------------------------------------------------------------

function makeFencePost() {
  const grp = new THREE.Group();
  const wood = lambert(0x8b5a2b);
  for (const z of [-1.4, 0, 1.4]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 0.18), wood);
    post.position.set(0, 0.55, z);
    grp.add(post);
  }
  for (const y of [0.42, 0.85]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 3.2), wood);
    rail.position.set(0, y, 0);
    grp.add(rail);
  }
  return grp;
}

function makeTree() {
  const grp = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.8, 7), lambert(0x6b4423));
  trunk.position.y = 0.9;
  grp.add(trunk);
  const leafColors = [0xd96f32, 0xe09f3e, 0xb84a39];
  leafColors.forEach((c, i) => {
    const blob = new THREE.Mesh(new THREE.SphereGeometry(1.05 - i * 0.18, 10, 8), lambert(c));
    blob.position.set((i - 1) * 0.5, 2.3 + i * 0.45, 0);
    grp.add(blob);
  });
  return grp;
}

function makeCounter() {
  // A kitchen counter unit with a cabinet front and a pot on top.
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 3.1), lambert(0x7a4a2b));
  body.position.y = 0.75;
  grp.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 3.3), lambert(0xd9cfc0));
  top.position.y = 1.56;
  grp.add(top);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.5, 12), lambert(0x9aa3ab));
  pot.position.set(0, 1.87, -0.6);
  grp.add(pot);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.07, 12), lambert(0x6e777f));
  lid.position.set(0, 2.14, -0.6);
  grp.add(lid);
  return grp;
}

function makeCloud() {
  const grp = new THREE.Group();
  const mat = lambert(0xfff6e8);
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1.6 - i * 0.3, 10, 8), mat);
    puff.scale.set(1.6, 0.55, 1);
    puff.position.set(i * 1.7 - 1.6, i * 0.22, 0);
    grp.add(puff);
  }
  return grp;
}

function makeHangingPans() {
  // A rail across the track with pots and pans dangling from it.
  const grp = new THREE.Group();
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 3.2), lambert(0x546e7a));
  rail.position.y = 3.4;
  grp.add(rail);
  const panMat = lambert(0x9aa3ab);
  [-1.1, -0.35, 0.45, 1.15].forEach((z, i) => {
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 5), panMat);
    hook.position.set(0, 3.1, z);
    grp.add(hook);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.34 - (i % 2) * 0.09, 0.3, 0.1, 12), panMat);
    pan.position.set(0, 2.82, z);
    grp.add(pan);
  });
  return grp;
}

function makeBarn() {
  const grp = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(7, 4.4, 6), lambert(0xa83226));
  walls.position.y = 2.2;
  grp.add(walls);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 2.4, 4), lambert(0x5d3a17));
  roof.position.y = 5.6;
  roof.rotation.y = Math.PI / 4;
  grp.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3, 0.15), lambert(0xf5f0e6));
  door.position.set(0, 1.5, -3.02);
  grp.add(door);
  return grp;
}

// --- Obstacles and pickups ---------------------------------------------------

// A hulking oven with a glowing door: far too big to jump. Change lanes.
function makeOven() {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.3, 1.1), lambert(0x37474f));
  body.position.y = 1.15;
  grp.add(body);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.1), lambert(0xff7043));
  door.position.set(0, 1.0, -0.58);
  grp.add(door);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.3, 0.06), lambert(0x22282c));
  doorFrame.position.set(0, 1.0, -0.55);
  grp.add(doorFrame);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 10), lambert(0xffd54f));
  dial.rotation.x = Math.PI / 2;
  dial.position.set(0.55, 1.95, -0.58);
  grp.add(dial);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.8, 8), lambert(0x546e7a));
  pipe.position.set(-0.6, 2.65, 0);
  grp.add(pipe);
  grp.userData = { kind: 'oven', height: 2.3 };
  return grp;
}

// A carving knife planted blade-up in a chopping block: low. Jump it.
function makeKnife() {
  const grp = new THREE.Group();
  const block = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.34, 12), lambert(0xc9a06c));
  block.position.y = 0.17;
  grp.add(block);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.85, 0.5), lambert(0xd7dde3));
  blade.position.set(0, 0.72, 0);
  blade.rotation.z = 0.16;
  grp.add(blade);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.85, 0.08), lambert(0xf4f7f9));
  edge.position.set(0.03, 0.72, -0.22);
  edge.rotation.z = 0.16;
  grp.add(edge);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 6), lambert(0x3b2412));
  handle.position.set(-0.1, 1.28, 0.1);
  handle.rotation.z = 0.5;
  grp.add(handle);
  grp.userData = { kind: 'knife', height: 1.15 };
  return grp;
}

// A cleaver hanging from a wooden frame at turkey-head height: duck under it.
function makeCleaver() {
  const grp = new THREE.Group();
  const wood = lambert(0x8b5a2b);
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 0.16), wood);
    post.position.set(1.02 * side, 1.1, 0);
    grp.add(post);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.16), wood);
  bar.position.y = 2.14;
  grp.add(bar);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.07), lambert(0xcfd8dc));
  blade.position.set(0, 1.62, 0);
  grp.add(blade);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.1), lambert(0x3b2412));
  grip.position.set(0, 2.0, 0);
  grp.add(grip);
  grp.userData = { kind: 'cleaver', height: 1.3, hangsDownTo: 1.31 };
  return grp;
}

// A round hay bale: soft to look at, still a wall. Change lanes.
function makeHayBale() {
  const grp = new THREE.Group();
  const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.3, 14), lambert(0xe3c565));
  bale.rotation.z = Math.PI / 2;
  bale.position.y = 0.95;
  grp.add(bale);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 6, 20), lambert(0xb84a39));
  band.rotation.y = Math.PI / 2;
  band.position.y = 0.95;
  grp.add(band);
  grp.userData = { kind: 'hay', height: 1.9 };
  return grp;
}

// A golden ear of corn: grab it for points and a breather from the farmer.
function makeCorn() {
  const grp = new THREE.Group();
  const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.62, 8), lambert(0xffca28));
  cob.rotation.x = 0.5;
  grp.add(cob);
  const husk = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 8), lambert(0x7cb342));
  husk.position.y = -0.32;
  husk.rotation.x = Math.PI;
  grp.add(husk);
  grp.position.y = 0.85;
  grp.userData = { kind: 'corn' };
  return grp;
}

const OBSTACLE_FACTORIES = { oven: makeOven, knife: makeKnife, cleaver: makeCleaver, hay: makeHayBale };

// --- The streaming world -----------------------------------------------------

class World {
  constructor(scene) {
    this.scene = scene;
    this.tiles = [];
    this.props = [];
    this.dirtTexture = makeDirtTexture();
    this.tileTexture = makeTileTexture();
    this.zone = 'farm';

    // Ground tiles: a loop of long strips recycled as they pass the camera.
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshLambertMaterial({ map: this.dirtTexture });
      const tile = new THREE.Mesh(new THREE.PlaneGeometry(CONFIG.trackWidth + 7, 16), mat);
      tile.rotation.x = -Math.PI / 2;
      tile.position.set(0, 0, 8 - i * 16);
      scene.add(tile);
      this.tiles.push(tile);
    }

    // Side props on both edges, alternating fences/trees or counters.
    for (let i = 0; i < 9; i++) {
      for (const side of [-1, 1]) {
        const holder = new THREE.Group();
        holder.position.set(6.4 * side, 0, 6 - i * 17);
        scene.add(holder);
        this.props.push({ holder, side, farm: null, kitchen: null });
      }
    }
    // One barn far off to the side for the farmyard skyline.
    this.barn = makeBarn();
    this.barn.position.set(-14, 0, -60);
    scene.add(this.barn);

    // Clouds drifting high over the farm (hidden indoors in the kitchen).
    this.clouds = [];
    for (let i = 0; i < 4; i++) {
      const cloud = makeCloud();
      cloud.position.set(-18 + i * 11, 13 + (i % 2) * 3, -50 - i * 22);
      scene.add(cloud);
      this.clouds.push(cloud);
    }

    this.refreshProps('farm');
  }

  refreshProps(zone) {
    this.zone = zone;
    for (const p of this.props) {
      p.holder.clear();
      let prop;
      if (zone === 'farm') {
        prop = Math.random() > 0.45 ? makeFencePost() : makeTree();
      } else {
        prop = Math.random() > 0.4 ? makeCounter() : makeHangingPans();
      }
      if (p.side > 0) prop.rotation.y = Math.PI;
      p.holder.add(prop);
    }
    const tex = zone === 'farm' ? this.dirtTexture : this.tileTexture;
    for (const tile of this.tiles) {
      tile.material.map = tex;
      tile.material.needsUpdate = true;
    }
    this.barn.visible = zone === 'farm';
    for (const cloud of this.clouds) cloud.visible = zone === 'farm';
    const sky = zone === 'farm' ? CONFIG.colors.skyFarm : CONFIG.colors.skyKitchen;
    const fog = zone === 'farm' ? CONFIG.colors.fogFarm : CONFIG.colors.fogKitchen;
    this.scene.background.setHex(sky);
    this.scene.fog.color.setHex(fog);
  }

  // Streams tiles and props toward the camera and wraps them around.
  update(dt, speed) {
    const dz = speed * dt;
    for (const tile of this.tiles) {
      tile.position.z += dz;
      if (tile.position.z > 24) tile.position.z -= 16 * this.tiles.length;
    }
    for (const p of this.props) {
      p.holder.position.z += dz;
      if (p.holder.position.z > 16) p.holder.position.z -= 17 * 9;
    }
    if (this.barn.visible) {
      this.barn.position.z += dz;
      if (this.barn.position.z > 30) this.barn.position.z = -160;
    }
    for (const cloud of this.clouds) {
      cloud.position.z += dz * 0.4;
      if (cloud.position.z > 20) cloud.position.z = -150;
    }
  }
}
