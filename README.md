# BBM 看护 Demo

婴儿看护摄像头 App 的产品 Demo，用于产品演示、需求评审和功能展示。

## 运行方式

```bash
python3 -m http.server 8080
```

然后访问 http://localhost:8080/index.html

也可以使用 `.claude/launch.json` 中已配置的 "BBM App (Static Server)"。

## 项目结构

```
BBMApp/
├── index.html                  # 主入口：HTML 结构 + 脚本/样式引用
├── styles/                     # 样式文件（按层级拆分）
│   ├── base.css                # CSS 变量 + reset + 字体
│   ├── layout.css              # sidebar + phone-frame + 4K 响应式
│   ├── components.css          # 通用组件（modal/toast/alert/settings-item 等）
│   ├── pages-main.css          # 主功能页样式（home/detail/playback/album）
│   └── pages-settings.css      # 设置类页面样式
├── scripts/                    # JavaScript（按职责拆分）
│   ├── state.js                # 全局状态变量集中声明
│   ├── ui-core.js              # 核心 UI 函数（switchPage/showToast/showModal 等）
│   ├── data.js                 # 静态数据（prdContentMap 等）
│   ├── pages/                  # 各页面的交互逻辑
│   │   ├── home.js             # 首页 / 设备列表
│   │   ├── detail.js           # 直播页 + 横屏模式
│   │   ├── playback.js         # 录像回放
│   │   ├── album.js            # 相册
│   │   └── settings.js         # 所有设置页
│   └── demo.js                 # 演示工具（simulateAlert 等）
├── assets/                     # 静态资源（图片等）
├── REFACTOR_PLAN.md            # 重构计划与拆分指引（供后续 AI 参考）
└── .claude/
    └── launch.json             # 开发服务器配置
```

## 关键约定

1. **零依赖、零构建工具**：纯静态文件，`python3 -m http.server` 直接运行。
2. **JS 脚本顺序加载**：依赖关系是 `data.js` → `state.js` → `ui-core.js` → `pages/*.js` → `demo.js`。
3. **所有函数挂在 window 全局**：`onclick="xxx()"` 内联绑定保持原样，不引入 ES Modules。
4. **唯一外部依赖**：Mermaid.js（CDN），用于流程图渲染。

## 如何新增页面

1. 在 `index.html` 加 `<div class="page" id="page-xxx">...</div>`
2. 在 `scripts/pages/xxx.js` 新建文件并在 `index.html` 末尾引入
3. 在 `styles/pages-xxx.css` 新增样式（或追加到现有文件）
4. 在 sidebar 加导航项 `<div class="sidebar-sub-item" onclick="go('xxx', this)">...</div>`

## 如何修改现有功能

| 修改类型 | 文件 |
|---------|------|
| 改样式 | `styles/*.css` 中对应文件 |
| 改交互 | `scripts/pages/*.js` 中对应文件 |
| 改文案/数据 | `scripts/data.js` |
| 改 HTML 结构 | `index.html` 中对应 `<div class="page" id="page-xxx">` |
| 改全局状态 | `scripts/state.js` |
| 改通用 UI 函数 | `scripts/ui-core.js` |

## 重构与维护

详见 [REFACTOR_PLAN.md](./REFACTOR_PLAN.md) —— 当前项目已从单文件拆分为入口 HTML、分层样式和按页面归属的脚本模块。
