export function setupRouteGuards(router) {
  router.beforeEach((to, from, next) => {
    void to
    void from
    next()
  })
}
