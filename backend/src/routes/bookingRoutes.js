import express from "express";

import { create, getMine, getAll, getById, updateStatus } from "../controllers/bookingController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.post(
    "/",
    authenticate,
    create
);

router.get(
    "/",
    authenticate,
    getMine
);

router.get(
    "/all",
    authenticate,
    authorize(
        "admin",
        "manager",
        "receptionist"
    ),
    getAll
);

router.get(
    "/:id",
    authenticate,
    authorize(
        "admin",
        "manager",
        "receptionist"
    ),
    getById
);

router.put(
    "/:id/status",
    authenticate,
    authorize(
        "admin",
        "manager",
        "receptionist"
    ),
    updateStatus
);

export default router;