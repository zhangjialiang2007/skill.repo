import { createApp } from 'vue'
import DirectivePanel from '@/components/DirectiveComponents/DirectivePanel.vue'

function normalizeData(value) {
  return Array.isArray(value) ? value : []
}

function mountPanel(container, value) {
  container.innerHTML = ''
  const panelApp = createApp(DirectivePanel, {
    data: normalizeData(value)
  })

  panelApp.mount(container)
  return panelApp
}

function updatePosition(target, container) {
  const rect = target.getBoundingClientRect()
  const gap = 10
  const containerWidth = container.offsetWidth || 320
  const containerHeight = container.offsetHeight || 120

  let left = rect.left
  let top = rect.bottom + gap

  if (left + containerWidth > window.innerWidth - 10) {
    left = window.innerWidth - containerWidth - 10
  }

  if (top + containerHeight > window.innerHeight - 10) {
    top = rect.top - containerHeight - gap
  }

  container.style.left = `${Math.max(left, 10)}px`
  container.style.top = `${Math.max(top, 10)}px`
}

const tooltip = {
  mounted(el, binding) {
    const container = document.createElement('div')
    container.style.cssText = `
      position: fixed;
      z-index: 9999;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.2s ease;
    `

    document.body.appendChild(container)

    el._tooltipContainer = container
    el._tooltipApp = mountPanel(container, binding.value)

    const showTooltip = () => {
      updatePosition(el, container)
      container.style.visibility = 'visible'
      container.style.opacity = '1'
    }

    const hideTooltip = () => {
      container.style.opacity = '0'
      container.style.visibility = 'hidden'
    }

    el.addEventListener('mouseenter', showTooltip)
    el.addEventListener('mouseleave', hideTooltip)

    el._showTooltip = showTooltip
    el._hideTooltip = hideTooltip
  },

  updated(el, binding) {
    if (!el._tooltipContainer) {
      return
    }

    if (el._tooltipApp) {
      el._tooltipApp.unmount()
    }

    el._tooltipApp = mountPanel(el._tooltipContainer, binding.value)
  },

  unmounted(el) {
    if (el._showTooltip) {
      el.removeEventListener('mouseenter', el._showTooltip)
    }

    if (el._hideTooltip) {
      el.removeEventListener('mouseleave', el._hideTooltip)
    }

    if (el._tooltipApp) {
      el._tooltipApp.unmount()
    }

    if (el._tooltipContainer?.parentNode) {
      el._tooltipContainer.parentNode.removeChild(el._tooltipContainer)
    }
  }
}

export default tooltip
