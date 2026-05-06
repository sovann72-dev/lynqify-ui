# Changelog Workflow

Maintaining the [CHANGELOG.md](../../CHANGELOG.md) is mandatory for all functional changes.

## Branching Strategy

We use a **Dev/Main** strategy to separate development from production releases:

- **`main`**: Production branch. Contains only stable, released code.
- **`dev`**: Integration branch. All features and fixes are merged here first.
- **Feature Branches (`feat/*`, `fix/*`)**: Create a short-lived branch for every task, branching off `dev`.
- **Merge Strategy**: 
  - **Feature -> `dev`**: Always **Squash and Merge**. This ensures each task is a single atomic commit on `dev`.
  - **`dev` -> `main`**: Merged only during a release (Phase 3).

## Phase 1: Development (Commit-Based)

_Update the changelog as part of your code commit._

1. Open `CHANGELOG.md`.
2. Find the `## [Unreleased]` section.
3. Add a bullet point under the correct category (`Added`, `Fixed`, etc.).
4. **Format**: `- Short description`
5. **Commit**: Include the `CHANGELOG.md` change in your feature commit.
6. **Squash**: If your work requires multiple commits, **squash** them into a single commit so that each changelog entry maps to exactly one atomic commit.

## Phase 2: Pull Request (Verification)

_The PR acts as a final check for the commit-based entries._

- [ ] **Changelog present?** Every functional commit must have a matching entry.
- [ ] **Human readable?** Avoid technical jargon.

## Phase 3: Releasing (GitHub & Tags)

_Project leads only._

1. **Local Prep**: 
   - Bump version in `package.json`.
   - Rename `[Unreleased]` to `[New Version] - YYYY-MM-DD`.
   - Update comparison links at the bottom of `CHANGELOG.md`.
2. **Push**: Commit the release changes and push to `main`. Since `main` is protected, this usually happens via a "Release PR" or by a project lead with bypass permissions.
3. **GitHub Release**:
   - Go to GitHub -> **Releases** -> **Draft a new release**.
   - **Tag**: Create a new tag (e.g., `v1.1.0`).
   - **Description**: Copy-paste the bullet points from `CHANGELOG.md` for this version. (Must match perfectly).
4. **Publish**: Finalize the release on GitHub.

---

_Reference: [Changelog Guide](../guides/CHANGELOG_GUIDE.md)_
