import * as THREE from 'three';

// 局部坐标以米为单位，s 从车头指向车尾，w 指向近侧车门。
// 开场从 -Z 看向原点，屏幕右侧是世界坐标 -X。
export const YU7 = {
  x: -9.73, z: .54,
  heading: Math.PI / 3,
  height: 3.14 * .8,
  wheelbase: 3,
  length: 4.999,
  width: 1.996,
  cabinSetback: .255,
  noseExtension: .065,
};

const TAU = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;
const half = YU7.length / 2;
const axles = [-1.5, YU7.wheelbase - 1.5];
const scale = YU7.height / 1.6;
const sin = Math.sin(YU7.heading), cos = Math.cos(YU7.heading);
function world([s, h, w]) {
  // 只延伸前轮以外的鼻端，保持轮胎圆度、轴距与车尾不变。
  s -= YU7.noseExtension * THREE.MathUtils.smoothstep(-s, 1.98, half);
  return [YU7.x - scale * (s * sin + w * cos), 0.04 + scale * h,
    YU7.z + scale * (s * cos - w * sin)];
}

// 纵向样条控制点。宽度、机盖中心、翼子板肩线分别插值。
const stations = [
  [-half, .897, .661, .81], [-2.41, .939, .728, .859], [-2.12, .975, .854, .988],
  [-1.62, YU7.width/2, .948, 1.064], [-1.15, .988, 1.002, 1.094], [-.78, .968, 1.049, 1.083],
  [-.08, .953, 1.056, 1.075], [.62, .963, 1.084, 1.105], [1.42, .998, 1.147, 1.165],
  [1.92, .99, 1.155, 1.176], [2.22, .967, 1.152, 1.165], [half, .91, 1.077, 1.032],
];

function section(s, field) {
  let i = 1;
  while (i < stations.length - 1 && stations[i][0] < s) i++;
  const a = stations[Math.max(0, i - 2)], b = stations[i - 1];
  const c = stations[i], d = stations[Math.min(i + 1, stations.length - 1)];
  const ds = c[0] - b[0], t = (s - b[0]) / ds;
  const left = (c[field] - a[field]) * ds / (c[0] - a[0]);
  const right = (d[field] - b[field]) * ds / (d[0] - b[0]);
  return mix(b[field], c[field], t * t * (3 - 2 * t)) + t * (1 - t) * ((1 - t) * left - t * right);
}

// 包围向两侧收圆，前后盖、灯、侧板共用同一轮廓。
function longitudinal(s, w, h = .52) {
  const end = Math.max(0, (Math.abs(s) - 1.66) / (half - 1.66));
  const rounding = (s < 0 ? .44 : -.27) * Math.abs(w) ** 3;
  const lip = s < 0 ? .48 * (h - .53) ** 2 : -.68 * (h - .81) ** 2;
  // 灯腔与机盖最外侧的曲面一起前探，保留中间保险杠和牌照的位置。
  const brow = s < 0 ? .073 * Math.exp(-(((Math.abs(w) - .61) / .265) ** 2)
    - ((h - .693) / .137) ** 2) : 0;
  return s + (rounding + lip - brow) * end * end;
}
const lampStart = .414;
const lampSpan = .582;
const frontSeam = t => .635 + .105 * THREE.MathUtils.smoothstep(Math.abs(t), .39, 1.12);
const lensShape = u => (1 - THREE.MathUtils.smoothstep(u, .894, 1)) ** .34;
const lampBrow = u => .092 * (1 - (1 - u) ** 2.3) * lensShape(u);
const lampBowl = u => .093 * (1 - (1 - u) ** 3.5) * lensShape(u);
function deck(s, t) {
  const w = section(s, 1) * t, v = Math.abs(t);
  const h = mix(section(s, 2), section(s, 3), v ** 2.7)
    + .018 * Math.sin(v * Math.PI) - .052 * v ** 16
    + .039 * Math.exp(-(((v - .77) * 9) ** 2)) * (1 - THREE.MathUtils.smoothstep(s, -1.8, -.82));
  const y = mix(frontSeam(t), h, THREE.MathUtils.smoothstep(s, -half, -2.372));
  return [longitudinal(s, w, y), y, w];
}
function flank(s, h, side, offset = 0) {
  const top = section(s, 3) - .052;
  const wheel = Math.hypot(Math.abs(s) - 1.5, h - .39);
  const tuck = .135 * THREE.MathUtils.smoothstep(.47 - wheel, 0, .061);
  const scallop = .047 * Math.exp(-(((s + .31) * 1.5) ** 2) - ((h - .485) * 4.1) ** 2);
  const w = section(s, 1) - tuck - scallop - .052 * Math.max(0, 1 - h / .49)
    - .024 * Math.sin(Math.PI * (top - h) / (top - .17)) + offset;
  return [longitudinal(s, w, h), h, side * w];
}

const metal = [1.0, .90, .77], chrome = [1, .97, .92], glass = [.31, .52, .74];
const led = [.75, .96, 1.25], tail = [1.7, .058, .022], brake = [.32, .34, .37];
const wool = [1.8, .018, .032];
export const CAR_KIND = { paint: 15, trim: 16, scarf: 17, pearl: 18, star: 19, shortScarf: 20 };

const mirrorBase = -.512 + YU7.cabinSetback;
const knot = [mirrorBase, 1.034, 1.047];
export const SCARF = {
  pin: world(knot),
  long: .417,
  short: .282,
};

// 两级阻尼弹簧。x 是结下方的偏角，y 是稍晚跟上的下摆偏角，z 控制布面起伏。
export class ScarfMotion {
  bend = new THREE.Vector3();
  upperSpeed = 0;
  lowerSpeed = 0;

  update(dt, yawStep, pitchStep) {
    if (dt <= 0) return;
    const bend = this.bend;
    const target = -.76 * Math.tanh((yawStep + .38 * pitchStep) * 1.12 / dt);
    const strength = Math.tanh(2.4 * Math.hypot(yawStep, pitchStep) / dt);
    bend.z += (strength - bend.z) * (1 - Math.exp(-dt * (strength > bend.z ? 10 : 3.6)));
    // 低帧率下也按小步长积分，避免回弹发散。
    const steps = Math.ceil(dt * 120), h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.upperSpeed += ((target - bend.x) * 128 - 13 * this.upperSpeed) * h;
      bend.x += this.upperSpeed * h;
      this.lowerSpeed += ((bend.x - bend.y) * 91 - 8.5 * this.lowerSpeed) * h;
      bend.y += this.lowerSpeed * h;
    }
  }
}

// 用同一组参数曲面生成发光采样点和仅写深度的薄壳，避免透过车身看见远侧车轮。
export function sampleYu7(quality, rng, emit) {
  const vertices = [], indices = [];
  const density = .77 * (quality / .30) ** .74;
  const spacing = Math.sqrt(density);
  const point = (p, color, light, size, kind = CAR_KIND.trim) => {
    const k = light * rng.between(.48, 1.48);
    emit(world(p), color[0] * k, color[1] * k, color[2] * k, size * rng.between(.77, 1.24), kind);
  };
  function patch(surface, nu, nv, count, style) {
    const base = vertices.length / 3;
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        vertices.push(...world(surface(i / nu, j / nv)));
        if (!j || !i) continue;
        const k = base + j * (nu + 1) + i;
        indices.push(k - nu - 2, k - 1, k, k - nu - 2, k, k - nu - 1);
      }
    }
    for (let i = 0; i < Math.round(count * density); i++) {
      const u = rng.rand(), v = rng.rand(), p = surface(u, v);
      const [color, light, size = .073] = style(u, v, p);
      if (light <= 0) continue;
      if (color !== metal) {
        point(p, color, light, size);
        continue;
      }
      // 车漆复用树身的细小光点，沿肩线和隆起的翼子板点缀少量珠光、十字星芒。
      const highlight = light > .67 ? rng.rand() : 1;
      if (highlight < .0013) point(p, chrome, 1.3, rng.between(.31,.46), CAR_KIND.star);
      else if (highlight < .0063) point(p, metal, 1.5, rng.between(.145,.257), CAR_KIND.pearl);
      else point(p, metal, light, rng.between(.045,.099), CAR_KIND.paint);
    }
  }

  function trace(curve, count, color = chrome, gain = 1.4, size = .072) {
    const n = Math.ceil(count * spacing);
    for (let i = 0; i < n; i++) {
      const p = curve((i + rng.rand()) / n);
      point(p, color, gain, size);
    }
  }
  function line(coords, count, ...style) {
    const path = new THREE.CatmullRomCurve3(coords.map(p => new THREE.Vector3(...p)));
    trace(t => path.getPointAt(t).toArray(), count, ...style);
  }

  // 长前舱和起伏的双肩。机盖外侧给水滴灯预留暗底。
  const hood = (u, v) => deck(mix(-half, half, u), 2 * v - 1);
  patch(hood, 92, 32, 14900, (u, v, [s, ,w]) => {
    const f = Math.abs(w);
    const lampU = (Math.abs(2*v-1) - lampStart) / lampSpan;
    if (lampU > 0 && lampU <= 1 && u * YU7.length < lampBrow(lampU)) return [glass, .025];
    if (s < -2.28 && s > -2.436 && f < .075) return [glass, .025];
    const ridge = Math.exp(-(((f - .72) * 13) ** 2));
    return [metal, .59 + .61 * ridge + .23 * Math.cos(v * 15)];
  });

  // 风挡和 A 柱后移，位移沿车顶逐渐归零，后窗与尾翼保持原位。
  const cabinShift = u => YU7.cabinSetback * (1 - THREE.MathUtils.smoothstep(u, 0, .68));
  const roof = (u, t) => {
    const s = mix(-.89, 2.29, u) + cabinShift(u), v = Math.abs(t);
    const front = Math.max(0, 1 - u / .396);
    const rear = Math.max(0, (u - .51) / .49);
    const h = 1.596 - .542 * front ** 1.57 - .452 * rear ** 1.94
      - .043 * ((u - .45) ** 2) - (.025 + .042 * (1 - front - rear)) * v ** 5;
    const w = (.731 + .128 * front + .091 * rear) * t;
    return [s + .225 * v ** 2 * (front - .67 * rear), h, w];
  };
  patch((u, v) => roof(u, 2 * v - 1), 54, 20, 6900, (u, v) => {
    if (v < .048 || v > .952) return [metal, 1.34];
    const reflection = Math.exp(-(((v + .78 * u - .75) * 7) ** 2));
    return [glass, .105 + .24 * reflection + .20 * Math.abs(2 * v - 1) ** 5];
  });
  for (const u of [0, .305, .69, 1]) trace(t => roof(u, 2 * t - 1), 100, chrome, u === 0 ? .94 : .48);

  // 车顶激光雷达。
  const lidar = (u, v) => [-.008 + cabinShift(.28) + .115 * Math.cos(u * TAU) * Math.sin(v * Math.PI / 2),
    1.532 + .076 * Math.cos(v * Math.PI / 2), .15 * Math.sin(u * TAU) * Math.sin(v * Math.PI / 2)];
  patch(lidar, 20, 6, 140, () => [glass, .24]);
  trace(t => lidar(t, .58), 54, chrome, 1.41);

  for (const side of [-1, 1]) {
    // 侧窗、A/C 柱、车门折面与轮拱。
    const windowAt = (u, t) => {
      const [s, y, w] = roof(u, side);
      const b = deck(s, .92 * side);
      return [s, mix(y, b[1], t), mix(w, b[2], t) + .017 * side * Math.sin(t * Math.PI)];
    };
    const quarterWindow = t => .74 + .10 * Math.sqrt(t) + .032 * t - .028 * t ** 9;
    patch(windowAt, 56, 7, 2250, (u, t) => {
      if (u < .046 || u > quarterWindow(t)) return [metal, .92];
      if (Math.abs(u - .406 + .028 * t) < .019) return [chrome, .025];
      return [glass, .13 + .15 * Math.sin(u * 17 + t * 2) ** 10];
    });
    trace(t => roof(t, side), 233, chrome, 1.76, .082);
    trace(t => windowAt(quarterWindow(1) * t, 1), 185, chrome, 1.08);
    trace(t => windowAt(quarterWindow(t), t), 38, chrome, 1.21);
    trace(t => windowAt(.39 - .028 * t, t), 29, chrome, .37);
    trace(t => windowAt(.42 - .028 * t, t), 29, chrome, .39);

    const panel = (u, v) => {
      const s = mix(-half, half, u);
      return flank(s, mix(.17, section(s, 3) - .052, v), side);
    };
    patch(panel, 112, 27, 7800, (u, v, [s, h]) => {
      const radius = Math.hypot(Math.abs(s) - 1.5, h - .39);
      if (radius < .442) return [metal, 0];
      if (radius < .48 || v < .104) return [glass, .14];
      // 前轮后的横向黑色风道与内凹切面。
      if (s > -.974 && s < -.575 && Math.abs(h - (.915 + .06 * s)) < .04) return [glass, .04];
      const highlight = .99 * Math.exp(-(((v - .89) * 10) ** 2));
      const scoop = s > -.93 && s < .95 && h < .45 + .115 * s ? .44 : 0;
      return [metal, .36 + highlight + scoop + .14 * Math.cos(v * 10 + u * 4)];
    });
    trace(t => deck(mix(-2.09, 2.28, t), side * .903), 242, metal, 1.18);
    trace(t => deck(mix(-2.29, -.84 + YU7.cabinSetback, t), side * (.43 + .23 * t)), 110, chrome, 1.13);
    trace(t => flank(mix(-1.02, 1.03, t), .198, side, .006), 142, chrome, .72);
    trace(t => flank(mix(-1, 1.03, t), .236 + .09 * Math.sin(t * Math.PI), side, .009), 136, metal, 1.19);
    for (const s of [-.78 + YU7.cabinSetback, .37 + cabinShift(.40), 1.36]) {
      trace(t => flank(s - .08 * t, mix(.99, s > 1 ? .87 : .25, t), side, .006), 32, metal, .21);
    }
    for (const s of [.153 + cabinShift(.40), 1.15]) {
      trace(t => flank(s + .163 * t, .905 + s * .036, side, .017), 16, chrome, 1.17);
    }
    trace(t => flank(mix(-.974,-.57,t), .896 + .02 * t, side,.01), 35, chrome, 1.18);
    line([[-.979,.832,side*.983],[-.885,.62,side*.943],[-.68,.384,side*.924],
      [.36,.469,side*.895],[.95,.542,side*.939]], 100, metal, .58);

    // 黑色镜壳、银色上沿，支架位于前窗外侧。
    line([[mirrorBase-.028,1.033,side*.908],[mirrorBase-.001,1.052,side*1.027],[mirrorBase+.035,1.113,side*1.079]],
      35, chrome, 1.18, .067);
    const mirror = (u, v) => [mirrorBase + .035 + .087 * Math.cos(u * TAU) * Math.sin(v * Math.PI),
      1.157 + .073 * Math.cos(v * Math.PI), side * (1.099 + .137 * Math.sin(u * TAU) * Math.sin(v * Math.PI))];
    patch(mirror, 16, 7, 156, (u, v) => [glass, v < .45 ? .73 : .16]);
    trace(t => mirror(t, .38), 53, chrome, 1.31);
    trace(t => mirror(t, .71), 47, chrome, .73);

    if (side === 1) {
      // 左侧镜柄下方的围巾结、翻折的两片针织布和短流苏。仅粒子着色，不遮挡镜面。
      for (let i = 0; i < 118 * density; ++i) {
        const a = rng.rand() * TAU, y = rng.between(-1, 1);
        const r = Math.sqrt(1 - y*y);
        point([knot[0] + .065 * r * Math.cos(a), knot[1] + .042 * y,
          knot[2] - .016 + .065 * r * Math.sin(a)], wool, .96, .069);
      }
      for (const long of [false, true]) {
        const kind = long ? CAR_KIND.scarf : CAR_KIND.shortScarf;
        const stitch = (p, k, size) => point(p, wool, k, size, kind);
        function cloth(t, u) {
          const s = knot[0] + (long ? .199 : -.061) * t + .032 * Math.sin(t * 5.2) + u * (.055 + t*.012);
          const h = knot[1] - t * (long ? SCARF.long : SCARF.short) + .015 * u * t;
          const w = knot[2] + .029 * Math.sin(3.2*t) + .014 * Math.sin(6*t + u) + (long ? .016 : 0);
          return [s,h,w];
        }
        for (let i = 0; i < (long ? 455 : 296) * density; i++) {
          const t = rng.rand(), u = rng.between(-1,1);
          const fold = .69 + .28 * Math.cos(u * 4 + t * 3);
          stitch(cloth(t,u), fold * (t > .83 && t < .90 ? 1.69 : 1.1), .066);
        }
        for (let j = -2; j <= 2; ++j) {
          for (let k = 0; k < 5; ++k) stitch(cloth(1 + k * .027, j * .45), 1.29, .048);
        }
      }
    }

    for (const x of axles) {
      const wheel = (a, r, w) => [x + r * Math.cos(a), .39 + r * Math.sin(a), side * w];
      const arc = (a, r) => flank(x + r * Math.cos(a), .39 + r * Math.sin(a), side, .014);
      trace(t => arc(mix(-.394, Math.PI + .394, t), .481), 134, metal, 1.21, .078);
      trace(t => arc(mix(-.39, Math.PI + .39, t), .442), 118, chrome, .39);
      // 深色轮拱，五组花瓣形抛光轮辐，钛灰卡钳。
      patch((u,v) => wheel(u * TAU, .39 - .014 * (2 * v - 1) ** 4, mix(.69, .989, v)),
        46, 6, 950, () => [chrome, .125]);
      patch((u,v) => wheel(u * TAU, v * .382, .988 - .019 * v ** 8),
        52, 4, 1130, (u,v) => [chrome, v > .75 ? .142 : .067]);
      for (const [r,g] of [[.381,.6],[.277,1.25],[.257,.59],[.054,1.43],[.037,.77]]) {
        trace(t => wheel(t * TAU, r, .997), Math.ceil(668 * r), chrome, g, .069);
      }
      patch((u,v) => wheel(mix(2.61,3.67,u), mix(.161,.238,v),.995),
        9, 2, 88, () => [brake, .34]);
      for (let i = 0; i < 5; i++) {
        const spoke = (t, sign) => wheel(i * TAU / 5 + Math.PI / 2 + sign *
          (.147 - .074 * Math.sin(Math.PI*t) + .21 * THREE.MathUtils.smoothstep(t, .48, .94)),
          mix(.049, .264, t), 1.002);
        for (const sign of [-1, 1]) {
          trace(t => spoke(t, sign), 25, chrome, 1.32, .068);
          trace(t => spoke(t, sign * .52), 18, chrome, .64, .063);
        }
        trace(t => wheel(i * TAU / 5 + Math.PI / 2 + (t-.5)*.69, .244 + .016*Math.sin(t*Math.PI),1.002),
          19, chrome, .95, .065);
      }
    }
  }

  // 机盖与保险杠在水滴灯中间的日行灯处交接。上部是镂空风道，下部是透镜。
  function fascia(s, t, h) {
    const w = t * Math.abs(flank(s, h, 1)[2]);
    return [longitudinal(s, w, h), h, w];
  }
  function lamp(side, u, v) {
    const t = side * (lampStart + lampSpan * u);
    const p = v > 0 ? deck(-half + v * lampBrow(u), t)
      : fascia(-half, t, frontSeam(t) + v * lampBowl(u));
    p[0] -= .014 + .028 * (1 - v*v) * Math.sin(Math.PI*u);
    p[1] += v > 0 ? .006 : 0;
    return p;
  }
  for (const s of [-half, half]) {
    const face = (u,v) => fascia(s, 2 * u - 1, mix(.165, deck(s, 2 * u - 1)[1], v));
    patch(face, 58, 21, 3240, (u,v,[,h,w]) => {
      const a = Math.abs(w), t = Math.abs(2*u-1);
      if (s < 0) {
        const f = (t - lampStart) / lampSpan;
        if (f > 0 && f <= 1 && h > frontSeam(t) - lampBowl(f)) return [glass, .04];
        // 独立三角气帘导流口和两端向下扩展的中央进气口。
        const air = (h - .25) / .303;
        if (air > 0 && air < 1 && Math.abs(t - (.873 + air*.032)) < .02 + .082 * air) return [glass, .03];
        if (h < .468 && a < .663 - .745 * (h - .19)) return [glass, .033];
        if (a < .306 && h < .52) return [glass, .04];
        return [metal, .59 + .34 * Math.exp(-(((h - .594) * 17) ** 2))];
      }
      if (h < .34 || (h > .79 && h < 1.025)) return [glass, .075];
      return [metal, .56 + .23 * Math.cos(v*12)];
    });
    trace(t => face(t,0), 147, chrome, .83);
    if (s > 0) trace(t => face(t,1), 113, metal, 1.2);
  }
  trace(t => deck(-half + .055, mix(-.478,.478,t)), 66, metal, .62);
  for (const side of [-1, 1]) {
    trace(t => fascia(-half, side*mix(.35,.526,t),.469), 14, metal, .92);
    const edge = (v, h) => fascia(-half, side * v, h);
    line([edge(.714,.22),edge(.582,.345),edge(.488,.412),edge(.376,.415),edge(.34,.371)],
      48, chrome, 1.62, .066);
    line([edge(.706,.222),edge(.548,.226),edge(.363,.231),edge(.334,.298)],
      37, metal, 2.08, .085);
    line([edge(.8,.52),edge(.876,.55),edge(.986,.544),edge(.898,.283),edge(.861,.26),edge(.8,.52)],
      68, metal, 1.10, .066);

    // 水滴灯的长横带向外抬升。斜向短带分布在风道和透镜上，交点两侧留暗隙。
    trace(t => lamp(side,t,1), 70, chrome, .57, .052);
    trace(t => lamp(side,t,-1), 68, chrome, .51, .052);
    trace(t => lamp(side,mix(.046,.94,t),0), 98, led, 2.55, .079);
    // 两段短灯共用同一条空间轴线，避免从侧前方看时折成两种角度。
    const [ls, lh, lw] = lamp(side, .695, 0);
    for (const sign of [-1, 1]) {
      trace(t => {
        const v = sign * mix(.22, 1, t);
        return [ls + .052 * v, lh + .074 * v, lw + side * .034 * v];
      }, 16, led, 3.15, .088);
    }
    for (const u of [.31,.484,.832]) {
      trace(t => lamp(side, u + t*.069, -.51), 9, glass, .79, .051);
    }

    // 下沿贯通，两侧弯上去后只向内收一小段，上方留出整片开口。
    const rear = (t, y) => fascia(half, side * t, y);
    line([rear(.795,.829), rear(.89,.84), rear(.967,.888), rear(.987,.925),
      rear(.963,.97), rear(.892,.998), rear(.746,1.004)], 63, tail, 2.18, .079);
    line([rear(.987,.925),flank(2.33,.956,side,.006),flank(2.064,1.009,side,.01)],
      41, tail, 1.63, .069);
    line([roof(.68,side),[1.42,1.47,side*.745],[1.572,1.453,side*.742]], 34, chrome, .92);
  }
  trace(t => fascia(half, mix(-.795,.795,t), .811 + .018 * (2*t-1)**2), 183, tail, 2.23, .076);
  trace(t => [1.572,1.453 + .043 * Math.sin(t * Math.PI), .742 * (2*t-1)], 100, metal, .92);
  trace(t => [2.37,1.15 - .05 * (2*t-1)**4,.928 * (2*t-1)], 137, metal, 1.43);

  // 前后空白牌面仅写入深度，挡住背后的车身粒子。
  for (const end of [-1,1]) {
    patch((u,v) => [end * 2.525, (end < 0 ? .422 : .545) + .184 * (v-.5),
      -end * (u-.5)*.599], 2, 2, 0);
  }
  // 银色机盖车标和尾灯中间的镀铬字标，也随整车一起聚散。
  const badge = (x, y) => {
    const p = deck(-2.36 + y * .122, x * .146);
    p[1] += .016;
    return p;
  };
  trace(t => {
    const square = v => Math.sign(v) * Math.sqrt(Math.abs(v));
    return badge(.5*square(Math.cos(TAU*t)),.5*square(Math.sin(TAU*t)));
  }, 48, chrome, 1.62, .042);
  for (const x of [-.32,-.14,.049,.288]) trace(t => badge(x, mix(-.22,.205,t)), 7, chrome, 1.72, .034);
  trace(t => badge(mix(-.32,.049,t),.24), 8, chrome, 1.73, .034);
  const marks = [
    [17,10,4,10,17], [4,4,4,4,4], [14,17,31,17,17],
    [14,17,17,17,14], [17,27,21,17,17], [4,4,4,4,4],
  ];
  marks.forEach((rows, i) => rows.forEach((bits, row) => {
    for (let col = 0; col < 5; col++) {
      if (bits & (16 >> col)) {
        const p = fascia(half, (2.5-i) * .139 + (2-col) * .016, .898 + (2-row) * .014);
        p[0] += .01;
        point(p,chrome,1.44,.037);
      }
    }
  }));
  patch((u,v) => [mix(-2.34,2.34,u),.172,mix(-.82,.82,v)], 2, 2, 0);

  const shell = new THREE.BufferGeometry();
  shell.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  shell.setIndex(indices);
  return shell;
}

// 只写入深度。沿视线后退少许，给表面粒子及其光晕留出空间。
export function createYu7Mask(uniforms) {
  return new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
    uniforms,
    colorWrite: false, depthWrite: true, side: THREE.DoubleSide,
    vertexShader: `
      varying float v_height;
      void main() {
        v_height = position.y;
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        p.xyz *= 1.0 + .057 / max(.1, -p.z);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying float v_height;
      uniform float u_intro, u_scatter, u_countdown, u_countdownRestore;
      void main() {
        float cover = smoothstep(.26, .49, u_intro - v_height * .066);
        cover *= 1. - smoothstep(.0, .21, u_scatter);
        cover *= 1. - smoothstep(.0, .24, u_countdown) * (1. - u_countdownRestore);
        float noise = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837))));
        if (noise >= cover) discard;
        gl_FragColor = vec4(0.);
      }`,
  }));
}

