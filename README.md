# skills.repo

Shared skill repository for multiple IDEs.

## Layout

- `skills/`: the single source of truth for all skill folders
- `.github/skills`: link for VS Code / GitHub Copilot style integrations
- `.trae/skills`: link for Trae
- `.codebuddy/skills`: link for CodeBuddy

## Initialize IDE links

Run the batch script from the repository root:

```bat
setup-skill-links.bat
```

The script will:

1. Ensure `.github`, `.trae`, and `.codebuddy` exist.
2. Create `skills` links under those folders.
3. Fall back to directory junctions if Windows blocks symbolic links.

## Available skills

- `skills/bridge-description-generator`
- `skills/essence-manager`
- `skills/flycontrol-helper`
- `skills/vue-project-bootstrap`
