# Husky Workflow

This document focuses on the developer experience and daily workflow for using Git hooks in the **Lynqify** project.

## 1. Commit Workflow

Our workflow ensures that every commit follows our quality and style standards automatically.

### Pre-commit: Code Quality
When you run `git commit`, Husky triggers `lint-staged`. 
- **What happens**: Only the files you changed are linted (`eslint --fix`) and formatted (`prettier --write`).
- **Developer Action**: Just commit as usual. If there are unfixable lint errors, the commit will fail. Fix the errors and try again.

### Commit-msg: Conventional Commits
We enforce [Conventional Commits](https://www.conventionalcommits.org/) to maintain a clean project history.
- **Format**: `type(scope): description` (e.g., `feat(ui): add primary button`).
- **Developer Action**: Ensure your commit message follows the standard. If it doesn't, the commit will be blocked with an error message explaining why.

## 2. Bypassing Hooks

Hooks should only be bypassed in exceptional circumstances (e.g., large documentation updates or emergency hotfixes).

- **How to bypass**: Add the `--no-verify` (or `-n`) flag to your command.
```bash
git commit -m "docs: large content update" --no-verify
```
> [!CAUTION]
> Bypassing hooks bypasses safety checks. Use with extreme care.

## 3. Developer Troubleshooting

### Hooks are not triggering
If you've recently performed a clean install or switched branches and hooks aren't running:
1. Ensure you have run `npm install` (this installs hooks automatically).
2. Check if the `.husky` directory exists in the project root.

### "Permission Denied" Errors
On macOS/Linux, if you get a permission error during a commit:
```bash
chmod +x .husky/*
```

### CI/CD Failures
If a commit passes locally but fails in CI, it usually means your local environment is out of sync. 
- **Action**: Run `npm run lint` and `npm test` locally on the full project to catch what `lint-staged` might have missed.

---

## Daily Tips
- **Small Commits**: Smaller, atomic commits make the `lint-staged` process faster and easier to review.
- **Read Error Messages**: Husky and Commitlint provide specific feedback on why a commit failed. Always read the terminal output before retrying.
