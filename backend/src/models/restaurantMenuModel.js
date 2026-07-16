import pool from "../config/database.js";

export const getAllRestaurantMenus = async () => {

    const [rows] = await pool.query(`
        SELECT *
        FROM restaurant_menus
        ORDER BY id ASC
    `);

    return rows;

};

export const getRestaurantMenuById = async (id) => {

    const [rows] = await pool.query(
        `
        SELECT *
        FROM restaurant_menus
        WHERE id=?
        LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;

};

export const findRestaurantMenuByName = async (name) => {

    const [rows] = await pool.query(
        `
        SELECT *
        FROM restaurant_menus
        WHERE name=?
        LIMIT 1
        `,
        [name]
    );

    return rows[0] || null;

};

export const createRestaurantMenu = async (data) => {

    const [result] = await pool.query(
        `
        INSERT INTO restaurant_menus
        (
            name,
            category,
            description,
            price,
            stock,
            image,
            is_available
        )

        VALUES
        (
            ?,?,?,?,?,?,?
        )
        `,
        [

            data.name,

            data.category,

            data.description,

            data.price,

            data.stock,

            data.image,

            data.is_available

        ]
    );

    return result.insertId;

};

export const updateRestaurantMenu = async (id, data) => {

    await pool.query(
        `
        UPDATE restaurant_menus

        SET

            name=?,

            category=?,

            description=?,

            price=?,

            stock=?,

            image=?,

            is_available=?

        WHERE id=?
        `,
        [

            data.name,

            data.category,

            data.description,

            data.price,

            data.stock,

            data.image,

            data.is_available,

            id

        ]
    );

};

export const deleteRestaurantMenu = async (id) => {

    await pool.query(

        `
        DELETE
        FROM restaurant_menus
        WHERE id=?
        `,

        [id]

    );

};

// Update stock and auto-set is_available based on stock
export const updateMenuStock = async (id, newStock) => {
    const isAvailable = newStock > 0 ? 1 : 0;
    await pool.query(
        `
        UPDATE restaurant_menus
        SET stock = ?, is_available = ?
        WHERE id = ?
        `,
        [newStock, isAvailable, id]
    );
};

// Get menu with stock for validation
export const getMenuWithStock = async (id) => {
    const [rows] = await pool.query(
        `
        SELECT id, name, stock, is_available
        FROM restaurant_menus
        WHERE id = ?
        LIMIT 1
        `,
        [id]
    );
    return rows[0] || null;
};