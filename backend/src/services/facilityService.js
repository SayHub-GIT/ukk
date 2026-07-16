import {

    getAllFacilities,
    getFacilityById,
    createFacility,
    updateFacility,
    deleteFacility,
    findFacilityByName

} from "../models/facilityModel.js";

export const getFacilitiesService = async () => {

    return {

        success: true,

        status: 200,

        data: await getAllFacilities()

    };

};

export const getFacilityService = async (id) => {

    const facility = await getFacilityById(id);

    if (!facility) {

        return {

            success: false,

            status: 404,

            message: "Facility tidak ditemukan."

        };

    }

    return {

        success: true,

        status: 200,

        data: facility

    };

};

export const createFacilityService = async (data) => {

    const existing = await findFacilityByName(data.name);

    if (existing) {

        return {

            success: false,

            status: 409,

            message: "Facility sudah ada."

        };

    }

    const id = await createFacility(data);

    return {

        success: true,

        status: 201,

        message: "Facility berhasil ditambahkan.",

        data: {

            id

        }

    };

};

export const updateFacilityService = async (id, data) => {

    await updateFacility(id, data);

    return {

        success: true,

        status: 200,

        message: "Facility berhasil diupdate."

    };

};

export const deleteFacilityService = async (id) => {

    await deleteFacility(id);

    return {

        success: true,

        status: 200,

        message: "Facility berhasil dihapus."

    };

};