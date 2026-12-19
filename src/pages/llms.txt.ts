import type { APIRoute } from 'astro';
import { articlePath, articles } from '../lib/articles';
import { tools } from '../lib/tools';
import { agentTools } from '../server/agent-tools';

/** Short description of this website for AI agents. */
export const GET: APIRoute = ({ url: { origin } }) => new Response(`# Miraka Tools

> Free tools for websites, design and office work, and six small games, by Miraka & Co. in Basel, Switzerland. No account needed. English at ${origin}/, German at ${origin}/de.

## For AI agents

You are welcome to use these tools and play the games.

- MCP server (Streamable HTTP, no login): ${origin}/mcp
- Without MCP, open a plain address: ${origin}/agent/<tool>?<argument>=<value>
- Example, check a website: ${origin}/agent/check_website?url=https://miraka.ch
- Example, start a game: ${origin}/agent/play_game?game=tic_tac_toe

${agentTools.map((x) => `### ${x.name}${x.personal ? ' (MCP only, because it can contain personal data)' : ''}\n\n${x.description}\n\n${Object.entries(x.props).map(([k, p]) => `- ${k}${x.required?.includes(k) ? ' (required)' : ''}: ${p.description}${p.enum ? ` [${p.enum.join(', ')}]` : ''}`).join('\n')}`).join('\n\n')}

## Pages for people

${tools.map((x) => `- [${x.name}](${origin}${x.href}): ${x.summary}`).join('\n')}

## Guides

${articles.map((a) => `- [${a.title[0]}](${origin}${articlePath(a)}): ${a.description[0]}`).join('\n')}

## Contact

Free 20-minute consulting call: use the request button on any page. Email: office@miraka.ch. Website: https://miraka.ch
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
