import type { APIRoute } from 'astro';
import { agentLimit } from '../server/guard';
import { handleMcp } from '../server/mcp';

/** Address for AI agents. People who open it in a browser see the explanation instead. */
export const ALL: APIRoute = ({ request, url, redirect }) =>
  request.method === 'GET' && request.headers.get('accept')?.includes('text/html') ? redirect('/agents', 302) : handleMcp(request, url.origin, agentLimit(request));
