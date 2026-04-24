# 电信项目管理器

> 电信项目全流程管理技能，用于编排和管理电信项目的完整创建流程。

## 功能特性

- **技能编排**：自动按顺序调用所需的技能模块
- **工作流程管理**：支持完整流程和分步执行两种模式
- **项目状态跟踪**：记录项目当前阶段和已完成的任务
- **交互式引导**：友好的命令行交互，引导完成项目创建

## 快速开始

### 方式一：使用 CodeBuddy 技能系统

```bash
# 启动 telecom-project-manager 技能
/使用 telecom-project-manager
```

### 方式二：直接使用 Node.js 脚本

```bash
# 进入脚本目录
cd skills/telecom-project-manager/scripts

# 查看帮助
node workflow.mjs --help

# 执行完整流程
node workflow.mjs --workflow full --target ./my-project

# 仅初始化项目
node workflow.mjs --workflow bootstrap-only --target ./my-project

# 仅添加3D场景
node workflow.mjs --workflow init3D-only --target ./existing-project
```

## 工作流程

### 完整流程 (full)

```
┌─────────────────────────────────────────────────────────────┐
│                     电信项目创建流程                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────────┐                                           │
│   │  1. Bootstrap │  ──►  Vue3 + Vite 项目初始化              │
│   └──────┬──────┘                                           │
│          │                                                  │
│          ▼                                                  │
│   ┌─────────────┐                                           │
│   │  2. Init3D   │  ──►  3D场景配置 (Earth/Campus)           │
│   └──────┬──────┘                                           │
│          │                                                  │
│          ▼                                                  │
│   ┌─────────────┐                                           │
│   │  3. Verify   │  ──►  项目结构验证                        │
│   └─────────────┘                                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 工作流程类型

| 类型 | 描述 | 阶段 |
|------|------|------|
| `full` | 完整流程 | Bootstrap → Init3D → Verify |
| `bootstrap-only` | 仅初始化 | Bootstrap |
| `init3D-only` | 仅3D扩展 | Init3D |

## 交互流程

### 启动引导

```
$ node workflow.mjs --workflow full

? 请选择工作流程:
  ❯ 1. 创建新项目（完整流程）
     2. 仅初始化项目框架
     3. 仅为现有项目添加3D场景
     4. 自定义流程
```

### 参数收集

```
【阶段 1/3】项目初始化

? 项目名称: my-telecom-project
? 项目模板: (使用默认模板)

正在创建项目结构...
✅ 完成
```

### 进度显示

```
进度: [████████████████████░░░░] 80%

【阶段 2/3】3D场景初始化

✅ 完成 Bootstrap
⏳ 执行 Init3D...
```

## 目录结构

```
telecom-project-manager/
├── SKILL.md              # 技能定义
├── README.md             # 本文件
├── scripts/
│   ├── workflow.mjs      # 工作流编排脚本
│   └── invoke.mjs        # 技能调用封装
└── templates/
    └── workflow.yaml     # 工作流定义配置
```

## 扩展技能

### 添加新技能

1. 在 `templates/workflow.yaml` 的 `skills` 部分添加别名定义
2. 在工作流程的 `stages` 中引用新技能
3. 创建对应的技能目录和脚本

### 示例：添加新技能

```yaml
skills:
  # 现有技能
  bootstrap:
    full_name: telecom-project-bootstrap
  
  # 新增技能
  my-new-skill:
    full_name: telecom-my-new-skill
    location: ../telecom-my-new-skill
```

## 相关技能

- [telecom-project-bootstrap](../telecom-project-bootstrap) - Vue3 项目初始化
- [telecom-project-init3D](../telecom-project-init3D) - 3D 场景配置

## 常见问题

### Q: 执行失败怎么办？

A: 检查错误信息，大部分问题由以下原因导致：
- 目标目录不存在
- 依赖的前置技能未执行
- Node.js 版本过低（需要 v16+）

### Q: 如何查看详细日志？

A: 使用 `--verbose` 参数：

```bash
node workflow.mjs --workflow full --verbose
```

### Q: 如何中断后恢复？

A: 使用 `--resume` 参数：

```bash
node workflow.mjs --resume --checkpoint <阶段ID>
```
