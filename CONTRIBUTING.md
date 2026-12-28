# Contributing

## Mandatory branch policy

Commits must be created on a task branch, never directly on `main`. Changes may
reach `main` only through a pull request.

The repository installs Git hooks when you run `bun install` from the
repository root:

- `pre-commit` rejects commits made on the local `main` branch.
- `pre-push` rejects pushes whose destination is `main`.

Do not bypass these checks with `--no-verify`. If the hooks are not installed,
run `bun install` from the repository root before committing.

These local hooks do not protect edits or pushes made directly through GitHub.
Repository administrators should also require pull requests for `main` when
server-side branch protection is available.
