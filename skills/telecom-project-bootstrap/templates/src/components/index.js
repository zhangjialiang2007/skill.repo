import globalComponents from './global'
import layoutComponents from './layout'

export default {
  install(app) {
    app.use(globalComponents)
    app.use(layoutComponents)
  }
}
