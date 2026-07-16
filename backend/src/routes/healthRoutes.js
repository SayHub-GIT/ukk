import { Router } from "express";
import { databaseHealth } from "../controllers/healthController.js";

const router = Router();

router.get("/database", databaseHealth);

export default router;