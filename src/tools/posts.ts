import z from "zod";
import { BaseTools } from "../base/base-tools.js";
import { id, post, postInput, writeOutput } from "../models/posts.js";

export class PostTools extends BaseTools {

  protected registerTools(): void {
    this.listPosts();
    this.getPostById();
    this.createPost();
    this.updatePost();
    this.deletePost();
  }

  private listPosts() {
    this.getServer().registerTool("list_posts", {
      description: "List posts, optionally filtered by the user who wrote them.",
      annotations: { readOnlyHint: true },
      inputSchema: z.strictObject({
        userId: id.optional(),
        limit: z.number().int().min(1).max(50).default(10),
        offset: z.number().int().min(0).default(0),
      }),
      outputSchema: z.object({ posts: z.array(post) }),
    }, async ({ userId, limit, offset }) => {
      const query = new URLSearchParams({
        _limit: String(limit),
        _start: String(offset),
      });
      if (userId !== undefined) query.set("userId", String(userId));
      const response = await this.request("GET", `/posts?${query}`);
      const posts = z.array(post).parse(await response.json());
      return this.toolResult({ posts });
    });
  }

  private getPostById() {
    this.getServer().registerTool("get_post", {
      description: "Get one post by its post ID.",
      annotations: { readOnlyHint: true },
      inputSchema: z.strictObject({ id }),
      outputSchema: z.object({ post }),
    }, async ({ id }) => {
      const response = await this.request("GET", `/posts/${id}`);
      return this.toolResult({ post: post.parse(await response.json()) });
    });
  }

  private createPost() {
    this.getServer().registerTool("create_post", {
      description: "Simulate creating a post. The post is not saved.",
      annotations: { destructiveHint: false },
      inputSchema: postInput,
      outputSchema: writeOutput,
    }, async (input) => {
      const response = await this.request("POST", "/posts", input);
      return this.toolResult({
        post: post.parse(await response.json()),
        simulated: true,
      });
    });
  }

  private updatePost() {
    this.getServer().registerTool("update_post", {
      description: "Simulate changing selected fields of an existing post. Changes are not saved.",
      annotations: { destructiveHint: true },
      inputSchema: postInput.partial().extend({ id }),
      outputSchema: writeOutput,
    }, async ({ id, ...changes }) => {
      if (Object.keys(changes).length === 0) {
        throw new Error("Provide a title, body, or userId to update.");
      }
      const response = await this.request("PATCH", `/posts/${id}`, changes);
      return this.toolResult({
        post: post.parse(await response.json()),
        simulated: true,
      });
    });
  }

  private deletePost() {
    this.getServer().registerTool("delete_post", {
      description: "Simulate deleting a post by ID. The post is not removed.",
      annotations: { destructiveHint: true },
      inputSchema: z.strictObject({ id }),
      outputSchema: z.object({ id, simulated: z.literal(true) }),
    }, async ({ id }) => {
      await this.request("DELETE", `/posts/${id}`);
      return this.toolResult({ id, simulated: true });
    });
  }
}
