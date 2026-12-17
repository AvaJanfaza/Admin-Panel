import { Router } from "express";
import {
  validateCreate,
  validateGetAll,
  validateGetAllCommentsProduct,
  validateRemove,
  validateTogglePublish,
  validateReply,
} from "./commentValidator.js";
import {
  create,
  getAll,
  getAllCommentsProduct,
  remove,
  changePublish,
  reply,
} from "./commentCn.js";
import isAdmin from "../../Middleware/isAdmin.js";
import isLogin from "../../Middleware/isLogin.js";
const commentRouter = Router();
commentRouter
  .route("/")
  .get(isAdmin, validateGetAll, getAll)
  .post(isLogin, validateCreate, create);
commentRouter.route("/reply/:id").post(isLogin, validateReply, reply);
commentRouter
  .route("/:id")
  .get(validateGetAllCommentsProduct, getAllCommentsProduct)
  .patch(isAdmin, validateTogglePublish, changePublish)
  .delete(isAdmin, validateRemove, remove);

export default commentRouter;
