import { Router } from "express";
import { getAll, getOne, create, update, remove, checkCode } from "./discountCn.js";
import {
  validateGetAll,
  validateGetOne,
  validateCreate,
  validateUpdate,
  validateRemove,
  validateCheckCode,
} from "./discountValidator.js";
import isAdmin from "../../Middleware/isAdmin.js";
import isLogin from "../../Middleware/isLogin.js";

const discountRouter = Router();
discountRouter.route('/').get(isAdmin,validateGetAll, getAll).post(isAdmin,validateCreate, create)
discountRouter.route('/check').post(isLogin,validateCheckCode, checkCode)
discountRouter.route('/:id').get(isAdmin,validateGetOne, getOne).patch(isAdmin,validateUpdate, update).delete(isAdmin,validateRemove, remove)


export default discountRouter;