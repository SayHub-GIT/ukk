import express from "express";

import { profile } from "../controllers/profileController.js";

import { authenticate } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get(
    "/",
    authenticate,
    profile
);

export default router;