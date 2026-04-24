# Essence 标准架构定义

> Essence 是项目的精髓提炼，包含所有易于被大模型理解的结构化信息。

## 版本信息

- **版本号**: 1.0
- **最后更新**: 2026-04-15
- **状态**: 草稿

---

## Essence 结构总览

```json
{
  "essence": {
    "version": "1.0",
    "meta": { },
    "tech_stack": { },
    "architecture": { },
    "functionality": { },
    "interfaces": { },
    "code_patterns": [ ],
    "deployment": { }
  }
}
```

---

## 1. meta - 项目元信息

```json
{
  "meta": {
    "name": "项目名称",
    "type": "project_type",
    "industry": "行业领域",
    "description": "一句话项目描述",
    "source_repo": "git@xxx",
    "language": "主要语言",
    "created_at": "创建时间",
    "updated_at": "更新时间",
    "team": "负责团队",
    "tags": ["标签1", "标签2"]
  }
}
```

### 项目类型枚举 (type)

| 值 | 说明 | 示例 |
|----|------|------|
| `api_server` | API 服务 | 后端 REST API、GraphQL 服务 |
| `web_app` | Web 应用 | 前后端分离的 Web 应用 |
| `big_screen` | 大屏项目 | 数据可视化大屏 |
| `mobile_app` | 移动应用 | iOS/Android App |
| `library` | 工具库 | SDK、工具包 |
| `cli_tool` | 命令行工具 | CLI 应用 |

---

## 2. tech_stack - 技术栈

```json
{
  "tech_stack": {
    "frontend": [
      { "name": "技术名称", "version": "版本号", "usage": "用途" }
    ],
    "backend": [
      { "name": "技术名称", "version": "版本号", "usage": "用途" }
    ],
    "database": [
      { "name": "技术名称", "version": "版本号", "usage": "用途" }
    ],
    "infrastructure": [
      { "name": "技术名称", "version": "版本号", "用途" }
    ],
    "ai_ml": [
      { "name": "技术名称", "version": "版本号", "usage": "用途" }
    ]
  }
}
```

---

## 3. architecture - 架构说明

```json
{
  "architecture": {
    "style": "layered",
    "layers": [
      {
        "name": "层级名称",
        "order": 1,
        "description": "层级描述",
        "technologies": ["技术1", "技术2"],
        "components": []
      }
    ],
    "data_flow": [
      {
        "from": "起点",
        "to": "终点",
        "description": "数据流描述",
        "protocol": "协议"
      }
    ],
    "diagram_url": "架构图链接"
  }
}
```

### 架构风格枚举 (style)

| 值 | 说明 |
|----|------|
| `layered` | 分层架构 |
| `microservices` | 微服务架构 |
| `modular` | 模块化架构 |
| `monolith` | 单体架构 |

---

## 4. functionality - 功能说明

```json
{
  "functionality": {
    "summary": "功能概述",
    "core_features": [
      {
        "id": "F001",
        "name": "功能名称",
        "category": "core",
        "description": "功能详细描述",
        "user_story": "用户故事",
        "input": "输入",
        "output": "输出",
        "business_rules": ["业务规则1", "业务规则2"],
        "related_components": ["组件1", "组件2"]
      }
    ],
    "edge_cases": [
      {
        "scenario": "场景描述",
        "handling": "处理方式"
      }
    ]
  }
}
```

### 功能分类枚举 (category)

| 值 | 说明 |
|----|------|
| `core` | 核心功能 |
| `enhancement` | 增强功能 |
| `optimization` | 优化功能 |

---

## 5. interfaces - 接口说明

```json
{
  "interfaces": {
    "standards": ["RESTful", "JSON"],
    "base_url": "基础 URL",
    "auth_type": "认证方式",
    "endpoints": [
      {
        "method": "GET",
        "path": "/api/resource",
        "name": "接口名称",
        "description": "接口描述",
        "request": {
          "headers": {},
          "query_params": {},
          "body": {}
        },
        "response": {
          "success": {},
          "error": {}
        },
        "errors": [
          { "code": 400, "message": "错误信息" }
        ]
      }
    ]
  }
}
```

### 认证方式枚举 (auth_type)

| 值 | 说明 |
|----|------|
| `none` | 无认证 |
| `bearer` | Bearer Token |
| `basic` | Basic Auth |
| `oauth2` | OAuth 2.0 |

---

## 6. code_patterns - 代码模式

```json
{
  "code_patterns": [
    {
      "id": "P001",
      "type": "api_handler",
      "name": "模式名称",
      "description": "模式描述",
      "context": "使用场景",
      "code": "代码示例",
      "language": "语言",
      "file_path": "示例文件路径"
    }
  ]
}
```

### 模式类型枚举 (type)

| 值 | 说明 |
|----|------|
| `api_handler` | API 处理器模式 |
| `middleware` | 中间件模式 |
| `service_layer` | 服务层模式 |
| `repository` | 数据访问层模式 |
| `state_management` | 状态管理模式 |
| `component` | 组件模式 |
| `stream_processing` | 流处理模式 |
| `authentication` | 认证模式 |
| `error_handling` | 错误处理模式 |

---

## 7. deployment - 部署说明

```json
{
  "deployment": {
    "environment": "部署环境",
    "requirements": ["前置要求1", "前置要求2"],
    "config_vars": [
      {
        "name": "环境变量名",
        "required": true,
        "description": "描述",
        "example": "示例值"
      }
    ],
    "start_command": "启动命令",
    "health_check": {
      "endpoint": "/health",
      "method": "GET",
      "expected_status": 200
    }
  }
}
```

---

## ID 命名规则

| 类型 | ID 格式 | 示例 |
|------|---------|------|
| 功能 | `F001`, `F002`... | `F001`, `F002` |
| 代码模式 | `P001`, `P002`... | `P001`, `P002` |
| 接口 | 无固定格式 | `/api/message` |
