import { Router } from "express";
import {
  validateCreate,
  validateGetAll,
  validateGetAllCommentsBlog,
  validateRemove,
  validateTogglePublish,
  validateReply,
} from "./blogCommentValidator.js";
import {
  create,
  getAll,
  getAllCommentsBlog,
  remove,
  changePublish,
  reply,
} from "./blogCommentCn.js";
import isAdmin from "../../Middleware/isAdmin.js";
import isLogin from "../../Middleware/isLogin.js";

const blogCommentRouter = Router();

blogCommentRouter
  .route("/")
  .get(isLogin, isAdmin, validateGetAll, getAll)
  .post(isLogin, validateCreate, create);

blogCommentRouter.route("/reply/:id").post(isLogin, validateReply, reply);

blogCommentRouter
  .route("/:id")
  .get(validateGetAllCommentsBlog, getAllCommentsBlog)
  .patch(isLogin, isAdmin, validateTogglePublish, changePublish)
  .delete(isLogin, isAdmin, validateRemove, remove);

export default blogCommentRouter;
