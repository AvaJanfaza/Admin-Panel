import { Router } from "express";
import {
  validateCreate,
  validateGetAll,
  validateGetOne,
  validateGetByPath,
  validateRemove,
  validateUpdate,
} from "./seoValidator.js";
import {
  create,
  getAll,
  getOne,
  getByPath,
  remove,
  update,
} from "./seoCn.js";
import isAdmin from "../../Middleware/isAdmin.js";

const seoRouter = Router();

seoRouter.route("/").get(validateGetAll, getAll).post(isAdmin, validateCreate, create);
seoRouter.route("/path").get(validateGetByPath, getByPath);
seoRouter
  .route("/:id")
  .get(validateGetOne, getOne)
  .patch(isAdmin, validateUpdate, update)
  .delete(isAdmin, validateRemove, remove);

export default seoRouter;
