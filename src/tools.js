// fallsignature-mcp / tools.js
// MCP tool definitions wrapping the SDK primitives.
//
// The SDK is browser-first (Web Crypto + IndexedDB). For the MCP server we
// operate stateless: each tool takes serialisable inputs and returns
// serialisable outputs. Keypairs are exchanged as exported JWK JSON.

import {
  generateKeypair, exportKeypair, importKeypair,
  signBundle, verify, signQuine,
  ALGORITHM, ISSUER, VERSION
} from '@ai-native-solutions/fallsignature-sdk';

export const TOOLS = [
  {
    name: 'fallsignature_generate_keypair',
    description: 'Generate a fresh Ed25519 keypair via Web Crypto. Returns { did, pubkey, keypair } where keypair is a portable JSON export (JWK) you can pass back to sign tools. The DID is a did:key-style identifier derived from the public key fingerprint.',
    inputSchema: { type: 'object', properties: {} },
    async run() {
      const kp = await generateKeypair();
      const exported = exportKeypair(kp);
      return {
        did: 'did:fallsignature:' + kp.fingerprint,
        pubkey: kp.pubB64,
        fingerprint: kp.fingerprint,
        createdAt: kp.createdAt,
        keypair: exported
      };
    }
  },
  {
    name: 'fallsignature_sign',
    description: 'Sign text with a keypair · returns the full signed bundle JSON. keypair must be the exported form returned by fallsignature_generate_keypair (or a compatible JWK export).',
    inputSchema: {
      type: 'object',
      required: ['text', 'keypair'],
      properties: {
        text: { type: 'string', description: 'The text content to sign.' },
        keypair: {
          type: 'object',
          description: 'Exported keypair JSON (fallsignature-keypair-v1 format).'
        },
        filename: { type: 'string', description: 'Optional filename hint attached to the bundle.' }
      }
    },
    async run({ text, keypair, filename }) {
      const kp = await importKeypair(keypair);
      const bundle = await signBundle(text, kp, filename ? { filename } : {});
      return { bundle };
    }
  },
  {
    name: 'fallsignature_verify',
    description: 'Verify a signed bundle · returns { valid, signer, fingerprint, timestamp }. Accepts a bundle object, a JSON string, or a quine-stamped text.',
    inputSchema: {
      type: 'object',
      required: ['bundle'],
      properties: {
        bundle: {
          oneOf: [
            { type: 'object', description: 'A signed bundle JSON object.' },
            { type: 'string', description: 'A JSON-stringified bundle or a quine-stamped text.' }
          ]
        }
      }
    },
    async run({ bundle }) {
      const result = await verify(bundle);
      return {
        valid: result.valid,
        signer: result.signer,
        fingerprint: result.fingerprint,
        timestamp: result.timestamp,
        mode: result.mode,
        encoding: result.encoding,
        filename: result.filename,
        content_preview: result.content_preview
      };
    }
  },
  {
    name: 'fallsignature_quine_stamp',
    description: 'Sign text and embed the signature stamp at the end of the text itself (quine mode). Returns the stamped text — a self-verifying artefact. keypair must be the exported form from fallsignature_generate_keypair.',
    inputSchema: {
      type: 'object',
      required: ['text', 'keypair'],
      properties: {
        text: { type: 'string', description: 'The text to stamp.' },
        keypair: {
          type: 'object',
          description: 'Exported keypair JSON (fallsignature-keypair-v1 format).'
        }
      }
    },
    async run({ text, keypair }) {
      const kp = await importKeypair(keypair);
      const stamped_text = await signQuine(text, kp);
      return { stamped_text };
    }
  }
];

export const META = { algorithm: ALGORITHM, issuer: ISSUER, sdkVersion: VERSION };
