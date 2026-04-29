import { NextFunction, Request, Response } from "express";
import { UserRole } from "../../entities/User";
import { HttpError } from "../../utils/http-error";
import { userService } from "./user.service";

const parseRole = (role?: unknown): UserRole | undefined => {
  if (role === undefined) {
    return undefined;
  }

  if (role === UserRole.ADMIN || role === UserRole.USER) {
    return role;
  }

  throw new HttpError(400, "Role must be admin or user");
};

const validateRequiredString = (value: unknown, fieldName: string): string => {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, `${fieldName} is required`);
  }
  return value.trim();
};

const validateBirthDate = (value: unknown): string => {
  const raw = validateRequiredString(value, "birthDate");
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, "birthDate must be valid date");
  }
  return raw;
};

const validateEmail = (value: unknown): string => {
  const raw = validateRequiredString(value, "email").toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(raw)) {
    throw new HttpError(400, "Invalid email format");
  }
  return raw;
};

const validatePassword = (value: unknown): string => {
  const raw = validateRequiredString(value, "password");
  if (raw.length < 6) {
    throw new HttpError(400, "Password must be at least 6 characters");
  }
  return raw;
};

const validateIdParam = (value: unknown): string => {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, "id param is required");
  }
  return value;
};

class UserController {
  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await userService.register({
        fullName: validateRequiredString(req.body.fullName, "fullName"),
        birthDate: validateBirthDate(req.body.birthDate),
        email: validateEmail(req.body.email),
        password: validatePassword(req.body.password),
        role: parseRole(req.body.role),
      });

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await userService.login({
        email: validateEmail(req.body.email),
        password: validatePassword(req.body.password),
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new HttpError(401, "Unauthorized");
      }

      const user = await userService.getById(
        validateIdParam(req.params.id),
        req.user.id,
        req.user.role,
      );

      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new HttpError(401, "Unauthorized");
      }

      const users = await userService.getAll(req.user.role);
      res.status(200).json(users);
    } catch (error) {
      next(error);
    }
  };

  blockUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new HttpError(401, "Unauthorized");
      }

      const user = await userService.blockUser(
        validateIdParam(req.params.id),
        req.user.id,
        req.user.role,
      );
      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  };
}

export const userController = new UserController();
