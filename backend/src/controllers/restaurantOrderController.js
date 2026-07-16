import {
    createRestaurantOrderService,
    payRestaurantOrderService,
    getMyRestaurantOrdersService,
    getRestaurantOrderDetailService,
    getAllRestaurantOrdersService,
} from "../services/restaurantOrderService.js";

export const create = async (req, res) => {
    try {
        const result = await createRestaurantOrderService(req.user.id, req.body.items);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

export const pay = async (req, res) => {
    try {
        const result = await payRestaurantOrderService(req.params.id, req.user.id);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

export const getMine = async (req, res) => {
    try {
        const result = await getMyRestaurantOrdersService(req.user.id);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

export const getDetail = async (req, res) => {
    try {
        const result = await getRestaurantOrderDetailService(req.params.id, req.user.id);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

export const getAll = async (req, res) => {
    try {
        const result = await getAllRestaurantOrdersService();
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};
