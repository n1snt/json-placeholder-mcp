import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { UserTools } from "./tools/users.js";
import { PostTools } from "./tools/posts.js";

serveStdio(() => {
  const server = new McpServer({
    name: "json-placeholder-mcp",
    version: "1.0.0"
  });

  new UserTools(server);
  new PostTools(server);

  return server;
});
