import z from "zod";

export const id = z.number().int().positive();
export const text = z.string().trim().min(1);

export const postInput = z.strictObject({
  userId: id,
  title: text,
  body: text,
});

export const post = postInput.extend({ id });
export const writeOutput = z.object({ post, simulated: z.literal(true) });
