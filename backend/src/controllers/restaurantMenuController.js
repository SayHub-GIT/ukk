import {
    getRestaurantMenusService,
    getRestaurantMenuService,
    createRestaurantMenuService,
    updateRestaurantMenuService,
    deleteRestaurantMenuService, // Sesuaikan nama ini dengan function delete di restaurantMenuService.js lu
} from "../services/restaurantMenuService.js";

export const getAll = async (req, res) => {
    try {
        const result = await getRestaurantMenusService();
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const getById = async (req, res) => {
    try {
        const result = await getRestaurantMenuService(req.params.id);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const create = async (req, res) => {
    try {
        if(req.file){
            req.body.image = req.file.filename;
        }

        const result = await createRestaurantMenuService(req.body);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const update = async (req, res) => {
    try {
        if(req.file){
            req.body.image = req.file.filename;
        } else {
            // Preserve existing image when no new file uploaded
            // Get current menu data and keep its image
            const current = await getRestaurantMenuService(req.params.id);
            if (current.data) {
                req.body.image = current.data.image;
            }
        }
        const result = await updateRestaurantMenuService(req.params.id, req.body);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const remove = async (req, res) => {
    try {
        const result = await deleteRestaurantMenuService(req.params.id);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
