import { AppError } from "./AppError";
import { ErrorCodes } from "./errorCodes";

export const Errors = {
  authRequired: () => new AppError(ErrorCodes.AUTH_REQUIRED, "Authentication required"),

  invalidToken: () => new AppError(ErrorCodes.AUTH_INVALID_TOKEN, "Invalid authentication token"),

  userNotFound: () => new AppError(ErrorCodes.USER_NOT_FOUND, "User not found"),

  updateForbidden: () =>
    new AppError(ErrorCodes.USER_UPDATE_FORBIDDEN, "User cannot update another profile"),

  validationFailed: (details?: unknown) =>
    new AppError(ErrorCodes.VALIDATION_FAILED, "Validation failed", details),

  // Don't use this directly, it's for internal use only. For unexpected errors, just throw a regular Error and let the error handler convert it to a 500 response.
  // internalServerError: () =>
  //   new AppError(
  //     ErrorCodes.SYSTEM_INTERNAL_ERROR,
  //     "Unexpected server error"
  //   )
};
