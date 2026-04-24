---
name: telecom-project-manager
description: 电信项目管理器技能，用于编排和管理电信项目的完整创建流程。支持按顺序调用 telecom-project-bootstrap、telecom-project-init3D 等技能，完成从项目初始化到3D场景配置的全流程管理。
metadata:
  short-description: 电信项目全流程管理器和技能编排器
  version: 1.0.0
  author: telecom-team
---

# 电信项目管理器

电信项目全流程管理技能，负责编排和调度其他电信相关技能，完成项目的完整创建。

## 核心能力

### 1. 技能编排
自动按顺序调用所需的技能模块，确保依赖关系正确执行。

### 2. 工作流程管理
支持完整流程和分步执行两种模式，适应不同开发需求。

### 3. 项目状态跟踪
记录项目当前阶段和已完成的任务，便于进度管理。

## 支持的任务类型

### 标准工作流程

| 阶段 | 技能 | 描述 | 依赖 |
|------|------|------|------|
| 1 | `telecom-project-bootstrap` | 项目基础框架初始化 | 无 |
| 2 | `telecom-project-init3D` | 3D场景环境配置 | 阶段1 |
| 3 | - | 业务功能开发 | 阶段2 |
| 4 | - | 部署配置 | 阶段3 |

### 可选任务模块

| 技能 | 描述 | 依赖 |
|------|------|------|
| `telecom-project-bootstrap` | Vue3 + Vite 项目初始化 | 无 |
| `telecom-project-init3D` | 3D场景初始化（Earth/Campus） | bootstrap |
| 其他扩展技能 | 根据项目需求添加 | 视情况 |

## 使用场景

### 场景1：创建新电信项目（完整流程）

当用户想要从零开始创建一个完整的电信3D孪生项目时：

```
用户: "帮我创建一个电信项目"
操作: 启动 telecom-project-manager → 引导完成所有阶段
```

**执行流程**：
1. 调用 `telecom-project-bootstrap` 初始化 Vue3 项目
2. 调用 `telecom-project-init3D` 配置 3D 场景
3. 询问用户是否需要添加其他功能

### 场景2：仅初始化项目框架

当用户只需要基础项目结构，不需要 3D 场景时：

```
用户: "只需要初始化项目框架"
操作: 仅调用 telecom-project-bootstrap
```

### 场景3：仅添加3D场景

当用户已有项目框架，只需添加 3D 功能时：

```
用户: "给现有项目添加3D场景"
操作: 仅调用 telecom-project-init3D
```

### 场景4：分步执行

当用户需要逐步确认每个阶段时：

```
用户: "先做第一步，后面我自己决定"
操作: 执行当前阶段，等待用户确认后继续
```

## 工作流程定义

### 标准流程 (full)

```yaml
workflow:
  name: "电信项目完整创建流程"
  stages:
    - id: "bootstrap"
      name: "项目初始化"
      skill: "telecom-project-bootstrap"
      description: "创建 Vue3 + Vite 基础项目结构"
      optional_params:
        - name: "project_name"
          required: true
        - name: "template"
          default: "default"
    
    - id: "init3D"
      name: "3D场景初始化"
      skill: "telecom-project-init3D"
      description: "配置 ThingJS 3D 场景环境"
      depends_on: ["bootstrap"]
      optional_params:
        - name: "scene_type"
          options: ["earth", "campus"]
          required: true
    
    - id: "verify"
      name: "项目验证"
      description: "验证项目结构完整性"
      depends_on: ["init3D"]
```

### 快速流程 (quick)

仅执行 bootstrap，不包含 3D 初始化。

## 交互流程

### 启动时询问

当用户启动此技能时，应询问以下信息：

```
欢迎使用电信项目管理器！

请选择您想要的操作：

1. 创建新项目（完整流程）
   - 包含项目初始化 + 3D场景配置
   
2. 仅初始化项目框架
   - 只创建 Vue3 基础结构，不包含3D
   
3. 仅为现有项目添加3D场景
   - 需要项目已有基础框架
   
4. 自定义流程
   - 手动选择要执行的阶段

请输入您的选择（1-4）：
```

### 执行确认

每个阶段执行前，询问用户确认：

```
【阶段 1/2】项目初始化

即将执行：
- 创建 Vue3 + Vite 项目结构
- 配置 Element Plus、路由、i18n、Pinia
- 设置主题和全局组件

目标目录：[用户选择的目录]

确认执行？(y/n)
```

### 阶段完成反馈

```
✅ 阶段 1/2 完成：项目初始化

已创建：
- src/main.js (应用入口)
- src/router/ (路由配置)
- src/locales/ (国际化)
- src/components/ (组件)
- src/stores/ (状态管理)
- src/styles/ (主题样式)

下一步：3D场景初始化

是否继续？(y/n/q 退出)
```

## 错误处理

| 错误类型 | 处理方式 |
|----------|----------|
| 依赖未满足 | 提示用户先执行前置阶段 |
| 目录已存在文件 | 询问覆盖或合并 |
| 技能执行失败 | 提供详细错误信息和重试选项 |
| 用户中断 | 保存当前进度，允许恢复 |

## 后续扩展

此管理器支持动态添加新的技能模块：

- 可以在 `skills/` 目录下添加新的 `.yaml` 定义文件
- 支持自定义工作流程配置
- 易于集成第三方技能

## 相关技能

- [telecom-project-bootstrap](../telecom-project-bootstrap) - 项目基础框架初始化
- [telecom-project-init3D](../telecom-project-init3D) - 3D场景配置

## 使用限制

- 目标目录必须为空或有明确覆盖确认
- 不支持并行执行多个阶段（保证依赖正确性）
- 建议每个阶段完成后进行代码检查
