import {
    getFacilitiesService,
    getFacilityService,
    createFacilityService,
    updateFacilityService,
    deleteFacilityService
} from "../services/facilityService.js";

export const getAll = async (req, res) => {
    try {
        const result = await getFacilitiesService();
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
        const result = await getFacilityService(req.params.id);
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
        const result = await createFacilityService(req.body);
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
        const result = await updateFacilityService(req.params.id, req.body);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const destroy = async (req, res) => {
    try {
        const result = await deleteFacilityService(req.params.id);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};