// Gobble Run — the turkey: a plump bird built from three.js primitives,
// with a fan tail, flapping wings and running legs, all animated in code.
'use strict';

function makeMaterial(color) {
  return new THREE.MeshLambertMaterial({ color });
}

// Builds the turkey as a THREE.Group whose origin sits on the ground under
// the body. Returns the group plus the parts the animator needs to move.
// The bird faces -Z (its direction of travel).
function buildTurkey() {
  const group = new THREE.Group();
  const bodyMat = makeMaterial(0x9c6b30);   // warm brown plumage
  const darkMat = makeMaterial(0x5d3a17);
  const creamMat = makeMaterial(0xf3e5cf);

  // Body: a plump, slightly tilted ellipsoid.
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 16), bodyMat);
  body.scale.set(1, 0.92, 1.25);
  body.position.set(0, 0.78, 0.05);
  body.rotation.x = -0.18;
  group.add(body);

  // Breast: a cream patch at the front.
  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 12), creamMat);
  breast.scale.set(0.85, 0.95, 0.7);
  breast.position.set(0, 0.72, -0.42);
  group.add(breast);

  // Head on a short neck, held high and looking for the exit.
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.5, 10), bodyMat);
  neck.position.set(0, 1.28, -0.52);
  neck.rotation.x = 0.35;
  group.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), makeMaterial(0xb08968));
  head.position.set(0, 1.56, -0.62);
  group.add(head);

  // Beak: an orange cone pointing forward.
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 10), makeMaterial(0xf59e0b));
  beak.rotation.x = -Math.PI / 2;
  beak.position.set(0, 1.54, -0.92);
  group.add(beak);

  // Wattle: the red dangly bit, swinging as he runs.
  const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), makeMaterial(0xd62828));
  wattle.scale.set(0.7, 1.5, 0.7);
  wattle.position.set(0, 1.38, -0.78);
  group.add(wattle);

  // Eyes: two determined dots.
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), makeMaterial(0x1a1a1a));
    eye.position.set(0.16 * side, 1.64, -0.8);
    group.add(eye);
  }

  // Tail fan: five flattened feathers spread behind.
  const tail = new THREE.Group();
  const featherColors = [0x5d3a17, 0x8a5a2b, 0xd9a441, 0x8a5a2b, 0x5d3a17];
  featherColors.forEach((c, i) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.21, 1.3, 6), makeMaterial(c));
    const angle = (i - 2) * 0.42;
    f.position.set(Math.sin(angle) * 0.55, 0.55, Math.cos(angle) * 0.12);
    f.rotation.z = -angle;
    f.rotation.x = 0.55;
    tail.add(f);
  });
  tail.position.set(0, 0.78, 0.6);
  group.add(tail);

  // Wings on both sides, ready to flap.
  const wings = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.7), darkMat);
    wing.position.set(0.3 * side, 0, 0);
    pivot.add(wing);
    pivot.position.set(0.5 * side, 1.0, 0.02);
    group.add(pivot);
    wings.push(pivot);
  }

  // Legs: thin orange sticks with feet, swinging in a run cycle.
  const legs = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.55, 6), makeMaterial(0xf59e0b));
    leg.position.set(0, -0.27, 0);
    pivot.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.3), makeMaterial(0xf59e0b));
    foot.position.set(0, -0.55, -0.06);
    pivot.add(foot);
    pivot.position.set(0.24 * side, 0.52, 0.05);
    group.add(pivot);
    legs.push(pivot);
  }

  return { group, wings, legs, tail, head, wattle };
}

// Poses the turkey for one frame. state carries the run cycle phase, the
// vertical jump offset, whether it is ducking, and a panic level 0..1 that
// makes the wings flap harder as the farmer closes in.
function animateTurkey(turkey, state, time) {
  const runPhase = time * (11 + state.panic * 5);
  const bob = Math.abs(Math.sin(runPhase)) * 0.09;

  turkey.group.position.y = state.jumpHeight + bob * (state.jumpHeight > 0 ? 0.3 : 1);
  turkey.group.rotation.z = state.lean * 0.16;
  turkey.group.rotation.x = state.ducking ? 0.42 : -0.04;

  const bodyScaleY = state.ducking ? 0.68 : 1;
  turkey.group.scale.set(1, bodyScaleY, 1);

  // Legs scissor in opposite phases; tucked up while airborne.
  const legSwing = state.jumpHeight > 0.05 ? 0.5 : Math.sin(runPhase) * 0.85;
  turkey.legs[0].rotation.x = legSwing;
  turkey.legs[1].rotation.x = -legSwing;

  // Wings flap slowly at ease, frantically when the farmer is close.
  const flap = Math.sin(time * (6 + state.panic * 14)) * (0.25 + state.panic * 0.55);
  turkey.wings[0].rotation.z = 0.25 + flap;
  turkey.wings[1].rotation.z = -0.25 - flap;

  // Tail bobs, wattle swings, head darts side to side looking for danger.
  turkey.tail.rotation.x = 0.15 + Math.sin(runPhase * 0.5) * 0.08;
  turkey.wattle.rotation.x = Math.sin(runPhase) * 0.5;
  turkey.head.position.x = Math.sin(time * 2.3) * 0.03;
}
