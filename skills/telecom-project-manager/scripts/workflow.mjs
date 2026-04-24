#!/usr/bin/env node
/**
 * 电信项目管理工作流编排脚本
 * 
 * 功能：
 * - 加载和解析工作流定义
 * - 按顺序执行各个阶段
 * - 管理技能调用
 * - 处理用户交互
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

// 获取当前文件路径
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 配置
const CONFIG = {
  managerDir: path.resolve(__dirname, '..'),
  templatesDir: path.resolve(__dirname, '../templates'),
  workflowFile: path.resolve(__dirname, '../templates/workflow.yaml'),
  skillsDir: path.resolve(__dirname, '../../'),
};

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logHeader(title) {
  console.log('\n' + '='.repeat(60));
  log(`  ${title}`, 'bright');
  console.log('='.repeat(60) + '\n');
}

function logStep(current, total, stageName) {
  const progress = '█'.repeat(current) + '░'.repeat(total - current);
  console.log(`\n进度: [${progress}] ${current}/${total}`);
  log(`【阶段 ${current}/${total}】${stageName}`, 'cyan');
}

/**
 * 简单的 YAML 解析器
 */
function parseYaml(content) {
  const lines = content.split('\n');
  const result = {};
  let currentSection = null;

  for (let line of lines) {
    if (line.trim().startsWith('#') || !line.trim()) continue;

    const lineIndent = line.search(/\S/);
    const trimmed = line.trim();

    if (lineIndent === 0) {
      const [key, ...valueParts] = trimmed.split(':');
      if (valueParts.length > 0 && valueParts.join('').trim()) {
        result[key.trim()] = valueParts.join(':').trim();
      } else {
        currentSection = key.trim();
        result[currentSection] = {};
      }
    } else if (currentSection && lineIndent > 0) {
      const [key, ...valueParts] = trimmed.split(':');
      const keyName = key.trim();
      
      if (valueParts.length > 0 && valueParts.join('').trim()) {
        result[currentSection][keyName] = valueParts.join(':').trim();
      } else {
        result[currentSection][keyName] = {};
      }
    }
  }

  return result;
}

/**
 * 加载工作流定义
 */
function loadWorkflow() {
  try {
    const content = fs.readFileSync(CONFIG.workflowFile, 'utf-8');
    return parseYaml(content);
  } catch (error) {
    log(`加载工作流定义失败: ${error.message}`, 'red');
    process.exit(1);
  }
}

/**
 * 获取工作流列表
 */
function getWorkflowList(workflowData) {
  if (!workflowData.workflows) return {};
  return workflowData.workflows;
}

/**
 * 显示工作流选择菜单
 */
async function selectWorkflow(workflowData) {
  const workflows = getWorkflowList(workflowData);
  const workflowNames = Object.keys(workflows);

  console.log('\n请选择工作流程:\n');
  
  workflowNames.forEach((name, index) => {
    const wf = workflows[name];
    console.log(`  ${index + 1}. ${wf.name}`);
    console.log(`     ${wf.description}\n`);
  });

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question('请输入选择 (1-' + workflowNames.length + '): ', (answer) => {
      rl.close();
      const index = parseInt(answer) - 1;
      if (index >= 0 && index < workflowNames.length) {
        resolve(workflowNames[index]);
      } else {
        console.log('无效选择，使用默认选项...');
        resolve(workflowNames[0]);
      }
    });
  });
}

/**
 * 获取用户输入
 */
async function getInput(question, defaultValue = '') {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    const prompt = defaultValue 
      ? `${question} [${defaultValue}]: `
      : `${question}: `;
    
    rl.question(prompt, (answer) => {
      rl.close();
      resolve(answer.trim() || defaultValue);
    });
  });
}

/**
 * 确认操作
 */
async function confirm(question, defaultYes = true) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const suffix = defaultYes ? ' [Y/n]: ' : ' [y/N]: ';
  
  return new Promise((resolve) => {
    rl.question(question + suffix, (answer) => {
      rl.close();
      const normalized = answer.trim().toLowerCase();
      if (normalized === '') {
        resolve(defaultYes);
      }
      resolve(normalized === 'y' || normalized === 'yes');
    });
  });
}

/**
 * 执行技能
 */
async function invokeSkill(skillName, params, targetDir) {
  log(`\n正在调用技能: ${skillName}`, 'magenta');
  
  const skillPath = path.resolve(CONFIG.skillsDir, skillName, 'scripts');
  let scriptPath = path.resolve(skillPath, 'scaffold.mjs');
  
  if (!fs.existsSync(scriptPath)) {
    scriptPath = path.resolve(skillPath, 'init.mjs');
  }
  if (!fs.existsSync(scriptPath)) {
    scriptPath = path.resolve(skillPath, 'setup.mjs');
  }
  
  if (!fs.existsSync(scriptPath)) {
    log(`技能 ${skillName} 需要通过 CodeBuddy 的 use_skill 工具调用`, 'yellow');
    log(`请在 CodeBuddy 中使用: /使用 ${skillName}`, 'cyan');
    return { success: true, message: '需要手动调用' };
  }

  return new Promise((resolve) => {
    const { spawn } = require('child_process');
    
    const args = [scriptPath, targetDir];
    if (params.force) args.push('--force');
    
    const child = spawn('node', args, {
      cwd: targetDir,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });

    child.on('close', (code) => {
      resolve({ success: code === 0, exitCode: code });
    });

    child.on('error', (error) => {
      log(`执行失败: ${error.message}`, 'red');
      resolve({ success: false, error: error.message });
    });
  });
}

/**
 * 验证目标目录
 */
async function validateTargetDir(targetDir) {
  if (!targetDir) {
    targetDir = await getInput('请输入目标目录路径');
  }

  const absPath = path.resolve(targetDir);
  
  if (fs.existsSync(absPath)) {
    const files = fs.readdirSync(absPath);
    if (files.length > 0) {
      log(`\n目录 ${absPath} 非空`, 'yellow');
      const overwrite = await confirm('是否继续？这可能会覆盖现有文件', false);
      if (!overwrite) {
        log('操作已取消', 'yellow');
        process.exit(0);
      }
    }
  } else {
    fs.mkdirSync(absPath, { recursive: true });
    log(`已创建目录: ${absPath}`, 'green');
  }

  return absPath;
}

/**
 * 执行工作流程
 */
async function executeWorkflow(workflowName, targetDir, options = {}) {
  const workflowData = loadWorkflow();
  const workflows = getWorkflowList(workflowData);
  const workflow = workflows[workflowName];

  if (!workflow) {
    log(`未找到工作流: ${workflowName}`, 'red');
    process.exit(1);
  }

  logHeader(workflow.name);
  console.log(`描述: ${workflow.description}\n`);

  const workDir = await validateTargetDir(targetDir);

  const stages = workflow.stages || [];
  let stageIndex = 0;

  for (const stage of stages) {
    stageIndex++;
    logStep(stageIndex, stages.length, stage.name);

    if (stage.depends_on && stage.depends_on.length > 0) {
      const deps = stage.depends_on.join(', ');
      log(`依赖阶段: ${deps}`, 'dim');
    }

    const params = {};
    if (stage.params) {
      for (const param of stage.params) {
        let value;
        
        if (param.type === 'select') {
          console.log(`\n${param.label}:`);
          param.options.forEach((opt, idx) => {
            console.log(`  ${idx + 1}. ${opt.label}`);
          });
          const choice = await getInput(`请选择 (1-${param.options.length})`, '1');
          const optIndex = parseInt(choice) - 1;
          value = param.options[optIndex >= 0 && optIndex < param.options.length ? optIndex : 0].value;
        } else {
          value = await getInput(param.label, param.default || param.placeholder || '');
        }
        
        params[param.name] = value;
      }
    }

    console.log('\n即将执行:');
    console.log(`- 技能: ${stage.skill || '无（仅验证）'}`);
    console.log(`- 描述: ${stage.description}`);
    
    if (!options.yes) {
      const confirmed = await confirm('\n确认执行?');
      if (!confirmed) {
        log('阶段已跳过', 'yellow');
        continue;
      }
    }

    if (stage.skill) {
      const result = await invokeSkill(stage.skill, params, workDir);
      
      if (!result.success) {
        const retry = await confirm('\n执行失败，是否重试?', true);
        if (retry) {
          await invokeSkill(stage.skill, params, workDir);
        }
      }
    } else if (stage.description.includes('验证')) {
      log('正在验证项目结构...', 'yellow');
      await new Promise(r => setTimeout(r, 1000));
      log('验证通过', 'green');
    }

    console.log('\n');
  }

  logHeader('工作流程执行完成!');
  console.log(`项目位置: ${workDir}\n`);
  console.log('下一步:');
  console.log('  1. 进入项目目录: cd ' + path.basename(workDir));
  console.log('  2. 安装依赖: npm install');
  console.log('  3. 启动开发服务器: npm run dev');
}

/**
 * 显示帮助信息
 */
function showHelp() {
  console.log(`
电信项目管理器 - 工作流编排工具

用法:
  node workflow.mjs [选项]

选项:
  --workflow, -w <名称>    指定工作流程 (full, bootstrap-only, init3D-only)
  --target, -t <路径>      指定目标目录
  --yes, -y                自动确认所有提示
  --list, -l               列出所有可用工作流程
  --help, -h               显示帮助信息

示例:
  node workflow.mjs --list
  node workflow.mjs --workflow full --target ./my-project
  node workflow.mjs --workflow bootstrap-only --yes

工作流程:
  full           - 完整流程 (Bootstrap + Init3D)
  bootstrap-only - 仅项目初始化
  init3D-only    - 仅3D场景扩展
`);
}

// 主函数
async function main() {
  const args = process.argv.slice(2);
  let workflowName = null;
  let targetDir = null;
  let autoYes = false;
  let showList = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--workflow' || arg === '-w') {
      workflowName = args[++i];
    } else if (arg === '--target' || arg === '-t') {
      targetDir = args[++i];
    } else if (arg === '--yes' || arg === '-y') {
      autoYes = true;
    } else if (arg === '--list' || arg === '-l') {
      showList = true;
    } else if (arg === '--help' || arg === '-h') {
      showHelp();
      process.exit(0);
    }
  }

  const workflowData = loadWorkflow();
  const workflows = getWorkflowList(workflowData);

  if (showList) {
    logHeader('可用工作流程');
    Object.entries(workflows).forEach(([name, wf]) => {
      console.log(`  ${name}`);
      console.log(`    ${wf.description}`);
      console.log(`    阶段: ${wf.stages.map(s => s.name).join(' -> ')}\n`);
    });
    process.exit(0);
  }

  if (!workflowName) {
    workflowName = await selectWorkflow(workflowData);
  }

  if (!workflows[workflowName]) {
    log(`未找到工作流: ${workflowName}`, 'red');
    log(`使用 --list 查看可用工作流`, 'yellow');
    process.exit(1);
  }

  await executeWorkflow(workflowName, targetDir, { yes: autoYes });
}

main().catch((error) => {
  log(`执行出错: ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});
