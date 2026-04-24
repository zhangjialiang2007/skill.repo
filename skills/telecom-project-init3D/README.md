# telecom-project-init3D

This skill extends a project created by `telecom-project-bootstrap` and adds the next framework step: a minimal 3D scene shell.

## It creates

- `src/views/3d/3d-container.vue`
- `src/views/3d/3d.vue`
- `src/views/3d/Scene3D.vue`
- `src/views/3d/Business3D.vue`
- `src/scene3d/index.js`
- `src/scene3d/init.js`
- `src/scene3d/thing-app.js`
- `src/hooks/useScaleTransformFor3d.js`
- updated `public/config/appConfig.js`
- updated `src/router/index.js`

## Usage

```bash
node skills/telecom-project-init3D/scripts/scaffold.mjs ./demo --dry-run
node skills/telecom-project-init3D/scripts/scaffold.mjs ./demo --force
```

## Notes

- This skill is intentionally framework-only.
- The generated resource paths are placeholders.
- After using the skill, replace the default map package and scene path in `public/config/appConfig.js`.
