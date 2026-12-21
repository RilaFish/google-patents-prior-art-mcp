#!/usr/bin/env node
/**
 * Google Patents & Prior-Art Claims CLI + Stdio MCP Server.
 *
 * Zero-dependency Node.js ESM wrapper around the hosted Apify Actor:
 * https://apify.com/rilafish/google-patents-prior-art-mcp
 *
 * Usage:
 *   node bin/cli.mjs --help
 *   node bin/cli.mjs --mcp
 *   APIFY_TOKEN="YOUR_APIFY_TOKEN" node bin/cli.mjs --query "solid state battery electrolyte" --country US --status GRANT --max-items 5 --markdown
 *   APIFY_TOKEN="YOUR_APIFY_TOKEN" node bin/cli.mjs --patents "US11234567B2,US20220229400A1" --markdown
 */

import readline from 'node:readline';
import { pathToFileURL } from 'node:url';

export const SERVER_NAME = 'google-patents-prior-art-mcp';
export const SERVER_VERSION = '1.0.0';
export const DEFAULT_PROTOCOL_VERSION = '2024-11-05';
export const DEFAULT_ACTOR_ID = 'rilafish~google-patents-prior-art-mcp';
export const APIFY_BASE_URL = 'https://api.apify.com/v2';

export const TOOL_DEFINITIONS = [
    {
        name: 'search_google_patents',
        description:
            'Search global patents and prior art across US, EP, WO, CN, JP, KR, DE, and GB via Google Patents. Returns structured abstracts, independent and full claims, CPC classification codes, assignees, inventors, backward/forward citations, legal status, expiration dates, direct PDF links, and AI/RAG prior-art Markdown briefs.',
        inputSchema: {
            type: 'object',
            properties: {
                query: {
                    type: 'string',
                    description: 'Keywords, technical phrase, or Boolean search query (e.g. "solid state battery electrolyte").',
                },
                assignee: {
                    type: 'string',
                    description: 'Filter by patent assignee or company name (e.g. "NVIDIA", "Toyota").',
                },
                inventor: {
                    type: 'string',
                    description: 'Filter by inventor name.',
                },
                cpcCode: {
                    type: 'string',
                    description: 'Cooperative Patent Classification code prefix (e.g. "G06N", "H01M").',
                },
                country: {
                    type: 'string',
                    enum: ['ALL', 'US', 'EP', 'WO', 'CN', 'JP', 'KR', 'DE', 'GB'],
                    default: 'ALL',
                    description: 'Patent office / country filter.',
                },
                status: {
                    type: 'string',
                    enum: ['ALL', 'GRANT', 'APPLICATION'],
                    default: 'ALL',
                    description: 'Grant vs pre-grant application filter.',
                },
                afterDate: {
                    type: 'string',
                    description: 'Priority date lower bound (YYYY-MM-DD).',
                },
                beforeDate: {
                    type: 'string',
                    description: 'Priority date upper bound (YYYY-MM-DD).',
                },
                sortBy: {
                    type: 'string',
                    enum: ['relevance', 'new', 'old'],
                    default: 'relevance',
                    description: 'Search result ordering.',
                },
                includeFullClaims: {
                    type: 'boolean',
                    default: true,
                    description: 'Include complete normalized claimsText in addition to independentClaims.',
                },
                includeCitations: {
                    type: 'boolean',
                    default: true,
                    description: 'Include structured backwardCitations and forwardCitations arrays (top 15 each).',
                },
                maxItems: {
                    type: 'integer',
                    default: 10,
                    minimum: 1,
                    maximum: 500,
                    description: 'Maximum number of enriched patents to deliver.',
                },
                onlyNew: {
                    type: 'boolean',
                    default: false,
                    description: 'Skip patentNumbers already delivered in earlier runs using stateStoreName.',
                },
                stateStoreName: {
                    type: 'string',
                    default: 'SEEN_PATENTS',
                    description: 'Persistent Key-Value Store deduplication state identifier when onlyNew=true.',
                },
            },
        },
    },
    {
        name: 'lookup_patents_by_number',
        description:
            'Directly resolve and parse specific patents by publication number (e.g. ["US11234567B2", "EP3800547A1", "WO2019046583A1"]). Skips search and returns full abstract, independent and full claims, CPC codes, citations, legal status, expiration date, PDF URL, and prior-art Markdown brief.',
        inputSchema: {
            type: 'object',
            required: ['patentNumbers'],
            properties: {
                patentNumbers: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'List of patent publication numbers or Google Patents URLs.',
                },
                includeFullClaims: {
                    type: 'boolean',
                    default: true,
                    description: 'Include complete claimsText.',
                },
                includeCitations: {
                    type: 'boolean',
                    default: true,
                    description: 'Include structured backward and forward citations.',
                },
                maxItems: {
                    type: 'integer',
                    default: 20,
                    minimum: 1,
                    maximum: 500,
                    description: 'Maximum number of patents to return.',
                },
            },
        },
    },
];

export function printHelp() {
    console.log(`Google Patents & Prior-Art Claims MCP / CLI (${SERVER_VERSION})
Hosted Apify Actor: https://apify.com/rilafish/google-patents-prior-art-mcp

USAGE:
  google-patents-prior-art-mcp --mcp                    Start stdio MCP server (JSON-RPC 2.0)
  google-patents-prior-art-mcp [options]                Search & enrich global patents via Apify API

OPTIONS:
  --query <text>              Search keywords / Boolean query
  --patents <csv>             Direct patent publication numbers (skips search)
  --assignee <name>           Assignee / company filter (e.g. "NVIDIA")
  --inventor <name>           Inventor name filter
  --cpc <code>                CPC classification code filter (e.g. "G06N", "H01M")
  --country <code>            Office filter: ALL|US|EP|WO|CN|JP|KR|DE|GB (default: ALL)
  --status <status>           Status filter: ALL|GRANT|APPLICATION (default: ALL)
  --after <yyyy-mm-dd>        Priority date after (YYYY-MM-DD)
  --before <yyyy-mm-dd>       Priority date before (YYYY-MM-DD)
  --sort <order>              Sort order: relevance | new | old (default: relevance)
  --no-full-claims            Omit full claimsText (keeps independentClaims & claimsCount)
  --no-citations              Omit citation detail lists (keeps citedPatentsCount & citedByCount)
  --max-items <n>             Max patents to deliver (default: 10)
  --only-new                  Skip patents seen in earlier runs
  --state-store-name <name>   Deduplication state identifier (default: SEEN_PATENTS)
  --markdown                  Print priorArtBriefMarkdown summaries instead of raw JSON
  --help, -h                  Show this help

ENVIRONMENT:
  APIFY_TOKEN                 Required Apify API token (https://console.apify.com/settings/integrations)
  APIFY_ACTOR_ID              Optional override (default: ${DEFAULT_ACTOR_ID})
`);
}

function splitCsv(val) {
    return String(val || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
}

export function parseCliArgs(argv) {
    const opts = {
        mcp: false,
        help: false,
        markdown: false,
        input: {
            country: 'ALL',
            status: 'ALL',
            sortBy: 'relevance',
            includeFullClaims: true,
            includeCitations: true,
            maxItems: 10,
            onlyNew: false,
        },
    };

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        const next = () => {
            i += 1;
            return argv[i];
        };

        switch (arg) {
            case '--mcp':
                opts.mcp = true;
                break;
            case '--help':
            case '-h':
                opts.help = true;
                break;
            case '--markdown':
                opts.markdown = true;
                break;
            case '--query':
                opts.input.query = String(next() || '').trim();
                break;
            case '--patents':
                opts.input.patentNumbers = splitCsv(next());
                break;
            case '--assignee':
                opts.input.assignee = String(next() || '').trim();
                break;
            case '--inventor':
                opts.input.inventor = String(next() || '').trim();
                break;
            case '--cpc':
                opts.input.cpcCode = String(next() || '').trim().toUpperCase();
                break;
            case '--country':
                opts.input.country = String(next() || 'ALL').trim().toUpperCase();
                break;
            case '--status':
                opts.input.status = String(next() || 'ALL').trim().toUpperCase();
                break;
            case '--after':
                opts.input.afterDate = String(next() || '').trim();
                break;
            case '--before':
                opts.input.beforeDate = String(next() || '').trim();
                break;
            case '--sort': {
                const val = String(next() || 'relevance').toLowerCase();
                opts.input.sortBy = ['relevance', 'new', 'old'].includes(val) ? val : 'relevance';
                break;
            }
            case '--no-full-claims':
                opts.input.includeFullClaims = false;
                break;
            case '--no-citations':
                opts.input.includeCitations = false;
                break;
            case '--max-items':
                opts.input.maxItems = Math.max(1, Number(next()) || 10);
                break;
            case '--only-new':
                opts.input.onlyNew = true;
                break;
            case '--state-store-name':
            case '--state-key':
                opts.input.stateStoreName = next();
                break;
            default:
                break;
        }
    }

    return opts;
}

export async function runApifyActor(actorInput, options = {}) {
    const token = options.token ?? process.env.APIFY_TOKEN;
    const actorId = options.actorId ?? process.env.APIFY_ACTOR_ID ?? DEFAULT_ACTOR_ID;
    const fetchImpl = options.fetchImpl ?? globalThis.fetch;

    if (!token) {
        throw new Error(
            'Missing APIFY_TOKEN environment variable. Get your token at https://console.apify.com/settings/integrations',
        );
    }

    const endpoint = `${APIFY_BASE_URL}/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}&format=json&clean=true`;
    const response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(actorInput),
    });

    if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(`Apify API error (HTTP ${response.status}): ${body.slice(0, 300)}`);
    }

    return await response.json();
}

export async function handleJsonRpcMessage(message, options = {}) {
    const { id, method, params = {} } = message || {};

    if (method === 'initialize') {
        return {
            jsonrpc: '2.0',
            id,
            result: {
                protocolVersion: params.protocolVersion || DEFAULT_PROTOCOL_VERSION,
                capabilities: { tools: {} },
                serverInfo: {
                    name: SERVER_NAME,
                    version: SERVER_VERSION,
                },
            },
        };
    }

    if (method === 'notifications/initialized') {
        return null;
    }

    if (method === 'ping') {
        return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
        return {
            jsonrpc: '2.0',
            id,
            result: { tools: TOOL_DEFINITIONS },
        };
    }

    if (method === 'tools/call') {
        const toolName = params.name;
        const args = params.arguments || {};
        const invokeActor = options.runApifyActorImpl ?? runApifyActor;

        if (toolName !== 'search_google_patents' && toolName !== 'lookup_patents_by_number') {
            return {
                jsonrpc: '2.0',
                id,
                error: { code: -32601, message: `Unknown tool: ${toolName}` },
            };
        }

        try {
            const actorInput =
                toolName === 'lookup_patents_by_number'
                    ? {
                          patentNumbers: Array.isArray(args.patentNumbers) ? args.patentNumbers : [],
                          includeFullClaims: args.includeFullClaims !== false,
                          includeCitations: args.includeCitations !== false,
                          maxItems: args.maxItems || 20,
                      }
                    : {
                          ...args,
                      };

            const items = await invokeActor(actorInput, options);
            const list = Array.isArray(items) ? items : [];
            const markdownSummary = list
                .map((item) => item?.priorArtBriefMarkdown)
                .filter(Boolean)
                .join('\n\n---\n\n');

            return {
                jsonrpc: '2.0',
                id,
                result: {
                    content: [
                        {
                            type: 'text',
                            text: markdownSummary || JSON.stringify(list, null, 2),
                        },
                    ],
                    structuredContent: {
                        count: list.length,
                        patents: list,
                    },
                },
            };
        } catch (err) {
            return {
                jsonrpc: '2.0',
                id,
                result: {
                    isError: true,
                    content: [{ type: 'text', text: `Error: ${err.message}` }],
                },
            };
        }
    }

    return {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
    };
}

function startStdioMcpServer() {
    const rl = readline.createInterface({
        input: process.stdin,
        terminal: false,
    });

    rl.on('line', async (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        let msg;
        try {
            msg = JSON.parse(trimmed);
        } catch {
            process.stdout.write(
                `${JSON.stringify({
                    jsonrpc: '2.0',
                    id: null,
                    error: { code: -32700, message: 'Parse error' },
                })}\n`,
            );
            return;
        }

        const response = await handleJsonRpcMessage(msg);
        if (response) {
            process.stdout.write(`${JSON.stringify(response)}\n`);
        }
    });
}

async function main() {
    const opts = parseCliArgs(process.argv.slice(2));
    if (opts.help) {
        printHelp();
        return;
    }
    if (opts.mcp) {
        startStdioMcpServer();
        return;
    }

    const items = await runApifyActor(opts.input);
    if (opts.markdown && Array.isArray(items)) {
        for (const item of items) {
            if (item?.priorArtBriefMarkdown) {
                console.log(item.priorArtBriefMarkdown);
                console.log('\n---\n');
            }
        }
    } else {
        console.log(JSON.stringify(items, null, 2));
    }
}

const isDirectRun =
    Boolean(process.argv[1]) &&
    import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
    main().catch((err) => {
        console.error(err.message);
        process.exit(1);
    });
}
