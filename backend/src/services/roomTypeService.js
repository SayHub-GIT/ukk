
import {
    getAllRoomTypes,
    getRoomTypeById,
    createRoomType,
    updateRoomType,
    deleteRoomType,
} from "../models/roomTypeModel.js";

import { validateRoomType } from "../validators/roomTypeValidator.js";
export const getRoomTypesService = async () => {

    return {

        success: true,

        status: 200,

        data: await getAllRoomTypes(),

    };

};

export const getRoomTypeService = async (id) => {

    const roomType =
        await getRoomTypeById(id);

    if (!roomType) {

        return {

            success:false,

            status:404,

            message:"Room Type tidak ditemukan."

        };

    }

    return {

        success:true,

        status:200,

        data:roomType

    };

};

export const createRoomTypeService = async (data) => {

    const validation = validateRoomType(data);

    if (!validation.isValid) {

        return {
            success: false,
            status: 422,
            errors: validation.errors,
        };

    }

    const id = await createRoomType(data);

    return {

        success: true,

        status: 201,

        message: "Room Type berhasil dibuat.",

        id,

    };

};

export const updateRoomTypeService = async (id, data) => {

    await updateRoomType(id, data);

    return {

        success: true,

        status: 200,

        message: "Room Type berhasil diupdate.",

    };

};

export const deleteRoomTypeService = async (id) => {

    await deleteRoomType(id);

    return {

        success: true,

        status: 200,

        message: "Room Type berhasil dihapus.",

    };

};
