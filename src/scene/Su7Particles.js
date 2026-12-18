import * as THREE from 'three';

// 局部坐标以米为单位，s 从车头指向车尾，w 指向近侧车门。
// 小米 SU7 的比例取自官方 3-1 侧视图：车长 4.997m、高 1.455m、轴距 3.0m。
// 开场从 -Z 看向原点，屏幕右侧是世界坐标 -X。
export const SU7 = {
  x: -9.73, z: .54,
  heading: Math.PI / 3,
  height: 2.3,
  modelHeight: 1.455,
  wheelbase: 3,
  length: 4.997,
  width: 1.963,
  cabinSetback: .06,
};

const TAU = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;
const ss = THREE.MathUtils.smoothstep;
const half = SU7.length / 2;
const axles = [-1.5, SU7.wheelbase - 1.5];
const scale = SU7.height / SU7.modelHeight;
const sin = Math.sin(SU7.heading), cos = Math.cos(SU7.heading);
function world([s, h, w]) {
  return [SU7.x - scale * (s * sin + w * cos), 0.04 + scale * h,
    SU7.z + scale * (s * cos - w * sin)];
}

// 纵向样条控制点：半宽、机盖/尾箱中心、翼子板肩线。
const stations = [
  [-half, .835, .595, .655], [-2.40, .895, .675, .745], [-2.25, .948, .755, .825],
  [-2.05, .976, .805, .880], [-1.75, .9815, .835, .925], [-1.35, .9815, .862, .952],
  [-1.05, .979, .895, .965], [-.82, .975, .948, .985], [-.30, .975, .930, .967],
  [.25, .976, .930, .973], [.85, .9815, .950, .990], [1.35, .9815, .988, 1.025],
  [1.80, .978, 1.006, 1.046], [2.10, .963, .995, 1.040], [2.30, .947, 1.000, 1.035],
  [2.40, .925, 1.010, 1.040], [2.46, .895, .780, .880], [half, .845, .600, .660],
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

// 前后端在俯视方向收圆；车头灯腔从机盖前缘微微前探。
function longitudinal(s, w, h = .52) {
  const end = Math.max(0, (Math.abs(s) - 1.68) / (half - 1.68));
  const rounding = (s < 0 ? .42 : -.24) * Math.abs(w) ** 3;
  const lip = s < 0 ? .44 * (h - .52) ** 2 : -.28 * (h - .84) ** 2;
  const brow = s < 0 ? .052 * Math.exp(-(((Math.abs(w) - .47) / .24) ** 2)
    - ((h - .68) / .13) ** 2) : 0;
  return s + (rounding + lip - brow) * end * end;
}

const lampStart = .35;
const lampSpan = .50;
const frontSeam = t => .625 + .12 * ss(Math.abs(t), .32, 1.05);
const lensShape = u => (1 - ss(u, .78, 1)) ** .55 * ss(u, 0, .22) ** .55;
const lampBrow = u => .082 * (.34 + .66 * ss(u, .05, .65)) * lensShape(u);
const lampBowl = u => .105 * (.32 + .68 * ss(u, .05, .65)) * lensShape(u);

function deck(s, t) {
  const w = section(s, 1) * t, v = Math.abs(t);
  let h = mix(section(s, 2), section(s, 3), v ** 2.7)
    + .018 * Math.sin(v * Math.PI) - .038 * v ** 16
    + .022 * Math.exp(-(((v - .78) * 11) ** 2)) * (1 - ss(s, -1.9, -.82));
  const y = mix(frontSeam(t), h, ss(s, -half, -2.38));
  const duck = .018 * ss(s, 2.22, 2.38) * (1 - .55 * v * v);
  return [longitudinal(s, w, y + duck), y + duck, w];
}

function flank(s, h, side, offset = 0) {
  const top = section(s, 3) - .052;
  const wheel = Math.hypot(Math.abs(s) - 1.5, h - .365);
  const tuck = .108 * ss(.476 - wheel, 0, .060);
  const scallop = .042 * Math.exp(-(((s + .03) * 1.35) ** 2) - ((h - .49) * 4.6) ** 2);
  const w = section(s, 1) - tuck - scallop - .050 * Math.max(0, 1 - h / .46)
    - .022 * Math.sin(Math.PI * (top - h) / (top - .17)) + offset;
  return [longitudinal(s, w, h), h, side * w];
}

// 溜背车尾：尾箱盖在 s≈2.40 处收成小鸭尾，尾面再向下、向前包到后保险杠。
// 尾灯、尾标和后牌都贴在这一张曲面上。
const rearS = h => half - .085 * ss(h, .60, 1.02) - .045 * ss(.60 - h, 0, .30);
function rump(t, h) {
  const v = Math.abs(t);
  const s = rearS(h) - .048 * ss(v, .82, 1) * (.45 + .55 * ss(h, .30, .90));
  const w = t * (section(s, 1) - .022 * Math.max(0, 1 - h / .32)) * (1 - .025 * v ** 8);
  return [s, h, w];
}

const metal = [1.09, 1.08, 1.05], chrome = [1.05, 1.02, .98], glass = [.31, .52, .74];
const led = [.75, .96, 1.25], tail = [1.7, .058, .022], brake = [1.9, .068, .034];
const wool = [1.8, .018, .032];
const woolCream = [1.55, 1.04, .72];
// 钛银灰车漆：中性冷银底漆配亮银饰条，和红围巾、红色卡钳形成克制的对比。
const paintTone = [.91, .935, .98];
const plateTone = [1.16, 1.19, 1.24];
export const CAR_KIND = { paint: 15, trim: 16, scarf: 17, pearl: 18, star: 19, shortScarf: 20 };

const mirrorBase = -.555;
const knot = [mirrorBase - .012, 1.012, 1.052];
export const SCARF = {
  pin: world(knot),
  long: .445,
  short: .292,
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

// 5x7 点阵字，给尾部 XIAOMI / SU7 车标用。
const GLYPHS = {
  X: [0b10001, 0b10001, 0b01010, 0b00100, 0b01010, 0b10001, 0b10001],
  I: [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b11111],
  A: [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  O: [0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  M: [0b10001, 0b11011, 0b10101, 0b10101, 0b10001, 0b10001, 0b10001],
  S: [0b01110, 0b10001, 0b10000, 0b01110, 0b00001, 0b10001, 0b01110],
  U: [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  7: [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000],
  // 前牌小写 "xiaomi" 的 5x7 点阵。
  x: [0b00000, 0b00000, 0b10001, 0b01010, 0b00100, 0b01010, 0b10001],
  i: [0b00100, 0b00000, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100],
  a: [0b00000, 0b00000, 0b01110, 0b00001, 0b01111, 0b10001, 0b01111],
  o: [0b00000, 0b00000, 0b01110, 0b10001, 0b10001, 0b10001, 0b01110],
  m: [0b00000, 0b00000, 0b11010, 0b10101, 0b10101, 0b10101, 0b10101],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};

// 3x5 车牌点阵：比尾部 5x7 字标更粗，让粒子在车牌大小的面积上也能"漏"出可读的深色字。
const PLATE_GLYPHS = {
  x: [0b101, 0b101, 0b010, 0b101, 0b101],
  i: [0b010, 0b000, 0b010, 0b010, 0b010],
  a: [0b010, 0b101, 0b111, 0b101, 0b101],
  o: [0b000, 0b111, 0b101, 0b101, 0b111],
  m: [0b000, 0b101, 0b111, 0b101, 0b101],
  S: [0b111, 0b100, 0b111, 0b001, 0b111],
  U: [0b101, 0b101, 0b101, 0b101, 0b111],
  7: [0b111, 0b001, 0b010, 0b010, 0b010],
  ' ': [0, 0, 0, 0, 0],
};

// 车牌尺寸按展车绘制比例略作放大：前牌 "xiaomi SU7"、后牌 "SU7"，亮银底上留出深色字洞。
export const PLATES = {
  front: { halfW: .270, h0: .488, h1: .638, s: -2.524, text: 'xiaomi SU7',
    cellX: .0142, cellH: .0160, hTop: .612, bgX: .0138, bgH: .0150, dir: 1, pointSize: .0108 },
  rear: { halfW: .292, h0: .376, h1: .547, text: 'SU7',
    cellX: .0345, cellH: .0220, hTop: .505, bgX: .0146, bgH: .0143, dir: -1, pointSize: .0122 },
};

// 用同一组参数曲面生成发光采样点和仅写深度的薄壳，避免透过车身看见远侧车轮。
export function sampleSu7(quality, rng, emit) {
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
      if (highlight < .0013) point(p, chrome, 1.3, rng.between(.31, .46), CAR_KIND.star);
      else if (highlight < .0063) point(p, chrome, 1.5, rng.between(.145, .257), CAR_KIND.pearl);
      else point(p, paintTone, light, rng.between(.045, .099), CAR_KIND.paint);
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

  // 长前舱、两道机盖折线与隆起的前翼子板。机盖前端给水滴形日行灯留出暗底。
  const hood = (u, v) => deck(mix(-half, 2.40, u), 2 * v - 1);
  patch(hood, 92, 32, 13200, (u, v, [s, , w]) => {
    const f = Math.abs(w), t = Math.abs(2 * v - 1);
    const lampU = (t - lampStart) / lampSpan;
    if (lampU > 0 && lampU <= 1 && s + half < lampBrow(lampU) + .014) return [glass, .026];
    const ridge = Math.exp(-(((f - .72) * 13) ** 2)) * (.45 + .55 * (1 - ss(s, -1.7, -.7)));
    const crease = Math.exp(-(((f - .41) * 16) ** 2)) * ss(-s, 1.05, 2.25);
    return [metal, .47 + .50 * ridge + .16 * crease + .13 * Math.cos(v * 15)];
  });

  // 银色车顶、前风挡和溜背后窗：App 展车并不是全景黑顶，保留一整片银色顶盖与 C 柱。
  const cabinShift = u => SU7.cabinSetback * (1 - ss(u, 0, .70));
  const roof = (u, t) => {
    const s = mix(-.94, 2.30, u) + cabinShift(u), v = Math.abs(t);
    const front = Math.max(0, 1 - u / .25);
    const rear = Math.max(0, (u - .50) / .50);
    const h = 1.455 - .45 * front ** 1.38 - .40 * rear ** 1.50
      - .018 * ((u - .42) ** 2) - (.018 + .028 * (1 - front - rear)) * v ** 5;
    const w = (.645 + .112 * front + .112 * rear) * t;
    return [s + .18 * v ** 2 * (front - .55 * rear), h, w];
  };
  patch((u, v) => roof(u, 2 * v - 1), 68, 26, 8400, (u, v) => {
    const edge = Math.abs(2 * v - 1);
    // 两侧银色顶边梁与 A/C 柱把玻璃包在中间。
    if (edge > .82) return [metal, 1.02 + .28 * Math.exp(-(((edge - .93) * 9) ** 2))];
    if (u < .25) {
      const reflection = Math.exp(-(((v + .72 * u - .76) * 7) ** 2));
      return [glass, .09 + .30 * reflection + .10 * edge ** 5];
    }
    if (u > .50) {
      const reflection = Math.exp(-(((v - .52 + .42 * (u - .62)) * 6) ** 2));
      return [glass, .095 + .30 * reflection + .12 * edge ** 5];
    }
    // 中段银色金属顶盖，中间微亮、向两侧略收暗。
    return [metal, .58 + .22 * (1 - edge ** 2) + .16 * Math.exp(-(((u - .37) * 9) ** 2))];
  });
  for (const u of [0, .25, .50, .75, 1]) {
    trace(t => roof(u, 2 * t - 1), 96, u < .51 ? chrome : metal, u === 0 ? .86 : .48, .060);
  }

  // 车顶激光雷达与后窗上沿的小摄像头。
  const lidarS = -.03;
  const lidar = (u, v) => [lidarS + .098 * Math.cos(u * TAU) * Math.sin(v * Math.PI / 2),
    1.445 + .066 * Math.cos(v * Math.PI / 2), .132 * Math.sin(u * TAU) * Math.sin(v * Math.PI / 2)];
  patch(lidar, 20, 6, 132, () => [glass, .23]);
  trace(t => lidar(t, .58), 46, chrome, 1.34);
  const finH = roof(.60, 0)[1];
  const fin = (u, v) => [1.04 + .066 * Math.cos(u * TAU) * Math.sin(v * Math.PI / 2),
    finH - .004 + .022 * Math.cos(v * Math.PI / 2), .036 * Math.sin(u * TAU) * Math.sin(v * Math.PI / 2)];
  patch(fin, 14, 5, 66, () => [glass, .16]);

  for (const side of [-1, 1]) {
    // 一弧到底的侧窗：A 柱、无框车门、B 柱黑饰条和收尖的 C 柱侧窗。
    const windowAt = (u, t) => {
      const [s, y, w] = roof(u, side);
      const b = deck(s, .92 * side);
      return [s, mix(y, b[1], t), mix(w, b[2], t) + .017 * side * Math.sin(t * Math.PI)];
    };
    const quarterWindow = t => .70 + .09 * Math.sqrt(t) + .04 * t - .02 * t ** 9;
    patch(windowAt, 56, 7, 2250, (u, t) => {
      if (u < .046 || u > quarterWindow(t)) return [metal, .92];
      if (Math.abs(u - .368 + .022 * t) < .019) return [chrome, .025];
      return [glass, .105 + .17 * Math.sin(u * 17 + t * 2) ** 10];
    });
    trace(t => roof(t, side), 242, metal, 1.12, .076);
    trace(t => windowAt(quarterWindow(1) * t, 1), 184, chrome, .90);
    trace(t => windowAt(quarterWindow(t), t), 40, chrome, 1.0);
    trace(t => windowAt(.372 - .022 * t, t), 29, chrome, .37);
    trace(t => windowAt(.405 - .022 * t, t), 29, chrome, .39);

    const panel = (u, v) => {
      const s = mix(-half, 2.38, u);
      return flank(s, mix(.17, section(s, 3) - .052, v), side);
    };
    patch(panel, 112, 27, 7700, (u, v, [s, h]) => {
      const radius = Math.hypot(Math.abs(s) - 1.5, h - .365);
      if (radius < .445) return [metal, 0];
      if (radius < .482 || v < .098) return [glass, .13];
      // 前翼子板后缘的横向黑色摄像头风道。
      if (s > -1.035 && s < -.80 && Math.abs(h - (.886 - .085 * (s + 1.035))) < .026) return [glass, .032];
      // 后轮后的三角形导流口。
      if (h > .25 && h < .56 && s > 2.035 && s < 2.205 - .22 * (h - .25)) return [glass, .055];
      const highlight = .94 * Math.exp(-(((v - .89) * 10) ** 2));
      const crease = .22 * Math.exp(-(((h - .675) * 17) ** 2));
      const lower = h < .44 ? .26 * (1 - h / .44) : 0;
      return [metal, .50 + .72 * highlight + crease + lower + .115 * Math.cos(v * 10 + u * 4)];
    });
    trace(t => deck(mix(-2.24, 2.30, t), side * .90), 240, metal, .96);
    trace(t => deck(mix(-2.34, -.86, t), side * (.44 + .25 * t)), 100, chrome, .68);
    trace(t => flank(mix(-1.02, 1.05, t), .205, side, .006), 142, chrome, .72);
    trace(t => flank(mix(-1.0, 1.05, t), .238 + .07 * Math.sin(t * Math.PI), side, .009), 136, metal, .98);
    for (const s of [-.86, .23, 1.12]) {
      trace(t => flank(s - .06 * t, mix(.925 - .02 * Math.abs(s), s > 1 ? .86 : .25, t), side, .006),
        32, metal, .21);
    }
    for (const s of [-.12, .87]) {
      // 隐藏式门把手：一圈亮银椭圆轮廓，里面嵌一条暗缝；在整片银色门板上也认得出。
      trace(t => flank(s + .070 * Math.cos(t * TAU), .900 + s * .024 + .016 * Math.sin(t * TAU), side, .022),
        28, chrome, 1.36, .052);
      trace(t => flank(s + .052 * Math.cos(t * TAU), .898 + s * .024 + .006 * Math.sin(t * TAU), side, .018),
        20, metal, .28, .045);
    }
    // 风道外银边与下唇上方的暗折线。
    trace(t => flank(mix(-1.035, -.80, t), .891 - .085 * t, side, .011), 28, chrome, 1.02, .054);
    trace(t => flank(mix(-1.03, -.805, t), .912 - .085 * t, side, .008), 24, metal, .86, .050);
    line([[-.98, .82, side * .976], [-.90, .62, side * .946], [-.69, .392, side * .925],
      [.35, .47, side * .899], [.96, .535, side * .938]], 100, metal, .56);

    // 黑色镜壳、银色上沿，支架位于前窗外侧。
    line([[mirrorBase - .03, .925, side * .90], [mirrorBase, .972, side * .978], [mirrorBase + .03, 1.025, side * 1.04]],
      35, chrome, 1.14, .064);
    const mirror = (u, v) => [mirrorBase + .024 + .086 * Math.cos(u * TAU) * Math.sin(v * Math.PI),
      1.085 + .061 * Math.cos(v * Math.PI), side * (1.055 + .11 * Math.sin(u * TAU) * Math.sin(v * Math.PI))];
    patch(mirror, 16, 7, 150, (u, v) => [glass, v < .45 ? .70 : .15]);
    trace(t => mirror(t, .38), 51, chrome, 1.29);
    trace(t => mirror(t, .71), 45, chrome, .70);

    if (side === 1) {
      // 左侧镜柄下方的围巾结、翻折的两片针织布和短流苏。仅粒子着色，不遮挡镜面。
      for (let i = 0; i < 112 * density; ++i) {
        const a = rng.rand() * TAU, y = rng.between(-1, 1);
        const r = Math.sqrt(1 - y * y);
        point([knot[0] + .062 * r * Math.cos(a), knot[1] + .041 * y,
          knot[2] - .016 + .062 * r * Math.sin(a)], wool, .96, .069);
      }
      for (const long of [false, true]) {
        const kind = long ? CAR_KIND.scarf : CAR_KIND.shortScarf;
        const stitch = (p, k, size, color = wool) => point(p, color, k, size, kind);
        function cloth(t, u) {
          const s = knot[0] + (long ? .194 : -.061) * t + .032 * Math.sin(t * 5.2) + u * (.053 + t * .012);
          const h = knot[1] - t * (long ? SCARF.long : SCARF.short) + .015 * u * t;
          const w = knot[2] + .028 * Math.sin(3.2 * t) + .013 * Math.sin(6 * t + u) + (long ? .015 : 0);
          return [s, h, w];
        }
        for (let i = 0; i < (long ? 438 : 286) * density; i++) {
          const t = rng.rand(), u = rng.between(-1, 1);
          const fold = .69 + .28 * Math.cos(u * 4 + t * 3);
          const band = t > .77 && t < .87;
          stitch(cloth(t, u), fold * (band ? 1.36 : 1.1), .066, band ? woolCream : wool);
        }
        for (let j = -2; j <= 2; ++j) {
          for (let k = 0; k < 5; ++k) stitch(cloth(1 + k * .027, j * .45), 1.29, .048);
        }
      }
    }

    for (const x of axles) {
      const wheel = (a, r, w) => [x + r * Math.cos(a), .365 + r * Math.sin(a), side * w];
      const arc = (a, r) => flank(x + r * Math.cos(a), .365 + r * Math.sin(a), side, .014);
      trace(t => arc(mix(-.40, Math.PI + .40, t), .466), 130, metal, 1.17, .075);
      trace(t => arc(mix(-.395, Math.PI + .395, t), .436), 116, chrome, .40);
      // 20 英寸梅花轮毂：五片厚实的黑色花瓣各描一圈亮银边，黑亮轮心外一圈小银环，红色卡钳藏在瓣后。
      patch((u, v) => wheel(u * TAU, .365 - .010 * (2 * v - 1) ** 4, mix(.70, .958, v)),
        46, 6, 930, () => [chrome, .10]);
      patch((u, v) => wheel(u * TAU, v * .352, .958 - .018 * v ** 8),
        52, 4, 1120, (u, v) => [chrome, v > .79 ? .085 : .036]);
      for (const [r, g] of [[.352, .96], [.330, .50], [.071, 1.46], [.046, .86]]) {
        trace(t => wheel(t * TAU, r, .963), Math.ceil(680 * r), chrome, g, .069);
      }
      const cal = x < 0 ? .20 : Math.PI - .20;
      patch((u, v) => wheel(cal + (u - .5) * .62, mix(.112, .242, v), .958),
        9, 3, 120, () => [brake, 1.02]);
      for (let i = 0; i < 5; i++) {
        const base = i * TAU / 5 - Math.PI / 2;
        const petal = (t, sign) => {
          const half = (.045 + .475 * ss(t, .02, .25)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - .72) / .28) ** 2));
          return wheel(base + sign * half, mix(.062, .302, t), .968);
        };
        for (const sign of [-1, 1]) {
          trace(t => petal(t, sign), 30, chrome, 1.32, .068);
        }
        trace(t => wheel(base + (2 * t - 1) * .10, .300 + .006 * Math.sin(t * Math.PI), .968),
          10, chrome, 1.24, .066);
      }
    }
  }

  // 车头：日行灯上方是机盖前缘，下方是保险杠；水滴形灯腔横跨两者的交界。
  function fascia(s, t, h) {
    const w = t * Math.abs(flank(s, h, 1)[2]);
    return [longitudinal(s, w, h), h, w];
  }
  function lamp(side, u, v) {
    const t = side * (lampStart + lampSpan * u);
    const p = v > 0 ? deck(-half + v * lampBrow(u), t)
      : fascia(-half, t, frontSeam(t) + v * lampBowl(u));
    p[0] -= .012 + .024 * (1 - v * v) * Math.sin(Math.PI * u);
    p[1] += v > 0 ? .005 : 0;
    return p;
  }
  const faceFront = (u, v) => {
    const t = 2 * u - 1;
    return fascia(-half, t, mix(.165, deck(-half, t)[1], v));
  };
  patch(faceFront, 64, 26, 3600, (u, v, [, h, w]) => {
    const a = Math.abs(w), t = Math.abs(2 * u - 1);
    const f = (t - lampStart) / lampSpan;
    // 大灯下半：一整块熏黑灯腔，杏仁形收束在翼子板折线上。
    if (f > 0 && f <= 1 && h > frontSeam(t) - lampBowl(f)) return [glass, .030];
    if (h < .232) return [glass, .065];
    // 中央大梯形进气格栅：上下两道银色横叶，中间黑色传感器。
    if (h > .305 && h < .49) {
      const half = mix(.52, .60, (h - .305) / .185);
      if (a < half) {
        if (a < .088) return [glass, .020];
        if ((h > .435 && h < .478) || (h > .318 && h < .358)) return [metal, .92];
        return [glass, .026];
      }
    }
    // 两侧纵向导流槽，嵌三道银色鳍片。
    const air = (h - .34) / .20;
    if (air > 0 && air < 1 && Math.abs(t - (.86 - .012 * air)) < .058 * (1 - .15 * air)) return [glass, .026];
    return [metal, .46 + .27 * Math.exp(-(((h - .555) * 16) ** 2)) + .10 * Math.exp(-(((t - .55) * 3) ** 2))];
  });
  trace(t => faceFront(t, 0), 156, chrome, .62, .066);
  trace(t => fascia(-half, mix(-.90, .90, t), .245), 132, chrome, .76, .060);
  trace(t => fascia(-half, mix(-.66, .66, t), .285), 100, metal, .92, .058);
  for (const side of [-1, 1]) {
    const edge = (v, h) => fascia(-half, side * v, h);
    // 格栅上下沿与叶片高光。
    for (const h of [.49, .478, .435, .358, .318, .305]) {
      trace(t => edge(mix(.095, .605, t), h), 54, chrome, h === .49 || h === .305 ? .56 : .80, .052);
    }
    for (const v of [.625, .585]) line([edge(v, .49), edge(v - .035, .40), edge(v - .07, .305)], 28, chrome, .64, .052);
    // 格栅暗区里的竖向分隔栏。
    for (const v of [.20, .33, .44]) trace(y => edge(v, mix(.36, .435, y)), 26, metal, .48, .048);
    // 导流槽外框与三片斜向银鳍。
    line([edge(.80, .345), edge(.865, .342), edge(.92, .37), edge(.925, .50), edge(.90, .548),
      edge(.82, .54), edge(.795, .43)], 50, chrome, .88, .056);
    for (const h of [.382, .432, .482]) {
      trace(t => edge(mix(.81, .92, t) + .012 * (h - .43), h), 16, chrome, .76, .052);
    }
    line([edge(.86, .245), edge(.79, .225), edge(.98, .185)], 28, chrome, .56, .052);
    // 水滴形大灯：熏黑杏仁灯腔里叠四道水平矩阵灯带，上缘/下缘镶亮银边，内眼角留一粒日行灯点。
    trace(t => lamp(side, t, 1), 86, chrome, .84, .054);
    trace(t => lamp(side, t, -1), 80, chrome, .58, .050);
    for (let k = 0; k < 4; k++) {
      const v = .30 - .205 * k;
      const u0 = .235 + .025 * k, u1 = .875 - .035 * k;
      trace(t => lamp(side, mix(u0, u1, t), v + .050 * (t - .5) ** 2), 48, led, 1.68 - .14 * k, .060);
      trace(t => lamp(side, mix(u0 + .07, u1 - .07, t), v + .050 * (t - .5) ** 2), 34, chrome, .63, .050);
    }
    trace(t => lamp(side, .105 + .09 * t, mix(-.56, -.10, t)), 22, led, 1.24, .058);
    point(lamp(side, .115, .28), led, 1.35, .060);
    trace(t => lamp(side, mix(.35, .82, t), -.70), 30, metal, .42, .05);
  }
  trace(t => deck(-half + .052, mix(-.49, .49, t)), 66, metal, .62);

  // 车尾：一条横贯中心的红色细灯带 + 两侧各一大一小两枚"眼睛"形光环，组成 SU7 的标志性光环尾灯。
  trace(t => rump(mix(-.36, .36, t), .775 + .003 * (2 * t - 1) ** 2), 100, tail, 1.9, .055);
  for (const side of [-1, 1]) {
    // 外侧大眼：内端与内侧小眼叠在一起，外端在后翼子板折线处收圆。
    trace(t => {
      const ang = t * TAU;
      return rump(side * (.60 + .25 * Math.cos(ang)), .797 + .040 * Math.sin(ang));
    }, 84, tail, 2.15, .059);
    // 内侧小眼：与大眼内端相接，让尾灯从"一个圈"变成两层递进的回环。
    trace(t => {
      const ang = t * TAU;
      return rump(side * (.468 + .102 * Math.cos(ang)), .792 + .030 * Math.sin(ang));
    }, 52, tail, 1.72, .050);
    // 侧围上的尾灯包角：两条亮带绕过转角向后翼子板收尖。
    for (const [h, g, s0, s1] of [[.855, 1.55, 2.415, 2.19], [.80, 1.02, 2.39, 2.22]]) {
      trace(t => flank(mix(s0, s1, t), h - .022 * t, side, .010), 44, tail, g, .062);
    }
    // 后轮后的黑色导流口描边。
    line([flank(2.035, .56, side, .010), flank(2.10, .42, side, .010), flank(2.195, .26, side, .010)],
      32, metal, .42, .055);
  }
  const rear = (t, h) => rump(t, h);
  patch((u, v) => rear(2 * u - 1, mix(.165, 1.018, v)), 68, 30, 3900, (u, v, [, h, w]) => {
    const t = Math.abs(2 * u - 1), a = Math.abs(w);
    // 横贯尾部的熏黑灯腔，XIAOMI 字标和红色回环都嵌在其中。
    if (t < .96 && h > .722 && h < .89) return [glass, .030];
    if (h < .24) return [glass, .055];
    // 大尺寸黑色下扩散器、银色牌照框、两侧银灰导流槽里的横向红色反光条。
    if (h < .575 && t < .74) {
      if (t < .37 && h > .345 && h < .552) return [metal, .72];
      if (h > .352 && h < .398 && t > .375 && t < .70) return [tail, 1.02];
      if (h > .248 && h < .352 && t > .36 && t < .72) {
        return [metal, .44 + .24 * Math.exp(-(((h - .30) * 26) ** 2))];
      }
      return [glass, .042];
    }
    return [metal, .66 + .22 * Math.cos(v * 10) + .20 * Math.exp(-(((h - .62) * 11) ** 2))];
  });
  // 扩散器鳍片、下沿与鸭尾高光。
  for (const t of [-.56, -.39, .39, .56]) {
    trace(y => rump(t, mix(.18, .27, y)), 8, metal, .40, .055);
  }
  trace(t => rump(mix(-.80, .80, t), .192), 124, metal, .78, .062);
  for (const side of [-1, 1]) {
    for (const [h, g, sz] of [[.364, 1.05, .050], [.376, 1.52, .058], [.388, 1.12, .050]]) {
      trace(t => rump(side * mix(.385, .69, t), h + .006 * Math.sin(t * Math.PI)), 34, tail, g, sz);
    }
  }
  trace(t => deck(2.365, (2 * t - 1) * .79), 108, metal, 1.30, .065);
  trace(t => deck(2.30, (2 * t - 1) * .88), 126, chrome, .52, .050);
  for (const side of [-1, 1]) {
    trace(t => deck(mix(2.02, 2.39, t), side * .88), 92, metal, 1.18, .066);
  }

  // 真实车牌：亮银粒子铺满牌面，只在点阵笔画处"留洞"，让后面的深色天空/暗底显出 "xiaomi SU7" / "SU7"。
  const plateHit = (x, h, o) => {
    const cols = o.text.length * 4 - 1;
    const col = Math.floor((o.dir * x + cols * o.cellX / 2) / o.cellX);
    const row = Math.floor((o.hTop - h) / o.cellH);
    if (col < 0 || col >= cols || row < 0 || row >= 5) return false;
    const cc = col % 4;
    return cc < 3 && !!(PLATE_GLYPHS[o.text[Math.floor(col / 4)]][row] & (4 >> cc));
  };
  const putPlate = (o, surface) => {
    const cols = Math.max(1, Math.ceil(2 * o.halfW / o.bgX));
    const rows = Math.max(1, Math.ceil((o.h1 - o.h0) / o.bgH));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const vx = -o.halfW + (c + .5) * 2 * o.halfW / cols;
        const h = o.h1 - (r + .5) * (o.h1 - o.h0) / rows;
        const x = o.dir * vx;
        if (plateHit(x, h, o)) continue;
        for (let k = 0; k < 3; k++) {
          const jx = x + (k - 1) * .0015, jh = h + ((k % 2) * 2 - 1) * .0014;
          point(surface(jx, jh), plateTone, .88, o.pointSize, CAR_KIND.trim);
        }
      }
    }
  };
  putPlate(PLATES.front, (x, h) => [PLATES.front.s - .006, h, x]);
  putPlate(PLATES.rear, (x, h) => [rearS(h) + .018, h, x]);
  // 牌面只写深度：把车身/格栅粒子挡在牌后，字洞才透得出干净暗底。
  patch((u, v) => [PLATES.front.s, mix(PLATES.front.h0, PLATES.front.h1, v),
    mix(-PLATES.front.halfW, PLATES.front.halfW, u)], 2, 2, 0);
  patch((u, v) => {
    const h = mix(PLATES.rear.h0, PLATES.rear.h1, v);
    return [rearS(h) + .012, h, mix(-PLATES.rear.halfW, PLATES.rear.halfW, u)];
  }, 2, 2, 0);

  // 银色机盖 MI 标：圆角方框加两枚竖条。
  const badge = (x, y) => {
    const p = deck(-2.29 + y * .082, x * .115);
    p[1] += .016;
    return p;
  };
  trace(t => {
    const square = v => Math.sign(v) * Math.sqrt(Math.abs(v));
    return badge(.5 * square(Math.cos(TAU * t)), .5 * square(Math.sin(TAU * t)));
  }, 44, chrome, 1.64, .042);
  for (const x of [-.24, .24]) trace(t => badge(x, mix(-.27, .27, t)), 8, chrome, 1.72, .035);

  // 尾部 XIAOMI 点阵字标，嵌在熏黑灯腔的上半部、红色灯带正上方。
  const paintText = (text, t0, hTop, stepT, stepH, gain, size) => {
    const cols = text.length * 6 - 1;
    [...text].forEach((ch, i) => GLYPHS[ch].forEach((bits, row) => {
      for (let col = 0; col < 5; col++) {
        if (!(bits & (16 >> col))) continue;
        const t = t0 - ((i * 6 + col) - (cols - 1) / 2) * stepT;
        const p = rump(t, hTop - row * stepH);
        p[0] += .016;
        point(p, chrome, gain, size);
      }
    }));
  };
  paintText('XIAOMI', 0, .857, .0068, .0050, 1.45, .029);

  patch((u, v) => [mix(-2.32, 2.32, u), .172, mix(-.82, .82, v)], 2, 2, 0);

  const shell = new THREE.BufferGeometry();
  shell.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  shell.setIndex(indices);
  return shell;
}

// 只写入深度。沿视线后退少许，给表面粒子及其光晕留出空间。
export function createSu7Mask(uniforms) {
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

// 兼容旧命名，外部只关心 SU7 车体时不必带型号。
export { sampleSu7 as sampleCar };
