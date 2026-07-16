import pool from "../config/database.js";

const getLocalDateString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

export const releaseFinishedBookingRooms = async () => {
    const today = getLocalDateString();

    await pool.query(
        `
        UPDATE rooms r
        SET r.room_status = 'available'
        WHERE r.room_status IN ('booked', 'occupied')
          AND EXISTS (
              SELECT 1
              FROM bookings b
              WHERE b.room_id = r.id
                AND b.booking_status IN ('pending', 'confirmed', 'checked_in')
                AND b.check_out <= ?
          )
          AND NOT EXISTS (
              SELECT 1
              FROM bookings b
              WHERE b.room_id = r.id
                AND b.booking_status IN ('pending', 'confirmed', 'checked_in')
                AND b.check_out > ?
          )
        `,
        [today, today]
    );
};

export const getAllRooms = async () => {

    const [rows] = await pool.query(`
        SELECT
            r.id,
            r.room_number,
            r.floor,
            r.price_override,
            r.room_status,
            r.notes,

            rt.id AS room_type_id,
            rt.name AS room_type_name,
            rt.capacity,
            rt.base_price

        FROM rooms r

        INNER JOIN room_types rt
        ON rt.id = r.room_type_id

        WHERE rt.is_active = 1

        ORDER BY r.room_number ASC
    `);

    return rows;

};

export const getRoomById = async (id) => {

    const [rows] = await pool.query(
        `
        SELECT
            r.*,
            rt.name AS room_type_name,
            rt.capacity,
            rt.base_price

        FROM rooms r

        INNER JOIN room_types rt
        ON rt.id = r.room_type_id

        WHERE r.id=?
        LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;

};

export const createRoom = async (

    data
) => {

    const [result] = await pool.query(

        `
        INSERT INTO rooms
        (
            room_type_id,
            room_number,
            floor,
            price_override,
            room_status,
            notes
        )
        VALUES
        (
            ?, ?, ?, ?, ?, ?
        )
        `,

        [

            data.room_type_id,

            data.room_number,

            data.floor,

            data.price_override,

            data.room_status,

            data.notes

        ]

    );

    return result.insertId;

};

export const updateRoom = async (
    id,
    data
) => {

    await pool.query(

        `
        UPDATE rooms
        SET

            room_type_id=?,

            room_number=?,

            floor=?,

            price_override=?,

            room_status=?,

            notes=?

        WHERE id=?

        `,

        [

            data.room_type_id,

            data.room_number,

            data.floor,

            data.price_override,

            data.room_status,

            data.notes,

            id

        ]

    );

};

export const deleteRoom = async (id)=>{

    await pool.query(

        `
        DELETE FROM rooms
        WHERE id=?
        `,

        [id]

    );

};

export const findRoomNumber = async (roomNumber)=>{

    const [rows]=await pool.query(

        `
        SELECT *
        FROM rooms
        WHERE room_number=?
        LIMIT 1
        `,

        [roomNumber]

    );

    return rows[0]||null;

}
