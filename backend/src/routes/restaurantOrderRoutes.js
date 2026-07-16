import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";
import {
    create,
    pay,
    getMine,
    getDetail,
    getAll,
} from "../controllers/restaurantOrderController.js";

const router = express.Router();

router.post("/", authenticate, create);
router.post("/:id/pay", authenticate, pay);
router.get("/", authenticate, getMine);
router.get("/all", authenticate, authorize("admin", "manager"), getAll);
router.get("/:id", authenticate, getDetail);

export default router;
