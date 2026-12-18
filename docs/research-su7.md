# Xiaomi SU7 — design research for a night-time particle model (front-left 3/4 view)

> **后续造型调整（2026-12-18）**：用户随后提供了四张实拍/官图参考（前脸、侧面、尾部、轮毂），要求把车做成图里的钛银灰 SU7。最终实现因此改用中性钛银车漆与亮银饰条，并补上了分段银色顶盖、四道水平矩阵灯带、大格栅与竖向导流槽、`xiaomi SU7` / `SU7` 点阵车牌、熏黑灯腔 `XIAOMI` 字标、大小双环光环尾灯、黑化扩散器及红色反光条、五瓣亮银描边轮毂。下文关于卡布里蓝/海湾蓝的配色建议仅作为前期调研记录保留，不再是当前实现。

Researched 2026-12-18 by `su7-research` (shared task `task-1`). Scope: exterior geometry, front-left 3/4 night look, reference images, colourways.
Primary references are the **2026 "新一代SU7"** official studio images (the facelift, 卡布里蓝 hero colour), because those are the cleanest high-res assets. Where the 2024 first-gen differs, it is called out.

**Reference convention used below:** `L` = 4997 mm, `W` = 1963 mm, `H` = 1440 mm (Max; 1455 std/Pro first-gen). `t` = longitudinal fraction from the nose tip (0 = front bumper, 1 = rear bumper). Car right-hand = +x, up = +y. Everything measured from the official 2026 side render (`docs/references/su7-my2026-side-official.png`, 1915×839) is marked **[render]**: it reads ±3 % and is slightly stylised (the render's front overhang is ~60 mm shorter and its 20" wheel ~10 % larger than the data-sheet values), so use it for *shape and station order*, not for hard mm.

---

## 1. Verified dimensions & proportions

| Item | Value | Applies to | Source / confidence |
|---|---|---|---|
| Length | **4997 mm** | all SU7 (2024, 2026, Max); Ultra is wider/longer with aero kit | Official 2024 config page (archived `web.archive.org/.../xiaomiev.com/car-config`); Wikipedia; AutoHome 2026 trims (4997). **Verified** |
| Width | **1963 mm** (body, excl. mirrors) | all | same as above. **Verified** |
| Height | **1455 mm** std / Pro; **1440 mm** Max (2024) · **1460 mm** std, **1445 mm** Pro/Max (2026, AutoHome) | trim-specific | Official 2024 config; Wikipedia 1440–1455; AutoHome 2026 spec table. **Verified** |
| Wheelbase | **3000 mm** | all | Official 2024 config; Wikipedia. **Verified** |
| Track | **1693 mm front / 1682 mm rear** | 2026 std/Pro/Max (AutoHome); likely same for 2024 | AutoHome series 6962 config (third-party, not on official page). **Good secondary** |
| Wheels / tyres | front **245/40 R20 → Ø704 mm**; rear **265/40 R20 → Ø720 mm** (20" 梅花 / 运动 / 锋刃). 21": 245/35 R21 Ø705 / 265/35 R21 Ø719. 19" low-drag: 245/45 R19 Ø703. 2024 std 19" low-drag was 245/45 R19; 2026: all trims 265 mm rear tyres. | all | Official 2024 config; 2026 page (“全系升级265mm后宽胎”). **Verified** |
| Wheelbase : wheel Ø | ≈ **4.26×** (front), ≈ 4.0× at rear | — | derived |
| Front overhang | **≈ 0.95 m** (render 0.91 m; front axle at t = 0.183 [render]) | — | Derived/render — **not published on official config pages**. Use ≈ 0.18–0.20 L; 975/1022 mm is the usual quoted split (sums exactly to 4997−3000) but I could not pull a primary citation through the sandbox. |
| Rear overhang | **≈ 1.00–1.02 m** (render 0.97 m; rear axle at t = 0.806 [render] / official ratio 0.795) | — | derived; shorter than the YU7's tall SUV tail, one of the key "sedan vs SUV" cues |
| Minimum turning radius | 5.7 m | — | official 2024 config |
| Cd | 0.195 (2024 first gen); 2026 page does not restate it | — | official 2024 |
| Kerb weight | 1980–2205 kg (2024); 2026 std 2055 / Pro 2180 / Max 2280 kg | trim | Wikipedia; AutoHome |

### Proportions to build to (use these, not the pixel mm)
From the official 2026 side render (station order is solid; values ±0.02 L):

| Landmark | t (fraction of L) | ≈ m from nose | Height above ground (H=1440) |
|---|---|---|---|
| Nose tip / front bumper extreme | 0.000 | 0.00 | — |
| Hood leading edge (top of nose) | 0.02 | 0.10 | ≈ 0.65–0.67 m |
| **Front axle** (hub centre) | **0.195** (render 0.183) | 0.975 (render 0.914) | hub 0.352 |
| Fender crown / top of front arch | 0.17–0.21 | 0.85–1.05 | ≈ 0.93 m |
| **Cowl / windshield base** (hood rear edge) | **0.298** | 1.49 | ≈ 1.15 m |
| **Roof leading edge** (top of windshield, black roof starts) | **0.445** | 2.22 | ≈ 1.38–1.40 m |
| **B-pillar** | **0.54** | 2.68 | roof ≈ 1.43 |
| **Roof apex** | **0.565** | 2.82 | **1.44 m** |
| Rear glass header / roof ends | 0.81 | 4.06 | ≈ 1.26 m |
| **Rear axle** | **0.795** (render 0.806) | 3.975 | hub 0.36 |
| **Ducktail / deck lip** | **0.985** | 4.93 | ≈ 1.00 m |
| Tail extreme (bumper) | 1.000 | 4.997 | bumper face from ~0.45 to ~1.05 m |

Derived ratios:
- **Hood : cabin/glasshouse : trunk deck = ~30 % : ~51 % : ~19 %** (hood ≈ 1.49 m; windshield base → roof end ≈ 2.57 m; roof end → tail ≈ 0.94 m).
- **Roof peak sits at ≈ 56.5 % L / 61.5 % of the wheelbase**, i.e. just behind the B-pillar and slightly rear of the car's midpoint — not above the driver. The roof is essentially flat only from t≈0.54 to t≈0.60 and then falls gently (t=0.71 → h≈1.35; t=0.81 → 1.26) — a long, shallow fastback, not a hatchback.
- **Beltline** (window bottom) ≈ **0.99–1.00 m** high, i.e. **≈ 69 % of H**; visible glass band ≈ **0.26 H (≈ 380 mm)**; roof→beltline (greenhouse) ≈ 440 mm. This low glasshouse + low roof is the single strongest "sedan not SUV" signal.
- Roofline vs YU7: YU7 is 1600 mm tall (+160 mm), 33 mm wider, same WB/length; its roof is 150 mm higher at the same t and the beltline is ~0.25–0.3 m higher. Do not lift the SU7 cabin.
- Stance: wheels are large relative to H (Ø704/1440 = 0.49 H; "2X轮高比" marketing = body height ≈ 2× wheel Ø). Ride height low: rocker bottom ≈ 0.13 H above ground in the render; front lip similar. The tyres basically fill the arches.
- Official marketing also claims "3X 轮轴比" (not defined publicly; don't model to it). "1.36X 宽高比" = 1963/1440 = 1.363 ✓.

### What the 2026 facelift changes (vs 2024 first gen)
- New hero colour **卡布里蓝** (bright azure; official caption: "灵感来自意式海岛的海蚀蓝洞，鲜活、干净").
- **LiDAR standard on all trims** (2024: Pro/Max only).
- Front **4-piston fixed calipers standard** (std/Pro non-Brembo, Max Brembo; 2024 std/Pro had plain floating calipers).
- **265 mm rear tyres on all trims**; 20" 梅花 on std is now possible; new 20" 锋刃 wheel (std/Pro only), new 21" 双层锻造梅花.
- **半隐藏式门把手**: 2026 = mechanical exterior pull bar with backup power; 2024 = recessed flap.
- "水滴" headlights & "光环" tail-lamp get cleaner internal detail (see §2). Overall body, roofline and proportions are unchanged.
- 2026 19"/20"/21" wheels offered: 19" 钻石, 20" 米型, 20" 梅花, 20" 锋刃, 21" 运动, 21" 双层锻造梅花.

---

## 2. Styling notes for the front-left 3/4 night view

Framing assumption: camera ~35–40° left of the nose, 8–12° above the car, 35–50 mm-equivalent. You see: nose + left headlight, left front fender and wheel, hood ridges, windshield/roof/LiDAR, left doors, left mirror, left rear wheel and part of the tail halo; the right side is foreshortened. The car's "face" is all in the front 1/3; the tail is only a secondary read.

### 2.1 "Water-drop" (水滴) headlights — the signature
- **Outline:** one smooth teardrop/almond per side, horizontal, spanning roughly **x 60→490 mm from the nose (≈ 430 mm long), 190–210 mm tall**, set into the front fascia at hub-ish height (lamp centre ≈ **0.66–0.68 m** above ground [render]), angled slightly up and wrapping around the fender corner. **Pointed end inboard/low** (toward the grille), **thick rounded end outboard/high**. No separate DRL "eyebrow" sticking out; everything is inside one dark teardrop lens.
- **Horizontal split:** a single **broad white horizontal DRL blade runs the full length** of the housing, from the inboard point to the outboard top; it visually halves the lamp into an upper and lower half. Above the blade: 2 projector cells; below it: 2 cells (2×2 on the outer ~2/3 of the lamp). In the 2024 first gen it is a bright ribbed bar; the 2026 is a cleaner "light blade".
- **Inner detail (2026, see `su7-my2026-headlight-official.png`):** black smoked housing; each of the 4 cells sits in a small **D-shaped / angular chrome bezel**; a short vertical white light slash between the cell pairs; a **chrome boomerang** at the inboard upper corner; a thin **chrome arc under the blade** along the lower edge; a **chrome hook** at the outboard edge; a tiny "XIAOMI" pixel wordmark on the outboard lens edge. 2024: cells are satin rounded squares with two short vertical dashes between pairs.
- **Night read:** the horizontal white blade + low-set cool-white cells should be the brightest thing on the car (emissive ~3–6 with ACES, tint #EAF6FF); tiny amber side-marker at the outer corner (2026 teaser shows faint amber reflectors on the outer lower lens) is optional. The teardrop's *top edge* should be a continuous highlight along the fender shut line.
- Not YU7: SU7's lamp is a single enclosed teardrop with no through-duct; YU7 has a vent **above** the headlight and a large exit opening near the windshield in a clamshell hood. Do not cut a duct through the SU7 lamp.

### 2.2 Front bumper / intake
- Low, wide, smooth nose. **Central lower intake:** trapezoidal black opening low in the bumper (radar behind it), about 0.28–0.40 m high, on the 36-1 image occupying the middle ~45 % of the front width. **Two vertical triangular side air-curtain intakes** in the bumper corners under/behind each headlight (dark slits at t≈0.02–0.05).
- **Black lower splitter/lip** runs around the nose, body-colour vertical "blade" framing the corner inlets; small **"mi" badge** on the nose (centre, above the intake). No grille mesh texture — keep it a soft dark recess.
- 2026's front bumper is slightly cleaner than 2024 but same architecture; model 2026 if using the 2026 refs.
- At night the intake is nearly black: read it via the specular rim along its upper lip, not by detail.

### 2.3 Hood creases
- Long clamshell hood (≈ 1.49 m, ~30 % L), high cowl, low nose. **Two prominent creases/ridges** start near the A-pillar base / fender tops and run forward and inboard toward the nose, defining a shallow **central valley** between them; plus a subtle outer shoulder crease along the fender. The fender arches are pronounced "muscle" crowns slightly above the hood edge (the "175° 涟漪曲面" surfacing).
- The hood shut line runs along the top of the fender; front edge closes to the nose with a soft rounded lip.
- In the front-left 3/4 view these two ridges catch a long specular streak from the key light — model them as gentle (0.02–0.03 m amplitude) Gaussian ridges, not hard facets.

### 2.4 Roofline / greenhouse
- **Fastback**: windshield base t≈0.30 → roof leading edge t≈0.445 (rake ≈ 27–30° from horizontal) → flat-ish top to t≈0.60 → one long, gently falling roof/rear glass (t 0.60 → 0.81) → short ducktail deck (t 0.81 → 0.985). Rear glass header at ≈1.26 m; deck lip at ≈1.00 m: the rear glass is a shallow slope, NOT a vertical hatch.
- **Black roof** (panoramic glass, black pillars) contrasting the body colour; the roof reads as a thin black band from the side. Side glass dark tinted; continuous **black window band** with black B-pillar and a **rear quarter glass that tapers to a point**. **Frameless doors** → no window frames; shut line for the front door runs just behind the fender vent, rear door shut line hides in the C-pillar/quarter.
- **LiDAR "瞭望塔"**: black pebble/dome on the roof leading edge, centre; ≈ **140 mm wide, 45–50 mm tall**, ~0.26–0.30 L from the nose... in [render]: x≈0.445–0.46 L, sitting on the roof's front edge just ahead of the apex. Rounded capsule/dome with a glossy dark glass window facing forward, body-colour or black cap; 2026 standard on all trims. It visibly **breaks the roofline silhouette** in the 3/4 view — include it (small dark bump with a bright specular dot), it is a strong SU7 cue. Plus a shark-fin antenna near the rear of the roof (t≈0.77–0.80).

### 2.5 Doors, handles, mirrors, fender vent
- **Semi-hidden flush handles**: small, slim, body-colour horizontal pull bars lying flush in a shallow recess on the door shoulder just under the beltline; front handle around t≈0.54–0.57 (right under the B-pillar region, on the door), rear around t≈0.67–0.70. 2026: mechanical pull-with-backup; 2024: flush flap you press. From 3/4 they are tiny dark slots with a chrome/body highlight — a 15–20 mm deep inset, 110–130 mm long.
- **Side mirrors**: frameless teardrop "水滴" mirrors on a short door-mounted stalk at the A-pillar base (t≈0.31–0.35), body-colour cap on top, black lower/glass, integrated turn signal strip (not needed at night). Slim, not SUV-chunky.
- **Fender vent + side camera**: a black gloss blade/wedge sitting **directly behind the front wheel arch**, at the leading edge of the front door (t≈0.215–0.245), rising rearward; roughly **200 mm long × 100 mm tall**, with a camera lens (dark circle) inside and a slim bright chrome top edge. This is a very recognisable SU7 detail in front-left 3/4 — worth a small dark inset + chrome highlight.
- **Side skirt**: body-colour rocker with a slim black lower lip; a shallow scallop/crease runs along the lower door between the wheels; rocker bottom ≈0.13 H above ground. No SUV cladding.
- **Charge-port flap**: rounded rectangle on the **left rear quarter** above/behind the rear wheel (t≈0.90–0.94), body colour, shut-line only. It is visible in the front-left 3/4 only if far enough around; a thin dark outline is enough.

### 2.6 Wheels, calipers, tyres
- **20" 梅花 wheels** (the iconic SU7 wheel, on all official 2026 hero images): 5 broad dark-grey spokes, each splitting into a **forked pair** near the rim; a bright **diamond-cut/machined silver outline** forms five hollow petal/pentagon loops around the perimeter (the "plum blossom"); dark pockets between; 5 lug bolts around a round hubcap with "mi" logo. Rim silver ≈ #C9CDD6, pockets ≈ #16181C, tyre ≈ #0B0C0E.
- Other 2026 options: 19" 钻石 (petal low-drag), 20" 米型 (body-colour aero inserts), 20" 锋刃 (std/Pro), 21" 运动 (black 5-spoke), 21" 双层锻造梅花. **Use 20" 梅花** for the hero — it is the easiest to read in particles (5 loops + 5 forks) and matches the official 3-1 side ref.
- **Brake calipers**: 2026 official photos: **red calipers with white "brembo" script** (front 4-piston; rear smaller, often not visible). 2024 launch render: yellow calipers (Max). For the dark Christmas scene, red caliper is the better accent (warm pop inside the wheel); gold caliper also works with a blue body. Caliper sits behind the spokes at ~2–3 o'clock on the front-left wheel, ~9–10 o'clock on the left rear. Silver drilled brake disc behind.
- Tyres: 245/40 R20 front (Ø704) and 265/40 R20 rear (Ø720) — the rear tyre is visibly a touch larger; keep that for stance.
- Wheel arches: rounded, wheel-filling (only ~40–50 mm gap in the 3-1 render).

### 2.7 Rear (secondary in front-left 3/4, but visible on the left edge)
- **Halo tail-lamp ("光环尾灯")**: one **full-width thin red light bar** across the tail with **rounded loop ends that wrap around the rear corners**; smoked black bezel; inside the end loops **concentric layered red rings** ("water-ripple" 涟漪) visible in `2-1.png`. At night the red halo is the brightest rear element; the outer wrap on the left is what you see from the front-left 3/4.
- **Ducktail**: trunk lid ends in an integrated **up-kicked lip** at ≈1.00 m (≈0.985 L). **Active spoiler** (Max standard 2026; optional/absent on lower trims) — when raised it adds a second blade above the lip; studio 3-2/3-3 show it stowed flush. Keep it stowed for a clean fastback silhouette unless you want the "raised" look.
- Tail badges: **"XIAOMI" lettering** centred on the trunk above the lamp; **"小米"** left, **"SU7"** right (add "Max" for Max). Plate recess in the middle of the rear bumper with "xiaomi SU7". Black lower diffuser with two red reflectors and vertical corner vents; no exhausts.
- Rear canvas: short deck + shallow glass; the SU7's rear is much lower and shorter than YU7's (YU7: 1600 mm tall, wing + 22° ducktail lip and a taller tailgate).

### 2.8 Badges & lettering summary
- Nose: small **"mi"** emblem centred above the intake (and, on the 2026, a tiny "XIAOMI" wordmark at the headlamp outer edge if you have the particle budget).
- Wheels: "mi" centre caps; **"brembo"** white script on red front calipers.
- Rear: "XIAOMI" wordmark; "小米" / "SU7" (Max) badges. So little that in particles: nose "mi" as 2–3 bright dots or a small emblem quad; wheel caps as a small light dot; "XIAOMI" on the rear only if the tail is in frame.

### 2.9 SU7 vs YU7 — what makes the silhouette read as SU7
| Cue | SU7 (this model) | YU7 (original project car) |
|---|---|---|
| Body | Low 4-door **fastback sedan**, H ≈ 1.44–1.46 m, W 1963, L 4997 | Mid-large SUV coupé, H 1600, W 1996, L 4999, same 3000 WB |
| Roof | Peak at 0.565 L, 1.44 m; long shallow fastback rear glass → short deck | Roof ≈150 mm higher; taller, boxier tailgate |
| Glasshouse | Slim, ~0.26 H band, beltline ~1.0 m; tapered quarter glass | Taller greenhouse, higher beltline |
| Overhangs | front ≈0.95 m, **rear ≈1.0 m**, wheel-filling arches | taller bumpers/SUV overhangs; 21" wheels up to Ø~750 |
| Front | Teardrop lamp with horizontal blade, **no duct**; trapezoid lower intake + vertical air curtains | Vent **above** headlight + big hood exit near windshield; 1960 mm clamshell hood |
| Handles | 半隐藏式 slim pull bar (2026) / flush flap (2024) | inward-folding flush handle with UWB/illumination |
| Rear | Full-width thin red **halo** with loop ends + ducktail lip + active spoiler | Wing spoiler ahead of a 22° ducktail lip integrating the lamps |
| Wheels | 20" 梅花 (5 hollow petal loops), 245/40 R20 f / 265/40 R20 r | larger SUV tyres (21" on top trims) and a higher wheel-arch fill |
| Calipers | red Brembo (2026 photos) / yellow (2024 Max) | brand-dependent |

---

## 3. Reference images

### 3.1 Downloaded to `docs/references/` (all public official Xiaomi CDN, verified HTTP 200, 2026 SU7)
1. **`su7-my2026-front-34-official.png`** — 2560×1596, official 2026 front-left 3/4 street shot, 卡布里蓝, 21" 运动 black wheels, LiDAR on roof, "xiaomi SU7" plate, dusk/street background. The single best match for our camera angle. Source: `https://s1.xiaomiev.com/activity-outer-assets/0328/images/su7_20260319/pc/36-1.png`.
2. **`su7-my2026-side-official.png`** — 1915×839, pure side studio profile, 卡布里蓝, 20" 梅花, black roof, red calipers, LiDAR bump, rear fin, rear spoiler. Used for all station measurements. Source: `https://s1.xiaomiev.com/activity-outer-assets/0328/images/su7_20260319/pc/3-1.png`.
3. **`su7-my2026-headlight-official.png`** — 1433×839 macro of the left headlight on 卡布里蓝. Use for the teardrop outline, horizontal DRL blade, 4 lens cells, chrome boomerang/hook and wordmark. Source: `.../su7_20260319/pc/4-1.png`.
4. **`su7-my2026-wheel-20-meihua-official.png`** — 839×760 close-up of the 20" 梅花 wheel with red Brembo caliper, silver disc and Michelin tyre on the front corner. Source: `.../su7_20260319/pc/7-3-1.png`.

Kept alongside the four official renders: `su7-front-quarter-shanghai.jpg` (real street front-left 3/4, 熔岩橙 first-gen, Wikimedia Commons, CC BY 4.0 S5A-0043) and `su7-rear-max-grey.jpg` (real 雅灰 Max rear 3/4, Commons, CC BY-SA 4.0 茅野ふたば). The other candidate images referenced during research were removed to keep the repository lean.

### 3.2 Additional public direct URLs (not downloaded; verified reachable)
- Rear-left 3/4 studio, 卡布里蓝: `https://s1.xiaomiev.com/activity-outer-assets/0328/images/su7_20260319/pc/3-2.png`
- Tail-lamp macro (concentric red halo rings, "XIAOMI" on smoked lens): `https://s1.xiaomiev.com/activity-outer-assets/0328/images/su7_20260319/pc/2-1.png`
- 20" 梅花 wheel alone: `https://s1.xiaomiev.com/activity-outer-assets/0328/images/su7_20260319/pc/7-3.png`
- LiDAR close-up: `https://s1.xiaomiev.com/activity-outer-assets/0328/images/su7_20260319/pc/31-1.png`
- 2024 first-gen 海湾蓝 pure side studio (for the launch identity): `https://s1.xiaomiev.com/activity-outer-assets/0328/images/su7/pc/section_6_1.jpg`
- 2024 first-gen 霞光紫 studio: `https://s1.xiaomiev.com/activity-outer-assets/0328/images/su7/pc/section_6_4.jpg`
- Official 2026 page: `https://www.xiaomiev.com/su7` · Official 2024 config archive: `https://web.archive.org/web/20241204131349/https://www.xiaomiev.com/car-config`
- Commons file pages (CC): `https://commons.wikimedia.org/wiki/File:(CHN-Shanghai)_Private_Xiaomi_SU7_%E6%B2%AAA7WE106_2024-11-24.jpg`, `https://commons.wikimedia.org/wiki/File:Xiaomi_SU7_MY2026_IMG01.jpg`, `https://commons.wikimedia.org/wiki/File:Xiaomi_SU7_MY2026_IMG02.jpg`

(Sandbox note: Wikimedia's `upload.wikimedia.org` is reachable but `commons.wikimedia.org` API timed out; search engines are blocked from this sandbox except the image proxy used earlier. All official Xiaomi CDN links above returned HTTP 200.)

---

## 4. Colourways for the dark Christmas particle scene

Official 2024 colour names and sampled chip colours (from the official config page swatches; chip colours are the digital paint, the lit render highlights are much brighter):

| Official name | Chip (sRGB) | Lit highlight on studio render | Notes |
|---|---|---|---|
| **海湾蓝** (launch hero) | `#1B8497` | `#3FC2CE` | Teal blue-green. The signature first-gen colour. |
| **霞光紫** | `#6C6074` | `#C6B6CC` | Muted mauve/violet; purple only appears under strong cool rim light. |
| **雅灰** | `#848486` | `#B5B4B5` | Neutral light grey; best form reading. |
| **橄榄绿** | `#606F52` | `#B8BAA2` | Olive/sage green. |
| **珍珠白** | `#CFD0D4` | `#EAEEF3` | Pearlescent white. |
| **钻石黑** | `#2A2F38` | `#7A7982` | Black with a blue-grey sheen; nearly invisible at night. |
| **流星蓝** | `#617B99` | `#879BB6` | Muted steel blue. |
| **熔岩橙** | `#CC652C` | `#E2916A` | Launch orange; warm. |
| **寒武岩灰** | `#455368` | `#94A1BA` | Dark blue-grey. |
| **卡布里蓝** (2026 hero) | `#3988CF` (lit `#238DE8`, door `#2697F0`, hood `#1B87E1`) | — | New-gen azure; our 2026 official refs are this colour. |

### Verdict for a gold-green Christmas palette on a dark night
1. **Recommended hero — 海湾蓝 (teal).** A blue-green body sits between the deep emerald tree and the navy night, and its cyan is the near-complement of warm gold/amber, so the gold baubles/scarf rim lights make it glow. It is the authentic SU7 launch colour. Keep the **tree a deeper, yellower emerald** (#0C3B2E→#1E6B45) and not teal, so the car doesn't merge with the tree. This gives the most "Christmas + Xiaomi SU7" identity.
2. **If modelling the 2026 facelift look (our official refs) — 卡布里蓝.** Brighter azure (#238DE8 body, #3988CF chip) — the classic blue + gold + green combo; reads cleanest in particles and against gold. Gem of a "night blue".
3. **霞光紫 — most dramatic alternative, not the default.** Violet is the complement of yellow-green, so on paper it pops hardest against gold/green; under warm gold key it turns mauve, under a cool violet rim (`#C77DFF`) it looks royal. Downside: the official chip is desaturated and dark — in a dark navy scene it sinks into the background unless you give it 2× rim/edge light. Use only if you want a "midnight aurora / mysterious" mood and budget extra rim light; keep the scarf scarlet (not burgundy) then.
4. **橄榄绿 — least recommended.** It is close in hue and value to the tree and goes brown/olive under warm light; only works if the tree is cold emerald and the car gets a distinct warm/cool rim. 
5. **Neutrals:** 珍珠白 is the "snow / winter" option and takes gold+green light beautifully (best for showing off particle form), 雅灰 is the elegant low-risk automotive option and shows every highlight. 熔岩橙 gives strong warm contrast against teal/gold but competes with the gold and feels less night-like. 钻石黑 loses form — avoid.

### Machine-friendly palette (sRGB for uniforms) + linear values
PBR: if using `MeshStandardMaterial`/`MeshPhysicalMaterial` with `renderer.outputColorSpace = SRGBColorSpace`, pass hex through `THREE.Color` (it converts to linear). If writing raw linear vectors, use the values below.

| Colourway | Body base (sRGB → linear) | Shade / lower-body | Metallic highlight | Flake / mid | Gold key light | Cool rim (HDR) | Caliper |
|---|---|---|---|---|---|---|---|
| **A 海湾蓝** | `#16879B` → (0.0080, 0.2423, 0.3278) | `#0A4C5C` → (0.0030, 0.0723, 0.1070) | `#7FEAF0` → (0.2122, 0.8228, 0.8714) | `#4FD5DF` | `#FFC45C` → (1.0, 0.552, 0.107) × 2–3 | `#6FF0FF` × 3–5 | red `#E23A2E` → (0.7605, 0.0423, 0.0273) |
| **B 卡布里蓝** | `#1F8FE6` → (0.0144, 0.2747, 0.7896) | `#0C3F7A` | `#8FD8FF` | `#3FB0F5` | `#FFC45C` × 2–3 | `#7FD4FF` × 3–5 | red `#E23A2E` |
| **C 霞光紫** | `#6C6074` → (0.1500, 0.1170, 0.1746) | `#3A3044` → (0.0423, 0.0296, 0.0578) | `#D9C2E8` → (0.6939, 0.5395, 0.8070) | `#B28CCF` | `#FFCF8A` × 2–3 | `#C77DFF` × 4–6 | gold `#F2B11C` → (0.8879, 0.4397, 0.0116) or red |
| **D 橄榄绿** | `#5E6C50` → (0.1119, 0.1500, 0.0802) | `#2E392B` | `#A8B293` → (0.3916, 0.4452, 0.2918) | `#7F916E` | `#FFC45C` × 2–3 | `#BFE9C8` × 2–4 | red `#E23A2E` |
| **E 雅灰** | `#848486` → (0.2307, 0.2307, 0.2384) | `#4A4B4E` | `#E8E9EC` | `#A6A7AA` | `#FFC45C` × 2 | `#9FE8FF` × 2–3 | red `#E23A2E` |
| **F 珍珠白** | `#D9DCE0` → (0.6939, 0.7157, 0.7454) | `#9EA3AA` | `#FFFFFF` | `#EDEFF2` | `#FFC45C` × 2 | `#BFEFFF` × 2–3 | red `#E23A2E` |

Shared materials: wheel face `#C9CDD6` (0.5841, 0.6105, 0.6724) metallic 0.9 / rough 0.25; wheel pocket `#16181C`; tyre `#0B0C0E` rough 0.9; glass / roof black `#0A0C10` rough 0.08 + low-opacity; chrome trim `#D7D9DD`; **taillight emissive** `#FF2A36` → (1.0, 0.0232, 0.0369) × 2–4; **headlight DRL** `#EAF6FF` × 4–6; **LiDAR glass** `#05070B`; tree/bauble palette for context: deep emerald `#0C3B2E` → (0.0037, 0.0437, 0.0273), gold `#FFC45C`, warm white `#FFF2D6`, scarf red `#D62828`.

Lighting recipe that makes all of these read at night (ACESFilmic, exposure ≈ 1.0):
- **Warm gold key** from camera-left/front-high (`#FFC45C`, HDR 2–3), grazing the hood/fender ridge and the side shoulder → gives the "Christmas" warmth.
- **Cool cyan/violet rim** from rear-right (`#6FF0FF` or `#C77DFF`, HDR 3–5) → separates roof, LiDAR, rear quarter and tail halo from the dark background; this is what makes the silhouette pop.
- **Low warm bounce/ground glow** (`#FFB347`, low intensity) under the rocker to lift the wheels and skirt.
- **Headlights** as bloom sources along the horizontal blades (the strongest white in frame); **taillight halo** as a thin red line.
- Optional: tiny sparkles on the wheel silver rim and hood flakes; keep body roughness 0.3–0.4 metallic 0.6–0.8 so the gold/cyan lights streak on the body like the studio renders.

For particles: the body base colour is what the particle sprite should carry; the highlight/shade columns map to a 3-stop gradient along y (roof/shoulder bright, lower body dark). 卡布里蓝/海湾蓝 with a warm-gold key + cool-cyan rim is the safest high-contrast combo; 霞光紫 needs the rim boosted.

---

## 5. Practical model checklist (front-left 3/4 at night)
- [ ] Overall: L/W/H = 4997/1963/1440; wheelbase 3000; axles at t≈0.195 / 0.795; wheels Ø704 f / Ø720 r; car sits low (rocker ≈ 0.13 H above ground).
- [ ] Long hood (~1.49 m) + low cowl; roof peak t≈0.565 at 1.44 m; fastback single gentle fall to rear glass header t≈0.81; ducktail lip at t≈0.985, h≈1.00 m; short tail beyond.
- [ ] Slim black glasshouse: beltline ~1.0 m, glass band ~0.4 m, black roof, black pillars, frameless doors, pointed quarter glass.
- [ ] Teardrop headlight with a full-length horizontal white blade, 2×2 cells, dark smoked housing; low central trapezoid intake + vertical corner air curtain + black lip.
- [ ] Two hood ridges + fender crown; 175°-ripple surfacing on the side.
- [ ] LiDAR pebble on the roof leading edge; shark fin; left mirror on door stalk; fender vent/camera blade ahead of front door; flush pull handles; left-rear charge flap; body-colour rocker with black lower lip.
- [ ] 20" 梅花 wheel (5 forked spokes, 5 machined loops, dark pockets, "mi" hub, red front caliper with white script, silver disc).
- [ ] Rear (if in frame): full-width thin red halo with rounded loop ends wrapping the corners, "XIAOMI" + "小米"/"SU7" badges, black diffuser.
- [ ] Do NOT add YU7 cues: no through-headlight duct/hood exit, no SUV-height roof, no wing ahead of the tailgate.
- [ ] Night lighting: warm gold key from front-left, cool rim from rear-right, emissive DRL blade + red halo, gold/green tree behind, red scarf foreground.

## 6. Sources
- Xiaomi official 2026 SU7 page — `https://www.xiaomiev.com/su7` (HTML read 2026-12-18; colour caption 卡布里蓝, 3X轮轴比, 全系标配激光雷达, 电动尾翼 Max 标配, 全系升级265mm后宽胎, 标准/Pro 前四活塞固定卡钳 / Max Brembo, wheel captions).
- Xiaomi official 2024 SU7 config page (archived) — `https://web.archive.org/web/20241204131349/https://www.xiaomiev.com/car-config` (dimensions, colour names, wheel/tyre/caliper/LiDAR/electric-spoiler/half-hidden handle rows).
- Xiaomi official 2024 SU7 marketing page (archived, `www.xiaomiev.com/su7`) — colour chips & studio renders (`section_6_*.jpg`), headlight macro (`section_5_2_right.jpg`).
- AutoHome 小米SU7 series 6962 config page — `https://car.autohome.com.cn/config/series/6962.html` (2026 trims: 4997×1963×1460 / 1445 / 1445, front track 1693, rear track 1682, kerb weights 2055/2180/2280 kg, approach/departure angles).
- Wikipedia "Xiaomi SU7" (en) — infobox 4997×1963×1440–1455, wheelbase 3000, 2024 Cd 0.195, 2026 facelift changes.
- Wikipedia "Xiaomi YU7" (en) — 4999×1996×1600, WB 3000, for the contrast table.
- Official 2026 studio PNGs — `https://s1.xiaomiev.com/activity-outer-assets/0328/images/su7_20260319/pc/*.png` (files used: 36-1, 3-1, 4-1, 7-3-1, plus 2-1, 3-2, 7-3, 31-1 for inspection).
- Wikimedia Commons (CC BY 4.0 / CC BY-SA 4.0 / CC0) — files listed in §3.

Caveats: (1) track and 2026 heights come from AutoHome, not Xiaomi; (2) overhangs are derived (official pages omit them); (3) all [render] measurements are pixel-based on a stylised studio side view and should be used as proportions only; (4) `folio`/`web_search` were unavailable in this sandbox — the official pages and AutoHome were fetched directly, and Wikimedia's API timed out.
