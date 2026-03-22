import type { Request, Response } from "express";
import { AppError } from "@/shared/errors/AppError";

export function errorHandler(err: unknown, _: Request, res: Response) {
  if (err instanceof AppError) {
    return res.status(400).json({
      success: false,
      data: null,
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  console.error(err);

  return res.status(500).json({
    success: false,
    data: null,
    error: {
      code: "SYSTEM_INTERNAL_ERROR",
      message: "Unexpected server error",
    },
  });
}
