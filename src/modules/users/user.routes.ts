import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { userController } from "./user.controller";

export const userRouter = Router();

userRouter.post("/auth/register", userController.register);
userRouter.post("/auth/login", userController.login);

userRouter.get("/users/:id", authMiddleware, userController.getById);
userRouter.get("/users", authMiddleware, userController.getAll);
userRouter.patch("/users/:id/block", authMiddleware, userController.blockUser);
