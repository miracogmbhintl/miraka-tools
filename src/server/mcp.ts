/**
 * Model Context Protocol over HTTP, without sessions. Speaks the current revision (2026-07-28) and the earlier ones
 * that start with "initialize", because many assistants still use those.
 */
import { agentTools, callTool, schemaOf } from './agent-tools';

const MODERN = '2026-07-28';
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26'];
const META = 'io.modelcontextprotocol/';
const INFO = { name: 'miraka-tools', title: 'Miraka Tools', version: '1.0.0', websiteUrl: 'https://tools.miraka.ch/agents' };
const INSTRUCTIONS = 'Free tools by Miraka & Co. in Basel for websites, design and office work, plus four games you can play turn by turn. No account needed, nothing is stored.';
const CACHE = { ttlMs: 3_600_000, cacheScope: 'public' };
const HOSTS = ['claude.ai', 'claude.com', 'chatgpt.com'];

const reply = (body: object, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const decode = (v: string | null) => {
  const m = /^=\?base64\?(.*)\?=$/.exec(v ?? '');
  if (!m) return v;
  try { return new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))); } catch { return null; }
};

export const allowedOrigin = (origin: string | null, here: string) => {
  if (!origin || origin === here) return true;
  try { const u = new URL(origin); return u.protocol === 'https:' && HOSTS.includes(u.hostname); } catch { return false; }
};

/** `limit` answers whether this visitor may make one more call to the given tool. */
export async function handleMcp(request: Request, origin: string, limit: (tool: string) => Promise<boolean>): Promise<Response> {
  if (!allowedOrigin(request.headers.get('origin'), origin)) return reply({ jsonrpc: '2.0', error: { code: -32600, message: 'Requests from this website are not allowed.' } }, 403);
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const raw = await request.text();
  if (raw.length > 64_000) return reply({ jsonrpc: '2.0', error: { code: -32600, message: 'The request is too large.' } }, 413);
  let msg: any;
  try { msg = JSON.parse(raw); } catch { return reply({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Invalid JSON.' } }, 400); }
  const id = msg?.id;
  const error = (code: number, message: string, status = 200, data?: object) => reply({ jsonrpc: '2.0', id: id ?? null, error: { code, message, ...(data && { data }) } }, status);
  if (!msg || typeof msg !== 'object' || Array.isArray(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return error(-32600, 'Send one JSON-RPC 2.0 request.', 400);
  if (id === undefined) return new Response(null, { status: 202 });
  if (typeof id !== 'string' && typeof id !== 'number') return error(-32600, 'The id must be a string or a number.', 400);

  const params = msg.params && typeof msg.params === 'object' && !Array.isArray(msg.params) ? msg.params : {};
  const header = request.headers.get('mcp-protocol-version'), wanted = params._meta?.[`${META}protocolVersion`];
  const modern = wanted !== undefined || header === MODERN;
  const supported = { supported: [MODERN, ...LEGACY], requested: String(wanted ?? header).slice(0, 40) };
  if (modern) {
    if (header !== wanted) return error(-32020, 'Header mismatch: MCP-Protocol-Version must be present and equal to the version in _meta.', 400);
    if (wanted !== MODERN) return error(-32022, 'Unsupported protocol version', 400, supported);
    if (request.headers.get('mcp-method') !== msg.method) return error(-32020, 'Header mismatch: Mcp-Method must be present and equal to the method.', 400);
    if (msg.method === 'tools/call' && decode(request.headers.get('mcp-name')) !== params.name) return error(-32020, 'Header mismatch: Mcp-Name must be present and equal to the tool name.', 400);
  } else if (header && msg.method !== 'initialize' && !LEGACY.includes(header)) return error(-32022, 'Unsupported protocol version', 400, supported);

  const result = (r: object) => reply({ jsonrpc: '2.0', id, result: modern ? { resultType: 'complete', ...r, _meta: { [`${META}serverInfo`]: INFO } } : r });
  switch (msg.method) {
    case 'server/discover': if (modern) return result({ supportedVersions: [MODERN, ...LEGACY], capabilities: { tools: {} }, instructions: INSTRUCTIONS, ...CACHE }); break;
    case 'initialize': if (!modern) return result({ protocolVersion: LEGACY.includes(params.protocolVersion) ? params.protocolVersion : LEGACY[0], capabilities: { tools: {} }, serverInfo: INFO, instructions: INSTRUCTIONS }); break;
    case 'ping': if (!modern) return result({}); break;
    case 'tools/list': return result({
      tools: agentTools.map((x) => ({ name: x.name, title: x.title, description: x.description, inputSchema: schemaOf(x), annotations: { readOnlyHint: true, openWorldHint: !!x.outside } })),
      ...(modern && CACHE),
    });
    case 'tools/call': {
      const tool = agentTools.find((x) => x.name === params.name);
      if (!tool) return error(-32602, `Unknown tool: ${String(params.name).slice(0, 80)}`);
      const { text, isError } = (await limit(tool.name)) ? await callTool(tool, params.arguments, origin) : { text: 'Too many calls in a short time. Wait a minute and try again.', isError: true };
      return result({ content: [{ type: 'text', text }], isError });
    }
  }
  return error(-32601, 'Method not found', modern ? 404 : 200);
}
