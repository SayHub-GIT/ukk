import {
    getHotelContentsService,
    getHotelContentService,
    createHotelContentService,
    updateHotelContentService,
    deleteHotelContentService, 
} from "../services/hotelContentService.js";

export const getAll = async (req, res) => {
    try {
        const result = await getHotelContentsService();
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
        const result = await getHotelContentService(req.params.id);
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
        const result = await createHotelContentService(req.body);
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

}
        const result = await updateHotelContentService(req.params.id, req.body);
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
        const result = await deleteHotelContentService(req.params.id);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};