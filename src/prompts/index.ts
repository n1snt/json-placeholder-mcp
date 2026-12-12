import { McpServer, completable } from "@modelcontextprotocol/server";
import z from "zod";

// JSONPlaceholder's sample posts have IDs 1–100.
const postIds = Array.from({ length: 100 }, (_, index) => String(index + 1));

export class PromptRegistry {

  private server: McpServer;

  public constructor(server: McpServer) {
    this.server = server;
    this.summarizePostsAndComments();
  }

  private getServer() {
    return this.server;
  }

  private summarizePostsAndComments() {
    this.getServer().registerPrompt(
        "summarize_post",
        {
          description: "Summarize a post and the comments on it.",
          argsSchema: z.object({
            postId: completable(
              z.string().regex(/^[1-9]\d*$/).describe("Post ID, for example 1"),
              (prefix) => postIds.filter((id) => id.startsWith(prefix)),
            ),
          }),
        },
        ({ postId }) => ({
          messages: [{
            role: "user",
            content: {
              type: "text",
              text: `Use get_post with id ${postId} and list_comments with postId ${postId}. ` +
                "Summarize the post in one sentence, then list the main points in the returned comments.",
            },
          }],
        }),
      );
  }
}
