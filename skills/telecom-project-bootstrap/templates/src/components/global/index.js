const globalComponents = import.meta.glob('./*.vue', { eager: true })

export default {
  install(app) {
    Object.entries(globalComponents).forEach(([filePath, module]) => {
      const componentName = filePath.split('/').pop()?.replace('.vue', '')

      if (componentName && module.default) {
        app.component(componentName, module.default)
      }
    })
  }
}
