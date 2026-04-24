export default function setupJncMapping() {
  window.JNC = window.JNC || {}
  window.JNC.config = window.APP_CONFIG || {}
  window.JNC.api = window.API_CONFIG || {}

  return window.JNC
}
