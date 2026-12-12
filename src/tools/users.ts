import z from "zod";
import { createInput, singleUser, userId, userSchema, userWriteOutput } from "../models/users.js";
import { BASE_URL } from "../global.js";
import { BaseTools } from "../base/base-tools.js";

export class UserTools extends BaseTools {

  protected registerTools(): void {
    this.listUsers();
    this.createUser();
    this.updateUser();
    this.deleteUser();
  }

  private listUsers() {
    this.getServer().registerTool(
      "list_users",
      {
        description: "List JSONPlaceholder users with their ID, name, username, and email.",
        annotations: { readOnlyHint: true },
        inputSchema: z.object({
          limit: z.number().int().min(1).max(50).default(10),
          offset: z.number().int().min(0).default(0),
        }),
        outputSchema: z.object({ users: userSchema })
      },
      async ({ limit, offset }) => {
        const url = new URL(BASE_URL + "/users");
        url.searchParams.set("_limit", String(limit));
        url.searchParams.set("_start", String(offset));
        const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
        if (!response.ok) {
          throw new Error(`Could not list users: HTTP ${response.status}`);
        }
        const result = { users: userSchema.parse(await response.json()) };
        return {
          structuredContent: result,
          content: [{ type: "text", text: JSON.stringify(result) }],
        };
      }
    );
  }

  private createUser() {
    this.getServer().registerTool(
      "create_user",
      {
        description: "Simulate creating a user. JSONPlaceholder does not save it.",
        inputSchema: createInput,
        outputSchema: userWriteOutput,
        annotations: { destructiveHint: false },
      },
      async (input) => {
        const response = await this.writeUsers("POST", "/users", input);
        const user = singleUser.parse(await response.json());
        return this.toolResult({ user, simulated: true });
      },
    );
  }

  private updateUser() {
    this.getServer().registerTool(
      "update_user",
      {
        description: "Simulate updating a user by ID. Send only the fields to change.",
        inputSchema: createInput.partial().extend({ id: userId }),
        outputSchema: userWriteOutput,
        annotations: { destructiveHint: true },
      },
      async ({ id, ...changes }) => {
        if (Object.keys(changes).length === 0) {
          throw new Error("Provide at least one field to update: name, username, or email.");
        }

        const response = await this.writeUsers("PATCH", `/users/${id}`, changes);
        const user = singleUser.parse(await response.json());
        return this.toolResult({ user, simulated: true });
      },
    );
  }

  private deleteUser() {
    this.getServer().registerTool(
      "delete_user",
      {
        description: "Simulate deleting a user by ID. JSONPlaceholder does not remove it.",
        inputSchema: z.strictObject({ id: userId }),
        outputSchema: z.object({ id: userId, simulated: z.literal(true) }),
        annotations: { destructiveHint: true },
      },
      async ({ id }) => {
        await this.writeUsers("DELETE", `/users/${id}`);
        return this.toolResult({ id, simulated: true });
      },
    );
  }

  private toolResult(data: Record<string, unknown>) {
    return {
      structuredContent: data,
      content: [{ type: "text" as const, text: JSON.stringify(data) }],
    };
  }

   private async writeUsers(
    method: "POST" | "PATCH" | "DELETE",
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
