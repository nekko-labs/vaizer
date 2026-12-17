---
name: dep-audit
description: Audit dependencies for known vulnerabilities, unused packages, and majors you are behind on
---

# dep-audit

Run the package manager audit (npm audit / cargo audit / pip-audit as appropriate), cross-check package manifests against actual imports to find unused dependencies, and list major versions the project is behind on. Produce a prioritized plan: security fixes first, then easy majors, then risky ones with their breaking changes.

> Installed from the Nekko Agent skills marketplace (author: Nekko Labs, https://github.com/nekko-labs/nekko-agent).
