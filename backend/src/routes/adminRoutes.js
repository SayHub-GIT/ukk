import express from "express";

import { dashboard } from "../controllers/adminController.js";

import { authenticate } from "../middlewares/authMiddleware.js";

import { authorize } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.get(
    "/dashboard",
    authenticate,
    authorize("admin"),
    dashboard
);

export default router;