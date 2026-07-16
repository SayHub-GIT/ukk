import pool from "../config/database.js";

export const getAllFacilities = async () => {

    const [rows] = await pool.query(

        `
        SELECT *
        FROM facilities
        ORDER BY id ASC
        `

    );

    return rows;

};

export const getFacilityById = async (id) => {

    const [rows] = await pool.query(

        `
        SELECT *
        FROM facilities
        WHERE id=?
        LIMIT 1
        `,

        [id]

    );

    return rows[0] || null;

};

export const createFacility = async (data) => {

    const [result] = await pool.query(

        `
        INSERT INTO facilities
        (
            name,
            icon,
            image,
            description,
            is_active
        )

        VALUES
        (
            ?, ?, ?, ?, ?
        )
        `,

        [

            data.name,

            data.icon,

            data.image,

            data.description,

            data.is_active

        ]

    );

    return result.insertId;

};

export const updateFacility = async (id, data) => {

    await pool.query(

        `
        UPDATE facilities

        SET

            name=?,

            icon=?,

            image=?,

            description=?,

            is_active=?

        WHERE id=?
        `,

        [

            data.name,

            data.icon,

            data.image,

            data.description,

            data.is_active,

            id

        ]

    );

};

export const deleteFacility = async (id) => {

    await pool.query(

        `
        DELETE FROM facilities
        WHERE id=?
        `,

        [id]

    );

};

export const findFacilityByName = async (name) => {

    const [rows] = await pool.query(

        `
        SELECT *
        FROM facilities

        WHERE name=?

        LIMIT 1
        `,

        [name]

    );

    return rows[0] || null;

};