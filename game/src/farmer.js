// Gobble Run — the farmer: a big-booted chaser built from primitives,
// apron, hat and all, arms pumping and reaching for the turkey.
'use strict';

// Builds the farmer as a THREE.Group with its origin on the ground.
// He faces -Z, after the turkey. Returns the parts the animator moves.
function buildFarmer() {
  const group = new THREE.Group();
  const denim = new THREE.MeshLambertMaterial({ color: 0x2b4c7e });
  const shirt = new THREE.MeshLambertMaterial({ color: 0xc0392b });
  const skin = new THREE.MeshLambertMaterial({ color: 0xe8b08a });
  const apronMat = new THREE.MeshLambertMaterial({ color: 0xf5f0e6 });

  // Legs in overalls, mid-stride.
  const legs = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.05, 0.4), denim);
    leg.position.set(0, -0.52, 0);
    pivot.add(leg);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.62), new THREE.MeshLambertMaterial({ color: 0x3b2412 }));
    boot.position.set(0, -1.05, -0.1);
    pivot.add(boot);
    pivot.position.set(0.32 * side, 1.12, 0);
    group.add(pivot);
    legs.push(pivot);
  }

  // Torso: checked-shirt red with a big white apron over it.
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.62), shirt);
  torso.position.set(0, 1.72, 0);
  group.add(torso);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.95, 0.08), apronMat);
  apron.position.set(0, 1.66, -0.34);
  group.add(apron);

  // Arms: pumping as he runs, front arm reaching out to grab.
  const arms = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.95, 0.26), shirt);
    arm.position.set(0, -0.42, 0);
    pivot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), skin);
    hand.position.set(0, -0.9, 0);
    pivot.add(hand);
    pivot.position.set(0.72 * side, 2.2, 0);
    group.add(pivot);
    arms.push(pivot);
  }

  // Head with a straw hat and a very determined moustache.
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), skin);
  head.position.set(0, 2.62, 0);
  group.add(head);
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 14), new THREE.MeshLambertMaterial({ color: 0xe3c565 }));
  hatBrim.position.set(0, 2.82, 0);
  group.add(hatBrim);
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.3, 12), new THREE.MeshLambertMaterial({ color: 0xe3c565 }));
  hatTop.position.set(0, 2.98, 0);
  group.add(hatTop);
  const stache = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.08), new THREE.MeshLambertMaterial({ color: 0x4a2f1b }));
  stache.position.set(0, 2.5, -0.33);
  group.add(stache);

  // The carving fork in his raised hand: two prongs of doom.
  const fork = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), new THREE.MeshLambertMaterial({ color: 0x6b4423 }));
  fork.add(handle);
  for (const side of [-1, 1]) {
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.005, 0.34, 5), new THREE.MeshLambertMaterial({ color: 0xd7dde3 }));
    prong.position.set(0.06 * side, 0.4, 0);
    fork.add(prong);
  }
  fork.position.set(0, -0.95, -0.15);
  fork.rotation.x = 0.7;
  arms[0].add(fork);

  group.scale.setScalar(1.0);
  return { group, legs, arms };
}

// Poses the farmer for one frame: legs stride, arms pump, and the whole
// body leans further forward the faster the chase is going.
function animateFarmer(farmer, time, speedRatio) {
  const stride = time * (8 + speedRatio * 4);
  farmer.legs[0].rotation.x = Math.sin(stride) * 0.8;
  farmer.legs[1].rotation.x = -Math.sin(stride) * 0.8;
  farmer.arms[0].rotation.x = -0.9 - Math.sin(stride) * 0.35; // fork arm stays raised
  farmer.arms[1].rotation.x = Math.sin(stride) * 0.7 - 0.2;
  farmer.group.rotation.x = 0.1 + speedRatio * 0.08;
  farmer.group.position.y = Math.abs(Math.sin(stride)) * 0.07;
}
