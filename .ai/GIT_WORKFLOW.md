# Git Workflow: CredSense

This document defines the strict git branch and commit workflow rules enforced on the **CredSense** repository.

---

## 1. Branch Naming & Feature Isolation

Every change must be isolated inside a dedicated feature branch.

- **Never commit directly to `main`.**
- **Branch Prefix Convention**: `feature/<feature-name>`
  - _Example_: `feature/project-foundation`
  - _Example_: `feature/native-sms-module`
  - _Example_: `feature/inbox-screen`

### Branch Separation Rule

> [!IMPORTANT]
> **ONE FEATURE = ONE BRANCH ONLY.**
> Do not bundle multiple unrelated changes, features, or fixes into a single branch. This maintains history clarity and permits effortless regression rollbacks.

---

## 2. Commit Message Conventions

We enforce the standard conventional commit format. Every commit must have a prefix describing the change type:

- `feat`: Introduce a new feature (e.g. `feat: add custom SMS normalizer`)
- `fix`: A bug fix (e.g. `fix: handle null SMS timestamp fallback`)
- `refactor`: Code changes that neither fix a bug nor add a feature (e.g. `refactor: optimize FlashList rendering`)
- `perf`: Performance optimizations (e.g. `perf: cache SQLite query results`)
- `docs`: Documentation edits (e.g. `docs: add parser setup notes`)
- `test`: Adding missing tests or correcting existing ones
- `chore`: Build steps, package managers, configs (e.g. `chore: configure eslint rules`)

---

## 3. Remote Backup Strategy

> [!IMPORTANT]
> **NO LOCAL-ONLY PROGRESS.**
> To prevent data loss and maintain a perfect feature history, every feature branch MUST be pushed to the remote repository.
> _Command_: `git push -u origin feature/<feature-name>`

---

## 4. Merging Protocol & Squashing

1. **Self-Review**: Run lint, formatting, and TypeScript compile tests.
2. **Device Testing**: Ensure features are tested and fully validated on a real Android device.
3. **Pull Request**: Generate a detailed description of changes, architectural impacts, and testing results.
4. **Squash Merge**: Squash minor, intermediate commits (e.g. "fix typo", "minor edit") into a single cohesive conventional commit to keep `main` history clean.
5. **Branch Deletion**: Delete the remote and local feature branches once successfully merged into `main`.
