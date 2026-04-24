let appInstance = null
let appPromise = null
let resolveApp = null

export async function getApp() {
  if (appInstance) {
    return appInstance
  }

  if (!appPromise) {
    appPromise = new Promise((resolve) => {
      resolveApp = resolve
    })
  }

  return appPromise
}

export function setApp(app) {
  appInstance = app

  if (resolveApp) {
    resolveApp(app)
    resolveApp = null
    appPromise = null
  }
}

export function clearApp() {
  appInstance = null
  resolveApp = null
  appPromise = null
}
