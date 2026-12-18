import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { THEMES } from '../src/config/themes.js';
import { Experience } from '../src/scene/Experience.js';
import { TreeParticles } from '../src/scene/TreeParticles.js';
import { CAR_KIND, SCARF, YU7 } from '../src/scene/Yu7Particles.js';

test('YU7 occupies the right side, with a 60 degree stance, and disperses into all four quadrants', () => {
  const tree = new TreeParticles(THEMES.classicEmerald);
  try {
    const count = tree.rebuild(.2);
    const { position, aKind, aScatterPos } = tree.geometry.attributes;
    assert.equal(count, position.count + 1);
    assert.equal(position.count, aScatterPos.count);
    const bounds = new THREE.Box3();
    const car = new THREE.Vector3(), dust = new THREE.Vector3();
    const quadrants = [0, 0, 0, 0];
    const unpark = new THREE.Matrix4().makeRotationY(Math.PI / 3);
    let n = 0;
    for (let i = 0; i < position.count; ++i) {
      if (aKind.getX(i) < CAR_KIND.paint) continue;
      n++;
      car.fromBufferAttribute(position, i);
      assert.ok(car.x < -3.72);
      car.x -= YU7.x;
      car.z -= YU7.z;
      bounds.expandByPoint(car.applyMatrix4(unpark));
      dust.fromBufferAttribute(aScatterPos, i);
      assert.ok(Number.isFinite(dust.lengthSq()));
      quadrants[(dust.x > 0 ? 1 : 0) + (dust.z > 0 ? 2 : 0)]++;
    }
    const size = bounds.getSize(new THREE.Vector3());
    assert.ok(n > 15000);
    assert.equal(YU7.height, 3.14 * .8);
    assert.ok(Math.abs(size.y - YU7.height) < .04);
    assert.ok(size.z > 7.8 && size.z < 8.05 && size.x < 4);
    assert.ok(quadrants.every(q => q / n > .21));
    tree.update(.016, 5, 520, 1);
    tree.setTreeVisible(true);
    assert.equal(tree.carMask.visible, false);
    tree.update(.016, 7, 520, 0);
    tree.setTreeVisible(true);
    assert.equal(tree.carMask.visible, true);
    tree.setTreeVisible(false);
    assert.equal(tree.carMask.visible, false);
    assert.equal(tree.geometry.attributes.position, position);
  } finally {
    tree.dispose();
  }
});

test('red wool hangs below the left mirror, brake calipers are neutral and the paint has tree sparkles', () => {
  const tree = new TreeParticles(THEMES.classicEmerald);
  try {
    tree.rebuild(.12);
    const { position, aKind, aColorSpec } = tree.geometry.attributes;
    const pos = new THREE.Vector3();
    const unpark = new THREE.Matrix4().makeRotationY(YU7.heading);
    const wool = new THREE.Box3(), brakes = new Set();
    const kinds = new Set();
    for (let i = 0; i < position.count; ++i) {
      const kind = aKind.getX(i);
      if (kind < CAR_KIND.paint) continue;
      kinds.add(kind);
      pos.fromBufferAttribute(position, i);
      pos.x -= YU7.x;
      pos.z -= YU7.z;
      pos.y -= .04;
      pos.applyMatrix4(unpark).multiplyScalar(1.6 / YU7.height);
      const r = aColorSpec.getX(i), g = aColorSpec.getY(i);
      if (kind === CAR_KIND.scarf || kind === CAR_KIND.shortScarf) {
        wool.expandByPoint(pos);
        assert.ok(r > 10 * g);
      }
      const radius = Math.hypot(Math.abs(pos.z) - 1.5, pos.y - .39);
      if (radius < .28 && Math.abs(pos.x) > .97) {
        assert.ok(r < g * 1.3, 'wheel area must not contain red particles');
        if (Math.abs(Math.abs(pos.x) - .995) < .0001 && r < g) {
          brakes.add(Math.sign(pos.x) + ',' + Math.sign(pos.z));
        }
      }
    }
    assert.equal(brakes.size, 4);
    assert.ok(kinds.has(CAR_KIND.scarf) && kinds.has(CAR_KIND.shortScarf));
    assert.ok(kinds.has(CAR_KIND.star) && kinds.has(CAR_KIND.pearl));
    assert.ok(!wool.isEmpty() && wool.min.y < .64 && wool.max.y < 1.157 - .073);
    const pin = new THREE.Vector3(...SCARF.pin).sub(new THREE.Vector3(YU7.x, .04, YU7.z))
      .applyMatrix4(unpark).multiplyScalar(1.6 / YU7.height);
    assert.ok(wool.max.x < -.94 && wool.min.z > pin.z - .25 && wool.max.z < pin.z + .32);
    assert.ok(Math.abs(wool.max.y - pin.y) < .01 && wool.min.z < pin.z && wool.max.z > pin.z);
  } finally {
    tree.dispose();
  }
});

test('both headlights have crossbars, both plates are blank and the rear lights stay open at the top', () => {
  const tree = new TreeParticles(THEMES.classicEmerald);
  try {
    tree.rebuild(.12);
    const { position, aKind, aColorSpec } = tree.geometry.attributes;
    const point = new THREE.Vector3();
    const origin = new THREE.Vector3(YU7.x, .04, YU7.z);
    const unpark = new THREE.Matrix4().makeRotationY(YU7.heading);
    const inner = new Set(), outer = new Set(), rear = new Set();
    const upperArm = new Set(), lowerArm = new Set();
    let bottom = false;
    for (let i = 0; i < position.count; ++i) {
      if (aKind.getX(i) !== CAR_KIND.trim) continue;
      point.fromBufferAttribute(position, i).sub(origin).applyMatrix4(unpark).multiplyScalar(1.6 / YU7.height);
      const side = Math.sign(point.x), w = Math.abs(point.x);
      const plateDepth = point.z < 0 ? 2.525 + YU7.noseExtension : 2.525;
      if (Math.abs(Math.abs(point.z) - plateDepth) < .0001 && w < .295) {
        assert.ok(Math.abs(point.y - (point.z < 0 ? .422 : .545)) > .09, 'plates must be blank');
      }
      const r = aColorSpec.getX(i), g = aColorSpec.getY(i), b = aColorSpec.getZ(i);
      if (point.z < -2 && b > 1.6 * r && b < 1.8 * r) {
        if (w < .415 && point.y < .655 && point.z < -2.49) inner.add(side);
        if (w > .8 && point.y > .71) outer.add(side);
        if (w > .70 && w < .79 && point.y > .753) upperArm.add(side);
        if (w > .66 && w < .74 && point.y < .65) lowerArm.add(side);
      }
      if (point.z > 2 && r > 10 * g) {
        if (w < .62) assert.ok(point.y < .85, 'tail lamp must stay open above the badge');
        if (w < .035 && point.y > .79) bottom = true;
        if (w > .7 && point.y > .97) rear.add(side);
      }
    }
    assert.equal(inner.size, 2);
    assert.equal(outer.size, 2);
    assert.equal(upperArm.size, 2);
    assert.equal(lowerArm.size, 2);
    assert.ok(bottom && rear.size === 2);
  } finally {
    tree.dispose();
  }
});

test('actual orbit speed drives scarf lag, reversal and settling, independently of zoom', () => {
  const treeParticles = new TreeParticles(THEMES.classicEmerald);
  const exp = Object.assign(Object.create(Experience.prototype), {
    treeParticles, yaw: 0, targetYaw: 0, pitch: .085, targetPitch: .085,
    distance: 10, targetDistance: 20, introProgress: 1,
  });
  const bend = treeParticles.uniforms.u_scarfMotion.value;
  function rotate(speed, frames, fps = 60) {
    for (let i = 0; i < frames; i++) {
      exp.targetYaw += speed / fps;
      exp._advanceCamera(1 / fps);
    }
  }
  try {
    exp._advanceCamera(0);
    rotate(0, 10);
    assert.equal(bend.length(), 0);
    rotate(.08, 60);
    const slow = bend.clone();
    assert.ok(slow.x < 0 && slow.z > 0);
    rotate(1.8, 24);
    assert.ok(bend.x < slow.x * 5 && bend.z > slow.z * 3);
    rotate(-1.8, 12);
    assert.ok(bend.x > bend.y, 'the fringe reverses after the upper part');
    rotate(-1.8, 30);
    assert.ok(bend.y > .5);
    exp.targetYaw = exp.yaw;
    rotate(0, 5);
    assert.ok(bend.y > bend.x && bend.x > 0, 'cloth should keep moving after the orbit stops');
    rotate(0, 60, 30);
    assert.ok(bend.length() < .005);
    exp.targetPitch += .4;
    rotate(0, 6);
    assert.ok(bend.z > .2 && bend.x < 0);
  } finally {
    treeParticles.dispose();
  }
});

test('camera keeps both subjects in frame through a full orbit and recenters the nebula', () => {
  const treeParticles = new TreeParticles(THEMES.pinkGold);
  try {
    treeParticles.rebuild(.12);
    const camera = new THREE.PerspectiveCamera(47, 1, .1, 180);
    const exp = Object.assign(Object.create(Experience.prototype), {
      treeParticles, camera, mobile: true, pitch: .085, scatterFactor: 0,
    });
    const vertex = new THREE.Vector3();
    const shell = treeParticles.carMask.geometry.attributes.position;
    for (const aspect of [.46, .8, 1.05, 1.78]) {
      exp._isPortraitPhone = () => aspect < 1;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      exp.distance = exp._defaultDistance();
      for (let i = 0; i < 36; i++) {
        exp.yaw = i * Math.PI / 18 - Math.PI / 2;
        exp._updateCamera();
        camera.updateMatrixWorld();
        const crown = vertex.set(0, 9.93, 0).project(camera);
        assert.ok(Math.abs(crown.x) < 1 && Math.abs(crown.y) < 1);
        if (!i) assert.ok(crown.x < 0);
        for (let j = 0; j < shell.count; j += 13) {
          vertex.fromBufferAttribute(shell, j).project(camera);
          assert.ok(Math.abs(vertex.x) < 1 && Math.abs(vertex.y) < 1);
        }
      }
    }
    exp.scatterFactor = 1;
    exp._updateCamera();
    camera.updateMatrixWorld();
    assert.ok(Math.abs(vertex.set(0, 4.25, 0).project(camera).x) < 1e-6);
  } finally {
    treeParticles.dispose();
  }
});

