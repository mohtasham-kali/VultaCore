import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  const cardPath = path.join(process.cwd(), 'public', '.well-known', 'mcp', 'server-card.json');
  const raw = fs.existsSync(cardPath)
    ? fs.readFileSync(cardPath, 'utf8')
    : JSON.stringify({
        $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
        name: 'com.techprogression/vultacore',
        title: 'VultaCore',
        version: '1.0.0',
        description: 'Developer and cybersecurity platform with AI bots, forums, analytics, and tools.',
        url: 'https://vultacore.techprogression.com',
        endpoint: 'https://vultacore.techprogression.com/api/mcp',
        remotes: [{ type: 'streamable-http', url: 'https://vultacore.techprogression.com/api/mcp' }],
        capabilities: { tools: { listChanged: false }, resources: { subscribe: false, listChanged: false } },
      });

  return new NextResponse(raw, {
    status: 200,
    headers: {
      'Content-Type': 'application/mcp-server-card+json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
