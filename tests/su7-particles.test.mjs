import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { THEMES } from '../src/config/themes.js';
import { Experience } from '../src/scene/Experience.js';
import { TreeParticles } from '../src/scene/TreeParticles.js';
import { CAR_KIND, SCARF, SU7 } from '../src/scene/Su7Particles.js';

test('SU7 occupies the right side, with a 60 degree stance, and disperses into all four quadrants', () => {
  const tree = new TreeParticles(THEMES.classicEmerald);
  try {
    const count = tree.rebuild(.2);
    const { position, aKind, aScatterPos } = tree.geometry.attributes;
    assert.equal(count, position.count + 1);
    assert.equal(position.count, aScatterPos.count);
    const bounds = new THREE.Box3();
    const car = new THREE.Vector3(), dust = new THREE.Vector3();
    const quadrants = [0, 0, 0, 0];
    const unpark = new THREE.Matrix4().makeRotationY(SU7.heading);
    let n = 0;
    for (let i = 0; i < position.count; ++i) {
      if (aKind.getX(i) < CAR_KIND.paint) continue;
      n++;
      car.fromBufferAttribute(position, i);
      assert.ok(car.x < -5.8);
      car.x -= SU7.x;
      car.z -= SU7.z;
      bounds.expandByPoint(car.applyMatrix4(unpark));
      dust.fromBufferAttribute(aScatterPos, i);
      assert.ok(Number.isFinite(dust.lengthSq()));
      quadrants[(dust.x > 0 ? 1 : 0) + (dust.z > 0 ? 2 : 0)]++;
    }
    const size = bounds.getSize(new THREE.Vector3());
    assert.ok(n > 30000);
    assert.equal(SU7.heading, Math.PI / 3);
    assert.ok(Math.abs(SU7.length - 4.997) < 1e-9 && Math.abs(SU7.modelHeight - 1.455) < 1e-9);
    assert.ok(Math.abs(size.y - SU7.height) < .12);
    assert.ok(size.z > 7.8 && size.z < 8.2 && size.x < 3.95);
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

test('bay-blue paint, a red wool scarf under the left mirror and red Brembo calipers mark the SU7', () => {
  const tree = new TreeParticles(THEMES.classicEmerald);
  try {
    tree.rebuild(.25);
    const { position, aKind, aColorSpec } = tree.geometry.attributes;
    const pos = new THREE.Vector3();
    const unpark = new THREE.Matrix4().makeRotationY(SU7.heading);
    const unit = SU7.modelHeight / SU7.height;
    const wool = new THREE.Box3(), brakes = new Set();
    const kinds = new Set();
    let paint = 0, redWool = 0, cream = 0;
    for (let i = 0; i < position.count; ++i) {
      const kind = aKind.getX(i);
      if (kind < CAR_KIND.paint) continue;
      kinds.add(kind);
      pos.fromBufferAttribute(position, i);
      pos.x -= SU7.x;
      pos.z -= SU7.z;
      pos.y -= .04;
      pos.applyMatrix4(unpark).multiplyScalar(unit);
      const r = aColorSpec.getX(i), g = aColorSpec.getY(i), b = aColorSpec.getZ(i);
      if (kind === CAR_KIND.paint) {
        paint++;
        assert.ok(b > g && g > r, 'bay-blue paint must be cool-tinted');
      }
      if (kind === CAR_KIND.scarf || kind === CAR_KIND.shortScarf) {
        wool.expandByPoint(pos);
        if (g > r * .4) cream++;
        else { redWool++; assert.ok(r > 3 * g, 'wool base must be red'); }
      }
      const radius = Math.hypot(Math.abs(pos.z) - 1.5, pos.y - .365);
      if (radius < .28 && Math.abs(pos.x) > .95 && r > g * 4) {
        if (radius > .10 && radius < .25 && Math.abs(Math.abs(pos.x) - .958) < .002) {
          brakes.add(Math.sign(pos.x) + ',' + Math.sign(pos.z));
        }
      }
    }
    assert.ok(paint > 15000);
    assert.equal(brakes.size, 4, 'one red caliper behind each wheel');
    assert.ok(kinds.has(CAR_KIND.scarf) && kinds.has(CAR_KIND.shortScarf));
    assert.ok(kinds.has(CAR_KIND.star) && kinds.has(CAR_KIND.pearl));
    assert.ok(redWool > 150 && cream > 20, 'red knit with cream bands');
    const pin = new THREE.Vector3(...SCARF.pin).sub(new THREE.Vector3(SU7.x, .04, SU7.z))
      .applyMatrix4(unpark).multiplyScalar(unit);
    assert.ok(!wool.isEmpty() && wool.min.y < .56 && Math.abs(wool.max.y - pin.y) < .01);
    assert.ok(wool.max.x < -1.0, 'scarf hangs outside the left door');
    assert.ok(wool.min.z < pin.z - .10 && wool.max.z < pin.z + .35);
    assert.ok(wool.min.z < pin.z && wool.max.z > pin.z);
  } finally {
    tree.dispose();
  }
});

test('LED blades mark both headlights, blank plates hide the body behind them, and the twin-lobe halo stays below the badges', () => {
  const tree = new TreeParticles(THEMES.classicEmerald);
  try {
    tree.rebuild(.25);
    const { position, aKind, aColorSpec } = tree.geometry.attributes;
    const point = new THREE.Vector3();
    const origin = new THREE.Vector3(SU7.x, .04, SU7.z);
    const unpark = new THREE.Matrix4().makeRotationY(SU7.heading);
    const unit = SU7.modelHeight / SU7.height;
    const ss = THREE.MathUtils.smoothstep;
    const half = SU7.length / 2;
    const ledSides = new Set(), tailSides = new Set();
    let ledMinH = Infinity, ledMaxH = -Infinity, ledMinW = Infinity, ledMaxW = -Infinity;
    let tailMinH = Infinity, tailMaxH = -Infinity, tailMid = false, tailWide = false, highTail = 0;
    let frontBehind = 0, rearBehind = 0, xiaomi = 0, su7 = 0;
    let xiaomiMinX = Infinity, xiaomiMaxX = -Infinity, su7MinX = Infinity, su7MaxX = -Infinity;
    for (let i = 0; i < position.count; ++i) {
      const kind = aKind.getX(i);
      if (kind < CAR_KIND.paint) continue;
      point.fromBufferAttribute(position, i).sub(origin).applyMatrix4(unpark).multiplyScalar(unit);
      const x = point.x, y = point.y, z = point.z, w = Math.abs(x);
      const r = aColorSpec.getX(i), g = aColorSpec.getY(i), b = aColorSpec.getZ(i);
      if (kind === CAR_KIND.trim && z < -2.28 && y > .5 && b > 1.3 * r && g > 1.05 * r) {
        ledSides.add(Math.sign(x));
        ledMinH = Math.min(ledMinH, y); ledMaxH = Math.max(ledMaxH, y);
        ledMinW = Math.min(ledMinW, w); ledMaxW = Math.max(ledMaxW, w);
      }
      if (kind === CAR_KIND.trim && z > 2.1 && r > 1 && r > 4 * g) {
        tailSides.add(Math.sign(x));
        tailMinH = Math.min(tailMinH, y); tailMaxH = Math.max(tailMaxH, y);
        if (w < .08) tailMid = true;
        if (w > .75) tailWide = true;
        if (y > .94) highTail++;
      }
      if (z < -2.45 && w < .24 && y > .415 && y < .552) {
        assert.ok(z > -2.512, 'front plate must be blank');
        frontBehind++;
      }
      if (z > 2.36 && w < .245 && y > .515 && y < .645) {
        const plate = half - .085 * ss(y, .60, 1.02) - .045 * ss(.60 - y, 0, .30) - .016;
        assert.ok(z > plate, 'rear plate must be blank');
        rearBehind++;
      }
      // 5x7 点阵字标：XIAOMI 居中，SU7 位于尾门右下（局部 x 为负）。
      if (kind === CAR_KIND.trim && z > 2.30 && y > .955 && y < 1.01 && w < .42) {
        xiaomi++;
        xiaomiMinX = Math.min(xiaomiMinX, x); xiaomiMaxX = Math.max(xiaomiMaxX, x);
      }
      if (kind === CAR_KIND.trim && z > 2.25 && y > .66 && y < .74 && w < .5) {
        su7++;
        su7MinX = Math.min(su7MinX, x); su7MaxX = Math.max(su7MaxX, x);
      }
    }
    assert.equal(ledSides.size, 2);
    assert.ok(ledMinH > .54 && ledMaxH < .67 && ledMinW > .2 && ledMaxW < .8);
    assert.equal(tailSides.size, 2);
    assert.ok(tailMinH > .77 && tailMaxH < .93 && tailMid && tailWide);
    assert.equal(highTail, 0, 'badge zone stays clear above the halo');
    assert.ok(frontBehind > 100 && rearBehind > 50);
    assert.ok(xiaomi > 40 && xiaomiMinX < -.1 && xiaomiMaxX > .1);
    assert.ok(su7 > 10 && su7MaxX < -.3, 'SU7 lettering sits toward the lower right');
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

