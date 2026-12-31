---
name: veinwire-repo
description: Resolve the repository for Git and pull request work in a multi-repo project. Use before creating a PR, choosing a repository for a branch, or when T3 pull_request_create reports several repositories.
---

Use the path of the changed files or the active worktree to identify the repository with git rev-parse --show-toplevel. When given a head branch, run the resolve script beside this file with two separate quoted arguments, the workspace directory and exact head branch. It checks local and origin refs without fetching or changing a checkout.

Verify the head commit, changed files, base branch and remote owner/repo in that checkout. If several repositories match, narrow them using the task's file paths, remote URL or linked PR. Ask only if still ambiguous. Never choose the first candidate by default.

T3's pull_request_create cannot choose a child repository from a multi-repository parent. For that case use git -C with the verified path and gh with an explicit --repo owner/repo and head and base. Check for an existing PR before creating one. Follow project review requirements and only push or create a PR when authorized.
