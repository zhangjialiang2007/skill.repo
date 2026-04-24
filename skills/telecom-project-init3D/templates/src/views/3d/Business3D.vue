<template>
  <div class="business-ui">
    <div class="status-card">
      <span class="eyebrow">3D Framework Shell</span>
      <h1>{{ resourceName }}</h1>
      <p>当前是 __PROJECT_TYPE__ 项目初始化骨架，业务图层和真实场景资源路径请后续补齐。</p>
      <el-space wrap>
        <el-tag type="success">3d-container 已接入</el-tag>
        <el-tag type="info">Scene3D 已初始化</el-tag>
        <el-tag>Business3D 占位中</el-tag>
      </el-space>
    </div>
    <div class="tips-card">
      <strong>下一步</strong>
      <p v-if="projectType === 'earth'">请在 `public/config/appConfig.js` 中填写真正的地图包 `prefix` 和 `path`。</p>
      <p v-else>请在 `public/config/appConfig.js` 中填写真正的园区场景 `url` 和 `theme`。</p>
    </div>
  </div>
</template>

<script setup>
const config = window.APP_CONFIG?.['3D'] || {}
const projectType = config.projectType
const resourceName = config.resourceName || '3D Scene'
</script>

<style scoped lang="scss">
.business-ui {
  width: 100%;
  height: 100%;
  padding: 32px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
}

.status-card,
.tips-card {
  pointer-events: auto;
  width: min(460px, 100%);
  padding: 20px 22px;
  border: 1px solid rgba(90, 144, 255, 0.28);
  border-radius: 20px;
  background: rgba(8, 18, 34, 0.76);
  color: #eef4ff;
  backdrop-filter: blur(14px);
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.24);
}

.eyebrow {
  display: inline-block;
  margin-bottom: 12px;
  color: rgba(210, 222, 255, 0.72);
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

h1,
p {
  margin: 0;
}

.status-card {
  display: grid;
  gap: 14px;
}

.tips-card {
  display: grid;
  gap: 10px;
}
</style>
