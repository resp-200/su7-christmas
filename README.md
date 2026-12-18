# Galaxy Christmas Tree · 星河粒子圣诞树

## 钛金属色 YU7 Max 粒子版 · 红围巾

[在线体验](https://vincentren2019.github.io/yu7-christmas/) · [下载源码 ZIP](https://github.com/vincentren2019/yu7-christmas/archive/refs/heads/main.zip)

本项目公开源码，保留原作者的使用条件。二创、转载或展示时请注明原仓库及原作者抖音号，详见下方版权声明。

本版基于 [zwxll/galaxy-christmas-tree](https://github.com/zwxll/galaxy-christmas-tree)（原作者抖音号 `Vvxxx1223`，原始版本 `3f8a600`）。车身为程序生成的三维粒子造型，外形按 [YU7 公开尺寸](https://www.ithome.com/0/863/405.htm) 近似建模。

![钛金属色 YU7 Max 与星河圣诞树](./docs/images/yu7-preview.png)

这一版结合[小米的设计说明](https://www.mi.com/uk/discover/article/?id=4838)和 [YU7 Max 实车图册的前脸与侧面照片](https://alwanworld.com/wp-content/uploads/2025/11/2025-XIAOMI-YU7-MAX-White-Purple.pdf#page=4)调整了水滴灯、前风道、车窗和轮辐。前灯内侧压低，灯罩沿翼子板向前探出。尾灯下沿贯通，两端向上回勾，车标上方留空。四个卡钳使用钛灰色。

第四版参考了 [YU7 前灯特写](https://www.carsales.com.au/editorial/details/2026-xiaomi-yu7-suv-arrives-with-go-to-match-the-show-149495/)和 [YU7 Max 实车照片](https://en.guazi.com/products/xiaomi-auto-yu7-2025-00l-blue-9500km-at-5-seats-ndx427plrx.html)。十字灯由一条长横带和两段向外倾斜的短灯组成。两块车牌留白。相对第三版，风挡与 A 柱后移、车鼻向前延伸，前舱延长约 20%，车身中心与树干的水平距离增加约 7%。这些比例用于画面造型。

红围巾系在左侧后视镜支架上。慢转时轻摆，快速拖动时摆幅增大。试着左右换向后停住，两片围巾会先后回摆，流苏最后落下。摆动由 `ScarfMotion` 根据每帧实际转角计算。

## 二次开发

推荐使用 Node.js 22。下载源码并解压，或执行以下命令。

```bash
git clone https://github.com/vincentren2019/yu7-christmas.git
cd yu7-christmas
npm ci
npm run dev
```

打开终端显示的本地地址。按 `R` 回到初始角度，空格暂停或继续自动旋转，拖动查看车身和树的不同角度，按 `X` 一起散开或聚合。

- [车身造型和位置](./src/scene/Yu7Particles.js) 的 `YU7` 常量控制停车位置、车高和方向。整车等比缩小至第一版的 80%，车身纵轴与初始视线在地面的投影成 60°，车头朝左前方。
- [粒子动画](./src/scene/TreeParticles.js) 根据 `CAR_KIND` 区分车漆、饰件、围巾、珠光和星芒。车和树共用点光着色、流光节拍、开场、波纹、星云和倒计时动画。
- 照片默认仅保存在访客浏览器。可按 [Supabase 部署说明](./supabase/README.md) 接入自己的分享服务。
- 运行 `npm test` 检查改动，`npm run build` 生成静态文件，`npm run preview` 预览构建结果。

## 自动部署

本仓库的 [工作流](./.github/workflows/deploy.yml) 在推送到 `main` 后运行测试和构建，仅将 `dist/` 发布到 GitHub Pages。Fork 后如需发布自己的站点，请在自己的仓库启用 Actions，并在 Settings → Pages 中选择 GitHub Actions 作为来源。

## 原项目介绍

基于 **Three.js (WebGL2 GLSL ES 3.00)** 与 **MediaPipe Hands** 构建的互动 3D 星河粒子圣诞树，融合螺旋生长开场动画、多主题切换、可编辑冬日祝福与粒子文字烟花、内置圣诞音乐与真实烟花音效、3D 圆形流金照片画廊、二维码分享与摄像头手势交互。

- **在线体验（GitHub Pages）**：https://zwxll.github.io/galaxy-christmas-tree/
- **抖音教程与作者主页**：抖音号 **`Vvxxx1223`**（抖音主页有详细使用教程视频）

## 效果预览

| 星河圣诞树与绚丽烟花 | 定制粒子文字烟花祝福 |
| :---: | :---: |
| <img src="./docs/images/preview-tree-fireworks.jpg" alt="星河圣诞树与绚丽烟花" width="420" /> | <img src="./docs/images/preview-blessing-text.jpg" alt="定制粒子文字烟花祝福" width="420" /> |

| 3D 粒子照片烟花秀 | 星云散开与圆形流金照片画廊 |
| :---: | :---: |
| <img src="./docs/images/preview-photo-fireworks.jpg" alt="3D 粒子照片烟花秀" width="420" /> | <img src="./docs/images/preview-nebula-gallery.jpg" alt="星云散开与圆形流金照片画廊" width="420" /> |

## 核心特性

- **螺旋生长开场动画 & 轻量 HDR Bloom**：8.7 万+ 分层星河粒子（12 圈波纹底座、四旋臂星盘、螺旋绸带、流苏、十字星芒、飘雪、流星与 SDF 五角星），搭配 1/4 分辨率轻量 3-Pass 泛光，高帧率流畅运行。
- **4 套星河主题平滑切换**：粉金星河、冰蓝极光、经典绿金、紫罗兰星云一键过渡。
- **内置圣诞音乐 & 真实烟花立体声效**：
  - 内置 3 首可切换圣诞曲目（`🔔 Jingle Bells Pop` / `✨ Silent Night Starlight` / `🎄 We Wish You Swing`），采用钟琴音色、Warm Pad 三和弦铺底与雪橇铃沙锤动态合成，支持一键「切歌」。
  - 集成真实录制的烟花升空、空中炸响与噼啪尾音 MP3 立体声样本，以及翻页、散开、聚合、切换主题等交互音效。
  - 统一默认开启按钮，等待粒子首帧渲染后同步起播，并适配 iOS 静音键播放会话与微信内置浏览器解锁。
- **照片粒子烟花秀 & 定制粒子文字烟花**：
  - 点击「烟花秀」或比出烟花手势后进入 `3 → 2 → 1` 粒子倒计时。
  - 若已上传照片，每张照片会依次化作 3D 粒子烟花在夜空中盛大绽放（支持单张居中、双张并排及移动端多组联放）；若未上传照片，也可展示定制的祝福者名字与烟花粒子文字。
- **可编辑冬日祝福语**：支持点击左上角艺术字标题直接修改，或通过工具栏「祝福」编辑开场后的逐字冬日寄语、祝福者名字与烟花文字（本地自动保存）。
- **独立渲染 3D 圆形照片画廊**：最多支持上传 25 张个人照片或生成示例贺卡（IndexedDB 本地持久化 + sRGB 规范化）；圣诞树形态隐藏保持纯净，星云散开态以圆形流金光环徽章优雅浮现，点击、按 `G` 或捏合可放大观赏。
- **二维码云端分享 & 海报保存**：从「照片」上传挂件，点击「分享圣诞树」选择照片或纯文字祝福生成免登录分享二维码，并支持一键保存/移动端系统分享海报；本浏览器可在「管理分享」中重新打开二维码或撤销链接。
- **摄像头手势交互（零拷贝预览 + 可收起悬浮窗）**：
  - ✊ **握拳**：聚合成圣诞树
  - 🖐 **张掌**：散开为 3D 星云与照片画廊
  - 🤏 **捏合**：配合金色指尖准星光圈精准抓取/放回照片（无照片时撒落星光）
  - **3 → 2 → 1**：先伸食指、中指和无名指，再依次收起无名指、中指，触发烟花秀
  - 👋 **移手 & 远近**：采用位移跟随平滑旋转（手移动时跟随旋转、停手即停）与手距动态缩放
- **移动端横屏与沉浸交互**：手机端支持一键切换横屏/全屏；点击画布可同步隐藏或展开右上角同一竖列的设置、音乐与横屏按钮。

## 快捷键与操作

| 操作 | 功能 |
| --- | --- |
| 鼠标拖拽 / 单指滑动 | 旋转 3D 视角 |
| 滚轮 / 双指捏合 | 缩放远近 |
| 点击画布 | 撒落 3D 星光粒子与脉冲波纹（移动端同步切换控制按钮显隐） |
| `Space` | 暂停 / 继续自动旋转 |
| `I` | 重播开场动画 |
| `X` / `2` | 切换「圣诞树 ↔ 星云散开」 |
| `T` / `1` | 切回圣诞树形态 |
| `G` / `Esc` | 抓取最近照片（无照片时打开管理）/ 退出聚焦或停止烟花秀 |
| `M` | 开启 / 静音音乐与音效 |
| `N` | 切换内置圣诞曲目 |
| `R` / `F` / `H` | 重置视角 / 切换全屏 / 收起或展开工具栏 |

## 本地开发

```bash
npm ci
npm run dev
```

测试与生产构建：

```bash
npm test
npm run build
```

分享后端安装与部署见 [Supabase 部署清单](./supabase/README.md)。

## 开源说明与版权声明

- 欢迎大家体验和使用本开源项目！如果喜欢这个项目，欢迎点一个 **Star ⭐** 支持一下！
- 想查看项目演示效果和详细使用教程，欢迎关注我的抖音号：**`Vvxxx1223`**，抖音里有详细使用教程。
- **原创声明**：本项目代码与视觉/交互设计均为个人倾心打造。如需基于本项目进行二次创作、转载、视频展示或用于其他场景，**请务必明确标注原创来源与作者信息（本 GitHub 仓库及抖音号 `Vvxxx1223`）**；未经授权严禁抹除署名、倒卖或违规商用，**侵权必究**。

## 支持作者

制作不易，你的支持是我最大的动力！如果这个作品给你或重要的人带去了冬日里的浪漫与快乐，欢迎稍微支持一下我的作品，感谢使用！

<p align="center">
  <img src="./docs/images/support-alipay.jpg" alt="支持作者支付宝二维码" width="260" />
</p>
