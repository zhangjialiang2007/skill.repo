#!/usr/bin/env python3
"""
Essence 管理器 - Web 服务端
提供存量项目总结的交互界面和 API
"""

import os
import json
import uuid
import shutil
import tempfile
from datetime import datetime
from pathlib import Path
from flask import Flask, request, jsonify, send_from_directory, render_template
import extract_essence as extractor

app = Flask(__name__, template_folder='../web/templates', static_folder='../web/static')
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB 上传限制

# 存储任务状态
TASKS = {}

# 工作目录
WORK_DIR = Path(__file__).parent.parent
ESSENCES_DIR = WORK_DIR / 'essences'
ESSENCES_DIR.mkdir(exist_ok=True)


def get_repo_dir(repo_id):
    """获取仓库工作目录"""
    repos_dir = WORK_DIR / 'temp' / 'repos'
    repos_dir.mkdir(parents=True, exist_ok=True)
    return repos_dir / repo_id


def get_essence_dir(repo_id):
    """获取 Essence 输出目录"""
    return ESSENCES_DIR / repo_id


@app.route('/')
def index():
    """主页"""
    return render_template('index.html')


@app.route('/api/extract', methods=['POST'])
def extract_essence():
    """
    开始 Essence 提炼任务
    
    输入:
    {
        "git_url": "git@xxx",  // 必选
        "project_name": "项目名", // 必选
        "project_type": "api_server", // 可选
        "branch": "main", // 可选
        "git_token": "xxx", // 可选
        "documents": { // 可选
            "prd": "PRD文档内容",
            "design": "设计文档内容",
            "changelog": "变更日志内容",
            "manual": "使用手册内容"
        }
    }
    """
    data = request.get_json()
    
    # 验证必填字段
    git_url = data.get('git_url', '').strip()
    project_name = data.get('project_name', '').strip()
    
    if not git_url:
        return jsonify({'error': 'Git 仓库地址不能为空'}), 400
    if not project_name:
        return jsonify({'error': '项目名称不能为空'}), 400
    
    # 生成任务 ID
    task_id = str(uuid.uuid4())[:8]
    
    # 初始化任务状态
    TASKS[task_id] = {
        'id': task_id,
        'git_url': git_url,
        'project_name': project_name,
        'project_type': data.get('project_type', 'auto'),
        'branch': data.get('branch', 'main'),
        'git_token': data.get('git_token', ''),
        'documents': data.get('documents', {}),
        'status': 'cloning',
        'progress': 0,
        'message': '正在克隆仓库...',
        'created_at': datetime.now().isoformat(),
        'result': None,
        'error': None
    }
    
    try:
        # 执行提炼（同步，Flask 开发模式）
        run_extraction(task_id)
        return jsonify({
            'task_id': task_id,
            'status': TASKS[task_id]['status'],
            'message': TASKS[task_id]['message']
        })
    except Exception as e:
        TASKS[task_id]['status'] = 'failed'
        TASKS[task_id]['error'] = str(e)
        return jsonify({'error': str(e)}), 500


@app.route('/api/task/<task_id>')
def get_task_status(task_id):
    """获取任务状态"""
    task = TASKS.get(task_id)
    if not task:
        return jsonify({'error': '任务不存在'}), 404
    return jsonify(task)


@app.route('/api/essences')
def list_essences():
    """列出所有已提炼的 Essence"""
    essences = []
    for f in ESSENCES_DIR.glob('*.essence.json'):
        try:
            with open(f, 'r', encoding='utf-8') as fp:
                data = json.load(fp)
                meta = data.get('essence', {}).get('meta', {})
                essences.append({
                    'id': f.stem,  # 使用文件名作为 ID（不含扩展名）
                    'name': meta.get('name', f.stem),
                    'type': meta.get('type', ''),
                    'updated_at': meta.get('updated_at', ''),
                    'file': f.name
                })
        except:
            pass
    
    # 也检查子目录中的 Essence
    for subdir in ESSENCES_DIR.iterdir():
        if subdir.is_dir() and (subdir / f'{subdir.name}.essence.json').exists():
            essence_file = subdir / f'{subdir.name}.essence.json'
            try:
                with open(essence_file, 'r', encoding='utf-8') as fp:
                    data = json.load(fp)
                    meta = data.get('essence', {}).get('meta', {})
                    # 使用 task_id 作为 ID
                    essences.append({
                        'id': subdir.name,
                        'name': meta.get('name', subdir.name),
                        'type': meta.get('type', ''),
                        'updated_at': meta.get('updated_at', ''),
                        'file': str(essence_file.relative_to(ESSENCES_DIR))
                    })
            except:
                pass
    
    return jsonify({'essences': essences})


@app.route('/api/essence/<essence_id>')
def get_essence(essence_id):
    """获取 Essence 详情"""
    # 先在根目录查找
    essence_file = ESSENCES_DIR / f'{essence_id}.essence.json'
    
    # 如果根目录找不到，检查子目录
    if not essence_file.exists():
        subdir = ESSENCES_DIR / essence_id
        essence_file = subdir / f'{essence_id}.essence.json'
    
    if not essence_file.exists():
        return jsonify({'error': 'Essence 不存在'}), 404
    
    with open(essence_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    return jsonify(data)


def run_extraction(task_id):
    """执行 Essence 提炼"""
    task = TASKS[task_id]
    git_url = task['git_url']
    project_name = task['project_name']
    branch = task['branch']
    git_token = task['git_token']
    
    try:
        # 1. 克隆仓库
        task['progress'] = 10
        task['message'] = '正在克隆 Git 仓库...'
        
        repos_dir = get_repo_dir(task_id)
        repos_dir.mkdir(parents=True, exist_ok=True)
        
        # 生成目录名
        repo_name = git_url.split('/')[-1].replace('.git', '')
        target_dir = repos_dir / repo_name
        
        if target_dir.exists() and (target_dir / '.git').exists():
            task['message'] = '复用已有缓存...'
        else:
            # 构建 Git URL
            clone_url = git_url
            if git_token and not git_url.startswith('git@'):
                if git_url.startswith('https://'):
                    clone_url = git_url.replace('https://', f'https://{git_token}@')
            
            cmd = ['git', 'clone', '--branch', branch, '--single-branch', 
                   '--depth', '100', clone_url, str(target_dir)]
            
            env = os.environ.copy()
            env['GIT_TERMINAL_PROMPT'] = '0'
            
            import subprocess
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                encoding='utf-8',
                errors='replace',
                env=env,
                timeout=600,
                shell=False
            )
            
            if result.returncode != 0:
                raise Exception(f'Git clone 失败: {result.stderr}')
        
        task['progress'] = 40
        task['message'] = '正在分析项目结构...'
        
        # 2. 分析源码
        source_dir = str(target_dir)
        
        # 检测项目类型
        project_type = task['project_type']
        if project_type == 'auto':
            project_type = extractor.detect_project_type(source_dir)
        
        task['progress'] = 50
        task['message'] = '正在检测技术栈...'
        
        tech_stack = extractor.detect_tech_stack(source_dir)
        
        task['progress'] = 60
        task['message'] = '正在分析项目结构...'
        
        structure = extractor.analyze_project_structure(source_dir)
        
        task['progress'] = 70
        task['message'] = '正在检测代码模式...'
        
        code_patterns = extractor.detect_code_patterns(source_dir)
        
        task['progress'] = 75
        task['message'] = '正在检测 API 接口...'
        
        interfaces = extractor.detect_interfaces(source_dir)
        
        task['progress'] = 80
        task['message'] = '正在生成架构信息...'
        
        architecture = extractor.generate_architecture(source_dir, tech_stack, structure)
        
        # 3. 构建 Essence
        task['progress'] = 90
        task['message'] = '正在保存 Essence...'
        
        # 检测主要语言
        main_language = 'Mixed'
        if structure['root_files']:
            if any(f.endswith('.js') for f in structure['root_files']):
                main_language = 'JavaScript'
            elif any(f.endswith('.py') for f in structure['root_files']):
                main_language = 'Python'
            elif any(f.endswith('.java') for f in structure['root_files']):
                main_language = 'Java'
            elif any(f.endswith('.go') for f in structure['root_files']):
                main_language = 'Go'
        
        # 生成架构图
        architecture_diagram = generate_architecture_diagram(architecture, tech_stack)
        
        essence = {
            'essence': {
                'version': '1.0',
                'meta': {
                    'name': project_name,
                    'type': project_type,
                    'industry': '',
                    'description': f'{project_name} 项目',
                    'source_repo': git_url,
                    'language': main_language,
                    'created_at': datetime.now().strftime('%Y-%m-%d'),
                    'updated_at': datetime.now().strftime('%Y-%m-%d'),
                    'team': '',
                    'tags': []
                },
                'tech_stack': tech_stack,
                'architecture': {
                    **architecture,
                    'diagram': architecture_diagram
                },
                'functionality': {
                    'summary': f'{project_name} 是典型的 {project_type} 类型项目',
                    'core_features': [],
                    'edge_cases': []
                },
                'interfaces': {
                    'standards': ['RESTful', 'JSON'],
                    'base_url': '',
                    'auth_type': 'none',
                    'endpoints': interfaces
                },
                'code_patterns': code_patterns,
                'deployment': {
                    'environment': 'Node.js >=18' if project_type in ['api_server', 'web_app'] else '',
                    'requirements': [],
                    'config_vars': [],
                    'start_command': 'npm run dev' if project_type in ['api_server', 'web_app'] else '',
                    'health_check': {
                        'endpoint': '/health',
                        'method': 'GET',
                        'expected_status': 200
                    }
                }
            }
        }
        
        # 保存 Essence
        essence_dir = get_essence_dir(task_id)
        essence_dir.mkdir(parents=True, exist_ok=True)
        
        # 保存到子目录（完整版本）
        essence_file = essence_dir / f'{task_id}.essence.json'
        architecture_file = essence_dir / 'architecture.md'
        
        with open(essence_file, 'w', encoding='utf-8') as f:
            json.dump(essence, f, ensure_ascii=False, indent=2)
        
        with open(architecture_file, 'w', encoding='utf-8') as f:
            f.write(f'# {project_name} 架构图\n\n')
            f.write(architecture_diagram)
        
        # 同时保存一份到根目录（方便列表查询）
        root_essence_file = ESSENCES_DIR / f'{project_name}.essence.json'
        with open(root_essence_file, 'w', encoding='utf-8') as f:
            json.dump(essence, f, ensure_ascii=False, indent=2)
        
        # 更新任务状态
        task['status'] = 'completed'
        task['progress'] = 100
        task['message'] = 'Essence 提炼完成'
        task['result'] = {
            'essence_file': f'{task_id}.essence.json',
            'architecture_file': 'architecture.md',
            'files': {
                'essence': str(essence_file),
                'architecture': str(architecture_file)
            }
        }
        
    except Exception as e:
        task['status'] = 'failed'
        task['error'] = str(e)
        task['message'] = f'提炼失败: {str(e)}'


def generate_architecture_diagram(architecture, tech_stack):
    """生成 Mermaid 架构图"""
    layers = architecture.get('layers', [])
    
    lines = ['```mermaid']
    lines.append('graph TB')
    lines.append('    %% 架构层级')
    
    # 添加节点
    node_id = 1
    layer_nodes = {}
    
    for layer in layers:
        layer_name = layer.get('name', f'Layer{layer.get("order", node_id)}')
        layer_id = f'L{layer["order"]}'
        layer_nodes[layer_id] = layer_name
        
        techs = layer.get('technologies', [])
        tech_str = ', '.join(techs) if techs else ''
        
        if tech_str:
            lines.append(f'    {layer_id}["{layer_name}<br/>({tech_str})"]')
        else:
            lines.append(f'    {layer_id}["{layer_name}"]')
    
    # 添加数据流连接
    data_flow = architecture.get('data_flow', [])
    for flow in data_flow:
        from_node = flow.get('from', '')
        to_node = flow.get('to', '')
        desc = flow.get('description', '')
        if from_node and to_node:
            lines.append(f'    {from_node} -->|{desc}| {to_node}')
    
    # 如果没有数据流，添加默认连接
    if not data_flow and len(layer_nodes) > 1:
        layer_ids = list(layer_nodes.keys())
        for i in range(len(layer_ids) - 1):
            lines.append(f'    {layer_ids[i]} --> {layer_ids[i+1]}')
    
    lines.append('```')
    
    # 添加架构说明
    lines.append('\n## 架构说明\n')
    for layer in layers:
        lines.append(f'### {layer.get("order", "?")}. {layer.get("name", "未命名")}')
        lines.append(f'{layer.get("description", "")}')
        techs = layer.get('technologies', [])
        if techs:
            lines.append(f'\n**技术栈**: {", ".join(techs)}')
        lines.append('')
    
    return '\n'.join(lines)


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
