# Essence 索引

> 本目录存放已提炼的项目 Essence 文件

## 文件命名规范

格式：`{project-name}.essence.json`

示例：
- `ai-forge-serve.essence.json`
- `big-screen-dashboard.essence.json`

## 索引

### ai-forge-serve

```json
{
  "name": "ai-forge-serve",
  "type": "api_server",
  "industry": "AI服务",
  "description": "AI对话服务聚合网关，支持阿里云通义千问和RAGChat多平台AI对话",
  "language": "JavaScript",
  "core_features_count": 5,
  "code_patterns_count": 6,
  "tags": ["ai", "gateway", "streaming", "rag"],
  "extracted_at": "2026-04-15"
}
```

---

## 使用方法

### 查看 Essence
```bash
# 使用 jq 格式化查看
cat ai-forge-serve.essence.json | jq .

# 查看特定字段
cat ai-forge-serve.essence.json | jq '.essence.meta'
cat ai-forge-serve.essence.json | jq '.essence.tech_stack'
cat ai-forge-serve.essence.json | jq '.essence.architecture'
```

### 提炼新项目
```bash
python skills/essence-manager/scripts/extract_essence.py \
  --source-dir "D:/path/to/project" \
  --project-name "项目名称" \
  --project-type "api_server" \
  --output "essences/project-name.essence.json"
```

---

## 统计

| 指标 | 值 |
|------|-----|
| 已提炼项目数 | 1 |
| 总代码模式数 | 6 |
| 总接口数 | 3 |
