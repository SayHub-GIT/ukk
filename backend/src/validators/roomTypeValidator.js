export const validateRoomType = (data) => {

    const errors = {};

    if (!data.name)
        errors.name = "Nama wajib diisi.";

    if (!data.base_price)
        errors.base_price = "Harga wajib diisi.";

    if (!data.capacity)
        errors.capacity = "Capacity wajib diisi.";

    return {

        isValid:
            Object.keys(errors).length === 0,

        errors,

    };

};