# Essence 提炼提示词模板

> 用于 LLM 分析源码和文档，提炼标准化 Essence

---

## 提示词模板 1：基础源码分析

```
你是一个专业的软件架构师。请分析以下项目的源码，提取标准格式的 Essence。

## 项目信息
- 项目名称：{project_name}
- 项目类型：{project_type}
- 源码目录：{source_path}

## 项目结构
{directory_structure}

## 主要源代码
{code_content}

## 配置文件
{config_content}

## 请提取以下信息

### 1. 技术栈详情
- 前端技术（框架、UI库、构建工具）
- 后端技术（运行时、Web框架）
- 数据库/缓存
- AI/ML 相关技术

### 2. 架构分层
根据代码组织结构，识别分层架构：
- 每一层的名称和职责
- 层与层之间的依赖关系
- 核心技术组件

### 3. 核心功能
列出每个功能模块：
- 功能名称
- 输入/输出
- 业务规则
- 关键代码位置

### 4. API 接口
识别所有 HTTP 接口：
- 请求方法、路径
- 请求参数
- 响应格式
- 认证方式

### 5. 代码模式
识别可复用的代码模式：
- 模式类型（中间件、路由处理、流处理等）
- 典型代码示例
- 适用场景

### 6. 部署配置
- 环境变量
- 启动命令
- 依赖项

请以标准 JSON 格式输出 Essence，参考 ESSENCE_STANDARD.md 中的结构。
```

---

## 提示词模板 2：结合文档深度分析

```
你是一个专业的软件架构师。请结合源码和文档，深度分析并提炼项目 Essence。

## 项目信息
- 项目名称：{project_name}
- 项目类型：{project_type}
- 行业领域：{industry}

## 需求文档（PRD）
{prd_content}

## 设计文档
{design_content}

## 源码分析结果
{source_analysis}

## 请进行以下工作

### 1. 需求理解
- 梳理核心业务功能
- 识别用户故事
- 理解业务流程

### 2. 架构设计
- 评估现有架构的合理性
- 识别架构模式
- 提出架构改进建议（如果有）

### 3. 功能归纳
将需求转化为标准功能描述：
```json
{
  "id": "F001",
  "name": "功能名称",
  "category": "core|enhancement|optimization",
  "description": "详细描述",
  "user_story": "AS A... I WANT... SO THAT...",
  "input": "输入说明",
  "output": "输出说明",
  "business_rules": ["规则1", "规则2"],
  "related_components": ["组件1", "组件2"]
}
```

### 4. 接口设计（如需要补充）
补充或完善 API 规范：
```json
{
  "method": "POST",
  "path": "/api/resource",
  "name": "接口名称",
  "description": "接口描述",
  "request": { ... },
  "response": { ... },
  "errors": [ ... ]
}
```

### 5. 代码模式提炼
基于实现，提炼可复用的代码模式：
```json
{
  "id": "P001",
  "type": "模式类型",
  "name": "模式名称",
  "description": "描述",
  "context": "使用场景",
  "code": "代码示例",
  "language": "JavaScript",
  "file_path": "src/example.js"
}
```

请输出完整的 Essence JSON 结构。
```

---

## 提示词模板 3：批量提炼

```
你是一个专业的软件架构师。请批量分析以下项目，提取每个项目的 Essence。

## 项目列表
{project_list}

## 分析要求
1. 对每个项目独立分析
2. 保持 Essence 格式一致
3. 识别项目间的相似性
4. 标记可复用的组件

## 输出格式
```json
{
  "projects": [
    { "essence": { ... } },
    { "essence": { ... } }
  ],
  "similarities": [
    { "projects": ["project1", "project2"], "shared_patterns": [...] }
  ]
}
```
```

---

## 提示词模板 4：Essence 验证与完善

```
你是一个专业的软件架构师。请验证并完善以下 Essence。

## 原始 Essence
{original_essence}

## 新增源码
{new_source}

## 新增文档
{new_docs}

## 验证清单
1. [ ] 技术栈信息是否完整准确？
2. [ ] 架构分层是否合理？
3. [ ] 功能描述是否与实现一致？
4. [ ] 接口规范是否完整？
5. [ ] 代码模式是否准确？
6. [ ] 是否有遗漏的重要信息？

## 请输出
1. 验证结果（通过/需修改）
2. 需要修改的部分
3. 完善后的完整 Essence
```

---

## 提示词模板 5：跨项目对比

```
你是一个专业的软件架构师。请对比分析以下两个项目的 Essence。

## 参考项目 Essence
{reference_essence}

## 待分析项目
{new_project_essence}

## 对比维度
1. 技术栈差异
2. 架构模式差异
3. 功能覆盖对比
4. 代码模式差异

## 输出要求
```json
{
  "summary": "对比总结",
  "reusable": {
    "components": ["可复用组件列表"],
    "patterns": ["可复用模式列表"],
    "architecture": "可复用架构建议"
  },
  "unique": {
    "reference": "参考项目独有特性",
    "new": "新项目独有特性"
  },
  "recommendations": ["建议列表"]
}
```
```
