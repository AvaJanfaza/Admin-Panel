import express from "express";
import morgan from "morgan";
import cors from "cors";
import { fileURLToPath } from "url";
import path from "path";
import { catchError } from "vanta-api";
import exportValidation from "./Middlewares/exportValidation.js";

import uploadRouter from "./Modules/Upload/upload.js";
import authRouter from "./Modules/Auth/auth.js";
import userRouter from "./Modules/User/user.js";

import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./Utils/Swagger.js";
import isLogin from "./Middlewares/isLogin.js";
import contactRouter from "./Modules/Contact/contact.js";
import chatRouter from "./Modules/Chat/chat.js";
import messageRouter from "./Modules/Message/message.js";

const __filename = fileURLToPath(import.meta.url);
export const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Attach decoded JWT user information (req.userId, req.role) to request if token present
app.use(exportValidation);

// Swagger UI documentation (publicly accessible)
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Static files
app.use("/uploads", express.static(`${__dirname}/Public`));
app.use("/api/auth", authRouter);

app.use(isLogin)

// API Routers
app.use("/api/user", userRouter);
app.use("/api/message", messageRouter);
app.use("/api/chat", chatRouter);
app.use("/api/contact", contactRouter);

// Uploads router (requires login)
app.use("/api/uploads", uploadRouter);

// Global Error Handler
app.use(catchError);

export default app;
