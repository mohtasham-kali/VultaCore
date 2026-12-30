import { NextRequest, NextResponse } from 'next/server';

const BASE_URL = 'https://vultacore.techprogression.com';

const SERVER_INFO = {
  name: 'com.techprogression/vultacore',
  title: 'VultaCore',
  version: '1.0.0',
};

const TOOLS = [
  {
    name: 'vultacore_platform_info',
    description: 'Get VultaCore public platform overview, subscription tiers, and discovery links.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: 'vultacore_search_topics',
    description: 'Build a VultaCore forum search URL for developer or cybersecurity topics.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search keyword or question' },
        forum: { type: 'string', enum: ['dev', 'cyber'], description: 'Target forum section' },
      },
      required: ['query'],
      additionalProperties: false,
    },
  },
];

const RESOURCES = [
  {
    uri: `${BASE_URL}/llms.txt`,
    name: 'llms-txt',
    description: 'Agent-readable platform summary and navigation guide',
    mimeType: 'text/plain',
  },
  {
    uri: `${BASE_URL}/sitemap.xml`,
    name: 'sitemap',
    description: 'XML sitemap listing public pages',
    mimeType: 'application/xml',
  },
  {
    uri: `${BASE_URL}/health`,
    name: 'health',
    description: 'Platform service readiness endpoint',
    mimeType: 'application/json',
  },
];

export async function GET() {
  return NextResponse.json(
    {
      name: SERVER_INFO.name,
      title: SERVER_INFO.title,
      version: SERVER_INFO.version,
      protocol: 'model-context-protocol',
      protocolVersion: '2025-06-18',
      transport: { type: 'streamable-http', endpoint: `${BASE_URL}/api/mcp` },
      serverCardUrl: `${BASE_URL}/.well-known/mcp/server-card.json`,
      capabilities: {
        tools: { listChanged: false },
        resources: { subscribe: false, listChanged: false },
        prompts: { listChanged: false },
      },
      tools: TOOLS,
      resources: RESOURCES,
    },
    {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=300',
      },
    },
  );
}

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: {
    protocolVersion?: string;
    name?: string;
    arguments?: Record<string, unknown>;
  };
}

export async function POST(request: NextRequest) {
  let payload: JsonRpcRequest;
  try {
    payload = (await request.json()) as JsonRpcRequest;
  } catch {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } },
      { status: 400 },
    );
  }

  const id = payload?.id ?? null;
  const method = String(payload?.method || '');

  if (method === 'initialize') {
    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: payload?.params?.protocolVersion || '2025-06-18',
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions: 'Public read-only MCP endpoint for VultaCore platform discovery and search.',
      },
    });
  }

  if (method === 'notifications/initialized' || method === 'ping') {
    return NextResponse.json({ jsonrpc: '2.0', id, result: {} });
  }

  if (method === 'tools/list') {
    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      result: { tools: TOOLS },
    });
  }

  if (method === 'resources/list') {
    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      result: { resources: RESOURCES },
    });
  }

  if (method === 'prompts/list') {
    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      result: { prompts: [] },
    });
  }

  if (method === 'tools/call') {
    const toolName = String(payload?.params?.name || '');
    const args = payload?.params?.arguments || {};

    if (toolName === 'vultacore_platform_info') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                name: 'VultaCore',
                organization: 'TechProgression',
                url: BASE_URL,
                contact: 'support@techprogression.com',
                plans: ['Free ($0)', 'Standard ($29/mo)', 'Premium ($99/mo)', 'Enterprise (Custom)'],
                pages: {
                  about: `${BASE_URL}/about`,
                  pricing: `${BASE_URL}/pricing`,
                  contact: `${BASE_URL}/contact`,
                  terms: `${BASE_URL}/terms`,
                  privacy: `${BASE_URL}/privacy`,
                },
              }),
            },
          ],
        },
      });
    }

    if (toolName === 'vultacore_search_topics') {
      const q = String(args.query || '').trim();
      const forum = args.forum === 'cyber' ? 'cyber' : 'dev';
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                forum,
                query: q,
                searchUrl: `${BASE_URL}/forum/${forum}?q=${encodeURIComponent(q)}`,
              }),
            },
          ],
        },
      });
    }

    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Unknown tool: ${toolName}` },
    });
  }

  return NextResponse.json({
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  });
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id',
    },
  });
}
