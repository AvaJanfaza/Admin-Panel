import { Router } from "express";
import {
  validateAuth,
  validateForgetPassword,
  validateLoginWithOtp,
  validateLoginWithPassword,
  validateResendCode,
} from "./authValidator.js";
import {
  auth,
  forgetPassword,
  loginWithOtp,
  loginWithPassword,
  resendCode,
} from "./authCn.js";
const authRouter = Router();
authRouter.route("/").post(validateAuth, auth);
authRouter
  .route("/login-password")
  .post(validateLoginWithPassword, loginWithPassword);
authRouter.route("/login-otp").post(validateLoginWithOtp, loginWithOtp);
authRouter.route("/resend-code").post(validateResendCode, resendCode);
authRouter
  .route("/forget-password")
  .post(validateForgetPassword, forgetPassword);
export default authRouter;
