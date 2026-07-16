import pool from "../config/database.js";

export const findGuestByUserId = async (userId) => {

    const [rows] = await pool.query(
        `
        SELECT *
        FROM guests
        WHERE user_id=?
        LIMIT 1
        `,
        [userId]
    );

    return rows[0] || null;

};

export const findRoomById = async (id) => {

    const [rows] = await pool.query(
        `
        SELECT

            r.*,

            rt.base_price

        FROM rooms r

        INNER JOIN room_types rt
        ON rt.id=r.room_type_id

        WHERE r.id=?

        LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;

};

export const createBooking = async (data, connection = pool) => {
    const [result] = await connection.query(
        `
        INSERT INTO bookings
        (
            booking_code,
            guest_id,
            room_id,
            check_in,
            check_out,
            adult_guest,
            child_guest,
            total_price,
            booking_status,
            special_request
        )
        VALUES
        (
            ?,?,?,?,?,?,?,?,?,?
        )
        `,
        [
            data.booking_code,
            data.guest_id,
            data.room_id,
            data.check_in,
            data.check_out,
            data.adult_guest,
            data.child_guest,
            data.total_price,
            "pending",
            data.special_request,
        ]
    );

    return result.insertId;
};

export const updateRoomStatus = async (
    roomId,
    status,
    connection = pool
) => {
    await connection.query(
        `
        UPDATE rooms
        SET room_status=?
        WHERE id=?
        `,
        [status, roomId]
    );
};

export const hasRoomBookingConflict = async (
    roomId,
    checkIn,
    checkOut
) => {
    const [rows] = await pool.query(
        `
        SELECT 1
        FROM bookings
        WHERE room_id = ?
          AND booking_status IN ('pending', 'confirmed', 'checked_in')
          AND NOT (check_out <= ? OR check_in >= ?)
        LIMIT 1
        `,
        [roomId, checkIn, checkOut]
    );

    return rows.length > 0;
};

export const getBookingsByGuest = async (guestId) => {

    const [rows] = await pool.query(
        `
        SELECT
            b.*,
            r.room_number,
            rt.name AS room_type,
            rt.base_price,
            p.payment_status,
            p.invoice_number
        FROM bookings b
        INNER JOIN rooms r
            ON r.id = b.room_id
        INNER JOIN room_types rt
            ON rt.id = r.room_type_id
        LEFT JOIN payments p
            ON p.booking_id = b.id
        WHERE b.guest_id = ?
        ORDER BY b.created_at DESC
        `,
        [guestId]
    );

    return rows;

};

export const getAllBookings = async () => {
    const [rows] = await pool.query(
        `
        SELECT
            b.*,
            u.id AS user_id,
            u.full_name,
            u.email,
            g.phone,
            r.room_number,
            rt.name AS room_type,
            p.payment_status,
            p.invoice_number
        FROM bookings b
        INNER JOIN guests g
            ON g.id = b.guest_id
        INNER JOIN users u
            ON u.id = g.user_id
        INNER JOIN rooms r
            ON r.id = b.room_id
        INNER JOIN room_types rt
            ON rt.id = r.room_type_id
        LEFT JOIN payments p
            ON p.booking_id = b.id
        ORDER BY b.created_at DESC
        `
    );

    return rows;

};

export const getBookingById = async (id) => {
    const [rows] = await pool.query(
        `
        SELECT
            b.*,
            u.full_name,
            u.email,
            r.room_number,
            rt.name AS room_type,
            p.payment_status,
            p.invoice_number
        FROM bookings b
        INNER JOIN guests g
            ON g.id = b.guest_id
        INNER JOIN users u
            ON u.id = g.user_id
        INNER JOIN rooms r
            ON r.id = b.room_id
        INNER JOIN room_types rt
            ON rt.id = r.room_type_id
        LEFT JOIN payments p
            ON p.booking_id = b.id
        WHERE b.id=?
        LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;

};

export const updateBookingStatus = async(

    id,

    status

)=>{

    await pool.query(

        `
        UPDATE bookings
        SET booking_status=?
        WHERE id=?
        `,

        [

            status,

            id

        ]

    );

}

export const updateRoomStatusByBooking = async(

    bookingId,

    roomStatus

)=>{

    await pool.query(

        `
        UPDATE rooms

        SET room_status=?

        WHERE id=(

            SELECT room_id

            FROM bookings

            WHERE id=?

        )
        `,

        [

            roomStatus,

            bookingId

        ]

    );

}
