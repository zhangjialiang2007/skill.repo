#!/usr/bin/env python3
"""
Essence 提炼脚本
从源码中提取项目的标准 Essence 结构
"""

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import hashlib
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse

# 支持的项目类型
PROJECT_TYPES = [
    "api_server", "web_app", "big_screen", "mobile_app",
    "library", "cli_tool"
]

# 代码模式检测规则
CODE_PATTERN_TYPES = {
    "api_handler": [
        r"app\.(get|post|put|delete|patch)\s*\(",
        r"@app\.(get|post|put|delete|patch)",
        r"router\.(get|post|put|delete|patch)\s*\(",
    ],
    "middleware": [
        r"app\.use\s*\(",
        r"@app\.middleware",
        r"def\s+\w+_middleware",
    ],
    "stream_processing": [
        r"ReadableStream|getReader\(\)",
        r"stream\.pipe",
        r"on\s*\(\s*['\"]data['\"]",
    ],
    "state_management": [
        r"class\s+\w+Manager",
        r"new\s+Map\(\)",
        r"this\.\w+\s*=\s*new\s+\w+",
    ],
    "error_handling": [
        r"try\s*{[\s\S]*?}\s*catch",
        r"\.catch\s*\(",
        r"error\s*=>",
    ],
    "authentication": [
        r"Bearer\s+",
        r"Authorization:\s*`Bearer",
        r"token",
    ],
}


def run_command(cmd, cwd=None, timeout=300):
    """执行命令并返回输出"""
    try:
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            cwd=cwd,
            timeout=timeout,
            shell=sys.platform == "win32"
        )
        return result.returncode, result.stdout, result.stderr
    except subprocess.TimeoutExpired:
        return -1, "", "Command timeout"
    except Exception as e:
        return -1, "", str(e)


def detect_project_type(source_dir):
    """检测项目类型"""
    source_path = Path(source_dir)
    
    # 检查 package.json
    pkg_json = source_path / "package.json"
    if pkg_json.exists():
        try:
            with open(pkg_json, "r", encoding="utf-8") as f:
                pkg = json.load(f)
            
            deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
            
            # Web 应用检测
            if any(k in deps for k in ["react", "vue", "angular"]):
                return "web_app"
            
            # API 服务检测
            if any(k in deps for k in ["express", "koa", "fastify", "@nestjs"]):
                return "api_server"
        except:
            pass
    
    # 检查其他文件
    if (source_path / "requirements.txt").exists():
        return "api_server"
    if (source_path / "pom.xml").exists():
        return "api_server"
    if (source_path / "go.mod").exists():
        return "api_server"
    
    return "api_server"  # 默认


def detect_tech_stack(source_dir):
    """检测技术栈"""
    source_path = Path(source_dir)
    tech_stack = {
        "frontend": [],
        "backend": [],
        "database": [],
        "infrastructure": [],
        "ai_ml": []
    }
    
    detected = set()
    
    # 分析 package.json
    pkg_json = source_path / "package.json"
    if pkg_json.exists():
        try:
            with open(pkg_json, "r", encoding="utf-8") as f:
                content = f.read()
                pkg = json.loads(content) if content.strip() else {}
            
            all_deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
            
            for dep, version in all_deps.items():
                dep_lower = dep.lower()
                
                if "express" in dep_lower:
                    tech_stack["backend"].append({
                        "name": "Express", "version": version, "usage": "Web框架"
                    })
                    detected.add("express")
                elif "fastify" in dep_lower:
                    tech_stack["backend"].append({
                        "name": "Fastify", "version": version, "usage": "Web框架"
                    })
                    detected.add("fastify")
                elif "koa" in dep_lower:
                    tech_stack["backend"].append({
                        "name": "Koa", "version": version, "usage": "Web框架"
                    })
                    detected.add("koa")
                elif "nestjs" in dep_lower:
                    tech_stack["backend"].append({
                        "name": "NestJS", "version": version, "usage": "Web框架"
                    })
                    detected.add("nestjs")
                elif "react" in dep_lower:
                    tech_stack["frontend"].append({
                        "name": "React", "version": version, "usage": "UI框架"
                    })
                    detected.add("react")
                elif "vue" in dep_lower and "vuex" not in dep_lower:
                    tech_stack["frontend"].append({
                        "name": "Vue", "version": version, "usage": "UI框架"
                    })
                    detected.add("vue")
                elif "redis" in dep_lower:
                    tech_stack["database"].append({
                        "name": "Redis", "version": version, "usage": "缓存"
                    })
                    detected.add("redis")
                elif "mysql" in dep_lower:
                    tech_stack["database"].append({
                        "name": "MySQL", "version": version, "usage": "数据库"
                    })
                    detected.add("mysql")
                elif "pg" in dep_lower or "postgres" in dep_lower:
                    tech_stack["database"].append({
                        "name": "PostgreSQL", "version": version, "usage": "数据库"
                    })
                    detected.add("postgresql")
                elif "mongodb" in dep_lower or "mongoose" in dep_lower:
                    tech_stack["database"].append({
                        "name": "MongoDB", "version": version, "usage": "数据库"
                    })
                    detected.add("mongodb")
                elif "langchain" in dep_lower:
                    tech_stack["ai_ml"].append({
                        "name": "LangChain", "version": version, "usage": "LLM应用框架"
                    })
                    detected.add("langchain")
                elif "openai" in dep_lower:
                    tech_stack["ai_ml"].append({
                        "name": "OpenAI", "version": version, "usage": "AI模型"
                    })
                    detected.add("openai")
                elif "rag" in dep_lower:
                    tech_stack["ai_ml"].append({
                        "name": dep, "version": version, "usage": "RAG服务"
                    })
                    detected.add("rag")
        except Exception as e:
            print(f"Warning: Failed to parse package.json: {e}", file=sys.stderr)
    
    # 分析源代码文件
    src_files = list(source_path.rglob("*.js")) + list(source_path.rglob("*.ts"))
    src_files += list(source_path.rglob("*.py"))
    src_files += list(source_path.rglob("*.java"))
    
    for src_file in src_files[:100]:  # 限制数量
        try:
            with open(src_file, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
            
            content_lower = content.lower()
            
            if "express" in content_lower and "express" not in detected:
                tech_stack["backend"].append({
                    "name": "Express", "version": "", "usage": "Web框架"
                })
            if "fetch(" in content_lower or "axios" in content_lower:
                if "Node.js" not in str(tech_stack["backend"]) and "node" not in detected:
                    tech_stack["backend"].append({
                        "name": "Node.js", "version": "", "usage": "运行时"
                    })
        except:
            pass
    
    return tech_stack


def analyze_project_structure(source_dir):
    """分析项目结构"""
    source_path = Path(source_dir)
    
    structure = {
        "root_files": [],
        "directories": [],
        "src_files": [],
        "config_files": [],
        "test_files": []
    }
    
    # 扫描目录
    for item in source_path.iterdir():
        if item.is_file():
            structure["root_files"].append(item.name)
            if item.suffix in [".json", ".yaml", ".yml", ".toml", ".config.js"]:
                structure["config_files"].append(item.name)
        elif item.is_dir():
            structure["directories"].append(item.name)
    
    # 扫描 src 目录
    src_dir = source_path / "src"
    if src_dir.exists():
        for item in src_dir.rglob("*"):
            if item.is_file() and not any(
                part.startswith(".") for part in item.parts
            ):
                structure["src_files"].append(str(item.relative_to(source_path)))
    
    return structure


def detect_code_patterns(source_dir):
    """检测代码模式"""
    source_path = Path(source_dir)
    detected_patterns = []
    
    # 支持的文件扩展名
    extensions = ["*.js", "*.ts", "*.jsx", "*.tsx", "*.py", "*.java"]
    
    files_to_scan = []
    for ext in extensions:
        for f in source_path.rglob(ext):
            # 排除 node_modules 和测试文件
            if any(part in ["node_modules", "__pycache__", ".git", "test", "tests"] 
                   for part in f.parts):
                continue
            files_to_scan.append(f)
    
    pattern_id = 1
    for src_file in files_to_scan[:50]:  # 限制数量
        try:
            with open(src_file, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
            
            relative_path = str(src_file.relative_to(source_path))
            
            for pattern_type, regexes in CODE_PATTERN_TYPES.items():
                for regex in regexes:
                    if re.search(regex, content, re.IGNORECASE):
                        # 获取匹配的代码片段
                        matches = re.findall(
                            r'.{0,50}' + regex + r'.{0,50}',
                            content,
                            re.IGNORECASE
                        )
                        
                        if matches:
                            sample = matches[0][:200].strip()
                            detected_patterns.append({
                                "id": f"P{pattern_id:03d}",
                                "type": pattern_type,
                                "name": f"{pattern_type.replace('_', ' ').title()} 模式",
                                "description": f"在 {relative_path} 中检测到的 {pattern_type} 代码模式",
                                "context": relative_path,
                                "code": sample,
                                "language": src_file.suffix[1:] if src_file.suffix else "unknown",
                                "file_path": relative_path
                            })
                            pattern_id += 1
                        break
        except:
            pass
    
    # 去重
    seen = set()
    unique_patterns = []
    for p in detected_patterns:
        key = (p["type"], p["file_path"])
        if key not in seen:
            seen.add(key)
            unique_patterns.append(p)
    
    return unique_patterns[:20]  # 限制数量


def detect_interfaces(source_dir):
    """检测 API 接口"""
    source_path = Path(source_dir)
    
    endpoints = []
    
    # 检测 JavaScript/TypeScript 文件中的路由定义
    for src_file in source_path.rglob("*.js"):
        # 排除 node_modules
        if any(part in ["node_modules"] for part in src_file.parts):
            continue
        try:
            with open(src_file, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
            
            # Express 路由
            for method in ["get", "post", "put", "delete", "patch"]:
                pattern = rf'{method}\s*\(\s*[\'"]([^\'"]+)[\'"]'
                matches = re.findall(pattern, content, re.IGNORECASE)
                
                for path in matches:
                    if path.startswith("/"):
                        endpoints.append({
                            "method": method.upper(),
                            "path": path,
                            "name": f"{method.upper()} {path}",
                            "description": f"检测到的 {method.upper()} 接口",
                            "language": "JavaScript"
                        })
        except:
            pass
    
    # 去重
    seen = set()
    unique_endpoints = []
    for ep in endpoints:
        key = (ep["method"], ep["path"])
        if key not in seen:
            seen.add(key)
            unique_endpoints.append(ep)
    
    return unique_endpoints


def generate_architecture(source_dir, tech_stack, structure):
    """生成架构信息"""
    layers = []
    
    # 基于目录结构推断分层
    has_frontend = len(tech_stack.get("frontend", [])) > 0
    has_backend = len(tech_stack.get("backend", [])) > 0
    has_database = len(tech_stack.get("database", [])) > 0
    has_ai = len(tech_stack.get("ai_ml", [])) > 0
    
    order = 1
    
    if has_frontend:
        layers.append({
            "name": "展现层",
            "order": order,
            "description": "前端界面展示层",
            "technologies": [t["name"] for t in tech_stack.get("frontend", [])],
            "components": []
        })
        order += 1
    
    if has_backend:
        layers.append({
            "name": "应用层",
            "order": order,
            "description": "后端业务逻辑处理层",
            "technologies": [t["name"] for t in tech_stack.get("backend", [])],
            "components": []
        })
        order += 1
    
    if has_ai:
        layers.append({
            "name": "AI服务层",
            "order": order,
            "description": "AI/ML 模型服务层",
            "technologies": [t["name"] for t in tech_stack.get("ai_ml", [])],
            "components": []
        })
        order += 1
    
    if has_database:
        layers.append({
            "name": "数据层",
            "order": order,
            "description": "数据存储与缓存层",
            "technologies": [t["name"] for t in tech_stack.get("database", [])],
            "components": []
        })
    
    return {
        "style": "layered",
        "layers": layers,
        "data_flow": []
    }


def extract_essence(source_dir, project_name, project_type, industry="", git_url=""):
    """提取完整 Essence"""
    
    print(f"正在分析源码目录: {source_dir}")
    
    # 1. 检测项目类型
    detected_type = detect_project_type(source_dir) if project_type == "auto" else project_type
    print(f"项目类型: {detected_type}")
    
    # 2. 检测技术栈
    tech_stack = detect_tech_stack(source_dir)
    print(f"技术栈: {tech_stack}")
    
    # 3. 分析项目结构
    structure = analyze_project_structure(source_dir)
    print(f"项目结构: {len(structure['src_files'])} 个源文件")
    
    # 4. 检测代码模式
    code_patterns = detect_code_patterns(source_dir)
    print(f"检测到 {len(code_patterns)} 个代码模式")
    
    # 5. 检测接口
    interfaces = detect_interfaces(source_dir)
    print(f"检测到 {len(interfaces)} 个 API 接口")
    
    # 6. 生成架构
    architecture = generate_architecture(source_dir, tech_stack, structure)
    
    # 检测主要语言
    main_language = "Mixed"
    if structure["root_files"]:
        if any(f.endswith(".js") for f in structure["root_files"]):
            main_language = "JavaScript"
        elif any(f.endswith(".py") for f in structure["root_files"]):
            main_language = "Python"
        elif any(f.endswith(".java") for f in structure["root_files"]):
            main_language = "Java"
        elif any(f.endswith(".go") for f in structure["root_files"]):
            main_language = "Go"
    
    # 构建 Essence
    essence = {
        "essence": {
            "version": "1.0",
            "meta": {
                "name": project_name,
                "type": detected_type,
                "industry": industry,
                "description": f"{project_name} 项目",
                "source_repo": git_url,
                "language": main_language,
                "created_at": datetime.now().strftime("%Y-%m-%d"),
                "updated_at": datetime.now().strftime("%Y-%m-%d"),
                "team": "",
                "tags": []
            },
            "tech_stack": tech_stack,
            "architecture": architecture,
            "functionality": {
                "summary": f"{project_name} 是典型的 {detected_type} 类型项目",
                "core_features": [],
                "edge_cases": []
            },
            "interfaces": {
                "standards": ["RESTful", "JSON"],
                "base_url": "",
                "auth_type": "none",
                "endpoints": interfaces
            },
            "code_patterns": code_patterns,
            "deployment": {
                "environment": "Node.js >=18" if detected_type in ["api_server", "web_app"] else "",
                "requirements": [],
                "config_vars": [],
                "start_command": "npm run dev" if detected_type in ["api_server", "web_app"] else "",
                "health_check": {
                    "endpoint": "/health",
                    "method": "GET",
                    "expected_status": 200
                }
            }
        }
    }
    
    return essence


def main():
    parser = argparse.ArgumentParser(description="从源码中提炼项目 Essence")
    
    # 源码来源
    source_group = parser.add_mutually_exclusive_group(required=True)
    source_group.add_argument("--source-dir", help="源码目录路径")
    source_group.add_argument("--git-url", help="Git 仓库地址")
    
    # 项目信息
    parser.add_argument("--project-name", required=True, help="项目名称")
    parser.add_argument("--project-type", default="auto", 
                       help=f"项目类型: {', '.join(PROJECT_TYPES)}")
    parser.add_argument("--industry", default="", help="行业领域")
    
    # 输出
    parser.add_argument("--output", help="输出文件路径")
    
    # Git 选项
    parser.add_argument("--git-token", help="Git 私有仓库 Token")
    parser.add_argument("--branch", default="main", help="Git 分支")
    
    args = parser.parse_args()
    
    source_dir = args.source_dir
    git_url = args.git_url
    
    # 如果是 Git 仓库，先 clone
    if git_url:
        print(f"正在克隆 Git 仓库: {git_url}")
        
        # 处理 Token
        if args.git_token and not git_url.startswith("git@"):
            if git_url.startswith("https://"):
                git_url = git_url.replace(
                    "https://", 
                    f"https://{args.git_token}@"
                )
        
        clone_root = Path(tempfile.gettempdir()) / "essence-extractor" / "repos"
        clone_root.mkdir(parents=True, exist_ok=True)
        
        # 生成目录名
        repo_name = Path(urlparse(git_url).path).stem
        target_dir = clone_root / repo_name
        
        if target_dir.exists() and (target_dir / ".git").exists():
            print(f"复用已有缓存: {target_dir}")
        else:
            cmd = ["git", "clone", "--branch", args.branch, "--single-branch", 
                   git_url, str(target_dir)]
            
            env = os.environ.copy()
            env["GIT_TERMINAL_PROMPT"] = "0"
            
            rc, out, err = run_command(cmd)
            if rc != 0:
                print(f"Git clone 失败: {err}", file=sys.stderr)
                sys.exit(1)
        
        source_dir = str(target_dir)
    
    # 验证源码目录
    if not Path(source_dir).exists():
        print(f"错误: 源码目录不存在: {source_dir}", file=sys.stderr)
        sys.exit(1)
    
    # 提取 Essence
    essence = extract_essence(
        source_dir,
        args.project_name,
        args.project_type,
        args.industry,
        args.git_url or ""
    )
    
    # 输出
    output = args.output
    if output:
        output_path = Path(output)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(essence, f, ensure_ascii=False, indent=2)
        print(f"Essence 已保存到: {output}")
    else:
        print(json.dumps(essence, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
