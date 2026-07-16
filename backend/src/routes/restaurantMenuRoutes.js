import express from "express";
import {

    uploadRestaurant

} from "../middlewares/uploadMiddleware.js";
import {

    getAll,
    getById,
    create,
    update,
    remove

} from "../controllers/restaurantMenuController.js";

import {

    authenticate

} from "../middlewares/authMiddleware.js";

import {

    authorize

} from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.get("/", getAll);

router.get("/:id", getById);

router.post(

"/",

authenticate,

authorize(

"admin",

"manager"

),

uploadRestaurant.single("image"),

create

);

router.put(

    "/:id",

    authenticate,

    authorize(

        "admin",

        "manager"

    ),

    uploadRestaurant.single("image"),

    update

);

router.delete(

    "/:id",

    authenticate,

    authorize(

        "admin"

    ),

    remove

);

export default router;
