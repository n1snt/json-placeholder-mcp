import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";

serveStdio(() => new McpServer({
  name: "json-placeholder-mcp",
  version: "1.0.0"
}));
