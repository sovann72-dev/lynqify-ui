# NPM Workflow

Process for releasing new versions of `@lynqify/ui`.

## 1. Local Preparation
1. **Sync**: `git checkout main && git pull origin main`.
2. **Build**: `npm run build`.
3. **Verify**: `npm publish --dry-run` to check the file list.

## 2. Versioning
We use the `npm version` command to automate the bump, commit, and tag:
```bash
# Choose based on change type:
npm version patch -m "chore(release): %s"
npm version minor -m "chore(release): %s"
npm version major -m "chore(release): %s"
```

## 3. Deployment
Releases are triggered by creating a **GitHub Release**.

1. **Push Tags**: `git push origin main --tags`.
2. **Create GitHub Release**: Go to the GitHub repository, navigate to **Releases**, and create a new release from the tag you just pushed.
3. **Automated Publish**: The **GitHub Action** will detect the `release` event, build the project with `--provenance`, and publish to the npm registry.
4. **Verify**: Check the GitHub Actions tab and the npm registry for the new version.

## Troubleshooting
- **Failed CI**: If the GitHub Action fails, check the logs. Usually due to missing `NPM_TOKEN` or version collision.
- **Wrong Version**: If you tagged the wrong commit, delete the tag locally and remotely before retrying.
```bash
git tag -d v1.0.0
git push --delete origin v1.0.0
```
