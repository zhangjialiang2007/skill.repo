/**
 * 应用配置文件
 * 
 * 此文件由 telecom-project-init3D 技能自动生成
 * 包含 3D 场景的地图包和园区场景配置
 */

window.APP_CONFIG = {
  // 应用标题
  title: '电信数字孪生',
  
  // 默认主题
  defaultTheme: 'dark',
  
  // TINGJS License 授权地址
  licenseUrl: '__LICENSE_URL__',
  
  // ========== 地图包配置 ==========
  map: {
    // 地图包资源路径
    package: {
      // 资源前缀（用于加载 geojson、image 等资源）
      prefix: '__MAP_PACKAGE_PREFIX__',
      // 地图配置文件路径
      path: '__MAP_PACKAGE_PATH__'
    },
    // 实景瓦片服务地址（可选）
    realisticTileServiceUrl: '__MAP_REALISTIC_TILE_SERVICE_URL__',
    // 矢量瓦片服务地址（可选）
    vectorTileServiceUrl: '',
    // 地图限制层级
    restrictedLevel: __MAP_RESTRICTED_LEVEL__,
    // 默认视角
    defView: {
      position: __CAMERA_POSITION__,
      target: __CAMERA_TARGET__,
      fov: __CAMERA_FOV__
    }
  },
  
  // ========== 园区场景配置 ==========
  scene: {
    // 场景资源 URL（index.json 路径）
    url: '__SCENE_URL__',
    // 主题 bundle.json 路径
    theme: '__SCENE_THEME__',
    // 场景经纬度 [longitude, latitude]
    lonlat: __SCENE_LONLAT__,
    // 场景方位角（度）
    azimuth: __SCENE_AZIMUTH__,
    // 场景高度
    height: __SCENE_HEIGHT__
  }
}
