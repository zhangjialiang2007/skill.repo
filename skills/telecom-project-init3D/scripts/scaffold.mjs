/**
 * 电信项目初始化3D脚手架脚本
 * 
 * 功能：
 * - 初始化3D场景配置文件
 * - 支持通过命令行参数指定地图包和场景资源
 * - 默认使用内置资源
 * 
 * 使用方式：
 *   node scaffold.mjs .                                           # 使用默认配置
 *   node scaffold.mjs . --map-prefix /custom/path                # 自定义地图包前缀
 *   node scaffold.mjs . --map-path /custom/map.json              # 自定义地图包路径
 *   node scaffold.mjs . --scene-url /custom/scene/index.json     # 自定义场景URL
 *   node scaffold.mjs . --scene-theme /custom/theme/bundle.json  # 自定义主题路径
 *   node scaffold.mjs . --force                                   # 强制覆盖
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// 获取当前脚本的目录路径
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const skillDir = path.resolve(__dirname, '..')
const templateRoot = path.join(skillDir, 'templates')
const optionsPath = path.join(skillDir, 'assets', 'options.json')
const defaultResourcesDir = path.join(skillDir, 'assets', 'themes')

// 解析命令行参数
const args = process.argv.slice(2)
const flags = new Set(args.filter((arg) => arg.startsWith('--')))
const targetArg = args.find((arg) => !arg.startsWith('--')) || '.'

// 确定目标目录和执行模式
const targetDir = path.resolve(process.cwd(), targetArg)
const dryRun = flags.has('--dry-run')
const force = flags.has('--force')

// 定义允许被覆盖的文件列表
const managedOverwritePaths = new Set([
  'public/config/appConfig.js',
  'src/router/index.js'
])

// 从命令行提取参数值
function getArgValue(name, defaultValue) {
  const patterns = [`--${name}=`, `--${name} `]
  for (const pattern of patterns) {
    const idx = args.findIndex(arg => arg.startsWith(pattern))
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

// 归一化路径分隔符为正斜杠
function normalizeRelativePath(value) {
  return value.split(path.sep).join('/')
}

// 检查文件或目录是否存在
async function exists(filePath) {
  try {
    await fs.access(filePath)
    return true
  } catch {
    return false
  }
}

// 读取并解析 JSON 文件
async function readJson(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf8')
    return JSON.parse(content)
  } catch {
    return null
  }
}

// 递归遍历目录中的所有文件
async function walkFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files = []
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      const subFiles = await walkFiles(fullPath)
      files.push(...subFiles)
    } else {
      files.push(fullPath)
    }
  }
  
  return files
}

// 递归复制目录
async function copyDirectory(src, dest) {
  await fs.mkdir(dest, { recursive: true })
  const entries = await fs.readdir(src, { withFileTypes: true })
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    
    if (entry.isDirectory()) {
      await copyDirectory(srcPath, destPath)
    } else {
      await fs.copyFile(srcPath, destPath)
    }
  }
}

// 构建模板变量
function buildTemplateVariables(options, config) {
  return {
    ROUTE_PATH: options.route.path,
    ROUTE_NAME: options.route.name,
    DESIGN_WIDTH: String(options['3D'].designWidth),
    DESIGN_HEIGHT: String(options['3D'].designHeight),
    LICENSE_URL: config.licenseUrl,
    MAP_PACKAGE_PREFIX: config.mapPackage.prefix,
    MAP_PACKAGE_PATH: config.mapPackage.path,
    MAP_REALISTIC_TILE_SERVICE_URL: options.map.realisticTileServiceUrl || '',
    MAP_RESTRICTED_LEVEL: String(options.map.restrictedLevel || 23),
    CAMERA_POSITION: JSON.stringify(options.defView.position),
    CAMERA_TARGET: JSON.stringify(options.defView.target),
    CAMERA_FOV: String(options.defView.fov || 30),
    SCENE_URL: config.scene.url,
    SCENE_LONLAT: JSON.stringify(config.scene.lonlat),
    SCENE_AZIMUTH: String(config.scene.azimuth),
    SCENE_HEIGHT: String(config.scene.height),
    SCENE_THEME: config.scene.theme
  }
}

// 将模板变量代入模板内容
function renderTemplate(content, variables) {
  return Object.entries(variables).reduce((result, [key, value]) => {
    return result.replaceAll(`__${key}__`, value)
  }, content)
}

// 主函数
async function main() {
  console.log('='.repeat(50))
  console.log('电信项目 3D 场景初始化')
  console.log('='.repeat(50))
  console.log(`目标目录: ${targetDir}`)
  console.log(`模式: ${dryRun ? 'dry-run (仅预览)' : 'write (写入)'}`)
  
  // 检查目标项目是否有效
  const requiredFiles = [
    'public/config/appConfig.js',
    'src/router/index.js',
    'src/main.js'
  ]
  
  const missingRequiredFiles = []
  for (const relativePath of requiredFiles) {
    const absolutePath = path.join(targetDir, relativePath)
    if (!(await exists(absolutePath))) {
      missingRequiredFiles.push(relativePath)
    }
  }
  
  if (missingRequiredFiles.length > 0) {
    console.error('\n错误: 目标项目缺少必需文件。')
    for (const file of missingRequiredFiles) {
      console.error(`  - 缺少 ${file}`)
    }
    console.error('\n请先使用 telecom-project-bootstrap 技能初始化项目。')
    process.exitCode = 1
    return
  }
  
  // 读取默认配置
  const options = await readJson(optionsPath)
  if (!options) {
    console.error('错误: 无法读取选项配置文件')
    process.exitCode = 1
    return
  }
  
  // 从命令行参数获取配置（如果未提供则使用默认值）
  const defaultMap = options.defaultResources.mapPackage
  const defaultScene = options.defaultResources.scene
  
  const config = {
    licenseUrl: getArgValue('license-url', 'https://www.thingjs.org.cn/auth/login'),
    mapPackage: {
      prefix: getArgValue('map-prefix', defaultMap.prefix),
      path: getArgValue('map-path', defaultMap.path)
    },
    scene: {
      url: getArgValue('scene-url', defaultScene.url),
      theme: getArgValue('scene-theme', defaultScene.theme),
      lonlat: defaultScene.lonlat,
      azimuth: defaultScene.azimuth,
      height: defaultScene.height
    }
  }
  
  // 显示配置摘要
  console.log('\n配置摘要:')
  console.log(`  License URL: ${config.licenseUrl}`)
  console.log(`  地图包前缀: ${config.mapPackage.prefix}`)
  console.log(`  地图包路径: ${config.mapPackage.path}`)
  console.log(`  场景 URL: ${config.scene.url}`)
  console.log(`  场景主题: ${config.scene.theme}`)
  
  // 检查是否使用默认资源
  const useDefaultMap = config.mapPackage.prefix === defaultMap.prefix && config.mapPackage.path === defaultMap.path
  const useDefaultScene = config.scene.url === defaultScene.url && config.scene.theme === defaultScene.theme
  
  // 构建模板变量
  const variables = buildTemplateVariables(options, config)
  
  // 获取模板文件列表
  const templateFiles = await walkFiles(templateRoot)
  
  // 初始化结果跟踪
  const writtenFiles = []
  const skippedFiles = []
  
  // 处理每个模板文件
  for (const sourceFile of templateFiles) {
    const relativePath = normalizeRelativePath(path.relative(templateRoot, sourceFile))
    const targetFile = path.join(targetDir, relativePath)
    const alreadyExists = await exists(targetFile)
    const shouldOverwrite = force || managedOverwritePaths.has(relativePath)
    
    if (alreadyExists && !shouldOverwrite) {
      skippedFiles.push(relativePath)
      continue
    }
    
    // 读取模板文件并渲染
    const template = await fs.readFile(sourceFile, 'utf8')
    const rendered = renderTemplate(template, variables)
    
    // 写入文件
    if (!dryRun) {
      await fs.mkdir(path.dirname(targetFile), { recursive: true })
      await fs.writeFile(targetFile, rendered, 'utf8')
    }
    
    writtenFiles.push(relativePath)
  }
  
  // 复制默认资源
  if (useDefaultMap || useDefaultScene) {
    console.log('\n复制内置资源...')
    const themesDir = path.join(targetDir, 'public', 'themes')
    
    if (!dryRun) {
      await fs.mkdir(themesDir, { recursive: true })
    }
    
    if (useDefaultMap) {
      const srcMapDir = path.join(defaultResourcesDir, defaultMap.name)
      const destMapDir = path.join(themesDir, defaultMap.name)
      
      if (!dryRun && await exists(srcMapDir)) {
        await copyDirectory(srcMapDir, destMapDir)
        console.log(`  + 地图包: ${defaultMap.name}`)
      }
    }
    
    if (useDefaultScene) {
      const srcSceneDir = path.join(defaultResourcesDir, 'scene', defaultScene.name)
      const destSceneDir = path.join(themesDir, 'scene', defaultScene.name)
      
      if (!dryRun && await exists(srcSceneDir)) {
        await copyDirectory(srcSceneDir, destSceneDir)
        console.log(`  + 场景: ${defaultScene.name}`)
      }
      
      const themeName = defaultScene.theme.split('/').pop()
      const srcThemeDir = path.join(defaultResourcesDir, 'scene', themeName)
      const destThemeDir = path.join(themesDir, 'scene', themeName)
      
      if (!dryRun && await exists(srcThemeDir)) {
        await copyDirectory(srcThemeDir, destThemeDir)
        console.log(`  + 主题: ${themeName}`)
      }
    }
  }
  
  // 输出执行结果
  console.log('\n' + '='.repeat(50))
  console.log('执行结果')
  console.log('='.repeat(50))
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
  
  console.log('\n' + '='.repeat(50))
  console.log('初始化完成！')
  console.log('='.repeat(50))
  console.log('\n访问地址: http://localhost:端口号/3d')
  console.log('\n下一步:')
  console.log('1. 启动开发服务器: npm run dev')
  console.log('2. 访问 /3d 路由查看 3D 场景')
  console.log('3. 如需修改配置，编辑 public/config/appConfig.js')
}

// 执行主函数
main().catch((error) => {
  console.error('错误:', error)
  process.exitCode = 1
})
