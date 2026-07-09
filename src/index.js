#!/usr/bin/env node
// fallsignature-mcp · MCP stdio server wrapping fallsignature-sdk · MIT · AI-Native Solutions
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const server = new Server({ name: 'fallsignature-mcp', version: '1.0.0' }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'fallsignature_sha256hex',
    description: 'sha256hex · from fallsignature-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { sha256hex } = await import('@ai-native-solutions/fallsignature-sdk');
      return typeof sha256hex === 'function' ? await sha256hex(args) : { error: 'sha256hex not callable' };
    }
  },
  {
    name: 'fallsignature_check_ed25519',
    description: 'checkEd25519 · from fallsignature-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { checkEd25519 } = await import('@ai-native-solutions/fallsignature-sdk');
      return typeof checkEd25519 === 'function' ? await checkEd25519(args) : { error: 'checkEd25519 not callable' };
    }
  },
  {
    name: 'fallsignature_open_d_b',
    description: 'openDB · from fallsignature-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { openDB } = await import('@ai-native-solutions/fallsignature-sdk');
      return typeof openDB === 'function' ? await openDB(args) : { error: 'openDB not callable' };
    }
  },
  {
    name: 'fallsignature_idb_put',
    description: 'idbPut · from fallsignature-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { idbPut } = await import('@ai-native-solutions/fallsignature-sdk');
      return typeof idbPut === 'function' ? await idbPut(args) : { error: 'idbPut not callable' };
    }
  },
  {
    name: 'fallsignature_idb_get',
    description: 'idbGet · from fallsignature-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { idbGet } = await import('@ai-native-solutions/fallsignature-sdk');
      return typeof idbGet === 'function' ? await idbGet(args) : { error: 'idbGet not callable' };
    }
  },
  {
    name: 'fallsignature_idb_del',
    description: 'idbDel · from fallsignature-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { idbDel } = await import('@ai-native-solutions/fallsignature-sdk');
      return typeof idbDel === 'function' ? await idbDel(args) : { error: 'idbDel not callable' };
    }
  }
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOLS.map(({ handler, ...rest }) => rest)
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const t = TOOLS.find(x => x.name === req.params.name);
  if (!t) throw new Error('unknown tool: ' + req.params.name);
  const result = await t.handler(req.params.arguments || {});
  return { content: [{ type: 'text', text: JSON.stringify(result) }] };
});

await server.connect(new StdioServerTransport());
console.error('fallsignature-mcp v1.0.0 · stdio ready');
