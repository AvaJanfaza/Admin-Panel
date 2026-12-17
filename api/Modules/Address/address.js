import { Router } from "express";
import { getAll, getOne, create, update, remove } from "./addressCn.js";
import {
  validateGetAll,
  validateGetOne,
  validateCreate,
  validateUpdate,
  validateRemove,
} from "./addressValidator.js";

const addressRouter = Router();
addressRouter
  .route("/")
  .get(validateGetAll, getAll)
  .post(validateCreate, create);
addressRouter
  .route("/:id")
  .get(validateGetOne, getOne)
  .patch(validateUpdate, update)
  .delete(validateRemove, remove);

export default addressRouter;
