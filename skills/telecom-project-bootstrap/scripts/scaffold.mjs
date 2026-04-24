/**
 * 电信项目引导脚手架脚本
 *
 * 此脚本用于初始化Vue 3 + Vite项目的框架结构。
 * 支持通过命令行参数指定项目名称。
 *
 * 使用方法：
 * - node scripts/scaffold.mjs --name=项目名称 [--dry-run] [--force]
 * - --dry-run: 仅预览操作，不实际写入文件。
 * - --force: 覆盖目标目录中已存在的文件。
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// 获取当前脚本文件的目录路径
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const skillDir = path.resolve(__dirname, '..')
const templateRoot = path.join(skillDir, 'templates')
const dependencyManifestPath = path.join(skillDir, 'assets', 'dependencies.json')
const libsSourcePath = path.join(skillDir, 'public', 'libs')

// 默认项目名称
const DEFAULT_PROJECT_NAME = 'telecom-project'

// 解析命令行参数
const args = process.argv.slice(2)
const flags = new Set(args.filter((arg) => arg.startsWith('--')))

// 标志变量
const dryRun = flags.has('--dry-run')
const force = flags.has('--force')

// 从命令行提取参数值
function getArgValue(name, defaultValue) {
  const patterns = [`--${name}=`, `--${name} `]
  for (const pattern of patterns) {
    const idx = args.findIndex((arg) => arg.startsWith(pattern))
    if (idx >= 0) {
      const val = args[idx].slice(pattern.length)
      if (val) return val
      if (args[idx + 1] && !args[idx + 1].startsWith('--')) {
        return args[idx + 1]
      }
    }
  }
  return defaultValue
}

/**
 * 规范化包名称
 */
function sanitizePackageName(value) {
  const normalized = value
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return normalized || DEFAULT_PROJECT_NAME
}

/**
 * 检查文件或目录是否存在
 */
async function exists(filePath) {
  try {
    await fs.access(filePath)
    return true
  } catch {
    return false
  }
}

/**
 * 生成可用的项目目录名
 */
async function generateProjectDir(baseDir, projectName) {
  let dirPath = path.resolve(baseDir, projectName)
  let counter = 1
  const maxAttempts = 100

  while (counter < maxAttempts) {
    const dirExists = await exists(dirPath)
    if (!dirExists) {
      return dirPath
    }

    // 目录已存在，尝试带后缀的名称
    const newName = counter === 1 ? `${projectName}2` : `${projectName.slice(0, -String(counter).length)}${counter + 1}`
    dirPath = path.resolve(baseDir, newName)
    counter++
  }

  throw new Error(`无法创建项目目录，已尝试 ${maxAttempts} 个名称`)
}

/**
 * 递归遍历目录，收集所有文件路径
 */
async function walkFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(dir, entry.name)

      if (entry.isDirectory()) {
        return walkFiles(fullPath)
      }

      return [fullPath]
    })
  )

  return files.flat()
}

/**
 * 读取JSON文件
 */
async function readJson(filePath, fallback = null) {
  if (!(await exists(filePath))) {
    return fallback
  }

  const content = await fs.readFile(filePath, 'utf8')
  return JSON.parse(content)
}

/**
 * 复制libs依赖文件到目标项目
 */
async function copyLibsFiles(targetDir, dryRun) {
  const copiedFiles = []

  if (!(await exists(libsSourcePath))) {
    return copiedFiles
  }

  const libsTargetPath = path.join(targetDir, 'public', 'libs')
  const libsFiles = await walkFiles(libsSourcePath)

  for (const sourceFile of libsFiles) {
    const relativePath = path.relative(libsSourcePath, sourceFile)
    const targetFile = path.join(libsTargetPath, relativePath)

    if (!dryRun) {
      await fs.mkdir(path.dirname(targetFile), { recursive: true })
      await fs.copyFile(sourceFile, targetFile)
    }

    copiedFiles.push(relativePath)
  }

  return copiedFiles
}

/**
 * 合并package.json对象
 */
function mergePackageJson(currentPackage, manifest, packageName) {
  const basePackage = currentPackage || {
    name: sanitizePackageName(packageName),
    private: true,
    version: '0.1.0',
    type: 'module'
  }

  return {
    ...basePackage,
    scripts: {
      ...manifest.scripts,
      ...(basePackage.scripts || {})
    },
    dependencies: {
      ...manifest.dependencies,
      ...(basePackage.dependencies || {})
    },
    devDependencies: {
      ...manifest.devDependencies,
      ...(basePackage.devDependencies || {})
    }
  }
}

/**
 * 显示帮助信息
 */
function showHelp() {
  console.log(`
用法: node scaffold.mjs [选项]

选项:
  --name=项目名称     项目名称（必需）
  --dry-run           仅预览，不实际写入文件
  --force             覆盖已存在的文件
  --help, -h          显示帮助信息

示例:
  node scaffold.mjs --name=my-project
  node scaffold.mjs --name=my-project --dry-run
  node scaffold.mjs --name=my-project --force
`)
}

/**
 * 主函数
 */
async function main() {
  // 检查帮助标志
  if (flags.has('--help') || flags.has('-h')) {
    showHelp()
    process.exit(0)
  }

  console.log('\n' + '='.repeat(60))
  console.log('  电信项目引导程序')
  console.log('  Telecom Project Bootstrap')
  console.log('='.repeat(60) + '\n')

  // 从命令行参数获取项目名称
  const projectName = getArgValue('name', null)

  if (!projectName) {
    console.error('错误: 必须指定项目名称')
    console.error('使用方法: node scaffold.mjs --name=项目名称')
    console.error('或查看帮助: node scaffold.mjs --help')
    process.exitCode = 1
    return
  }

  // 规范化项目名称
  const sanitizedName = sanitizePackageName(projectName)
  console.log(`项目名称: ${projectName}`)
  console.log(`规范化名称: ${sanitizedName}`)

  // 确定基础目录
  const baseDir = process.cwd()

  // 生成可用的项目目录
  let targetDir
  try {
    targetDir = await generateProjectDir(baseDir, sanitizedName)
  } catch (error) {
    console.error('错误:', error.message)
    process.exitCode = 1
    return
  }

  const actualProjectName = path.basename(targetDir)

  if (actualProjectName !== sanitizedName && actualProjectName.startsWith(sanitizedName)) {
    console.log(`\n提示: 目录 ${sanitizedName} 已存在，自动重命名为 ${actualProjectName}`)
  }

  console.log(`\n目标目录: ${targetDir}`)

  // 读取依赖清单
  const manifest = await readJson(dependencyManifestPath)
  if (!manifest) {
    console.error('错误: 无法读取依赖清单文件')
    process.exitCode = 1
    return
  }

  // 收集所有模板文件
  const templateFiles = await walkFiles(templateRoot)
  const writtenFiles = []
  const skippedFiles = []

  // 创建目标目录
  if (!dryRun) {
    await fs.mkdir(targetDir, { recursive: true })
  }

  // 复制模板文件
  for (const sourceFile of templateFiles) {
    const relativePath = path.relative(templateRoot, sourceFile)
    const targetFile = path.join(targetDir, relativePath)
    const alreadyExists = await exists(targetFile)

    if (alreadyExists && !force) {
      skippedFiles.push(relativePath)
      continue
    }

    if (!dryRun) {
      await fs.mkdir(path.dirname(targetFile), { recursive: true })
      await fs.copyFile(sourceFile, targetFile)
    }

    writtenFiles.push(relativePath)
  }

  // 复制libs依赖文件
  const libsFiles = await copyLibsFiles(targetDir, dryRun)

  // 处理package.json
  const packageJsonPath = path.join(targetDir, 'package.json')
  const currentPackage = await readJson(packageJsonPath)
  const packageJson = mergePackageJson(currentPackage, manifest, actualProjectName)

  if (!dryRun) {
    await fs.writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, 'utf8')
  }

  // 输出结果
  console.log(`\n目标目录: ${targetDir}`)
  console.log(`模式: ${dryRun ? 'dry-run' : 'write'}`)
  console.log(`模板文件 ${dryRun ? '将写入' : '已写入'}: ${writtenFiles.length}`)

  for (const file of writtenFiles) {
    console.log(`  + ${file}`)
  }

  if (skippedFiles.length > 0) {
    console.log(`\n跳过已存在文件: ${skippedFiles.length}`)
    for (const file of skippedFiles) {
      console.log(`  - ${file}`)
    }
  }

  if (libsFiles.length > 0) {
    console.log(`\n复制的 vendor libs 文件: ${libsFiles.length}`)
    for (const file of libsFiles) {
      console.log(`  + public/libs/${file}`)
    }
  }

  console.log(`\npackage.json: ${currentPackage ? '已合并' : '已创建'}`)
  console.log('\n' + '='.repeat(60))
  console.log('初始化完成！')
  console.log('='.repeat(60))
  console.log(`\n下一步:`)
  console.log(`1. cd ${actualProjectName}`)
  console.log('2. npm install')
  console.log('3. npm run dev')
}

// 执行主函数
main().catch((error) => {
  console.error('错误:', error)
  process.exitCode = 1
})
