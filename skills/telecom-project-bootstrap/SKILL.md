---
name: telecom-project-bootstrap
description: 本技能为电信项目的引导技能，如果需要创建一个全新的电信项目，可以通过本技能实现项目初始化，完成项目文件结构及基本框架的搭建。生成的项目技术框架为Vue 3 + Vite。
metadata:
  short-description: 电信项目引导程序，用于自动化创建一个Vue3/Vite框架
---

# Vue项目引导

当用户想要初始化或规范化Vue项目的框架层时，使用此技能。

此技能基于电信3D孪生项目中的`index.html`、`src/main.js`及其引用的文件中的引导链进行建模。

## 工作流程

### 步骤1：在聊天框中询问用户

激活技能后，**首先在聊天框中直接询问用户**：

```
请输入项目名称，用于创建项目目录：

1. 直接输入项目名称（如：my-project）
2. 或输入 "默认" 使用默认名称 telecom-project
```

### 步骤2：等待用户输入

用户可以在聊天框中：
- 输入具体的项目名称
- 选择默认名称

### 步骤3：执行脚本

获得项目名称后，执行脚本：

```bash
node skills/telecom-project-bootstrap/scripts/scaffold.mjs --name=项目名称
```

### 步骤4：引导后续操作

脚本执行完成后，提示用户：

```
项目创建成功！
下一步：
1. cd <项目名称>
2. npm install
3. npm run dev
```

## 此技能创建的内容

- 带有供应商脚本引用和配置注入插槽的`index.html`
- 带有`@ -> src`别名的`vite.config.js`和`jsconfig.json`
- 带有完整app引导顺序的`src/main.js`
- `src/App.vue`
- `src/router/*`
- `src/locales/*`
- `src/components/*`
- `src/stores/*`
- `src/directives/tooltip.js`
- `src/components/DirectiveComponents/DirectivePanel.vue`
- `src/hooks/useTheme.js`
- `src/styles/themes/*`
- 占位符主页和404页面
- `public/config`下的配置占位符

## 此技能中的文件

- `assets/dependencies.json`：所需npm依赖项和脚本的来源
- `scripts/scaffold.mjs`：复制模板并合并`package.json`
- `templates/`：生成shell的文件模板

## 命令

获得项目名称后运行：

```bash
node skills/telecom-project-bootstrap/scripts/scaffold.mjs --name=项目名称
```

预览（不实际写入文件）：

```bash
node skills/telecom-project-bootstrap/scripts/scaffold.mjs --name=项目名称 --dry-run
```

强制覆盖已存在的文件：

```bash
node skills/telecom-project-bootstrap/scripts/scaffold.mjs --name=项目名称 --force
```

## 规则

- **必须先在聊天框中询问用户项目名称，未提供名称时不能执行脚本**
- 除非用户明确要求替换，否则保留现有业务模块
- 始终保持`src/main.js`中的引导顺序：
  主题 -> 创建app -> 注册Element Plus图标 -> 注册路由/i18n/Element Plus/组件/存储/指令 -> JNC桥接 -> 挂载
- 仅为视图、存储和组件创建框架占位符
- `index.html`保留ThingJS风格的供应商脚本引用。如果目标项目尚未提供这些资产，则警告用户仍需要提供`public/libs`或移除/注释这些标签
- 如果目标没有`package.json`，从`assets/dependencies.json`创建一个最小的Vite + Vue包
