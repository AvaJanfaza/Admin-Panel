import { Router } from "express";
import {
  getAll,
  getOne,
  create,
  update,
  remove,
} from "./blogCn.js";
import {
  validateGetAll,
  validateGetOne,
  validateCreate,
  validateUpdate,
  validateRemove,
} from "./blogValidator.js";
import isAdmin from "../../Middleware/isAdmin.js";
import isLogin from "../../Middleware/isLogin.js";

const blogRouter = Router();

blogRouter
  .route("/")
  .get(validateGetAll, getAll)
  .post(isLogin, isAdmin, validateCreate, create);

blogRouter
  .route("/:id")
  .get(validateGetOne, getOne)
  .patch(isLogin, isAdmin, validateUpdate, update)
  .delete(isLogin, isAdmin, validateRemove, remove);

export default blogRouter;
