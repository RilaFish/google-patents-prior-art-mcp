# Google Patents & Prior-Art Claims MCP

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Actor](https://img.shields.io/badge/Apify-rilafish%2Fgoogle--patents--prior--art--mcp-purple)](https://apify.com/rilafish/google-patents-prior-art-mcp)
[![Glama MCP Server](https://glama.ai/mcp/servers/RilaFish/google-patents-prior-art-mcp/badges/score.svg)](https://glama.ai/mcp/servers/RilaFish/google-patents-prior-art-mcp)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-rilafish-google-patents-prior-art-mcp-911a77ae/badge.svg)](https://www.tensorblock.co/mcp/servers/github-rilafish-google-patents-prior-art-mcp-911a77ae)


Zero-dependency Node.js CLI and stdio **Model Context Protocol (MCP)** server wrapping the hosted Apify Actor [`rilafish/google-patents-prior-art-mcp`](https://apify.com/rilafish/google-patents-prior-art-mcp).

Search, extract, and enrich global patents and prior art across **USPTO (US)**, **EPO (EP)**, **WIPO/PCT (WO)**, **CNIPA (CN)**, **JPO (JP)**, **KIPO (KR)**, **DPMA (DE)**, and **UKIPO (GB)** via **Google Patents** — returning full abstracts, **independent & full claims**, CPC classification codes, assignees, inventors, backward/forward citations (with `examinerCited` flags), legal status, expiration dates, direct PDF links, and AI/RAG Markdown prior-art briefs.

![Google Patents and Prior-Art Claims MCP Preview](https://rilafish.github.io/assets/previews/google-patents-prior-art-mcp-preview.png)

## Quick Start

### 1. Hosted Apify MCP (Recommended — Zero Local Install)

Add to Claude Desktop, Cursor, Claude Code, or Windsurf (see [`mcp-config.example.json`](./mcp-config.example.json)):

```json
{
  "mcpServers": {
    "google-patents-prior-art": {
      "url": "https://mcp.apify.com/?actors=rilafish/google-patents-prior-art-mcp",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

### 2. Local Stdio MCP Server (Zero Clone via `npx`)

```json
{
  "mcpServers": {
    "google-patents-prior-art-stdio": {
      "command": "npx",
      "args": ["-y", "github:RilaFish/google-patents-prior-art-mcp", "--mcp"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

Or run via Docker:

```bash
docker build -t google-patents-prior-art-mcp .
docker run -i --rm -e APIFY_TOKEN="YOUR_APIFY_TOKEN" google-patents-prior-art-mcp
```

### 3. CLI Usage (Zero Clone via `npx`)

```bash
# Search granted US patents & print AI-ready Markdown prior-art briefs
APIFY_TOKEN="YOUR_APIFY_TOKEN" npx -y github:RilaFish/google-patents-prior-art-mcp --query "solid state battery electrolyte" --country US --status GRANT --max-items 5 --markdown

# Track competitor filings by assignee & CPC classification sorted newest first
APIFY_TOKEN="YOUR_APIFY_TOKEN" npx -y github:RilaFish/google-patents-prior-art-mcp --query "transformer attention" --assignee "NVIDIA" --cpc G06N --sort new --max-items 10 --markdown

# Direct patent number lookup (skips search)
APIFY_TOKEN="YOUR_APIFY_TOKEN" npx -y github:RilaFish/google-patents-prior-art-mcp --patents "US11234567B2,US20220229400A1" --markdown
```

See [`examples/fetch_patents_prior_art.mjs`](./examples/fetch_patents_prior_art.mjs) for a programmatic Node.js example.

## Available MCP Tools

| Tool | Description |
| --- | --- |
| `search_google_patents` | Search global patents by keywords/Boolean query, assignee, inventor, CPC code, jurisdiction (`US`, `EP`, `WO`, `CN`, `JP`, `KR`, `DE`, `GB`, `ALL`), legal status (`GRANT`, `APPLICATION`), and priority date range. Returns abstracts, independent & full claims, CPC codes, citations, legal status, expiration dates, PDFs, and Markdown RAG briefs. |
| `lookup_patents_by_number` | Directly resolve and enrich exact patent publication numbers (`US11234567B2`, `EP3800547A1`, `WO2019046583A1`) with full abstracts, independent & full claims, CPC codes, backward/forward citations, legal status, expiration dates, direct PDF links, and Markdown RAG briefs. |

## Transparent Pay-Per-Event Pricing

- **$0.005 / delivered patent** (**$5.00 / 1,000** enriched patents with independent & full claims, CPC codes, and citations).
- **$0.00** on zero results, duplicate patent numbers within a run, or already-seen patents skipped via `onlyNew: true`.

## Testing

```bash
npm test
```

## Try Online on Glama

View this server on the [Glama MCP Directory](https://glama.ai/mcp/servers/RilaFish/google-patents-prior-art-mcp) where you can:

- browse the server's tools and check its quality score
- test the server online using [MCP Inspector](https://glama.ai/mcp/inspector)

## Related B2B & Research MCP Servers

Explore the full 7-tool RilaFish MCP suite and interactive 1-click config generator at **[rilafish.github.io](https://rilafish.github.io/)**:

| Product | Pricing | Apify Store | GitHub MCP Repo | Hosted MCP |
| --- | --- | --- | --- | --- |
| **US Federal Contracts & Grants MCP (SAM.gov + Grants.gov)** | `$2.50 / 1K opportunities` | [Apify Store](https://apify.com/rilafish/us-federal-contracts-grants-mcp) | [GitHub](https://github.com/RilaFish/us-federal-contracts-grants-mcp) | `https://mcp.apify.com/?actors=rilafish/us-federal-contracts-grants-mcp` |
| **Apple Podcasts Leads & Host Emails MCP** | `$4.00 / 1K verified leads` | [Apify Store](https://apify.com/rilafish/apple-podcasts-leads-mcp) | [GitHub](https://github.com/RilaFish/apple-podcasts-leads-mcp) | `https://mcp.apify.com/?actors=rilafish/apple-podcasts-leads-mcp` |
| **UK Companies House KYB, Directors & Beneficial Owners MCP** | `$3.00 / 1K enriched companies` | [Apify Store](https://apify.com/rilafish/uk-companies-house-leads-mcp) | [GitHub](https://github.com/RilaFish/uk-companies-house-leads-mcp) | `https://mcp.apify.com/?actors=rilafish/uk-companies-house-leads-mcp` |
| **Shopify App Store Scraper — Pricing, Emails & Reviews MCP** | `$3.50 / 1K records` | [Apify Store](https://apify.com/rilafish/shopify-app-store-leads-mcp) | [GitHub](https://github.com/RilaFish/shopify-app-store-leads-mcp) | `https://mcp.apify.com/?actors=rilafish/shopify-app-store-leads-mcp` |
| **Academic Research, PubMed, arXiv & OpenAlex Papers MCP** | `$2.00 / 1K papers` | [Apify Store](https://apify.com/rilafish/academic-research-papers-mcp) | [GitHub](https://github.com/RilaFish/academic-research-papers-mcp) | `https://mcp.apify.com/?actors=rilafish/academic-research-papers-mcp` |
| **Google Patents & Prior-Art Claims MCP** | `$5.00 / 1K patents` | [Apify Store](https://apify.com/rilafish/google-patents-prior-art-mcp) | [GitHub](https://github.com/RilaFish/google-patents-prior-art-mcp) | `https://mcp.apify.com/?actors=rilafish/google-patents-prior-art-mcp` |
| **SEC Form D Startup Funding & VC Deal Leads MCP** | `$4.00 / 1K filings` | [Apify Store](https://apify.com/rilafish/sec-form-d-funding-leads-mcp) | [GitHub](https://github.com/RilaFish/sec-form-d-funding-leads-mcp) | `https://mcp.apify.com/?tools=rilafish/sec-form-d-funding-leads-mcp` |

## Links & License

- **Docs & Config Generator:** <https://rilafish.github.io/google-patents-prior-art-mcp/>
- **GitHub Repository:** <https://github.com/RilaFish/google-patents-prior-art-mcp>
- **Glama Directory:** <https://glama.ai/mcp/servers/RilaFish/google-patents-prior-art-mcp>
- **Apify Store Actor:** <https://apify.com/rilafish/google-patents-prior-art-mcp>
- **Hosted MCP Endpoint:** `https://mcp.apify.com/?actors=rilafish/google-patents-prior-art-mcp`
- **License:** MIT — see [`LICENSE`](./LICENSE).
