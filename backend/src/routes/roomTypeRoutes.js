import express from "express";

import {
  getAll,
  getById,
  create,
  update,
  destroy,
} from "../controllers/roomTypeController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.get("/", getAll);
router.get("/:id", getById);

router.post(
  "/",
  authenticate,
  authorize("admin"),
  create
);

router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  update
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  destroy
);

export default router;