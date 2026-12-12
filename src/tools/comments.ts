import z from "zod";
import { BaseTools } from "../base/base-tools.js";
import { comment, commentInput, id, writeOutput } from "../models/comments.js";

export class CommentTools extends BaseTools {

  protected registerTools(): void {
    this.listComments();
    this.getCommentById();
    this.createComment();
    this.updateComment();
    this.deleteComment();
  }

  private listComments() {
    this.getServer().registerTool("list_comments", {
      description: "List comments, optionally filtered by the post they belong to.",
      annotations: { readOnlyHint: true },
      inputSchema: z.strictObject({
        postId: id.optional(),
        limit: z.number().int().min(1).max(50).default(10),
        offset: z.number().int().min(0).default(0),
      }),
      outputSchema: z.object({ comments: z.array(comment) }),
    }, async ({ postId, limit, offset }) => {
      const query = new URLSearchParams({
        _limit: String(limit),
        _start: String(offset),
      });
      if (postId !== undefined) query.set("postId", String(postId));

      const response = await this.request("GET", `/comments?${query}`);
      const comments = z.array(comment).parse(await response.json());
      return this.toolResult({ comments });
    });

  }

  private getCommentById() {
    this.getServer().registerTool("get_comment", {
      description: "Get one comment by its comment ID.",
      annotations: { readOnlyHint: true },
      inputSchema: z.strictObject({ id }),
      outputSchema: z.object({ comment }),
    }, async ({ id }) => {
      const response = await this.request("GET", `/comments/${id}`);
      return this.toolResult({ comment: comment.parse(await response.json()) });
    });
  }

  private createComment() {
    this.getServer().registerTool("create_comment", {
      description: "Simulate adding a comment to a post. The comment is not saved.",
      annotations: { destructiveHint: false },
      inputSchema: commentInput,
      outputSchema: writeOutput,
    }, async (input) => {
      const response = await this.request("POST", "/comments", input);
      return this.toolResult({
        comment: comment.parse(await response.json()),
        simulated: true,
      });
    });
  }

  private updateComment() {
    this.getServer().registerTool("update_comment", {
      description: "Simulate changing selected fields of a comment. Changes are not saved.",
      annotations: { destructiveHint: true },
      inputSchema: commentInput.partial().extend({ id }),
      outputSchema: writeOutput,
    }, async ({ id, ...changes }) => {
      if (Object.keys(changes).length === 0) {
        throw new Error("Provide a name, email, body, or postId to update.");
      }

      const response = await this.request("PATCH", `/comments/${id}`, changes);
      return this.toolResult({
        comment: comment.parse(await response.json()),
        simulated: true,
      });
    });
  }

  private deleteComment() {
    this.getServer().registerTool("delete_comment", {
      description: "Simulate deleting a comment by ID. The comment is not removed.",
      annotations: { destructiveHint: true },
      inputSchema: z.strictObject({ id }),
      outputSchema: z.object({ id, simulated: z.literal(true) }),
    }, async ({ id }) => {
      await this.request("DELETE", `/comments/${id}`);
      return this.toolResult({ id, simulated: true });
    });
  }
}
