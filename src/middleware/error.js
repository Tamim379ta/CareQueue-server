import { ZodError } from "zod";

export const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) return res.status(400).json({ message: err.issues[0].message });
  if (err.cause?.code === "23505") return res.status(409).json({ message: "Already exists" });
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : "Server error" });
};