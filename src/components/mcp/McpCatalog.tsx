'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  mcpCategoryLabels,
  type McpCategory,
  type McpConnection,
  type McpConnectionFields,
  type McpServer,
} from '@/data/mcp-servers';
import { InstallCommand } from '../InstallCommand';
import { ExternalLinkIcon, SearchIcon } from '../icons';

/** The connections a server offers: its own list, or the one its top-level fields describe. */
export function connectionsOf(server: McpServer): McpConnection[] {
  if (server.connections?.length) return server.connections;
  return [{ ...server, id: 'default', label: '' }];
}

/** The one line a person would paste: a URL for a hosted server, a command for a local one. */
export function connectLine(c: McpConnectionFields): string | null {
  if (c.runtime === 'remote') return c.url ?? null;
  if (c.runtime === 'docker') {
    if (!c.image) return null;
    const env = (c.requires ?? []).map((key) => `-e ${key}`).join(' ');
    return ['docker run -i --rm', env, c.image, ...(c.args ?? [])].filter(Boolean).join(' ');
  }
  return [c.command, ...(c.args ?? [])].filter(Boolean).join(' ') || null;
}

/** Notes are plain text with `code` in backticks, the way Hypergate shows them too. */
function NoteText({ text }: { text: string }) {
  return (
    <>
      {text.split('`').map((part, i) =>
        i % 2 ? (
          <code key={i} className="rounded bg-surface-2 px-1 font-mono text-[0.92em] text-fg/90">
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function howLabel(c: McpConnectionFields): string {
  if (c.runtime === 'remote') {
    if (c.auth === 'oauth') return 'Hosted · browser sign-in';
    if (c.auth === 'token') return 'Hosted · API token';
    return 'Hosted · no sign-in';
  }
  if (c.runtime === 'docker') return 'Local · Docker';
  return 'Local';
}

function matches(server: McpServer, q: string): boolean {
  return [server.name, server.vendor, server.description, server.id, mcpCategoryLabels[server.category]]
    .join(' ')
    .toLowerCase()
    .includes(q);
}

export function McpCatalog({ servers }: { servers: McpServer[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<McpCategory | 'all'>('all');

  // ?q= and ?cat= make a filtered view shareable; #id links to one server.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const cat = params.get('cat');
    if (q) setQuery(q);
    if (cat && cat in mcpCategoryLabels) setCategory(cat as McpCategory);
  }, []);
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category !== 'all') params.set('cat', category);
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  }, [query, category]);

  const used = useMemo(
    () => (Object.keys(mcpCategoryLabels) as McpCategory[]).filter((c) => servers.some((s) => s.category === c)),
    [servers],
  );
  const q = query.trim().toLowerCase();
  const shown = servers.filter((s) => (category === 'all' || s.category === category) && (!q || matches(s, q)));

  return (
    <div>
      <div className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 focus-within:border-accent">
        <SearchIcon className="h-5 w-5 shrink-0 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by service, vendor or what it does…"
          aria-label="Search MCP servers"
          className="w-full bg-transparent py-3 text-sm text-fg outline-none placeholder:text-muted"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {(['all', ...used] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              category === c ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-muted hover:text-fg'
            }`}
          >
            {c === 'all' ? 'All' : mcpCategoryLabels[c]}
          </button>
        ))}
      </div>

      <p className="mt-4 px-1 text-xs text-muted" aria-live="polite">
        {shown.length === servers.length ? `${servers.length} servers` : `${shown.length} of ${servers.length} servers`}
      </p>

      {shown.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
          Nothing here matches “{query}”. Search the{' '}
          <a
            href={`https://registry.modelcontextprotocol.io/v0/servers?search=${encodeURIComponent(query.trim())}`}
            className="text-accent hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            official MCP registry
          </a>{' '}
          instead, and check who published what you find.
        </p>
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          {shown.map((server) => (
            <li key={server.id} id={server.id} className="min-w-0 scroll-mt-24">
              <McpServerCard server={server} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function McpServerCard({ server }: { server: McpServer }) {
  const connections = connectionsOf(server);
  return (
    <article className="flex h-full min-w-0 flex-col rounded-2xl border border-border bg-surface p-5 target:border-accent">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {server.official && (
          <span className="rounded-full bg-accent/12 px-2.5 py-0.5 font-medium text-accent">✓ Official</span>
        )}
        {server.official === false && (
          <span className="rounded-full bg-surface-2 px-2.5 py-0.5 font-medium text-muted">Community</span>
        )}
        {server.nekkoLabs && (
          <span className="rounded-full bg-surface-2 px-2.5 py-0.5 font-medium text-fg">Nekko Labs</span>
        )}
        {!(server.nekkoLabs && server.category === 'nekko') && (
          <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-muted">{mcpCategoryLabels[server.category]}</span>
        )}
        {server.recommended && (
          <span className="ml-auto text-accent" title="In Hypergate's recommended starting set" aria-label="Recommended">
            ★
          </span>
        )}
      </div>

      <h2 className="mt-3 text-lg font-semibold tracking-tight">
        <a href={`#${server.id}`} className="hover:text-accent">
          {server.name}
        </a>
      </h2>
      <p className="text-xs text-muted">by {server.vendor}</p>
      <p className="mt-2 text-sm text-muted">{server.description}</p>

      <div className="mt-4 space-y-3">
        {server.addable === false ? (
          server.note && <p className="text-sm text-fg/90"><NoteText text={server.note} /></p>
        ) : (
          connections.map((c) => {
            const line = connectLine(c);
            return (
              <div key={c.id}>
                {line ? (
                  <InstallCommand command={line} label={[c.label, howLabel(c)].filter(Boolean).join(' · ')} />
                ) : (
                  <p className="text-xs font-medium text-muted">{[c.label, howLabel(c)].filter(Boolean).join(' · ')}</p>
                )}
                {c.requires?.length ? (
                  <p className="mt-1.5 text-xs text-muted">
                    Needs{' '}
                    {c.requires.map((key, i) => (
                      <span key={key}>
                        {i > 0 && ', '}
                        <code className="font-mono text-fg/90">{key}</code>
                      </span>
                    ))}
                  </p>
                ) : null}
                {c.note && <p className="mt-1.5 text-xs text-muted"><NoteText text={c.note} /></p>}
              </div>
            );
          })
        )}
      </div>

      {server.evidence && (
        <details className="mt-4 text-xs text-muted">
          <summary className="cursor-pointer select-none font-medium text-fg/80 hover:text-fg">
            {server.official ? 'Why it’s marked official' : 'Notes on this listing'}
          </summary>
          <p className="mt-2 leading-relaxed">{server.evidence}</p>
        </details>
      )}

      {server.homepage && (
        <a
          href={server.homepage}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-accent hover:underline"
        >
          Docs <ExternalLinkIcon className="h-3.5 w-3.5" />
        </a>
      )}
    </article>
  );
}
