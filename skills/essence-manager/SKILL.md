---
name: essence-manager
description: 项目资产 Essence 管理与提炼工具。用于从存量项目中提取标准化结构（Essence），支持架构分析、功能归纳、接口规范提取、代码模式沉淀。本 Skill 是项目资产自动化的核心，支持后续扩展新项目生成、需求对比等高级功能。
---

# Essence 管理器

Essence 是项目的精髓提炼，包含所有易于被大模型理解的结构化信息。

## 目录结构

```
skills/essence-manager/
├── SKILL.md                    # 本文件
├── scripts/
│   ├── extract_essence.py      # 源码分析与 Essence 提炼
│   └── web_server.py          # Web 服务端（交互界面）
├── web/
│   ├── templates/
│   │   └── index.html          # 交互界面页面
│   └── static/                 # 静态资源目录
├── references/
│   ├── essence-standard.md     # Essence 标准架构定义
│   └── extraction-prompt.md    # LLM 提炼提示词模板
└── essences/                   # 已提炼的项目 Essence
    └── README.md              # 索引
```

## 核心能力

### 1. 存量项目 Essence 提炼（Web 界面）

**启动 Web 服务**：
```bash
python skills/essence-manager/scripts/web_server.py
```

然后在浏览器打开 http://localhost:5000

**界面功能**：
- Git 仓库地址输入（支持 HTTPS/SSH，支持私有仓库 Token）
- 项目名称和类型设置
- 可选文档输入（PRD、设计文档、变更日志、使用手册）
- 一键开始总结
- 实时进度显示
- 架构图自动绘制和展示
- 架构图本地保存（PNG 格式）
- 历史记录查看

### 2. Essence 标准架构

详见 `references/essence-standard.md`

## 使用方法

### 存量项目 Essence 提炼（命令行）

```bash
python skills/essence-manager/scripts/extract_essence.py \
  --git-url "https://github.com/username/repo.git" \
  --project-name "项目名称" \
  --project-type "api_server" \
  --output "essences/project-name.essence.json"
```

### 查看已提炼的 Essence

```bash
# 启动 Web 服务查看
python skills/essence-manager/scripts/web_server.py

# 命令行查看
cat essences/project-name.essence.json | jq .
```

## 输出格式

Essence JSON 包含以下核心模块：

| 模块 | 说明 |
|------|------|
| `meta` | 项目元信息（名称、类型、行业、仓库） |
| `tech_stack` | 技术栈（前端/后端/数据库/AI） |
| `architecture` | 架构说明（分层、组件、数据流） |
| `functionality` | 功能说明（核心功能、边界情况） |
| `interfaces` | 接口规范（RESTful API） |
| `code_patterns` | 代码模式（可复用模板） |
| `deployment` | 部署说明（环境变量、启动命令） |

## 参数说明

### extract_essence.py 参数

| 参数 | 必填 | 说明 |
|------|------|------|
| `--source-dir` | 是 | 源码目录路径 |
| `--git-url` | 否 | Git 仓库地址（二选一） |
| `--project-name` | 是 | 项目名称 |
| `--project-type` | 是 | 项目类型（见下表） |
| `--industry` | 否 | 行业领域 |
| `--output` | 否 | 输出文件路径 |
| `--git-token` | 否 | Git 私有仓库 Token |

### 项目类型枚举

| 值 | 说明 |
|----|------|
| `api_server` | API 服务 |
| `web_app` | Web 应用 |
| `big_screen` | 大屏项目 |
| `mobile_app` | 移动应用 |
| `library` | 工具库 |
| `cli_tool` | 命令行工具 |

## 后续扩展

- [x] Web 交互界面（存量项目总结）
- [ ] 基于 Essence 生成新项目代码
- [ ] 需求文档对比分析
- [ ] 自动任务规划
- [ ] 架构相似度匹配

## 约束

1. Essence 文件统一使用 `.essence.json` 扩展名
2. Essence 版本号格式：`主版本.次版本`（如 `1.0`）
3. 功能 ID 格式：`F001`, `F002`...
4. 代码模式 ID 格式：`P001`, `P002`...
