import pool from "../config/database.js";

export const getAllRoomTypes = async () => {

    const [rows] = await pool.query(
        `
        SELECT *
        FROM room_types
        ORDER BY id DESC
        `
    );

    return rows;

};

export const getRoomTypeById = async (id) => {

    const [rows] = await pool.query(
        `
        SELECT *
        FROM room_types
        WHERE id=?
        LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;

};

export const createRoomType = async (data) => {

    const [result] = await pool.query(

        `INSERT INTO room_types
        (
            name,
            description,
            capacity,
            bed_type,
            room_size,
            base_price,
            total_rooms,
            image
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,

        [
            data.name,
            data.description,
            data.capacity,
            data.bed_type,
            data.room_size,
            data.base_price,
            data.total_rooms,
            data.image
        ]

    );

    return result.insertId;

};

export const updateRoomType = async (id, data) => {

    await pool.query(

        `UPDATE room_types
        SET
            name=?,
            description=?,
            capacity=?,
            bed_type=?,
            room_size=?,
            base_price=?,
            total_rooms=?,
            image=?
        WHERE id=?`,

        [
            data.name,
            data.description,
            data.capacity,
            data.bed_type,
            data.room_size,
            data.base_price,
            data.total_rooms,
            data.image,
            id
        ]

    );

};

export const deleteRoomType = async (id) => {

    await pool.query(

        `
        UPDATE room_types
        SET is_active=0
        WHERE id=?
        `,

        [id]

    );

};