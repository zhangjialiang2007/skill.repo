const layoutComponents = import.meta.glob('./*.vue', { eager: true })

export default {
  install(app) {
    Object.entries(layoutComponents).forEach(([filePath, module]) => {
      const componentName = filePath.split('/').pop()?.replace('.vue', '')

      if (componentName && module.default) {
        app.component(componentName, module.default)
      }
    })
  }
}
