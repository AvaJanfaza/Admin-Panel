import { Router } from "express";
import {
  getAll,
  getOne,
  changePassword,
  update,
  changePhoneNumber,
  activeSession,
} from "./userCn.js";
import {
  validateGetAll,
  validateGetOne,
  validateChangePassword,
  validateUpdate,
  validateChangePhoneNumber,
  validateActiveSession,
} from "./userValidator.js";
import isAdmin from "../../Middleware/isAdmin.js";
const userRouter = Router();
userRouter.route("/").get(isAdmin, validateGetAll, getAll);
userRouter
  .route("/change-password")
  .patch(validateChangePassword, changePassword);
userRouter
  .route("/change-phone")
  .patch(validateChangePhoneNumber, changePhoneNumber);
userRouter
  .route("/:id")
  .get(validateGetOne, getOne)
  .patch(validateUpdate, update);

userRouter.route("/active/:id").patch(validateActiveSession, activeSession);

export default userRouter;
