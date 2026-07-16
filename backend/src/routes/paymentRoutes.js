import express from "express";

import { create, myPayments, index, notification, syncStatus, pendingPayments } from "../controllers/paymentController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";

const router = express.Router();
router.post(

    "/notification",

    notification

);
router.post(

    "/",

    authenticate,

    create

);
router.get(

    "/my",

    authenticate,

    myPayments

);

router.get(

    "/",

    authenticate,

    authorize(

        "admin",

        "manager"

    ),

    index

);

// Admin only: sync payment status from Midtrans
router.post(

    "/sync",

    authenticate,

    authorize(

        "admin",

        "manager"

    ),

    syncStatus

);

// Admin only: get pending payments
router.get(

    "/pending",

    authenticate,

    authorize(

        "admin",

        "manager"

    ),

    pendingPayments

);


export default router;