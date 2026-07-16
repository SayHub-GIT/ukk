import express from "express";
import {
    register,
    verifyEmail,
    login,
} from "../controllers/authController.js";
import { getCaptcha } from "../controllers/captchaController.js";

const router = express.Router();
router.get("/captcha", getCaptcha);
router.post("/login", login);
router.post("/register", register);
router.get(
    "/verify-email/:token",
    verifyEmail
);
export default router;