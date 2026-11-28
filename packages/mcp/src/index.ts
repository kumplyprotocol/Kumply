#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer, type Network } from "./server.js";

const network = process.env.KUMPLY_NETWORK ?? "mainnet";
if (network !== "mainnet" && network !== "fuji") {
  // stdout carries the MCP protocol, so diagnostics go to stderr only.
  console.error(`kumply-mcp: KUMPLY_NETWORK must be "mainnet" or "fuji" (got "${network}")`);
  process.exit(2);
}

const server = createServer({
  defaultNetwork: network as Network,
  rpcUrl: process.env.KUMPLY_RPC_URL || undefined,
});

await server.connect(new StdioServerTransport());
console.error(`kumply-mcp: ready (read-only, default network ${network})`);
