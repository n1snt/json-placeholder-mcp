import { McpServer } from "@modelcontextprotocol/server";

export class ResourceRegistry {

  private server: McpServer;

  public constructor(server: McpServer) {
    this.server = server;
    this.relationshipsBetweenResources();
  }

  private getServer() {
    return this.server;
  }

  private relationshipsBetweenResources() {
    this.getServer().registerResource(
        "data-guide",
        "jsonplaceholder://docs/relationships",
        {
          description: "How users, posts, and comments are connected.",
          mimeType: "text/plain",
        },
        (uri) => ({
          contents: [{
            uri: uri.href,
            mimeType: "text/plain",
            text: [
              "A post's userId is the ID of its author.",
              "A comment's postId is the ID of the post it belongs to.",
              "Use list_posts with userId to find someone's posts.",
              "Use list_comments with postId to find replies to a post.",
            ].join("\n"),
          }],
        }),
      );
  }
}
