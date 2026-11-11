#!/usr/bin/env bash
set -euo pipefail

repo_root="$(git rev-parse --show-toplevel)"
cd "$repo_root"

if [ ! -f ".gitflow.config" ]; then
  echo "Missing .gitflow.config at repo root" >&2
  exit 1
fi

if ! command -v git-flow >/dev/null 2>&1; then
  echo "git-flow-next is required. Install git-flow-next, then re-run this script." >&2
  exit 1
fi

include_path="../.gitflow.config"

# Remove local git-flow sections so the versioned include is the source of truth.
for section in gitflow gitflow.branch.main gitflow.branch.release gitflow.branch.develop gitflow.branch.feature gitflow.branch.bugfix gitflow.branch.hotfix gitflow.branch.support; do
  git config --local --remove-section "$section" >/dev/null 2>&1 || true
done

# Remove per-feature base overrides; they should not be shared clone defaults.
while IFS= read -r section; do
  git config --local --remove-section "$section" >/dev/null 2>&1 || true
done < <(git config --local --name-only --get-regexp '^gitflow\.branch\.feature/.+\.base$' 2>/dev/null | sed 's/\.base$//')

if git config --local --get-all include.path | grep -Fxq "$include_path"; then
  echo "git-flow config already includes .gitflow.config"
else
  git config --local --add include.path "$include_path"
  echo "Added .gitflow.config include to local Git config"
fi

echo
echo "Active git-flow config:"
git config --includes --get-regexp '^gitflow\.' || true
