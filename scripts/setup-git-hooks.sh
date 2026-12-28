#!/bin/sh
set -eu

git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0
repo_root=$(git rev-parse --show-toplevel)
git -C "$repo_root" config core.hooksPath "$repo_root/.githooks"
