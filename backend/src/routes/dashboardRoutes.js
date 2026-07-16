import express from "express";

import {

    dashboard

} from "../controllers/dashboardController.js";

import {

    authenticate

} from "../middlewares/authMiddleware.js";

import {

    authorize

} from "../middlewares/roleMiddleware.js";

const router=express.Router();

router.get(

    "/",

    authenticate,

    authorize(

        "admin",

        "manager"

    ),

    dashboard

);

export default router;