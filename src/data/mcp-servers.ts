/**
 * The MCP server catalog: every MCP server Nekko Labs has checked and would
 * point someone at, with the exact way to connect to it.
 *
 * This is the source of truth. Hypergate pulls it from /api/mcp-servers (and
 * bundles a snapshot for offline use), so a server added here shows up in
 * Hypergate's catalog without a Hypergate release. The connection fields
 * (runtime, command, args, image, url, transport, auth, connections, ...) are
 * Hypergate's RegistryEntry shape, field for field: change them with that
 * consumer in mind.
 *
 * `official` is a claim, so it is only set on evidence: the vendor's own docs,
 * on the vendor's own domain, naming this server. `evidence` records what was
 * checked, and what it does not prove, where that is not obvious.
 *
 * `addable: false` marks a server worth listing that has no fixed address or
 * command to add in one click (an n8n instance's built-in server, Hypergate's
 * own gateway). Consumers show it with its docs link instead of an Add button.
 */

export type McpRuntime = 'process' | 'docker' | 'remote';
export type McpTransport = 'http' | 'sse';
export type McpAuth = 'none' | 'oauth' | 'token';

export type McpCategory = 'nekko' | 'dev' | 'cloud' | 'data' | 'design' | 'productivity' | 'finance' | 'business' | 'browser';

export const mcpCategoryLabels: Record<McpCategory, string> = {
  nekko: 'Nekko Labs',
  dev: 'Developer tools',
  cloud: 'Cloud & hosting',
  data: 'Databases & data',
  design: 'Design & media',
  productivity: 'Work & projects',
  finance: 'Finance & accounting',
  business: 'Business & marketing',
  browser: 'Browser',
};

export type McpOAuthApp = {
  registerUrl: string;
  secretRequired?: boolean;
  docsUrl?: string;
  hint?: string;
};

/** How to connect: one of these, or several under `connections`. */
export type McpConnectionFields = {
  runtime: McpRuntime;
  command: string;
  args?: string[];
  image?: string;
  url?: string;
  transport?: McpTransport;
  auth?: McpAuth;
  clientId?: string;
  scope?: string;
  tokenLabel?: string;
  tokenUrl?: string;
  requires?: string[];
  note?: string;
  oauthApp?: McpOAuthApp;
};

export type McpConnection = McpConnectionFields & {
  id: string;
  label: string;
  description?: string;
};

export type McpServer = McpConnectionFields & {
  /** Stable id. Hypergate stores it on every server a user adds: never rename one. */
  id: string;
  name: string;
  description: string;
  homepage?: string;
  /** The vendor's own server, on the evidence above. `false` means a deliberate community pick. */
  official?: boolean;
  /** Made by Nekko Labs. */
  nekkoLabs?: boolean;
  /** In Hypergate's recommended starting set. */
  recommended?: boolean;
  connections?: McpConnection[];
  category: McpCategory;
  /** Who makes it, in the words a user would search for. */
  vendor: string;
  /** What backs `official`, and what it does not prove. */
  evidence?: string;
  /** False when there is nothing fixed to add in one click. */
  addable?: false;
};

export const mcpServers: McpServer[] = [
  {
    id: "nekko-agent",
    name: "Nekko Agent",
    description: "Drive this machine's Nekko Agent agent from any harness: chat, spin up sessions, and kick off training runs on your local model.",
    runtime: "process",
    command: "nekko-agent",
    args: [
      "mcp"
    ],
    official: true,
    nekkoLabs: true,
    recommended: true,
    note: "Requires the Nekko Agent CLI on PATH (`npm i -g nekko-agent`).",
    homepage: "https://github.com/nekko-labs/nekko-agent",
    category: "nekko",
    vendor: "Nekko Labs"
  },
  {
    id: "context7",
    name: "Context7",
    description: "Up-to-date, version-specific docs and code examples for any library, injected into your prompts. One-click browser sign-in.",
    runtime: "remote",
    command: "",
    url: "https://mcp.context7.com/mcp/oauth",
    transport: "http",
    auth: "oauth",
    official: true,
    recommended: true,
    homepage: "https://context7.com",
    category: "dev",
    vendor: "Upstash"
  },
  {
    id: "supabase",
    name: "Supabase",
    description: "Manage your Supabase projects: query the database, inspect tables, run migrations, and read logs. Browser sign-in.",
    runtime: "remote",
    command: "",
    url: "https://mcp.supabase.com/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    recommended: true,
    homepage: "https://github.com/supabase/mcp",
    category: "data",
    vendor: "Supabase"
  },
  {
    id: "linear",
    name: "Linear",
    description: "Read and manage Linear issues, projects, and cycles. One-click browser sign-in (dynamic client registration, zero config).",
    runtime: "remote",
    command: "",
    url: "https://mcp.linear.app/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    recommended: true,
    homepage: "https://linear.app/docs/mcp",
    category: "productivity",
    vendor: "Linear"
  },
  {
    id: "figma",
    name: "Figma",
    description: "Pull design context, variables, and code from Figma files. Hosted server, works on any plan. Browser sign-in.",
    runtime: "remote",
    command: "",
    url: "https://mcp.figma.com/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    recommended: true,
    homepage: "https://developers.figma.com/docs/figma-mcp-server/",
    category: "design",
    vendor: "Figma"
  },
  {
    id: "vercel",
    name: "Vercel",
    description: "Manage Vercel projects and deployments, inspect logs and errors, query analytics, and search Vercel documentation. Browser sign-in.",
    runtime: "remote",
    command: "",
    url: "https://mcp.vercel.com",
    transport: "http",
    auth: "oauth",
    official: true,
    homepage: "https://vercel.com/docs/agent-resources/vercel-mcp",
    category: "cloud",
    vendor: "Vercel"
  },
  {
    id: "github",
    name: "GitHub",
    description: "Official GitHub MCP server: repos, issues, PRs, code, Actions, and more.",
    runtime: "remote",
    command: "",
    url: "https://api.githubcopilot.com/mcp/",
    transport: "http",
    auth: "oauth",
    official: true,
    note: "Browser sign-in needs a one-time GitHub OAuth app (Hypergate sets it up with you, about two minutes). A personal access token needs no setup at all.",
    oauthApp: {
      registerUrl: "https://github.com/settings/applications/new",
      secretRequired: true,
      docsUrl: "https://docs.github.com/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app",
      hint: "Name it anything (e.g. \"Hypergate\"), set the homepage to https://hypergate.app, and paste the callback URL below exactly as shown."
    },
    connections: [
      {
        id: "oauth",
        label: "Sign in with GitHub",
        description: "Browser sign-in, scoped consent, nothing to paste. Needs a one-time OAuth app, which Hypergate sets up with you.",
        runtime: "remote",
        command: "",
        url: "https://api.githubcopilot.com/mcp/",
        transport: "http",
        auth: "oauth",
        note: "Browser sign-in needs a one-time GitHub OAuth app (Hypergate sets it up with you, about two minutes). A personal access token needs no setup at all.",
        oauthApp: {
          registerUrl: "https://github.com/settings/applications/new",
          secretRequired: true,
          docsUrl: "https://docs.github.com/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app",
          hint: "Name it anything (e.g. \"Hypergate\"), set the homepage to https://hypergate.app, and paste the callback URL below exactly as shown."
        }
      },
      {
        id: "token",
        label: "API key or token",
        description: "Paste a GitHub personal access token. Nothing to register.",
        runtime: "remote",
        command: "",
        url: "https://api.githubcopilot.com/mcp/",
        transport: "http",
        auth: "token",
        tokenLabel: "GitHub personal access token",
        tokenUrl: "https://github.com/settings/personal-access-tokens",
        note: "Use a fine-grained or classic GitHub PAT. Grant the repository, organization, project, package, gist, notification, workflow, and Codespaces scopes your tools need."
      },
      {
        id: "local",
        label: "Run locally",
        description: "GitHub's own server image on this machine, over stdio. Needs Docker.",
        runtime: "docker",
        command: "",
        image: "ghcr.io/github/github-mcp-server",
        requires: [
          "GITHUB_PERSONAL_ACCESS_TOKEN"
        ],
        note: "Runs the official `ghcr.io/github/github-mcp-server` image with your token injected at launch. Needs Docker installed."
      }
    ],
    homepage: "https://github.com/github/github-mcp-server",
    category: "dev",
    vendor: "GitHub",
    evidence: "Run locally uses GitHub's own ghcr.io/github/github-mcp-server image, not the npm reference package (@modelcontextprotocol/server-github), which npm marks as no longer supported."
  },
  {
    id: "playwright",
    name: "Playwright",
    description: "Give an agent a real browser: navigate, click, fill forms, read the accessibility tree, screenshot. Runs locally, no account.",
    runtime: "process",
    command: "npx",
    args: [
      "-y",
      "@playwright/mcp@latest"
    ],
    official: true,
    note: "Best for harnesses that can’t run shell commands. If yours can, the Playwright CLI (`@playwright/cli`) does the same job for far fewer tokens.",
    homepage: "https://github.com/microsoft/playwright-mcp",
    category: "browser",
    vendor: "Microsoft"
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    description: "Manage Cloudflare from your agent: Workers, DNS, R2, KV, and more. Browser sign-in.",
    runtime: "remote",
    command: "",
    url: "https://mcp.cloudflare.com/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    note: "One of many Cloudflare servers (docs, bindings, observability, radar…). This is the main API server.",
    homepage: "https://github.com/cloudflare/mcp-server-cloudflare",
    category: "cloud",
    vendor: "Cloudflare"
  },
  {
    id: "cloudflare-docs",
    name: "Cloudflare Docs",
    description: "Search Cloudflare's developer documentation. No account or sign-in required.",
    runtime: "remote",
    command: "",
    url: "https://docs.mcp.cloudflare.com/mcp",
    transport: "http",
    auth: "none",
    official: true,
    homepage: "https://developers.cloudflare.com/agents/model-context-protocol/",
    category: "cloud",
    vendor: "Cloudflare"
  },
  {
    id: "atlassian",
    name: "Jira & Confluence",
    description: "Atlassian Remote MCP (Rovo): Jira issues and Confluence pages, search, and updates. Browser sign-in.",
    runtime: "remote",
    command: "",
    url: "https://mcp.atlassian.com/v1/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    homepage: "https://github.com/atlassian/atlassian-mcp-server",
    category: "productivity",
    vendor: "Atlassian"
  },
  {
    id: "azure",
    name: "Azure",
    description: "Microsoft Azure: query and manage resources, storage, databases, monitoring, and more across your subscriptions.",
    runtime: "process",
    command: "npx",
    args: [
      "-y",
      "@azure/mcp@latest",
      "server",
      "start"
    ],
    official: true,
    note: "Signs in with the Azure CLI (`az login`), or set AZURE_TENANT_ID / AZURE_CLIENT_ID / AZURE_CLIENT_SECRET for a service principal.",
    homepage: "https://github.com/microsoft/mcp",
    category: "cloud",
    vendor: "Microsoft"
  },
  {
    id: "aws",
    name: "AWS",
    description: "AWS Labs core MCP server: foundational AWS tooling and a launcher for the wider AWS server suite.",
    runtime: "process",
    command: "uvx",
    args: [
      "awslabs.core-mcp-server@latest"
    ],
    requires: [
      "AWS_PROFILE",
      "AWS_REGION"
    ],
    official: true,
    note: "One of dozens of AWS Labs servers (cost-explorer, dynamodb, eks…). Needs `uv`/`uvx` on PATH; search the registry for the others.",
    homepage: "https://github.com/awslabs/mcp",
    category: "cloud",
    vendor: "AWS"
  },
  {
    id: "gcp-toolbox",
    name: "GCP (MCP Toolbox)",
    description: "Google's MCP Toolbox for Databases: query BigQuery, Cloud SQL, AlloyDB, Spanner, Firestore, and more.",
    runtime: "docker",
    command: "",
    image: "us-central1-docker.pkg.dev/database-toolbox/toolbox/toolbox:latest",
    args: [
      "--prebuilt",
      "bigquery",
      "--stdio"
    ],
    official: true,
    note: "Set --prebuilt to your source (bigquery, postgres, cloud-sql, spanner, firestore…) and provide GCP credentials. Needs Docker.",
    homepage: "https://github.com/googleapis/mcp-toolbox",
    category: "data",
    vendor: "Google"
  },
  {
    id: "higgsfield",
    name: "Higgsfield",
    description: "Generate AI video and images with Higgsfield from your agent. One-click browser sign-in, no API keys.",
    runtime: "remote",
    command: "",
    url: "https://mcp.higgsfield.ai/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    homepage: "https://higgsfield.ai/mcp",
    category: "design",
    vendor: "Higgsfield"
  },
  {
    id: "meta-ads",
    name: "Meta Ads",
    description: "Meta (Facebook / Instagram) Ads: campaigns, audiences, and performance insights. Business login.",
    runtime: "remote",
    command: "",
    url: "https://mcp.facebook.com/ads",
    transport: "http",
    auth: "oauth",
    official: true,
    homepage: "https://developers.facebook.com/documentation/mcp",
    category: "business",
    vendor: "Meta"
  },
  {
    id: "gmail",
    name: "Gmail",
    description: "Google's official Gmail MCP server: search and read mail and threads. Drafting and sending are a separate permission you turn on. Browser sign-in with Google.",
    runtime: "remote",
    command: "",
    url: "https://gmailmcp.googleapis.com/mcp/v1",
    transport: "http",
    auth: "oauth",
    scope: "https://www.googleapis.com/auth/gmail.readonly",
    official: true,
    note: "Starts read-only (gmail.readonly). Creating drafts and sending mail is a separate permission you turn on after connecting, and Google asks again for just that.",
    oauthApp: {
      registerUrl: "https://console.cloud.google.com/auth/clients/create",
      secretRequired: true,
      docsUrl: "https://developers.google.com/workspace/gmail/api/guides/configure-mcp-server",
      hint: "Google has no automatic app registration. Create a Web application OAuth client, turn on \"Use this client for an AI-powered agent\", enable the Gmail API and the Gmail MCP API, and paste the callback URL below as an authorized redirect URI."
    },
    homepage: "https://developers.google.com/workspace/gmail/api/guides/configure-mcp-server",
    category: "productivity",
    vendor: "Google",
    evidence: "Google's Gmail API documentation on developers.google.com (configure-mcp-server) names https://gmailmcp.googleapis.com/mcp/v1 as the hosted Gmail MCP endpoint, which is on a Google-owned domain. Its protected-resource metadata lists accounts.google.com as the authorization server. It does not offer dynamic client registration, so sign-in needs a pre-registered OAuth client."
  },
  {
    id: "freee",
    name: "freee",
    description: "freee accounting, HR and payroll, invoices, time tracking and sales: deals, journals, expenses, employees and more. Browser sign-in.",
    runtime: "remote",
    command: "",
    url: "https://mcp.freee.co.jp/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    connections: [
      {
        id: "oauth",
        label: "Sign in with freee",
        description: "freee's hosted server. Browser sign-in, nothing to register.",
        runtime: "remote",
        command: "",
        url: "https://mcp.freee.co.jp/mcp",
        transport: "http",
        auth: "oauth"
      },
      {
        id: "local",
        label: "Run locally",
        description: "freee's open-source server (npm freee-mcp) on this machine, with your own freee app.",
        runtime: "process",
        command: "npx",
        args: [
          "-y",
          "freee-mcp"
        ],
        note: "Run `npx freee-mcp configure` in a terminal once first: it saves your freee app’s client ID and secret (callback http://127.0.0.1:54321/callback) and signs you in."
      }
    ],
    homepage: "https://github.com/freee/freee-mcp",
    category: "finance",
    vendor: "freee",
    evidence: "freee's knowledge base on its own corporate domain (freee.co.jp/kb/kb-ai/freee-mcp/) names both the hosted endpoint and github.com/freee/freee-mcp, and the hosted endpoint is on freee's own domain. The npm package freee-mcp is unscoped, so the package name proves nothing about its publisher: the local option is freee's because freee's own page points at it."
  },
  {
    id: "freee-sign",
    name: "freee Sign",
    description: "freee Sign (電子契約) e-contracts: documents, folders, templates and seals. Runs locally; freee has no hosted server for Sign yet.",
    runtime: "process",
    command: "npx",
    args: [
      "-y",
      "--package=freee-mcp",
      "--",
      "freee-sign-mcp"
    ],
    official: true,
    note: "Run `npx --package=freee-mcp -- freee-sign-mcp configure` in a terminal once first: it saves your freee Sign app credentials and signs you in.",
    homepage: "https://github.com/freee/freee-mcp",
    category: "finance",
    vendor: "freee",
    evidence: "freee-sign-mcp is a second command inside the freee-mcp package, not its own npm package. freee has no hosted server for Sign yet."
  },
  {
    id: "xero",
    name: "Xero",
    description: "Xero accounting: invoices, contacts, bank transactions, payments, manual journals and reports. Browser sign-in with your own Xero app.",
    runtime: "remote",
    command: "",
    url: "https://api.xero.com/mcp/v1",
    transport: "http",
    auth: "oauth",
    scope: "openid profile email offline_access accounting.invoices.read accounting.contacts.read accounting.banktransactions.read accounting.payments.read accounting.manualjournals.read accounting.settings.read accounting.reports.profitandloss.read accounting.reports.balancesheet.read accounting.reports.trialbalance.read accounting.reports.aged.read",
    official: true,
    note: "Xero has no automatic app registration, so sign-in needs a one-time Xero app (Hypergate walks you through it). The default scopes are read-only; tools that create, update or void records need the matching write scopes. Xero includes Remote MCP on paid plans; free plans reach only the demo company.",
    oauthApp: {
      registerUrl: "https://developer.xero.com/app/manage",
      docsUrl: "https://developer.xero.com/documentation/guides/remote-mcp/overview/",
      hint: "Choose the Mobile or desktop app (auth code with PKCE) type and paste Hypergate's redirect URI.",
    },
    connections: [
      {
        id: "oauth",
        label: "Sign in with Xero",
        description: "Xero's hosted server. Needs a one-time Xero app for the browser sign-in.",
        runtime: "remote",
        command: "",
        url: "https://api.xero.com/mcp/v1",
        transport: "http",
        auth: "oauth",
        scope: "openid profile email offline_access accounting.invoices.read accounting.contacts.read accounting.banktransactions.read accounting.payments.read accounting.manualjournals.read accounting.settings.read accounting.reports.profitandloss.read accounting.reports.balancesheet.read accounting.reports.trialbalance.read accounting.reports.aged.read",
        note: "The default scopes are read-only; tools that create, update or void records need the matching write scopes.",
        oauthApp: {
          registerUrl: "https://developer.xero.com/app/manage",
          docsUrl: "https://developer.xero.com/documentation/guides/remote-mcp/overview/",
          hint: "Choose the Mobile or desktop app (auth code with PKCE) type and paste Hypergate's redirect URI.",
        }
      },
      {
        id: "local",
        label: "Run locally",
        description: "Xero's open-source server (npm @xeroapi/xero-mcp-server) on this machine, with a Xero custom connection.",
        runtime: "process",
        command: "npx",
        args: [
          "-y",
          "@xeroapi/xero-mcp-server@latest"
        ],
        requires: [
          "XERO_CLIENT_ID",
          "XERO_CLIENT_SECRET"
        ],
        note: "Uses a custom connection's client ID and secret. Xero offers custom connections only in the US, UK, Australia and New Zealand."
      }
    ],
    homepage: "https://developer.xero.com/documentation/guides/remote-mcp/overview/",
    category: "finance",
    vendor: "Xero",
    evidence: "The hosted endpoint is on Xero's own API domain and serves Xero's OAuth resource metadata (authorization server identity.xero.com); Xero's developer docs and devblog.xero.com announce it. The local server is the @xeroapi npm scope, published from github.com/XeroAPI, the org Xero's developer portal uses. The developer portal renders in the browser, so the docs page could not be read with a plain fetch."
  },
  {
    id: "mercury",
    name: "Mercury",
    description: "Mercury banking: accounts, transactions, transfers, cards, recipients and bookkeeping. Browser sign-in. In beta.",
    runtime: "remote",
    command: "",
    url: "https://mcp.mercury.com/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    homepage: "https://docs.mercury.com/docs/connecting-mercury-mcp",
    category: "finance",
    vendor: "Mercury",
    evidence: "Mercury's own docs (docs.mercury.com/docs/connecting-mercury-mcp) name https://mcp.mercury.com/mcp, and the endpoint is on Mercury's domain. It registers clients automatically, so there is nothing to set up first."
  },
  {
    id: "ramp",
    name: "Ramp",
    description: "Ramp spend management: transactions, cards, bills, reimbursements, approvals and budgets, with your own Ramp permissions. Browser sign-in.",
    runtime: "remote",
    command: "",
    url: "https://mcp.ramp.com/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    note: "Ramp allowlists the redirect URIs it accepts. If sign-in says \"The app you are using is not currently supported\", ask Ramp to allowlist Hypergate's redirect URI (docs.ramp.com/developer-api/v1/mcp-redirect-whitelist-request). Your Ramp role must include AI tools. For several businesses, use https://mcp.ramp.com/<name>/mcp per business so each keeps its own sign-in.",
    homepage: "https://docs.ramp.com/llms-guides/ramp-mcp.txt",
    category: "finance",
    vendor: "Ramp",
    evidence: "Ramp's own developer docs (docs.ramp.com/llms-guides/ramp-mcp.txt) name https://mcp.ramp.com/mcp, and the endpoint is on Ramp's domain. The older ramp-public/ramp_mcp repository is archived and is not this server. Not yet checked: whether Ramp accepts Hypergate's localhost redirect without an allowlist request."
  },
  {
    id: "brex",
    name: "Brex",
    description: "Brex: cards, expenses, budgets, bills, vendors, cash accounts and accounting records, with your own Brex permissions. Browser sign-in. In beta.",
    runtime: "remote",
    command: "",
    url: "https://api.brex.com/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    note: "An account or card admin must first accept the Developer API agreement (Settings, Developer) and turn on Brex in AI assistants (Settings, Beta features). After that, any employee can sign in.",
    homepage: "https://developer.brex.com/docs/mcp",
    category: "finance",
    vendor: "Brex",
    evidence: "Brex's own developer docs (developer.brex.com/docs/mcp) name https://api.brex.com/mcp, and the endpoint is on Brex's API domain. It registers clients automatically."
  },
  {
    id: "wise",
    name: "Wise",
    description: "Wise: balances, transactions, recipients and quotes for exchange rates and fees. Read-only apart from quotes; it cannot send or change anything. Browser sign-in.",
    runtime: "remote",
    command: "",
    url: "https://mcp.wise.com/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    note: "Wise identifies apps by a published client metadata document instead of registering them, so signing in through Hypergate needs a release newer than v1.38.13.",
    homepage: "https://docs.wise.com/mcp/wise-mcp",
    category: "finance",
    vendor: "Wise",
    evidence: "Wise's own docs (docs.wise.com/mcp/wise-mcp) describe this server, and the endpoint is on Wise's domain with Wise's authorization endpoint (wise.com/v2/oauth/authorize). It accepts only client ID metadata documents, no dynamic registration."
  },
  {
    id: "figma-devmode",
    name: "Figma (Dev Mode, local)",
    description: "Figma's local Dev Mode server, served by the Figma desktop app on your machine. No sign-in, no data leaves localhost.",
    runtime: "remote",
    command: "",
    url: "http://127.0.0.1:3845/mcp",
    transport: "http",
    auth: "none",
    official: true,
    note: "Requires the Figma desktop app with Preferences → \"Enable Dev Mode MCP server\" turned on.",
    homepage: "https://developers.figma.com/docs/figma-mcp-server/local-server-installation/",
    category: "design",
    vendor: "Figma"
  },
  {
    id: "filesystem",
    name: "Filesystem",
    description: "Read/write files under allowed directories.",
    runtime: "process",
    command: "npx",
    args: [
      "-y",
      "@modelcontextprotocol/server-filesystem"
    ],
    requires: [
      "ALLOWED_DIR"
    ],
    official: true,
    homepage: "https://github.com/modelcontextprotocol/servers",
    category: "dev",
    vendor: "Model Context Protocol"
  },
  {
    id: "fetch",
    name: "Fetch",
    description: "Fetch a URL and return its content as Markdown.",
    runtime: "process",
    command: "uvx",
    args: [
      "mcp-server-fetch"
    ],
    official: true,
    note: "Python server: needs `uv`/`uvx` on PATH.",
    homepage: "https://github.com/modelcontextprotocol/servers/tree/main/src/fetch",
    category: "dev",
    vendor: "Model Context Protocol",
    evidence: "The reference fetch server is published to PyPI (mcp-server-fetch). There is no @modelcontextprotocol/server-fetch npm package."
  },
  {
    id: "postgres",
    name: "Postgres",
    description: "Read-only SQL access to a Postgres database.",
    runtime: "process",
    command: "npx",
    args: [
      "-y",
      "@modelcontextprotocol/server-postgres"
    ],
    requires: [
      "DATABASE_URL"
    ],
    official: true,
    note: "The reference Postgres server is marked \"no longer supported\" on npm; it still runs, but search the registry for a maintained alternative if you need one.",
    homepage: "https://github.com/modelcontextprotocol/servers",
    category: "data",
    vendor: "Model Context Protocol"
  },
  {
    id: "fly",
    name: "Fly.io",
    description: "Deploy and manage Fly.io apps: status, logs, secrets, machines, scaling, and releases.",
    runtime: "process",
    command: "flyctl",
    args: [
      "mcp",
      "server"
    ],
    requires: [
      "FLY_API_TOKEN"
    ],
    official: true,
    note: "Requires the Fly CLI (`flyctl`) on PATH.",
    homepage: "https://fly.io/docs/flyctl/mcp/",
    category: "cloud",
    vendor: "Fly.io"
  },
  {
    id: "nekko-vault",
    name: "Nekko Vault",
    description: "Your Nekko Notes vault as agent memory + RAG (list/search/read/create notes).",
    runtime: "process",
    command: "nekko-vault-mcp",
    requires: [
      "NEKKO_VAULT"
    ],
    official: true,
    nekkoLabs: true,
    homepage: "https://github.com/nekko-labs/nekko-notes",
    category: "nekko",
    vendor: "Nekko Labs"
  },
  {
    id: "floop",
    name: "Floop",
    description: "Nekko Labs Floop: a work tracker where people and AI agents file, claim and finish tasks. Browser sign-in.",
    runtime: "remote",
    command: "",
    url: "https://floop-nekko.fly.dev/api/mcp",
    transport: "http",
    auth: "oauth",
    official: true,
    nekkoLabs: true,
    homepage: "https://floop-nekko.fly.dev/docs",
    category: "nekko",
    vendor: "Nekko Labs",
    evidence: "Listed in the official MCP registry as com.nekkolabs/floop; the nekkolabs.com DNS record proves that namespace."
  },
  {
    id: "n8n",
    name: "n8n",
    description: "n8n's own MCP server, built into every n8n instance: run and inspect your workflows from an agent.",
    runtime: "remote",
    command: "",
    official: true,
    addable: false,
    note: "There is no fixed address: turn it on in your instance under Settings > Instance-level MCP, then add that instance URL as a custom remote server.",
    homepage: "https://docs.n8n.io/advanced-ai/accessing-n8n-mcp-server/",
    category: "productivity",
    vendor: "n8n",
    evidence: "n8n documents its instance-level server itself, so a search for n8n should point here rather than at a third-party wrapper."
  },
  {
    id: "hypergate",
    name: "Hypergate",
    description: "One gateway for every MCP server you connect: your agents reach all of them through one URL, with per-agent permissions and an audit trail.",
    runtime: "remote",
    command: "",
    url: "http://localhost:7777/mcp",
    transport: "http",
    official: true,
    nekkoLabs: true,
    addable: false,
    note: "Install Hypergate, then point any harness at its gateway. It is the thing other servers are added to, so it is not added to itself.",
    homepage: "https://hypergate.app",
    category: "nekko",
    vendor: "Nekko Labs",
    evidence: "Published by Nekko Labs under com.nekkolabs/hypergate."
  }
];

export function getMcpServer(id: string): McpServer | undefined {
  return mcpServers.find((server) => server.id === id);
}
