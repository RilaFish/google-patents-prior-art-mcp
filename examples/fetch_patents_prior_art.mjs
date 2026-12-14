/**
 * Minimal zero-dependency Node.js example querying Google Patents & Prior-Art Claims MCP via Apify API.
 *
 * Usage:
 *   APIFY_TOKEN="YOUR_APIFY_TOKEN" node examples/fetch_patents_prior_art.mjs
 */

import { runApifyActor } from '../bin/cli.mjs';

const items = await runApifyActor({
    query: 'solid state battery electrolyte',
    country: 'US',
    status: 'GRANT',
    includeFullClaims: true,
    includeCitations: true,
    maxItems: 5,
});

for (const patent of items) {
    console.log(patent.priorArtBriefMarkdown || `${patent.patentNumber}: ${patent.title}`);
    console.log('\n---\n');
}
