import { Router } from "express";
import {
  getAll,
  getOne,
  create,
  update,
  remove,
  toggleFavorite,
  getAllFavorite,
} from "./productCn.js";
import {
  validateGetAll,
  validateGetOne,
  validateCreate,
  validateUpdate,
  validateRemove,
  validateToggleFavorite,
} from "./productValidator.js";
import isAdmin from "../../Middleware/isAdmin.js";
import isLogin from "../../Middleware/isLogin.js";

const productRouter = Router();
productRouter
  .route("/")
  .get(validateGetAll, getAll)
  .post(isAdmin, validateCreate, create);
productRouter
  .route("/favorite")
  .get(isLogin, getAllFavorite)
  .patch(isLogin, validateToggleFavorite, toggleFavorite);
productRouter
  .route("/:id")
  .get(validateGetOne, getOne)
  .patch(isAdmin, validateUpdate, update)
  .delete(isAdmin, validateRemove, remove);

export default productRouter;
