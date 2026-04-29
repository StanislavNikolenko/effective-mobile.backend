import { NextFunction, Request, Response } from "express";
import { UserRole } from "../entities/User";
import { HttpError } from "../utils/http-error";
import { verifyToken } from "../utils/jwt";

export const authMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : undefined;

  if (!token) {
    return next(new HttpError(401, "Unauthorized"));
  }

  try {
    const payload = verifyToken(token);
    req.user = { id: payload.userId, role: payload.role };
    return next();
  } catch {
    return next(new HttpError(401, "Invalid token"));
  }
};

export const requireAdmin = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  if (!req.user) {
    return next(new HttpError(401, "Unauthorized"));
  }

  if (req.user.role !== UserRole.ADMIN) {
    return next(new HttpError(403, "Forbidden"));
  }

  return next();
};
