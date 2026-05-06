# Husky Guide

Husky manages Git hooks to enforce code quality and standards automatically.

## Core Strategy
- **First Line of Defense**: Catch linting, formatting, and test errors *locally* before they reach the repo.
- **Fast Feedback**: Hooks must run in **< 10 seconds** to avoid developer friction.
- **Shared Standards**: The `.husky/` directory is committed to ensure every developer uses the same hooks.

## Key Tools
- **`lint-staged`**: Runs checks *only* on files staged for commit.
- **`commitlint`**: Enforces [Conventional Commits](https://www.conventionalcommits.org/).

## Best Practices
- **Use `husky init`**: Standard for setup and migrations.
- **Automated Install**: Hooks install automatically on `npm install` via the `prepare` script.
- **CI Safety**: Use `HUSKY=0` to skip hooks in CI/CD to save time and avoid environment issues.
- **No verify**: Only use `--no-verify` for emergencies.
