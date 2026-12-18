/** Offers the tools to an AI agent that works inside the browser (WebMCP, document.modelContext). Browsers without it skip this. */
import { baseUrl } from './base-url';

interface ModelContext { registerTool(tool: object): Promise<unknown> | void }
const call = async (method: string, params: object) => {
  const res = await fetch(`${baseUrl}/mcp`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  const data = (await res.json()) as any;
  if (data.error) throw new Error(data.error.message);
  return data.result;
};

export async function offerTools(context: ModelContext) {
  const { tools } = await call('tools/list', {});
  for (const { name, description, inputSchema, annotations } of tools) {
    await context.registerTool({
      name, description, inputSchema, annotations: { readOnlyHint: true, untrustedContentHint: !!annotations.openWorldHint },
      execute: async (args: object) => (await call('tools/call', { name, arguments: args })).content[0].text,
    });
  }
}
