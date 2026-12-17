---
name: spec-sync
description: Reconcile SPEC.md with the code: find shipped features the spec missed and spec promises the code broke
---

# spec-sync

Read the workspace SPEC.md, then survey the codebase (entry points, routes, views, commands). Produce two lists: features that exist in code but are missing from the spec, and spec statements the code contradicts. Update SPEC.md so it describes the system as it actually is, keeping its existing voice and structure.

> Installed from the Nekko Agent skills marketplace (author: Nekko Labs, https://github.com/nekko-labs/nekko-agent).
