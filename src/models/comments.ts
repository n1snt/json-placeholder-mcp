import z from "zod";

export const id = z.number().int().positive();
export const text = z.string().trim().min(1);

export const commentInput = z.strictObject({
  postId: id,
  name: text,
  email: z.email(),
  body: text,
});

export const comment = commentInput.extend({ id });
export const writeOutput = z.object({ comment, simulated: z.literal(true) });
