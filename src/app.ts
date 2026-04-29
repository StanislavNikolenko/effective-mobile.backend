import express from "express";
import { errorMiddleware } from "./middlewares/error.middleware";
import { userRouter } from "./modules/users/user.routes";

export const app = express();

app.use(express.json());
app.use("/api", userRouter);
app.use(errorMiddleware);
