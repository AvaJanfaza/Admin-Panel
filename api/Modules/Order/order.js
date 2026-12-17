import { Router } from "express";
import { getAll, getOne, update, payment, verifyRoute } from "./orderCn.js";
import isAdmin from "../../Middleware/isAdmin.js";
import isLogin from "../../Middleware/isLogin.js";
import {
  validateGetAll,
  validateGetOne,
  validateUpdate,
  validatePayment,
  validateVerify,
} from "./orderValidator.js";
const orderRouter = Router();
orderRouter
  .route("/")
  .get(isLogin, validateGetAll, getAll);
orderRouter
  .route("/payment")
  .post(isLogin, validatePayment, payment);
orderRouter
  .route("/verify")
  .post(validateVerify, verifyRoute);  
orderRouter
  .route("/:id")
  .get(isLogin, validateGetOne, getOne)
  .patch(isLogin, isAdmin, validateUpdate, update);
export default orderRouter;