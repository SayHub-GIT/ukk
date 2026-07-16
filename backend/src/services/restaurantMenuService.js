import {

    getAllRestaurantMenus,
    getRestaurantMenuById,
    findRestaurantMenuByName,
    createRestaurantMenu,
    updateRestaurantMenu,
    deleteRestaurantMenu,
    updateMenuStock,
    getMenuWithStock

} from "../models/restaurantMenuModel.js";

export const getRestaurantMenusService = async () => {

    return {

        success: true,

        status: 200,

        data: await getAllRestaurantMenus()

    };

};

export const getRestaurantMenuService = async (id) => {

    const menu = await getRestaurantMenuById(id);

    if (!menu) {

        return {

            success: false,

            status: 404,

            message: "Menu tidak ditemukan."

        };

    }

    return {

        success: true,

        status: 200,

        data: menu

    };

};

export const createRestaurantMenuService = async (data) => {

    const exist = await findRestaurantMenuByName(data.name);

    if (exist) {

        return {

            success: false,

            status: 409,

            message: "Menu sudah ada."

        };

    }

    // Auto-set is_available based on stock
    const stock = Number(data.stock) || 0;
    const isAvailable = stock > 0 ? 1 : 0;

    const id = await createRestaurantMenu({
        ...data,
        is_available: data.is_available !== undefined ? data.is_available : isAvailable
    });

    return {

        success: true,

        status: 201,

        message: "Menu berhasil dibuat.",

        data: { id }

    };

};

export const updateRestaurantMenuService = async (id, data) => {
    // Auto-set is_available based on stock if stock is being updated
    if (data.stock !== undefined) {
        const stock = Number(data.stock) || 0;
        data.is_available = stock > 0 ? 1 : 0;
    }

    await updateRestaurantMenu(id, data);

    return {

        success: true,

        status: 200,

        message: "Menu berhasil diupdate."

    };

};

export const deleteRestaurantMenuService = async (id) => {
    // Check if menu has been used in orders
    const menu = await getRestaurantMenuById(id);
    if (!menu) {
        return {
            success: false,
            status: 404,
            message: "Menu tidak ditemukan."
        };
    }

    // Soft delete: set is_available to 0 instead of hard delete
    // This preserves order history while making menu unavailable for new orders
    await updateRestaurantMenu(id, {
        ...menu,
        is_available: 0
    });

    return {

        success: true,

        status: 200,

        message: "Menu berhasil dinonaktifkan. Menu tidak dapat dipesan lagi."

    };

};