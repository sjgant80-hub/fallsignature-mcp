# @ai-native-solutions/fallsignature-mcp

MCP server for **FallSignature** — exposes sovereign Ed25519 content signing as MCP tools.

Wraps [`@ai-native-solutions/fallsignature-sdk`](https://github.com/sjgant80-hub/fallsignature-sdk). Ships stdio transport. No servers, no accounts, no trust anchors.

## Install

```bash
npm install -g @ai-native-solutions/fallsignature-mcp
```

Or with `npx`:

```bash
npx -y @ai-native-solutions/fallsignature-mcp
```

Node 20+.

## Register in Claude Code

Add to `.mcp.json` or `~/.claude.json` under `mcpServers`:

```json
{
  "mcpServers": {
    "fallsignature": {
      "command": "npx",
      "args": ["-y", "@ai-native-solutions/fallsignature-mcp"]
    }
  }
}
```

Restart Claude Code. The tools appear as `mcp__fallsignature__fallsignature_*`.

## Tools

| Name | Input | Output |
|---|---|---|
| `fallsignature_generate_keypair` | — | `{ did, pubkey, fingerprint, createdAt, keypair }` |
| `fallsignature_sign` | `{ text, keypair, filename? }` | `{ bundle }` |
| `fallsignature_verify` | `{ bundle }` — object, JSON string, or quine text | `{ valid, signer, fingerprint, timestamp, mode, ... }` |
| `fallsignature_quine_stamp` | `{ text, keypair }` | `{ stamped_text }` |

### `fallsignature_generate_keypair`

Generate a fresh Ed25519 keypair via Web Crypto. The returned `keypair` is a portable JWK JSON export (format: `fallsignature-keypair-v1`) that you pass back to `fallsignature_sign` or `fallsignature_quine_stamp`.

`did` is a did:key-style identifier derived from the public-key fingerprint (SHA-256 first 16 hex).

### `fallsignature_sign`

Sign UTF-8 text with a keypair. Returns the full signed bundle:

```json
{
  "algorithm": "Ed25519",
  "content":   "the mountain speaks in slow syllables",
  "encoding":  "utf8",
  "signature": "<base64 Ed25519 signature>",
  "pubkey":    "<base64 raw public key>",
  "timestamp": "<ISO 8601>",
  "issuer":    "FallSignature"
}
```

### `fallsignature_verify`

Auto-detects bundle-vs-quine. Accepts a bundle object, a JSON-stringified bundle, or a quine-stamped text.

### `fallsignature_quine_stamp`

Signs text and embeds the signature stamp at the end of the text itself. The whole stamped text is self-verifying — no side-channel bundle needed.

## Design

- **Stateless.** The MCP server carries no session, no database. Keypairs move with the caller as JWK exports. This keeps it composable with any wallet or agent.
- **Verbatim.** All crypto goes through the SDK. Nothing is re-implemented here.
- **Deterministic.** Given the same inputs, the same outputs.

## License

MIT · © 2026 AI-Native Solutions
