import type { ZodObject } from "zod";
import type { Request, Response, NextFunction } from "express";
import { AppError } from "@/shared/errors/AppError";

export const validate = (schema: ZodObject) => (req: Request, _: Response, next: NextFunction) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    throw new AppError("VALIDATION_FAILED", "Request validation failed");
  }

  req.body = result.data;
  next();
};
