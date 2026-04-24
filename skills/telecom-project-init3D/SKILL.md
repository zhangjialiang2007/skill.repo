---
name: telecom-project-init3D
description: 扩展由telecom-project-bootstrap生成的项目，添加3D场景shell、地球/园区感知场景初始化。技能自带默认地图包和园区场景资源。
metadata:
  short-description: 为引导项目添加3D场景shell
---

# 电信项目初始化 3D

在 `telecom-project-bootstrap` 之后使用此技能，添加 3D 框架层。

## 功能概述

此技能创建：

- 带有视口缩放支持的 `3d-container.vue`
- 作为核心组合页面的 `3d.vue`
- `Scene3D.vue` 和 `Business3D.vue`
- `src/scene3d/*` 初始化助手
- `public/config/appConfig.js` 3D 配置默认值
- `src/router/index.js` 3D 页面的路由布线（`/3d` 路由）

## 内置资源

技能自带以下默认资源：

| 资源类型 | 名称 | 路径 |
|---------|------|------|
| 地图包 | 春节-场景包0130 | `/themes/春节-场景包0130/` |
| 园区场景 | 多层架构顶3D场景23 | `/themes/scene/多层架构顶3D场景23/` |
| 主题 | 架构效果环境23 | `/themes/scene/架构效果环境23/` |

## 路由访问

初始化后，通过以下地址访问 3D 场景：

```
http://localhost:端口号/3d
```

## 命令

### 使用默认配置（推荐）

```bash
node skills/telecom-project-init3D/scripts/scaffold.mjs .
```

这将使用内置的地图包和园区场景资源。

### 自定义配置

可以通过命令行参数指定自定义资源：

```bash
# 自定义 License URL
node skills/telecom-project-init3D/scripts/scaffold.mjs . --license-url https://custom-auth.com

# 自定义地图包
node skills/telecom-project-init3D/scripts/scaffold.mjs . --map-prefix /custom/map-prefix --map-path /custom/map.json

# 自定义园区场景
node skills/telecom-project-init3D/scripts/scaffold.mjs . --scene-url /custom/scene/index.json --scene-theme /custom/theme/bundle.json
```

### 预览模式（不写入文件）

```bash
node skills/telecom-project-init3D/scripts/scaffold.mjs . --dry-run
```

### 强制覆盖

```bash
node skills/telecom-project-init3D/scripts/scaffold.mjs . --force
```

## 必需前提

目标项目必须已经来自 `telecom-project-bootstrap`，或已拥有：

- `index.html`
- `public/config/appConfig.js`
- `src/router/index.js`
- `src/main.js`

## 资源文件位置

内置资源位于技能文件夹：

```
skills/telecom-project-init3D/assets/themes/
├── 春节-场景包0130/          # 地图包资源
│   ├── map.json
│   ├── geojson/
│   └── image/
└── scene/
    ├── 多层架构顶3D场景23/   # 园区场景
    └── 架构效果环境23/       # 主题效果
```

## 生成的文件结构

```
目标项目/
├── public/
│   ├── config/
│   │   └── appConfig.js      # 3D 配置
│   └── themes/               # 复制的资源文件
│       ├── 春节-场景包0130/
│       └── scene/
│           ├── 多层架构顶3D场景23/
│           └── 架构效果环境23/
└── src/
    ├── scene3d/              # 3D 初始化代码
    ├── router/index.js       # 路由配置
    └── views/
        └── 3d/
            ├── 3d-container.vue
            ├── 3d.vue
            ├── Scene3D.vue
            └── Business3D.vue
```

## 生成配置示例

`public/config/appConfig.js`:

```javascript
window.APP_CONFIG = {
  title: '电信数字孪生',
  licenseUrl: 'https://www.thingjs.org.cn/auth/login',
  map: {
    package: {
      prefix: '/themes/春节-场景包0130',
      path: '/themes/春节-场景包0130/map.json'
    },
    restrictedLevel: 23,
    defView: { ... }
  },
  scene: {
    url: '/themes/scene/多层架构顶3D场景23/index.json',
    theme: '/themes/scene/架构效果环境23/bundle.json',
    lonlat: [106.1, 33.54],
    azimuth: 0,
    height: 0
  }
}
```
