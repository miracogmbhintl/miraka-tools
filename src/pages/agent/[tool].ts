import type { APIRoute } from 'astro';
import { agentTools, callTool } from '../../server/agent-tools';
import { agentLimit } from '../../server/guard';

/** The same tools as plain web addresses, for agents that can only open links: /agent/play_game?game=snake */
export const GET: APIRoute = async ({ params, request, url }) => {
  const answer = (text: string, status = 200) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' } });
  const tool = agentTools.find((x) => x.name === params.tool);
  if (!tool) return answer(`Unknown tool. Available: ${agentTools.filter((x) => !x.personal).map((x) => x.name).join(', ')}. Details: ${url.origin}/llms.txt`, 404);
  if (tool.personal) return answer(`${tool.name} can contain personal data, which does not belong in a web address. Use ${url.origin}/mcp or the page ${url.origin}.`, 403);
  if (!(await agentLimit(request)(tool.name))) return answer('Too many calls in a short time. Wait a minute and try again.', 429);
  const { text, isError } = await callTool(tool, Object.fromEntries(url.searchParams), url.origin);
  return answer(text, isError ? 400 : 200);
};
