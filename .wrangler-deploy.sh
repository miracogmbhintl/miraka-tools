#!/bin/bash
# Builds and publishes Miraka Tools. Needs CLOUDFLARE_API_TOKEN in the environment or in .env.
# The OpenAI key is set once, separately: npx wrangler secret put OPENAI_API_KEY
set -euo pipefail
if [ -f .env ]; then set -a; . ./.env; set +a; fi
: "${CLOUDFLARE_API_TOKEN:?CLOUDFLARE_API_TOKEN is missing}"
npm run check
npm run build
npx wrangler deploy
