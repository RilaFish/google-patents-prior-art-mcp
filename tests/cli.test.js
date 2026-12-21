import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    TOOL_DEFINITIONS,
    handleJsonRpcMessage,
    parseCliArgs,
    runApifyActor,
} from '../bin/cli.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('parseCliArgs parses search filters, direct patents, and flags cleanly', () => {
    const parsed = parseCliArgs([
        '--query',
        'solid state battery',
        '--assignee',
        'Toyota',
        '--cpc',
        'h01m',
        '--country',
        'us',
        '--status',
        'grant',
        '--after',
        '2020-01-01',
        '--before',
        '2026-01-01',
        '--sort',
        'new',
        '--no-full-claims',
        '--no-citations',
        '--max-items',
        '8',
        '--only-new',
        '--state-store-name',
        'battery-watch',
        '--markdown',
    ]);

    assert.equal(parsed.markdown, true);
    assert.equal(parsed.input.query, 'solid state battery');
    assert.equal(parsed.input.assignee, 'Toyota');
    assert.equal(parsed.input.cpcCode, 'H01M');
    assert.equal(parsed.input.country, 'US');
    assert.equal(parsed.input.status, 'GRANT');
    assert.equal(parsed.input.afterDate, '2020-01-01');
    assert.equal(parsed.input.beforeDate, '2026-01-01');
    assert.equal(parsed.input.sortBy, 'new');
    assert.equal(parsed.input.includeFullClaims, false);
    assert.equal(parsed.input.includeCitations, false);
    assert.equal(parsed.input.maxItems, 8);
    assert.equal(parsed.input.onlyNew, true);
    assert.equal(parsed.input.stateStoreName, 'battery-watch');

    const legacyParsed = parseCliArgs(['--state-key', 'legacy-watch']);
    assert.equal(legacyParsed.input.stateStoreName, 'legacy-watch');
});

test('MCP initialize and tools/list expose both patent tools cleanly', async () => {
    const initResp = await handleJsonRpcMessage({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: { protocolVersion: '2024-11-05' },
    });
    assert.equal(initResp.result.serverInfo.name, 'google-patents-prior-art-mcp');

    const listResp = await handleJsonRpcMessage({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/list',
    });
    assert.equal(listResp.result.tools.length, TOOL_DEFINITIONS.length);
    assert.deepEqual(
        listResp.result.tools.map((t) => t.name),
        ['search_google_patents', 'lookup_patents_by_number'],
    );
});

test('MCP tools/call invokes search_google_patents and lookup_patents_by_number with structuredContent', async () => {
    const captured = [];
    const mockRun = async (input) => {
        captured.push(input);
        return [
            {
                patentNumber: 'US11234567B2',
                title: 'Sample Patent',
                priorArtBriefMarkdown: '### US11234567B2: Sample Patent',
            },
        ];
    };

    const searchResp = await handleJsonRpcMessage(
        {
            jsonrpc: '2.0',
            id: 3,
            method: 'tools/call',
            params: {
                name: 'search_google_patents',
                arguments: { query: 'transformer', country: 'US', maxItems: 3 },
            },
        },
        { runApifyActorImpl: mockRun },
    );
    assert.equal(searchResp.result.structuredContent.count, 1);
    assert.ok(searchResp.result.content[0].text.includes('US11234567B2'));
    assert.equal(captured[0].query, 'transformer');

    const lookupResp = await handleJsonRpcMessage(
        {
            jsonrpc: '2.0',
            id: 4,
            method: 'tools/call',
            params: {
                name: 'lookup_patents_by_number',
                arguments: { patentNumbers: ['US11234567B2'] },
            },
        },
        { runApifyActorImpl: mockRun },
    );
    assert.equal(lookupResp.result.structuredContent.count, 1);
    assert.deepEqual(captured[1].patentNumbers, ['US11234567B2']);
});

test('runApifyActor requires APIFY_TOKEN and surfaces HTTP errors clearly', async () => {
    await assert.rejects(
        () => runApifyActor({ query: 'test' }, { token: '' }),
        /Missing APIFY_TOKEN/,
    );

    await assert.rejects(
        () =>
            runApifyActor(
                { query: 'test' },
                {
                    token: 'demo-token',
                    fetchImpl: async () => ({
                        ok: false,
                        status: 401,
                        text: async () => 'Unauthorized',
                    }),
                },
            ),
        /HTTP 401/,
    );
});

test('server.json satisfies Official MCP Registry remotes-only and <=100-char description constraints', () => {
    const serverJsonPath = path.resolve(__dirname, '..', 'server.json');
    const serverJson = JSON.parse(fs.readFileSync(serverJsonPath, 'utf8'));
    assert.equal(serverJson.name, 'io.github.RilaFish/google-patents-prior-art-mcp');
    assert.ok(serverJson.description.length <= 100, `description length ${serverJson.description.length} > 100`);
    assert.equal(serverJson.packages, undefined);
    assert.equal(serverJson.remotes.length, 1);
    assert.equal(serverJson.remotes[0].type, 'streamable-http');
});
