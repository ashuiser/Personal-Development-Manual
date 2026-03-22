import express from "express";
import { requestId } from "@/infra/http/requestId";
import { errorHandler } from "@/infra/http/errorHandler";
import { successResponse } from "@/infra/http/response";

export const app = express();

app.use(express.json());

app.use(requestId);

app.get("/health", (_, res) => {
  successResponse(res, { status: "ok" });
});

app.use(errorHandler);
