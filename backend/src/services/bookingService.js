import {
    createPayment,
    getPaymentByBooking,
} from "../models/paymentModel.js";
import pool from "../config/database.js";

import {
    findGuestByUserId,
    findRoomById,
    createBooking,
    updateRoomStatus,
    getBookingsByGuest,
    getAllBookings,
    getBookingById,
    updateBookingStatus,
    updateRoomStatusByBooking,
} from "../models/bookingModel.js";

export const createBookingService = async (userId, data) => {

    // Cari guest berdasarkan user login
    const guest = await findGuestByUserId(userId);

    if (!guest) {
        return {
            success: false,
            status: 404,
            message: "Guest tidak ditemukan."
        };
    }

    // Cari room
    const room = await findRoomById(data.room_id);
    if (!room) {
        return {
            success: false,
            status: 404,
            message: "Room tidak ditemukan."
        };
    }

    // Cek status kamar
  if (room.room_status !== "available") {

    return {

        success:false,

        status:409,

        message:`Room tidak dapat dipesan karena statusnya ${room.room_status}.`

    };

}
    
    // Hitung jumlah malam
    const nights =
        (
            new Date(data.check_out) -
            new Date(data.check_in)
        ) / (1000 * 60 * 60 * 24);

    if (nights <= 0) {
        return {
            success: false,
            status: 400,
            message: "Tanggal checkout harus setelah checkin."
        };
    }

    // Harga kamar
    const roomPrice =
        room.price_override ??
        room.base_price;

    const totalPrice =
        roomPrice * nights;

    // Generate booking code
    const bookingCode =
        "BK" + Date.now();

    const connection = await pool.getConnection();
    let id;
    let paymentId;
    let invoiceNumber;

    try {
        await connection.beginTransaction();

        // Simpan booking
        id = await createBooking({

            booking_code: bookingCode,

            guest_id: guest.id,

            room_id: data.room_id,

            check_in: data.check_in,

            check_out: data.check_out,

            adult_guest: data.adult_guest,

            child_guest: data.child_guest,

            total_price: totalPrice,

            special_request:
                data.special_request || null

        }, connection);

        const existingPayment = await getPaymentByBooking(id);

        if (!existingPayment) {
            invoiceNumber = `INV-${bookingCode}`;
            paymentId = await createPayment({
                booking_id: id,
                invoice_number: invoiceNumber,
                payment_method: "midtrans_snap",
                amount: totalPrice
            }, connection);
        }

        // Room tetap available sampai Admin melakukan approve
        await connection.commit();
    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }

    return {

        success: true,

        status: 201,

        message: "Booking berhasil.",

        data: {

            id,

            booking_code: bookingCode,

            total_price: totalPrice,

            payment_id: paymentId,

            invoice_number: invoiceNumber

        }

    };

};

export const getMyBookingsService = async (userId) => {

    const guest = await findGuestByUserId(userId);

    if (!guest) {

        return {

            success:false,

            status:404,

            message:"Guest tidak ditemukan."

        };

    }

    const bookings = await getBookingsByGuest(

        guest.id

    );

    return{

        success:true,

        status:200,

        data:bookings

    };

};

export const getAllBookingsService = async () => {

    const bookings = await getAllBookings();

    return {

        success: true,

        status: 200,

        data: bookings

    };

};

export const getBookingByIdService = async (id) => {
    const booking = await getBookingById(id);
    if (!booking) {
        return {
            success: false,
            status: 404,
            message: "Booking tidak ditemukan."
        };
    }
    return {
        success: true,
        status: 200,
        data: booking
    };
};

export const updateBookingStatusService = async (

    bookingId,

    status

) => {

    const booking = await getBookingById(

        bookingId

    );

    if (!booking) {

        return {

            success: false,

            status: 404,

            message: "Booking tidak ditemukan."

        };

    }

    await updateBookingStatus(

        bookingId,

        status

    );

    // confirmed → room menjadi booked
    if (status === "confirmed") {
        await updateRoomStatusByBooking(
            bookingId,
            "booked"
        );
    }

    // checked_in → room menjadi occupied
    if (status === "checked_in") {
        await updateRoomStatusByBooking(
            bookingId,
            "occupied"
        );
    }

    // checked_out / cancelled → room kembali available
    if (
        status === "checked_out" ||
        status === "cancelled"
    ) {
        await updateRoomStatusByBooking(
            bookingId,
            "available"
        );
    }

    return {

        success: true,

        status: 200,

        message: "Status booking berhasil diubah."

    };

};