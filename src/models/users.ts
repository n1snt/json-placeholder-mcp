import z from "zod";

export const userSchema = z.array(z.object({
  id: z.number().int().positive(),
  name: z.string(),
  username: z.string(),
  email: z.email(),
}));

export const singleUser = userSchema.element;

export const userId = singleUser.shape.id;

export const createInput = z.strictObject({
  name: z.string().trim().min(1),
  username: z.string().trim().min(1),
  email: singleUser.shape.email,
});

export const userWriteOutput = z.object({
  user: singleUser,
  simulated: z.literal(true),
});
