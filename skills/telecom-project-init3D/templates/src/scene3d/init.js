/**
 * 初始化3D场景 - 参考大屏项目实现
 */

let mapInstance = null
let appInstance = null

/**
 * 授权THINGJS
 */
async function authenticate() {
  const { licenseUrl } = window.APP_CONFIG

  if (!licenseUrl) {
    console.warn('License URL not configured, skipping authentication')
    return
  }

  try {
    await THING.Utils.login({
      method: 'POST',
      url: licenseUrl,
      postFields: 'post data',
      cache: true
    })
  } catch (error) {
    console.error('THINGJS authentication failed:', error)
    throw error
  }
}

/**
 * 创建THING应用实例
 */
function createApp(containerId) {
  const container = document.getElementById(containerId)

  if (!container) {
    throw new Error(`3D container not found: ${containerId}`)
  }

  new THING.App({
    container
  })

  appInstance = THING.App.current
  return appInstance
}

/**
 * 加载地图（参考大屏项目）
 */
async function loadMap() {
  const config = window.APP_CONFIG.map
  const { path, prefix } = config.package

  if (!path) {
    throw new Error('APP_CONFIG.map.package.path is required')
  }

  // 加载地图JSON
  const mapJson = await THING.Utils.loadJSONFile(path)

  // 处理baseMaps格式：将单个图层转换为数组
  if (mapJson?.data?.baseMaps) {
    mapJson.data.baseMaps = mapJson.data.baseMaps.map((layer) => {
      return Array.isArray(layer) ? layer : [layer]
    })
  }

  // 创建Blob URL
  const blob = new Blob([JSON.stringify(mapJson)], { type: 'application/json' })
  const blobUrl = URL.createObjectURL(blob)

  return new Promise((resolve) => {
    new THING.EARTH.Map({
      url: blobUrl,
      isAmericaInWest: false,
      isChinaCentered: true,
      projectionType: THING.EARTH.MapProjectionType.GeoGraphic,
      sceneMode: THING.EARTH.SceneMode.PlaneView,
      resourceConfig: {
        resourcePrefix: prefix,
        baseLayerUrls: config.realisticTileServiceUrl || ''
      },
      attribution: 'none',
      complete: (event) => {
        mapInstance = event.object
        
        // 处理海洋样式
        const ocean = mapInstance.query('海洋')?.[0]
        if (ocean) {
          ocean.arcType = THING.EARTH.ArcType.Geodesic
          ocean.style.depthWrite = false
        }

        resolve(mapInstance)
      }
    })
  })
}

/**
 * 加载园区场景（可选）
 */
async function loadCampus() {
  const app = appInstance
  const sceneConfig = window.APP_CONFIG.scene
  if (!sceneConfig?.url) {
    console.log('Campus scene not configured, skipping')
    return null
  }
  
  const pageHomeRoot = new THING.Object3D({
    name: 'pageHomeRoot'
  })
  const position = THING.EARTH.Utils.convertLonlatToWorld(
    sceneConfig.lonlat,
    sceneConfig.height || 0
  )
  const angles = THING.EARTH.Utils.getAnglesFromLonlat(
    sceneConfig.lonlat,
    sceneConfig.azimuth || 180
  )

  // 加载主题配置（如果有）
  if (sceneConfig.theme) {
    try {
      const themeUrl = await THING.Utils.loadJSONFile(sceneConfig.theme)
      if (themeUrl?.main) {
        const mainThemePath = sceneConfig.theme.replace('bundle.json', themeUrl.main)
        app.loadResource(mainThemePath)
      }
    } catch (e) {
      console.warn('Theme loading skipped:', e)
    }
  }

  return new Promise((resolve) => {
    app.load(sceneConfig.url, {
      parent: pageHomeRoot,
      position,
      angles,
      name: 'Campus Scene',
      useDefaultRenderSettings: false,
      useDefaultViewpoint: false,
      complete: (event) => {
        resolve(event.object || event.campus)
      },
      onFilterObject: (object) => {
        return object.name !== 'MainCamera'
      }
    })
  })
}

/**
 * 应用默认视图
 */
function applyDefaultView(app) {
  const defView = window.APP_CONFIG.map.defView

  if (!defView) {
    return
  }

  app.camera.fov = defView.fov || app.camera.fov
  app.camera.flyTo({
    duration: 0,
    position: defView.position,
    target: defView.target
  })
}

/**
 * 设置地图限制
 */
function setupMapRestrictions(map) {
  const config = window.APP_CONFIG.map

  if (config.restrictedLevel) {
    map.restrictedLevel = config.restrictedLevel
  }

  map.attribution = 'none'
}

/**
 * 初始化3D场景 - 主入口
 */
export async function initScene3D(containerId) {
  try {
    // 1. 授权
    await authenticate()

    // 2. 创建应用
    const app = createApp(containerId)

    // 3. 加载地图
    const map = await loadMap()

    // 4. 加载园区场景（可选）
    const campus = await loadCampus()

    // 5. 设置地图限制
    setupMapRestrictions(map)

    // 6. 应用默认视图
    applyDefaultView(app)

    console.log('3D scene initialized successfully')

    return { map, app, campus }
  } catch (error) {
    console.error('Failed to initialize 3D scene:', error)
    throw error
  }
}

/**
 * 销毁3D场景
 */
export function disposeScene3D() {
  try {
    if (mapInstance?.destroy) {
      mapInstance.destroy()
    }
    mapInstance = null

    if (appInstance?.destroy) {
      appInstance.destroy()
    }
    appInstance = null

    console.log('3D scene disposed')
  } catch (error) {
    console.error('Error disposing 3D scene:', error)
  }
}
