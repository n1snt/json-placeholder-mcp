import { McpServer } from "@modelcontextprotocol/server";
import { BASE_URL } from "../global.js";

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

  protected async request(
    method: "GET" | "POST" | "PATCH" | "DELETE",
    path: string,
    body?: object,
  ) {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`${method} ${path} failed: HTTP ${response.status}`);
    }

    return response;
  }
}
