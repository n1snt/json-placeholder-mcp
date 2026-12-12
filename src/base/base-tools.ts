import { McpServer } from "@modelcontextprotocol/server";

export class BaseTools {

  private server: McpServer;

  public constructor(server: McpServer) {
    this.server = server;
    this.registerTools();
  }

  protected getServer() {
    return this.server;
  }

  protected registerTools() { }

  protected toolResult(data: Record<string, unknown>) {
    return {
      structuredContent: data,
      content: [{ type: "text" as const, text: JSON.stringify(data) }],
    };
  }
}
