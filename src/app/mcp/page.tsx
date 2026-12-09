import type { Metadata } from 'next';
import { mcpServers } from '@/data/mcp-servers';
import { McpCatalog } from '@/components/mcp/McpCatalog';
import { Reveal } from '@/components/motion';
import { JsonLd } from '@/components/JsonLd';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'MCP servers',
  description:
    'Every MCP server we have checked, with the exact way to connect it: the vendor’s own hosted endpoint or the command to run it locally, and what backs each “official” label.',
  alternates: { canonical: '/mcp' },
};

export default function McpPage() {
  const official = mcpServers.filter((server) => server.official).length;

  // The list as an ItemList, so an answer engine can enumerate the servers
  // rather than scraping client-rendered cards.
  const catalogSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Vaizer MCP server catalog',
    description: 'MCP servers with their connection details, checked against each vendor’s own docs.',
    url: `${site.url}/mcp`,
    numberOfItems: mcpServers.length,
    itemListElement: mcpServers.map((server, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${site.url}/mcp#${server.id}`,
      name: server.name,
      description: server.description,
    })),
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <JsonLd data={catalogSchema} />
      <Reveal as="header" load className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">MCP servers</h1>
        <p className="mt-3 text-lg text-muted">
          The MCP servers we have checked, and exactly how to connect each one. When a vendor runs
          its own server, that is the one listed, and <span className="text-fg">Official</span>
          {' '}means the vendor&apos;s own docs name it, not just that someone published it.
        </p>
        <p className="mt-3 text-sm text-muted">
          {mcpServers.length} servers, {official} from their own vendors.{' '}
          <a href="https://hypergate.app" className="text-accent hover:underline">
            Hypergate
          </a>{' '}
          adds any of them in one click, and reads this list from{' '}
          <a href="/api/mcp-servers" className="font-mono text-accent hover:underline">
            /api/mcp-servers
          </a>
          .
        </p>
      </Reveal>

      <div className="mt-10">
        <McpCatalog servers={mcpServers} />
      </div>
    </div>
  );
}
