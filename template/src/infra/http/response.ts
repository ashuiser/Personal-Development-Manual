import type { Response } from "express";

export function success(data: object) {
  return {
    success: true,
    data,
    error: null,
  };
}
export function successResponse(res: Response, data: object) {
  return res.json(success(data));
}

export function failure(code: string, message: string) {
  return {
    success: false,
    data: null,
    error: {
      code,
      message,
    },
  };
}

export function failureResponse(res: Response, code: string, message: string) {
  return res.json(failure(code, message));
}
