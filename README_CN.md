# GKW RoomTour / 极客湾房间漫游

基于浏览器的第一人称 3D 房间漫游项目，使用 **Gaussian Splatting** 技术渲染极客湾（Geekerwan）办公室的实景 3D 扫描场景。包含多房间探索、展品查看和"猪王追逐"小游戏。

[English Documentation](README.md)

---

## 功能

- **多房间漫游**：10 个房间，每个房间提供低/中/高三档质量的 Gaussian Splat 资源
- **数据驱动配置**：房间、门、碰撞体、出生点、展品均由 JSON 配置文件驱动
- **桌面端操控**：WASD 移动、鼠标视角、指针锁定、`E` 交互、`Shift` 下蹲
- **移动端操控**：虚拟摇杆、触摸视角、下蹲按钮、战斗开火按钮
- **WebXR VR**：支持 Apple Vision Pro 和手柄类头显的沉浸式 VR 模式
- **房间切换**：通过门触发区域实现房间之间的无缝切换
- **展品系统**：点击展品触发区域查看详细说明与图片
- **猪王追逐小游戏**：Boss 战斗，含武器/弹药/血包刷新、敌人生成、Boss 血条
- **设置面板**：渲染质量、视角灵敏度、枪口闪光、准星、调试模式
- **PWA 支持**：可安装为全屏横屏 Web App，支持 iOS 添加到主屏幕
- **调试工具**：碰撞体、门区域、房间边界、展品触发器、实时坐标等可视化调试

---

## 环境要求

- [Node.js](https://nodejs.org/) 22 或更高版本

---

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器（监听所有网络接口）
npm run dev

# 为 WebXR 头显启动本地 HTTPS 服务器
npm run dev:https
```

打开浏览器访问 Vite 输出的地址（默认 `http://127.0.0.1:5173/`）。

Apple Vision Pro 或其他 WebXR 头显在同一局域网访问时，请使用 `npm run dev:https`，在头显浏览器打开 `https://<你的电脑IP>:5173/`，按提示信任自签证书后点击“进入 VR”。WebXR 沉浸式 VR 需要 HTTPS 或其他安全上下文。

Windows 下也可以直接双击 `Start Local Server.cmd`。如果要用头显测试，请使用 `Start Local HTTPS Server.cmd`。

> **注意**：不要直接打开 `index.html`。项目需要 HTTP 服务来加载 ES 模块、JSON 配置和 splat 资源。如果直接打开会看到警告提示。

---

## 生产构建

```bash
npm run build        # 构建到 dist/ 目录
npm run preview      # 预览生产构建
npm run preview:https # 使用本地 HTTPS 预览，便于头显测试
```

构建产物在 `dist/` 目录，可部署到任意静态文件服务器。

---

## 操控方式

### 桌面端

| 按键 | 功能 |
|---|---|
| `W` `A` `S` `D` | 移动 |
| 鼠标 | 控制视角 |
| `Shift` | 下蹲 |
| `E` | 交互（开门/查看展品） |

点击"进入场景"按钮后才会锁定鼠标指针。

### 移动端

| 操作 | 功能 |
|---|---|
| 左下角虚拟摇杆 | 移动 |
| 屏幕空白区域拖动 | 控制视角 |
| 右下角按钮 | 下蹲 |
| 战斗时右侧按钮 | 开火 |

### WebXR VR

| 设备 | 操作 |
|---|---|
| Apple Vision Pro | 凝视 + pinch 选择房门/展品或传送 |
| Quest/Pico/PC VR 手柄 | 左摇杆按头显朝向移动 |
| VR 按钮 | 进入或退出沉浸式 VR |

---

## 项目结构

```
├── index.html                     # HTML 入口
├── package.json                   # 依赖与脚本
├── tsconfig.json                  # TypeScript 配置
├── vite.config.ts                 # Vite 配置
├── MiSans-*.woff2                 # 本地字体文件
├── Start Local Server.cmd         # Windows 一键启动脚本
│
├── public/                        # 静态资源（直接复制到构建产物）
│   ├── manifest.webmanifest       # PWA 清单
│   ├── apple-touch-icon.*         # iOS 主屏幕图标
│   ├── icon-192.png / icon-512.png
│   ├── THIRD_PARTY_NOTICES.md     # 第三方许可声明
│   ├── content/
│   │   ├── rooms.json             # 房间/门/小游戏配置
│   │   ├── exhibits.json          # 展品说明与图片
│   │   ├── asset-register.json    # 资源来源登记
│   │   ├── unreal-layout.json     # Unreal Engine 导出的布局数据
│   │   └── splats/                # 发布的 .sog splat 文件（低/中/高三档）
│   ├── exhibits/                  # 展品图片
│   ├── images/                    # 游戏精灵图（猪王等）
│   └── music/                     # 背景音乐
│
├── src/
│   ├── main.ts                    # Vue 应用入口
│   ├── App.vue                    # 根组件（Canvas + UI 层）
│   ├── style.css                  # 全局样式
│   ├── env.d.ts                   # TypeScript 类型声明
│   ├── components/                # Vue UI 组件
│   │   ├── HudBar.vue             # 房间标题与状态
│   │   ├── SettingsDrawer.vue     # 设置面板
│   │   ├── StartPrompt.vue        # 进入场景按钮
│   │   ├── InteractPrompt.vue     # 门交互提示
│   │   ├── DesktopHelp.vue        # 桌面端按键提示
│   │   ├── TouchControls.vue      # 移动端触控
│   │   ├── MinigameOverlay.vue    # 小游戏覆层（准星、Boss 血条、计时器）
│   │   ├── ExhibitDesc.vue        # 展品说明面板
│   │   ├── FadeOverlay.vue        # 加载/过场淡入淡出
│   │   ├── ToastMessage.vue       # 提示消息
│   │   ├── AssetNotice.vue        # 资源状态通知
│   │   ├── DebugStats.vue         # FPS/MS 性能统计
│   │   └── DebugCoordinate.vue    # 实时坐标显示
│   ├── composables/
│   │   └── useGame.ts             # 核心游戏逻辑
│   └── types/
│       └── game.ts                # TypeScript 类型定义
│
└── scripts/
    └── convert-splats.ps1         # PLY → SOG 批量转换脚本
```

---

## 房间列表

共 10 个房间，初始房间为公共办公区。每个房间提供 `low` / `medium` / `high` 三档 splat 资源。

| 房间 ID | 名称 |
|---|---|
| `public-area` | 公共办公区（初始房间） |
| `gkw-lab` | 极客湾实验室 |
| `gkw-studio` | 极客湾拍摄间 |
| `biba-anechoic-chamber` | 笔吧消音室 |
| `biba-office` | 笔吧办公室 |
| `biba-studio` | 笔吧拍摄间 |
| `piao-office` | 飘哥办公室 |
| `yunfei-office` | 云飞办公室 |
| `zhuwang-office` | 猪王办公室 |
| `server-room` | 机房 |

---

## 房间配置

`public/content/rooms.json` 是核心配置文件。每个房间包含：

```jsonc
{
  "id": "public-area",
  "title": { "zh": "公共办公区" },
  "splat": {
    "low": "/content/splats/public-area.low.sog",
    "medium": "/content/splats/public-area.medium.sog",
    "high": "/content/splats/public-area.high.sog"
  },
  "spawn": { "position": [0, 0, 0], "target": [0, 0, -1] },
  "bounds": { "center": [0, 0, 0], "halfExtents": [10, 3, 10] },
  "colliders": [
    { "center": [0, 0, 0], "halfExtents": [2, 1, 0.5] }
  ],
  "doors": [
    { "id": "to-room2", "title": { "zh": "进入房间2" }, "center": [3, 0, 0], "halfExtents": [0.5, 1, 0.3], "target": { "room": "room2", "spawn": "from-public-area" } }
  ],
  "minigame": { /* 小游戏配置，可选 */ }
}
```

## 猪王追逐小游戏

- **触发方式**：进入场景后接近触发点出现 START 标记
- **Boss**：猪王（1000 HP），含走步/前摇/攻击精灵动画
- **武器**：手枪（默认，无限弹药）、步枪（三连发）、霰弹枪（6 弹丸散射）
- **物品**：武器、弹药、血包（+5 HP），离开补给范围后刷新
- **敌人**：NavMesh BFS 寻路，前摇-攻击循环，与其他敌人分离
- **玩家**：20 HP，每次被攻击 -5 HP
- **胜利/失败**：击败 Boss 或玩家死亡
- **移动端**：专属开火按钮和战斗 UI

猪王精灵原图位于 `public/images/sprite/zw/`，运行时使用 `optimized/` 目录下的缩小版本以减少帧率波动。

---

## 魔改 VR 版本说明

This modified build is published by Eden Li under the same LGPL-2.1 license as
the original project. It adds experimental WebXR / Apple Vision Pro support on
top of the original Geekerwan RoomTour codebase.

Apple Vision Pro testing status:

- Tested on the M2 Apple Vision Pro.
- Medium render quality can run, but only barely. The experience is usable, not
  yet polished.
- High render quality crashes directly and can trigger strange runtime bugs.
- Low render quality has not been tested.

This VR mode still needs tuning. If time allows, I will keep improving the
Apple Vision Pro performance and interaction details. Geeks, especially people
from Geekerwan, are very welcome to contact me about testing, tuning, or taking
this further.

---

## 许可证

LGPL-2.1 license

关于第三方依赖的许可信息，请参阅 `public/THIRD_PARTY_NOTICES.md`。
