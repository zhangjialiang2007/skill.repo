# telecom-project-bootstrap

此技能为Vue 3 + Vite项目搭建框架层。

它专注于仅引导相关问题：

- 依赖引用
- 主题初始化
- Vue应用创建
- Element Plus图标注册
- 路由设置
- i18n设置
- Element Plus插件注册
- 全局组件注册
- Pinia存储注册
- tooltip指令注册
- 应用挂载

业务模块有意留作占位符。

## 使用方法

```bash
node skills/telecom-project-bootstrap/scripts/scaffold.mjs ./demo --dry-run
node skills/telecom-project-bootstrap/scripts/scaffold.mjs ./demo
```

## 输出

脚手架围绕这些文件创建一个可继续的shell：

- `index.html`
- `vite.config.js`
- `jsconfig.json`
- `public/config/appConfig.js`
- `public/config/api.js`
- `src/main.js`
- `src/App.vue`
- `src/router`
- `src/locales`
- `src/components`
- `src/stores`
- `src/directives`
- `src/hooks/useTheme.js`
- `src/styles/themes`
- `src/views/Home`
- `src/views/Error`

## 注意事项

- 生成的`index.html`假设项目可能使用`public/libs`下的供应商文件。
- 脚手架合并`package.json`依赖项和脚本，但不运行`npm install`或`pnpm install`。
