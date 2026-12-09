import { NextResponse } from 'next/server';
import { mcpServers, type McpServer } from '@/data/mcp-servers';
import { site } from '@/lib/site';

export const runtime = 'nodejs';
export const revalidate = 3600;

/**
 * Public MCP server catalog API: the same list as /mcp, as CORS-readable JSON.
 *
 * First consumer: Hypergate, which pulls this to fill its curated catalog (and
 * bundles a snapshot of it for offline use). The connection fields are
 * Hypergate's RegistryEntry shape, so a server added to src/data/mcp-servers.ts
 * appears in Hypergate without a Hypergate release.
 *
 * `schemaVersion` changes only when an existing field changes meaning or is
 * removed; adding a field or a server keeps it at 1. A consumer that sees a
 * version it does not know should keep its last good copy.
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
} as const;

export type PublicMcpServer = McpServer & {
  /** Absolute URL of this server's row on Vaizer's /mcp page. */
  page: string;
};

export async function GET() {
  const servers: PublicMcpServer[] = mcpServers.map((server) => ({
    ...server,
    page: `${site.url}/mcp#${server.id}`,
  }));

  return NextResponse.json(
    { source: 'vaizer', url: site.url, schemaVersion: 1, count: servers.length, servers },
    { headers: CORS_HEADERS },
  );
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
