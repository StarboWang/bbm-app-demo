# BBM App Demo 长期可维护化重构计划

> 本计划面向 AI 辅助开发场景：让任何 AI 工具（Claude Code、Cursor、Copilot 等）都能基于此文档独立完成重构工作。

---

## 一、项目现状

### 1.1 当前结构
- **唯一源文件**：`/Users/lute/BBMApp/index.html`
- **文件规模**：7,564 行 / 342 KB
- **内容分布**：
  - CSS 块：第 8 ~ 3,864 行（3,857 行，占 51%）
  - HTML 块：第 3,865 ~ 5,797 行（1,933 行，占 26%）
  - JavaScript 块：第 5,798 ~ 7,560 行（1,763 行，占 23%）
- **页面数量**：25 个页面
- **全局函数**：约 105 个
- **全局状态变量**：40+ 个
- **外部依赖**：仅 Mermaid.js（CDN 引入）

### 1.2 项目其他文件
```
/Users/lute/BBMApp/
├── index.html                       # 唯一源代码文件
├── crib-app.html                    # 另一个独立 demo（不在本次重构范围）
├── demo-tool/                       # 工具目录
├── BBM BM04M&BM05 APP 功能需求文档V1.0.docx
├── REFACTOR_PLAN.md                 # 本文档
└── .claude/
    ├── launch.json                  # 已有：python http.server 配置
    └── settings.local.json
```

### 1.3 运行方式
```bash
# 在项目根目录执行
python3 -m http.server 8080
# 然后访问 http://localhost:8080/index.html
```
或直接使用 `.claude/launch.json` 中已配置的 "BBM App (Static Server)"。

---

## 二、重构动机

### 2.1 核心痛点
1. **AI 无法整文件读取**：342KB 超过多数 AI 工具的 Read 上限（通常 256KB），必须 offset+limit 分段读，效率低、易丢上下文。
2. **定位修改点困难**：任何改动都要在 7000+ 行文件里 grep 搜索。
3. **Git diff 难审查**：CSS / HTML / JS 改动混在一起，code review 困难。
4. **耦合度持续恶化**：长期新增功能时，状态、样式、逻辑交叉污染。

### 2.2 项目定位
- **使用场景**：内部 Demo（个人 + 小团队演示）
- **开发模式**：主要靠 AI 辅助迭代
- **运行环境约束**：必须保持 `python3 -m http.server` 可直接运行，**不引入任何构建工具或 npm 依赖**

### 2.3 重构目标
- 拆分后让 AI 在新增/修改功能时，**单次只需读取 1-2 个相关文件**就能完成任务
- 保持零依赖、零构建工具
- Git 版本管理友好（diff 清晰、文件粒度明确）
- 不引入框架（Vue/React），保持原生 HTML/CSS/JS

---

## 三、目标目录结构

```
BBMApp/
├── index.html                  # ~2000 行：仅 HTML 结构骨架
├── styles/
│   ├── base.css                # CSS variables (:root) + reset + 字体定义
│   ├── layout.css              # sidebar + phone-frame + page 容器 + 4K 响应式
│   ├── components.css          # modal/toast/alert/settings-item/slider 等通用组件
│   ├── pages-main.css          # home/detail/playback/album 四个主页面样式
│   └── pages-settings.css      # 所有设置类页面样式
├── scripts/
│   ├── data.js                 # prdContentMap + 常量数据
│   ├── state.js                # 全局状态变量集中声明
│   ├── ui-core.js              # switchPage/go/showToast/showModal/showAlertBanner/updateDocPanel
│   ├── pages/
│   │   ├── home.js             # 首页/设备列表交互
│   │   ├── detail.js           # 直播页 + 横屏模式
│   │   ├── playback.js         # 录像回放
│   │   ├── album.js            # 相册
│   │   └── settings.js         # 所有设置页（含 setRotateMode/setNvMode 等）
│   └── demo.js                 # simulateAlert/simulateNewEvent 等演示工具
├── README.md                   # 项目说明 + 运行方式 + 新增页面指南
├── .gitignore
└── .claude/
    └── launch.json             # 已有，保持不变
```

---

## 四、设计决策与理由

| 设计选择 | 原因 |
|---------|------|
| **不引入 Vite/webpack** | 保持纯静态。`python3 -m http.server` 直接跑，零安装。 |
| **HTML 不拆成多个文件** | 拆 HTML 必须用 fetch 或 iframe，会破坏 onclick 绑定时机。CSS/JS 抽离后 HTML 已降到约 2000 行，可控。 |
| **JS 用多个 `<script>` 标签按顺序加载** | 不用 ES Modules，避免 export/import 心智负担。所有现有 `onclick="xxx()"` 不需要修改。 |
| **JS 按"页面"拆** | AI 改某页时只读对应文件，避免读整个 7000 行。 |
| **CSS 按"层级"拆而非按页面** | 通用组件（settings-item 等）跨页面复用，按层级更符合实际使用模式。 |
| **data.js 单独抽出** | `prdContentMap` 是纯文案数据，独立后改文案不影响逻辑文件 diff。 |

---

## 五、关键不变量（拆分时必须严格保持）

1. **JS 加载顺序**：`data.js` → `state.js` → `ui-core.js` → `pages/*.js` → `demo.js`
2. **所有现有 onclick 内联绑定保持不变**——函数仍挂在全局 window 上
3. **现有 CSS class 名、ID 名全部保留**——避免视觉回归
4. **launch.json 不变**——`python3 -m http.server 8080` 仍能正常启动

---

## 六、index.html 内容定位参考（执行拆分时使用）

### 6.1 CSS 区块边界（按行号）

| 行号范围 | 内容 | 目标文件 |
|---------|------|---------|
| 8 - 48 | RESET & BASE + :root 变量 | `base.css` |
| 49 - 192 | SIDEBAR + PHONE FRAME + 4K 响应式 | `layout.css` |
| 193 - 260 | PAGES 容器样式 | `layout.css` |
| 261 - 520 | 通用组件（COMMON / SUB-PAGE HEADER） | `components.css` |
| 521 - 650 | SETTINGS LIST 通用样式 | `components.css` |
| 651 - 约 1500 | modal/toast/alert/slider 等全局组件 | `components.css` |
| 约 1500 - 2400 | HOME/DETAIL/PLAYBACK/ALBUM 页面专属样式 | `pages-main.css` |
| 约 2400 - 3864 | 设置页 + 各种功能组件样式 | `pages-settings.css` |

> 注：边界仅作参考，实际拆分时按 `/* ========== XXX ========== */` 注释精确切分。

### 6.2 全部 25 个页面 ID 与归属

**主功能（pages-main.css / pages 模块）**
- `page-home` 首页/设备列表 → home.js
- `page-detail` 直播页 → detail.js
- `page-playback` 录像回放 → playback.js
- `page-album` 相册 → album.js

**设置类（pages-settings.css / settings.js）**
- `page-settings` 设置主页
- `page-device-info` 设备信息
- `page-ai-guard` 智能看护
- `page-motion-settings` 移动侦测
- `page-cry-settings` 哭声检测
- `page-sound-settings` 环境声音检测
- `page-zone-settings` 安全区域
- `page-presence-settings` 宝宝跟随
- `page-temperature-humidity-settings` 温湿度报警
- `page-device-notification-settings` 通知管理
- `page-dnd-settings` 免打扰时段
- `page-feature-settings` 功能设置
- `page-display-settings` 画面设置
- `page-storage-settings` 存储设置
- `page-power-save-settings` 电池管理
- `page-pip-settings` 画中画播放
- `page-camera-volume` 摄像机音量
- `page-cloud-storage` 云存储
- `page-firmware-update` 固件升级
- `page-temp-settings` (已弃用)
- `page-humidity-settings` (已弃用)

### 6.3 JavaScript 函数归属

#### `ui-core.js`（核心 UI / 路由）
- `switchPage()`, `go()`, `updateDocPanel()`
- `showToast()`, `showModal()`, `hideModal()`
- `showAlertBanner()`, `hideAlertBanner()`, `handleAlertBannerClick()`
- `toggleCollapsibleSection()`, `copyToClipboard()`

#### `pages/home.js`（首页 / 设备列表）
- `wakeDevice()`, `toggleDeviceOffline()`
- `startCardLoad()`, `toggleCardControls()`, `toggleCardPlayPause()`, `startControlsTimer()`
- `cardStates` 相关交互

#### `pages/detail.js`（直播页 + 横屏）
- `toggleSwitch()`, `toggleQuickActions()`, `toggleDetailSleep()`, `wakeDetail()`
- `toggleDetailSound()`, `cycleDetailQuality()`, `cycleNightVision()`
- `toggleFaceZoom()`, `toggleCapture()`, `toggleRecording()`, `toggleTalk()`
- `toggleSoothePlay()`, `selectTrack()`, `updateSootheVolume()`, `setPlayMode()`
- `togglePTZ()`, `selectPreset()`, `toggleMoreMenu()`
- `enterLandscapeDetail()`, `exitLandscape()`, `toggleLandscapeControls()`
- `toggleLandscapeMute()`, `cycleLandscapeQuality()`, 横屏相关全部
- `bindVideoTapGesture()`

#### `pages/playback.js`（回放页）
- `switchPlaybackView()`, `togglePlaybackPlayPause()`, `cyclePlaybackSpeed()`
- `selectDate()`, `updateTimelineHint()`, `showDeleteFragmentModal()`
- `enterLandscapePlayback()`, `pausePlayback()`

#### `pages/album.js`（相册）
- `toggleAlbumEdit()`, `updateAlbumSelectBar()`, `deleteAlbumSelected()`
- `openAlbumPreview()`, `closeAlbumPreview()`
- `openFsPreview()`, `closeFsPreview()`

#### `pages/settings.js`（所有设置页）
- `updateDndStatus()`, `toggleDnd()`
- `selectCryTrack()`, `deleteCryCustomAudio()`, `toggleCryRecording()`
- `selectZone()`, `addZone()`, `deleteSelectedZone()`, `handleZoneClick()`
- `selectMotionSensitivity()`, `updateCrySensitivity()`, `updateSoundSensitivity()`
- `updatePowerSaveThreshold()`, `setBatteryState()`, `selectBatteryMode()`
- `setNotificationFreq()`, `selectRecMode()`, `selectFlip()`
- `setRotateMode()`, `setNvMode()`
- `togglePresenceWithMutex()`, `toggleZoneWithMutex()`, `toggleAIDetection()`
- `toggleAIGuardDetection()`, `toggleAIGuardSection()`
- `showDeviceNameModal()`, `showFormatSDModal()`, `showDeleteDeviceModal()`
- `showRebootDeviceModal()`, `showPTZCalibrationModal()`

#### `demo.js`（演示工具）
- `simulateAlert()`, `simulateNewEvent()`, `showSDAnomalyFromSidebar()`
- `updateTimestamp()`, `renderDocList()`

#### `data.js`
- `prdContentMap` 对象（25 页配置文档，约 400 行）
- `tempAlarmKeyLogic[]`
- `nvModes[]`, `nvLabels{}`, `batteryModeItems` 等常量

#### `state.js`
- 所有全局可变状态变量（`screenFlipped`, `currentNvMode`, `cardStates`, `quickActionsVisible`, `detailVideoControlsVisible`, `isDetailSleep`, `isDetailSoundOn`, `landscapeMode`, `pbPlaying`, `albumEditMode`, `albumSelected`, `recInterval`, `recSeconds`, `deviceIsOffline`, `aiGuardDetectionState` 等 40+ 个）

---

## 七、实施步骤

### 第 1 步：基础设施（低风险，先做）

```bash
mkdir -p /Users/lute/BBMApp/styles
mkdir -p /Users/lute/BBMApp/scripts/pages
```

创建 `.gitignore`：
```
.DS_Store
.claude/worktrees/
*.swp
*.tmp
```

创建 `README.md`（内容见第 9 节模板）。

**Git 提交**：`chore: add gitignore and readme scaffolding`

---

### 第 2 步：拆 CSS（低风险）

1. 按第 6.1 节的行号边界，把 index.html 第 8-3864 行的 `<style>` 块切分为 5 个 CSS 文件。
2. 在 `<head>` 中替换为：
   ```html
   <link rel="stylesheet" href="styles/base.css">
   <link rel="stylesheet" href="styles/layout.css">
   <link rel="stylesheet" href="styles/components.css">
   <link rel="stylesheet" href="styles/pages-main.css">
   <link rel="stylesheet" href="styles/pages-settings.css">
   ```
3. **加载顺序很重要**：base → layout → components → pages-main → pages-settings（后面覆盖前面）
4. 验证：刷新所有 25 个页面，肉眼对比拆分前后无视觉差异。

**Git 提交**：`refactor: extract CSS into modular files`

---

### 第 3 步：拆 JS 数据与状态层（中风险）

1. 把所有纯数据（`prdContentMap`、`tempAlarmKeyLogic`、`nvModes` 等常量数组/对象）剪到 `scripts/data.js`。
2. 把所有可变全局状态变量集中到 `scripts/state.js`，使用 `let` 声明。
3. 在 index.html 末尾按顺序引入：
   ```html
   <script src="scripts/data.js"></script>
   <script src="scripts/state.js"></script>
   ```
4. 验证：所有页面行为无变化，控制台无 `xxx is not defined` 报错。

**Git 提交**：`refactor: extract data and state into separate modules`

---

### 第 4 步：拆 JS 函数层（关键步骤）

1. 按第 6.3 节的归属表，把 105 个函数剪切到对应文件。
2. 在 index.html 末尾按依赖顺序追加引用：
   ```html
   <script src="scripts/ui-core.js"></script>
   <script src="scripts/pages/home.js"></script>
   <script src="scripts/pages/detail.js"></script>
   <script src="scripts/pages/playback.js"></script>
   <script src="scripts/pages/album.js"></script>
   <script src="scripts/pages/settings.js"></script>
   <script src="scripts/demo.js"></script>
   ```
3. 验证（必做端到端测试见第 8 节）。

**Git 提交**：`refactor: split JS by page into modular scripts`

---

### 第 5 步：清理 + 提交

1. 确认 index.html 中已无内联 `<style>` 和 `<script>`（除了 mermaid 初始化等少量必需代码）
2. 检查文件大小：index.html 应从 342KB 降至约 80KB（约 2000 行）
3. `git status` 确认所有新文件已加入
4. 测试 `python3 -m http.server 8080` 仍能正常启动并访问

---

## 八、验证方法（端到端测试）

### 8.1 启动服务
```bash
cd /Users/lute/BBMApp
python3 -m http.server 8080
# 访问 http://localhost:8080/index.html
```

### 8.2 必测回归场景

- [ ] 设备列表 → 直播页 → 录像回放 → 相册 全流程导航正常
- [ ] sidebar 所有 25 个页面可正常切换
- [ ] 设置主页 → 画面设置 → 切换"正向/反向"，复选标记正常切换
- [ ] 设置主页 → 画面设置 → 切换"自动/打开/关闭"夜视模式，复选标记正常
- [ ] sidebar 中"触发告警横幅"演示功能正常
- [ ] sidebar 中"插入新事件"演示功能正常
- [ ] sidebar 中"SD 卡异常弹窗"演示功能正常
- [ ] sidebar 中"切换设备离线/在线"演示功能正常
- [ ] mermaid 流程图正常渲染（在直播页或事件详情中）
- [ ] 所有 modal 弹窗正常打开和关闭
- [ ] toast 提示正常显示
- [ ] 横屏模式（直播页 + 回放页）正常进入和退出

### 8.3 控制台检查

打开浏览器 DevTools，确认：
- 无任何 JavaScript 报错
- 无 `xxx is not defined` 类错误
- 无 404 资源加载失败

### 8.4 Git 验证

```bash
git log --oneline                    # 应看到 4 个清晰的 refactor commit
git diff HEAD~4 --stat               # 查看文件变更统计
wc -l index.html                     # 应约为 2000 行（从 7564 行缩减）
```

---

## 九、README.md 模板

创建 `/Users/lute/BBMApp/README.md`，建议内容：

```markdown
# BBM 看护 Demo

婴儿看护摄像头 App 的产品 Demo，用于产品演示、需求评审和功能展示。

## 运行方式

```bash
python3 -m http.server 8080
```

然后访问 http://localhost:8080/index.html

## 项目结构

```
BBMApp/
├── index.html              # 主入口，包含 HTML 结构骨架
├── styles/                 # 样式文件
│   ├── base.css            # CSS 变量 + reset
│   ├── layout.css          # 整体布局
│   ├── components.css      # 通用组件
│   ├── pages-main.css      # 主功能页样式
│   └── pages-settings.css  # 设置页样式
├── scripts/                # JavaScript 文件
│   ├── data.js             # 静态数据
│   ├── state.js            # 全局状态
│   ├── ui-core.js          # 核心 UI 函数
│   ├── pages/              # 各页面交互逻辑
│   └── demo.js             # 演示工具函数
└── .claude/                # Claude Code 配置
```

## 如何新增页面

1. 在 `index.html` 加 `<div class="page" id="page-xxx">...</div>`
2. 在 `scripts/pages/xxx.js` 新建文件并在 index.html 末尾引入
3. 在 `styles/pages-xxx.css` 新增样式（或追加到现有文件）
4. 在 sidebar 加导航项 `<div class="sidebar-sub-item" onclick="go('xxx', this)">...</div>`

## 如何修改现有功能

- 改样式 → 修改对应 `styles/*.css`
- 改交互 → 修改对应 `scripts/pages/*.js`
- 改文案数据 → 修改 `scripts/data.js`
- 改 HTML 结构 → 修改 `index.html` 中对应 `<div class="page" id="page-xxx">`
```

---

## 十、长期维护建议

### 10.1 何时考虑升级到构建工具？

出现以下信号时再考虑迁移到 Vite + ES Modules：
- 全局变量冲突频繁
- 单个 page JS 超过 1000 行
- 需要团队多人并行开发同一文件
- 需要 TypeScript 类型检查

### 10.2 保持简单的原则

- 这是 Demo 项目，**永远不应该需要 React/Vue**
- Demo 的核心价值是"快速展示"，复杂的工程化反而会拖慢迭代
- 只在出现实际痛点时才升级，不预先优化

### 10.3 Git 工作流建议

- 每个新功能一个 feature 分支
- 提交粒度：CSS 改动、JS 改动、HTML 结构改动分开提交
- commit message 用 conventional commits（feat / fix / refactor / chore）
