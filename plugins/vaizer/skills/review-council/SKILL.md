---
name: review-council
description: Summon a council of specialised reviewers over your diff: correctness, security, and simplicity, each reporting separately
---

# review-council

Review the working diff with a council of three parallel reviewer agents, each with one lens: (1) correctness bugs and edge cases, (2) security (injection, auth, secrets, unsafe input), (3) simplification and reuse. Spawn them with spawn_agent, give each the diff, then merge their findings into a single report ranked by severity, dropping duplicates. Verify each finding against the code before reporting it.

> Installed from the Nekko Agent skills marketplace (author: Nekko Labs, https://github.com/nekko-labs/nekko-agent).
