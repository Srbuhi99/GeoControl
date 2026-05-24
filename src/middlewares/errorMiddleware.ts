import { ErrorDTO, ErrorDTOToJSON } from "@dto/ErrorDTO";
import { createAppError } from "@services/errorService";
import { Request, Response, NextFunction } from "express";

// we should try and catch all errors in the app and send them to this middleware

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  let modelError: ErrorDTO = createAppError(err);
  res.status(modelError.code).json(ErrorDTOToJSON(modelError));
}
