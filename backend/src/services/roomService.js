import {
    getAllRooms,
    getRoomById,
    createRoom,
    updateRoom,
    deleteRoom,
    findRoomNumber,
    releaseFinishedBookingRooms,
} from "../models/roomModel.js";

export const getRoomsService = async () => {
    await releaseFinishedBookingRooms();

    return {

        success: true,

        status: 200,

        data: await getAllRooms(),

    };

};

export const getRoomService = async (id) => {
    await releaseFinishedBookingRooms();

    const room = await getRoomById(id);

    if (!room) {

        return {

            success: false,

            status: 404,

            message: "Room tidak ditemukan.",

        };

    }

    return {

        success: true,

        status: 200,

        data: room

    };

};

export const createRoomService = async (data) => {

    const existingRoom = await findRoomNumber(data.room_number);

    if (existingRoom) {
        return {
            success: false,
            status: 409,
            message: "Nomor kamar sudah digunakan."
        };
    }

    // Normalize empty price_override to null so MySQL doesn't reject
    if (data.price_override === "" || data.price_override === undefined) {
        data.price_override = null;
    }

    const id = await createRoom(data);

    return {
        success: true,
        status: 201,
        message: "Room berhasil dibuat.",
        data: {
            id
        }
    };

};

export const updateRoomService = async (id, data) => {
    // Reject manual "occupied" status - only system can set it
    if (data.room_status === "occupied") {
        return {
            success: false,
            status: 400,
            message: "Status 'Occupied' hanya dapat diubah secara otomatis melalui proses Check In."
        };
    }

    // Normalize empty price_override to null so MySQL doesn't reject
    if (data.price_override === "" || data.price_override === undefined) {
        data.price_override = null;
    }

    await updateRoom(id, data);

    return {

        success: true,

        status: 200,

        message: "Room berhasil diupdate."

    };

}
export const deleteRoomService = async(id)=>{

    await deleteRoom(id);

    return{

        success:true,

        status:200,

        message:"Room berhasil dihapus."

    };

}