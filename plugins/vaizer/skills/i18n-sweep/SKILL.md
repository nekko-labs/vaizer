---
name: i18n-sweep
description: Find hardcoded user-facing strings and move them into the translation files
---

# i18n-sweep

Search the UI code for hardcoded user-facing strings (labels, toasts, placeholders, errors). Move each into the project’s i18n catalog with a sensible key, replace the literal with the lookup, and flag strings whose meaning needs a translator note. Do not touch log lines or developer-only text.

> Installed from the Nekko Agent skills marketplace (author: Nekko Labs, https://github.com/nekko-labs/nekko-agent).
