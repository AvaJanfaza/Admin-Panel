import { Router } from "express";
import {
  validateCreate,
  validateGetAll,
  validateGetOne,
  validateReply,
  validateChangeStatus,
  validateRemove,
} from "./ticketValidator.js";
import {
  create,
  getAll,
  getOne,
  reply,
  changeStatus,
  remove,
} from "./ticketCn.js";
import isAdmin from "../../Middleware/isAdmin.js";

const ticketRouter = Router();

ticketRouter
  .route("/")
  .get(validateGetAll, getAll)
  .post(validateCreate, create);

ticketRouter
  .route("/:id")
  .get(validateGetOne, getOne)
  .delete(isAdmin, validateRemove, remove);

ticketRouter
  .route("/:id/reply")
  .post(validateReply, reply);

ticketRouter
  .route("/:id/status")
  .patch(validateChangeStatus, changeStatus);

export default ticketRouter;
