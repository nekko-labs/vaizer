---
status: draft
last-updated: 2026-07-19
owner: Philip
---

# Tasks: Vaizer

> Top half is the **plan** (the rules of the game: stack, architecture, conventions, design system). Bottom half is the **task checklist** (Now / Backlog / Shipped). See [SPEC.md](SPEC.md) for the what/why.

## Plan

### Stack
- **Next.js 15** (App Router, React 19, RSC) + **TypeScript**.
- **Tailwind CSS v4** (`@tailwindcss/postcss`), theme tokens as CSS vars in `globals.css` mapped through `@theme`.
- **`motion`** (Framer Motion successor) for the quiet reveal/entrance system and the Watch view's purposeful ongoing motion.
- **Supabase** (optional) for skill upvotes + feedback, via SECURITY-DEFINER RPCs (`cast_vote`, `submit_feedback`) and a read-only view. Degrades to inert when env is unset.
- **PostHog** (optional, privacy-conscious) + **Vercel Analytics** for product events.
- **JSZip** to assemble per-skill `.zip` downloads on demand, reading the plugin folder out of this repo on GitHub.
- Hosted on **Vercel** (nekkolabs team), domain **vaizer.app**.

### Architecture
- Single Next.js app at the domain root (no basePath). Routes:
  - `/`, marketing home
  - `/skills`, search-first catalog + break down any public skill (inline visualization)
  - `/skills/[slug]`, catalog skill detail + workflow visualizer
  - `/skills/inspect`, redirects to `/skills` (legacy)
  - `/prompts`, prompt workbench: library + versioning + live analysis
  - `/config`, dynamic prompt configuration (prompt flags per project/environment, cache + invalidation)
  - `/hud`, agent command center (fleet board + attention queue, demo feed)
  - `/watch`, agent-loop monitor (demo run + future live runs)
  - API: `/api/vote`, `/api/feedback`, `/api/skills/[slug]/download`, `/api/inspect` (fetch + parse a public skill), `/api/anthropic-skills`, `/api/skills` (public JSON catalog for external consumers; first consumer is Nekko Dojo's Helpful tools section), `/api/mcp-servers` (the MCP server catalog Hypergate pulls)
- **Skills data** (`src/data/skills.ts`): typed catalog + the `SkillWorkflow` graph type + a pure `layoutWorkflow` layered-layout function. This is the shared vocabulary the whole app renders skills in.
- **Skill parsing** (`src/lib/skill-parse.ts`): heuristic `SKILL.md` → `SkillWorkflow` parser (frontmatter + body sections/steps → trigger/context/agent/tool/decision/loop/output nodes). Runs server-side in `/api/inspect`.
- **Watch run model** (`src/data/runs.ts`): a `Run` = goal + ordered milestones + a stream of attempts + status. A demo run drives the UI; the same shape can be fed by a real run feed later.
- The workflow visualizer (`SkillWorkflow.tsx`) is source-agnostic: it renders any `SkillWorkflow`, whether from the catalog or a parsed public skill.
- **Model catalog** (`src/data/models.ts`): typed Claude family data (pricing per MTok, context, quality/speed ratings, planning traits). The one place model facts live.
- **Prompt analysis** (`src/lib/prompt-analysis.ts`): pure, deterministic analyzer. Classifies the task (type + complexity), reviews the prompt (issues w/ fixes, strengths, score), extracts the decision points it delegates, estimates tokens/cost per model, generates per-model plan paths from `models.ts` planning traits, and scores a recommendation by preference (cheapest / balanced / quality). No API calls; runs client-side.
- **Prompt store** (`src/lib/prompt-store.ts`): localStorage CRUD + immutable version snapshots, seeded on first load. Designed to swap to Supabase without changing the workbench.
- **Prompt config** (`src/data/prompt-config.ts`): Project → PromptFlag → per-environment `{enabled, cache}` state, localStorage-persisted demo data. `ConfigBoard.tsx` owns the toggle/invalidate/re-cache workflow (invalidate marks stale; a simulated next request re-caches).
- **HUD session model** (`src/data/agents.ts`): `AgentSession` (kind, status incl. needs-attention, progress, last event, spend) + a demo fleet and scripted events; `AgentHud.tsx` ticks it client-side. Same demo-first pattern as Watch, ready for a real session feed.

### Marketplace (non-app paths)
This repo is also the Claude Code plugin marketplace the catalog installs from, so a few root paths are deliberately outside the Next app and must not be folded into `src/`:
- `.claude-plugin/marketplace.json` (marketplace name `vaizer`, `pluginRoot: ./plugins`) and `plugins/<skill>/{.claude-plugin/plugin.json, skills/<skill>/SKILL.md}`.
- `catalog.json` at the repo root: machine-readable index of the installable skills. Three places must stay in sync for an installable skill: `marketplace.json`, `catalog.json`, and `src/data/skills.ts` (the site entry + workflow graph). A change to a skill's description, tags, or version touches five: those three plus the skill's own `SKILL.md` frontmatter (`metadata.version`, `tags`) and `plugins/<skill>/.claude-plugin/plugin.json`. Nothing validates the five against each other, so it is a manual sweep.
- `schema/skill-frontmatter.schema.json` + `tools/{validate-skill,lint-skill-security}.mjs`: dependency-free static validators, safe to run locally (`node tools/validate-skill.mjs --all`).
- `.github/workflows/pr-validate.yml` runs those validators on `pull_request` (read-only token, no secrets, never executes a skill); `pr-comment.yml` posts the result via `workflow_run`. Do not switch either to `pull_request_target` or add secrets. `.github/CODEOWNERS` gates the marketplace paths on `@nekko-labs/maintainers`.
- Nothing here affects the Next build: `plugins/`, `tools/`, and `schema/` are outside `src/` and outside the tsconfig's `.ts`/`.tsx` globs.

### Conventions
- Server Components by default; `'use client'` only for interactive islands (visualizer, explorer, vote/feedback, watch player).
- Env-optional: the site always builds without any env file (Supabase/PostHog/Discord all have safe fallbacks or inert modes).
- File-header comments explain *why* a module exists, matching the ported Dojo style.
- **No em dashes** anywhere (per workspace writing rule). Pre-existing exception: the `plugins/nyaa` skill files use them in headings and lens labels; new prose there stays em-dash-free rather than mixing two separators mid-document.
- Verifying a skill change: run what CI runs, `node tools/validate-skill.mjs --all` and `node tools/lint-skill-security.mjs --all`, plus a `JSON.parse` of `marketplace.json` / `catalog.json`. There is no harness that executes a skill, so beyond those static checks a skill edit is verified by reading it and by rendering its catalog page.

### Design system: "Vellum" (light node-graph)
- A single light theme, but never plain white: warm bone/vellum canvas with the subtle dot-grid echoing the node canvas. Reads like a technical drawing on paper. (Replaced the original dark "Signal" theme on 2026-07-18.)
- Tokens in `globals.css` (`--bg: #ece9e1`, `--surface`, `--surface-2`, `--fg` near-black ink, `--muted`, `--subtle`, `--border`, `--accent`, ...); everything re-skins from there.
- Palette: indigo-ink primary accent (`#5646d4`), deep-teal secondary "signal" (`#0e7c72`) for focus/progress/success. Node-kind hues carry over from Dojo (trigger amber, context blue, agent violet, tool teal-green, decision yellow, loop pink, output green) but in 600/700-weight values tuned for the light canvas.
- Status colors on light: red `#dc2626` (fail/needs-attention), amber `#b45309` (partial/stale/waiting), signal teal for ok/success.
- Type: crisp sans (Inter) + mono (JetBrains Mono).
- Motion is quiet and once-only, except the Watch view and the HUD (purposeful ongoing motion); `prefers-reduced-motion` respected.

### Provenance
- Forked from `nekko-dojo` (Next 15 app). The Skills subsystem (catalog, visualizer, install/download/vote/feedback, Supabase schema) moved here wholesale; Dojo's learning content (articles, guide, community) was stripped. Dojo's `/skills` was removed and Vaizer is now linked from Dojo's Community projects and the Nekko Labs Apps page.

---

## Tasks

### Now
- [ ] Connect Vercel project (nekkolabs team) + set `NEXT_PUBLIC_SITE_URL=https://vaizer.app`, added 2026-07-15
- [ ] Point vaizer.app DNS at Vercel (Philip, later), added 2026-07-15
- [ ] Set Supabase + PostHog env on Vercel to light up votes/feedback/analytics, added 2026-07-15

### Backlog
- [ ] Deepen the public-skill parser: read `allowed-tools`/`tools` frontmatter and multi-file skills into richer graphs, added 2026-07-15 · [Skills, break down any public skill](SPEC.md)
- [ ] One real session/run feed powering both the HUD and Watch (SSE endpoint or uploaded run JSON), then a Claude Code / agent-SDK hook that emits it, added 2026-07-15 (widened to the HUD 2026-07-18) · [Watch](SPEC.md), [HUD](SPEC.md)
- [ ] Prompts: server-side storage + sharing (Supabase; reuse the vote/feedback env), added 2026-07-18 · [Prompts](SPEC.md)
- [ ] Prompts: optional LLM-backed deep review on top of the heuristic analyzer, added 2026-07-18 · [Prompts](SPEC.md)
- [ ] Config: real backing store + serve API so agents can actually read flags, and link flags to workbench prompts, added 2026-07-18 · [Config](SPEC.md)
- [ ] Generate the catalog `skills.ts` from the marketplace `catalog.json` instead of hand-maintaining, added 2026-07-15
- [ ] Shareable permalink for a parsed public-skill breakdown, added 2026-07-15
- [ ] Final logo / wordmark + OG image pass (now on the Vellum palette), added 2026-07-15

### Shipped
- [x] MCP catalog: **Wise** (`mcp.wise.com/mcp`) in Finance & accounting. Its authorization server accepts only client ID metadata documents; Hypergate publishes one at hypergate.app/oauth/client-metadata.json since hypergate PR #195, and a live run of Hypergate's sign-in reached Wise's login page with that client_id. Older Hypergate releases cannot sign in, said in the note, added+done 2026-12-15 · [MCP servers](SPEC.md)
- [x] MCP catalog **Finance & accounting** category: freee and freee Sign moved in from Business (relabelled Business & marketing); new official hosted servers for Xero (`api.xero.com/mcp/v1`, one-time app via `oauthApp`, read-only default scopes, plus the local `@xeroapi/xero-mcp-server` option), Mercury (`mcp.mercury.com/mcp`), Ramp (`mcp.ramp.com/mcp`) and Brex (`api.brex.com/mcp`). Every endpoint answered 401 with OAuth protected-resource metadata on the vendor's own domain; Mercury, Ramp and Brex register clients automatically. All entries pass Hypergate's `parseCatalogResponse` with no rejections. QuickBooks and Wise left out (see SPEC), added+done 2026-12-14 · [MCP servers](SPEC.md)
- [x] MCP server catalog: `/mcp` page (`src/app/mcp/page.tsx`, `src/components/mcp/McpCatalog.tsx`), data in `src/data/mcp-servers.ts` (27 servers seeded from Hypergate's curated catalog plus Floop, n8n, Hypergate; connection fields are Hypergate's RegistryEntry shape), public JSON at `/api/mcp-servers` (schemaVersion 1, CORS-open, cached 1h); nav, command palette (g m), sitemap and llms.txt entries. Hypergate now pulls this list. Added+done 2026-12-09 · [MCP servers](SPEC.md)
- [x] nyaa v1.3.0 + codereview-spec v1.2.0: **the PR description is a first-class yardstick**. Spectral used to read only `SPEC.md`, so a change could match the spec and still not do the thing its author said it would. A new step reads the PR description before the diff (`gh pr view --json title,url,body`) and extracts the goal, the product context and value being claimed, and each specific claim, then traces those claims through the diff to where a user reaches them; the verdict gained a `Goal:` line reading met / partially met / not met. A goal not delivered, or a claim the diff does not contain, is blocking. **An empty description is itself a finding** (blocking when the diff changes behavior, informational for refactor / build / test-only work) and nyaa drafts one from the diff as a copy-pasteable block, offered in the verdict rather than posted to the PR; it never grades a diff against a description it wrote, since code passes its own summary by construction. **A conflict between the described change and a feature the spec still describes is filed as a stale spec**, against `[SPEC.md § section]` with the sentence to change, rather than as a rogue implementation, the exception being a stated non-goal or scope boundary, which is escalated to the author. With no PR the goal comes from the branch name and commit messages, labelled as such. Mirrored into `commands/cr.md` and `references/spectral.md`; codereview-spec kept in step per its own rule (its `references/spec-review.md` gained the goal-tracing and stale-spec sections) and its `SKILL.md` version, which #22 left at 1.0.0 while `catalog.json` said 1.1.0, was resynced to 1.2.0. Descriptions / tags / versions synced across `SKILL.md`, `catalog.json`, and `src/data/skills.ts` (both workflow graphs gained a "Read the PR description" node); the README skill table, still describing four cats and pointing at the pre-consolidation `plugins/<skill>` paths, was corrected, added+done 2026-08-28 · [Skills, nyaa](SPEC.md), [Skills, codereview-spec](SPEC.md)
- [x] **Collapse the four per-skill plugins into one `vaizer` plugin**: Claude Code namespaces plugin skills as `plugin-name:skill-name` unconditionally, so a plugin per skill meant `/codereview-spec:codereview-spec`. Bare `/codereview-spec` is only reachable for a personal skill in `~/.claude/skills/`, never for a marketplace install, so the plugin is now named after the marketplace: `plugins/vaizer/` holds `skills/{codereview-spec,domain-finder,nyaa,resume-checker}/` plus `commands/cr.md`, invoked as `/vaizer:<skill>`. Install collapses to `/plugin install vaizer@vaizer`; `catalog.json`, `src/data/skills.ts`, and `README.md` install commands and `sourceUrl`s all repointed at `plugins/vaizer/skills/<slug>`. Trade-offs accepted: no per-skill install, and about 740 always-on tokens instead of about 160. Downstream, Nekko Agent's `vaizerSkillMdUrl` needed the same path change, added+done 2026-08-28 · [Skills, Vaizer is the marketplace](SPEC.md)
- [x] codereview-spec v1.1.0 + nyaa v1.2.1: **target resolution and a working spec diff**. codereview-spec had no resolve-the-target step at all, so a pasted PR link was not really handled; it now resolves a PR link, PR number, branch, working diff, or spec path, passes `--repo` through, and reads the spec from the PR's own repo at its head commit when that differs from the working directory (refusing rather than grading a change against an unrelated local `SPEC.md`). Also fixes a command that never worked: `gh pr diff <PR> -- SPEC.md TASKS.md` exits with "accepts at most 1 arg(s)" because `gh pr diff` takes no pathspec. It shipped in five places across both skills (nyaa v1.1.0 included); all now use `gh api repos/{owner}/{repo}/pulls/{n}/files` with a jq filter. Adds `commands/spec.md` so the invocation is `/codereview-spec:spec` instead of `/codereview-spec:codereview-spec`, added+done 2026-08-28 · [Skills, codereview-spec](SPEC.md)
- [x] Two visual fixes. (1) `/config` env toggle: the knob rendered *outside* its track. The absolutely-positioned knob set only `top`, so with `left: auto` its static position inherited the button's default `text-align: center`; the on-state `translate-x-[22px]` then pushed it off the right edge. Anchored it with `left-0`, so both states sit 2px inside the track. (2) Home hero graph: the dashed `loop → decide` back-edge dips to y≈163 but the `<svg>` viewBox was `0 0 516 156` inside an `overflow-hidden` panel, clipping the bottom of the sweep. Raised the viewBox to `0 0 516 172`, which also evens out the panel's top/bottom padding at 30px, added+done 2026-08-28 · [Config](SPEC.md), [Marketing home](SPEC.md)
- [x] New skill **codereview-spec v1.0.0** (`plugins/codereview-spec`): the standalone form of nyaa's Spectral lens, published as its own marketplace skill. Two modes picked from the target, not a flag: a PR / branch / working diff runs diff mode (code vs stated intent, and spec vs the change), a `SPEC.md` / `TASKS.md` / PRD / feature doc runs spec mode (audits the document alone for missing feature definitions, absent test expectations, undocumented structure and conventions, undefined data model, missing non-goals, placeholders, contradictions, staleness). Deep checklist in `references/spec-review.md`. Registered in all three sync points (`marketplace.json`, `catalog.json`, `src/data/skills.ts` with a workflow graph). Shares its checklist with nyaa's Spectral lens by design, so the two must be kept in step, added+done 2026-08-28 · [Skills, codereview-spec](SPEC.md)
- [x] nyaa v1.2.0: **the council is selectable**. All five cats sit by default; a narrower council is convened by key (`--cats spectral,kuro`), by exclusion (`--skip tora`), interactively (`--pick`, roster as a multi-select with every cat pre-checked), or in plain language. An empty council refuses to review rather than emitting a clean verdict, an unknown key lists the valid ones, and the new `Council:` header line always names who sat so a partial pass cannot read as a full five-cat review. Selection changes who reviews, never how strictly. Updated `SKILL.md` + `commands/cr.md`, bumped `plugin.json` / `marketplace.json` / `catalog.json` to 1.2.0, added+done 2026-08-28 · [Skills, nyaa](SPEC.md)
- [x] nyaa v1.1.0: fifth reviewer lens **Spectral 👻 (spec conformance & product intent)**, now the skill's primary value. New `references/spectral.md` checklist, a "load the spec" step before the diff is read (so the spec is the yardstick, unprimed by the implementation), two-way drift checking (code vs spec and spec vs code, with an unrecorded behavior change blocking), review of the spec itself (missing feature definitions, test expectations, folder structure, conventions, data model, non-goals, stale text) reported as `[SPEC.md]` findings, plus a `Spec:` line and a `Spec gaps` section in the verdict. Mirrored into `commands/cr.md`; description/tags/version synced across `SKILL.md`, `plugin.json`, `marketplace.json`, `catalog.json`, `src/data/skills.ts`; site workflow graph gained a "Read the spec" context node and a "Spec cat" agent node. SPEC.md previously had no nyaa section at all, so one was written, added+done 2026-08-28 · [Skills, nyaa](SPEC.md)
- [x] Fix `.claude-plugin/marketplace.json`: all three plugin entries had `author` as a bare string, which the manifest schema rejects (`author: expected object, received string`), so `/plugin marketplace add nekko-labs/vaizer` and every `<plugin>@vaizer` install failed. Changed to the object form `{ name, url }` already used by each `plugins/*/.claude-plugin/plugin.json`. CI only `JSON.parse`d the file, so the shape error was never caught, added+done 2026-08-28 · [Skills, Vaizer is the marketplace](SPEC.md)
- [x] Absorb the plugin marketplace: `plugins/` (domain-finder, nyaa, resume-checker), `.claude-plugin/marketplace.json` (renamed to `vaizer`), root `catalog.json`, `schema/`, `tools/` (validate-skill + lint-skill-security), the untrusted-PR-safe `pr-validate`/`pr-comment` workflows, CODEOWNERS scoped to the marketplace paths, and CONTRIBUTING/SECURITY moved in from `nekko-labs/nekko-dojo-skills`, which was then deleted. Install commands changed from `@nekko-dojo-skills` to `@vaizer` and the 3 `sourceUrl`s + `skillsMarketplace` in `src/data/skills.ts` now point at this repo. Downstream: Nekko Agent's skills shelf repointed, added+done 2026-08-02 · [Skills, Vaizer is the marketplace](SPEC.md)
- [x] Public catalog API `/api/skills` (`src/app/api/skills/route.ts`): flat JSON view of the catalog (slug, name, description, category + label, tier + label, author, absolute skill-page URL, sourceUrl, installCommand), CORS-open GET + OPTIONS, cached 1h with stale-while-revalidate; first consumer is Nekko Dojo's Helpful tools section, added+done 2026-07-19 · [Skills, search-first workflow visualizer](SPEC.md)
- [x] Resume Checker skill: authored in the marketplace repo (`plugins/resume-checker`, SKILL.md + ATS-signals and AI-role-signals references; five stages incl. role auto-detect, HTML report w/ per-job success likelihood, interactive accept-all-or-some fix loop, change highlights) and listed in the Vaizer catalog as Nekko-official + featured with a workflow graph and new `career` category, added+done 2026-07-19 · [Skills, Resume Checker](SPEC.md)
- [x] Impeccable (by Paul Bakaus, `pbakaus/impeccable`) added to the catalog as a curated third-party skill: attributed author, link-only (no install command in our channel), workflow graph, description states it is not a Nekko Labs skill, added+done 2026-07-19 · [Skills, search-first workflow visualizer](SPEC.md)
- [x] Retheme to "Vellum": light warm-bone canvas, indigo-ink accent, deep-teal signal, node-kind + status colors retuned for light; `color-scheme: light`, added+done 2026-07-18 · [Cross-cutting](SPEC.md)
- [x] Prompt workbench at `/prompts`: localStorage library w/ seeds, autosave editing, immutable version snapshots + restore (`src/lib/prompt-store.ts`, `PromptWorkbench.tsx`), added+done 2026-07-18 · [Prompts](SPEC.md)
- [x] Prompt analysis (`src/lib/prompt-analysis.ts` + `src/data/models.ts`): live review (grade, issues w/ fixes, strengths), delegated-decision extraction, per-model cost estimates, preference-weighted model recommendation (cheapest/balanced/quality), side-by-side per-model plan paths, added+done 2026-07-18 · [Prompts](SPEC.md)
- [x] Dynamic prompt config at `/config`: LaunchDarkly-style projects → flags → per-env toggles, prompt cache states (cached/stale/uncached) with single + bulk invalidation and simulated re-cache, flag detail w/ served prompt + targeting (`src/data/prompt-config.ts`, `ConfigBoard.tsx`), added+done 2026-07-18 · [Config](SPEC.md)
- [x] Agent HUD at `/hud`: fleet board (loops/jobs/chats) w/ status, progress, spend; attention queue w/ resolve-and-resume; summary stats; filters; live demo ticker (`src/data/agents.ts`, `AgentHud.tsx`), added+done 2026-07-18 · [HUD](SPEC.md)
- [x] Reposition home + nav for agent & prompt management: new hero/copy, 4-card feature grid + Watch banner, new mini previews, nav Skills/Prompts/Config/HUD/Watch, header CTA "Open the HUD", new tagline/description in `site.ts`, added+done 2026-07-18 · [Marketing home](SPEC.md)
- [x] Scaffold vaizer from nekko-dojo; strip Dojo content (articles, guide, community, MDX content); keep the Skills subsystem, added 2026-07-15 · [Provenance](TASKS.md)
- [x] Rebrand to the "Signal" dark node-graph theme: `globals.css` tokens, Inter + JetBrains Mono, layout, site config, header/footer/mobile nav, added 2026-07-15 · [Cross-cutting](SPEC.md)
- [x] Marketing home: hero + two feature sections (skills visualizer, agent-loop monitor) with live mini-previews + closing CTA, added 2026-07-15 · [Marketing home](SPEC.md)
- [x] Skills catalog + detail + interactive workflow visualizer (ported, rebranded), added 2026-07-15 · [Skills, workflow visualizer](SPEC.md)
- [x] Break down any public skill: `/skills/inspect` + `/api/inspect` (fetch `SKILL.md` from GitHub, heuristic parse to a workflow graph, render + explain) + curated Anthropic-official shortcuts, added 2026-07-15 · [Skills, break down any public skill](SPEC.md)
- [x] Watch: run model (`runs.ts`) + path-to-victory visualization + attempt feed + auto-playing demo run, added 2026-07-15 · [Watch](SPEC.md)
- [x] Remove `/skills` from Nekko Dojo (nav, routes, data, api, components) and update its SPEC, added 2026-07-15
- [x] Add Vaizer to the Nekko Dojo Community projects list and the Nekko Labs Apps page, added 2026-07-15

> Note: "Shipped" items are checked off (✅) once verified in the running app + merged. They ship together as the initial Vaizer cut.
