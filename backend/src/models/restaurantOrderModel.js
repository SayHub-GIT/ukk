import pool from "../config/database.js";

export const createOrder = async (data, connection = pool) => {
    const [result] = await connection.query(
        `
        INSERT INTO restaurant_orders
        (order_code, booking_id, room_id, user_id, total_price, order_status)
        VALUES (?, ?, ?, ?, ?, 'ordered')
        `,
        [data.order_code, data.booking_id || null, data.room_id || null, data.user_id, data.total_price]
    );
    return result.insertId;
};

export const createOrderDetail = async (data, connection = pool) => {
    const [result] = await connection.query(
        `
        INSERT INTO restaurant_order_details
        (restaurant_order_id, menu_id, quantity, price, subtotal)
        VALUES (?, ?, ?, ?, ?)
        `,
        [data.restaurant_order_id, data.menu_id, data.quantity, data.price, data.subtotal]
    );
    return result.insertId;
};

export const getOrderById = async (id) => {
    const [rows] = await pool.query(
        `
        SELECT ro.*, u.full_name, u.email
        FROM restaurant_orders ro
        INNER JOIN users u ON u.id = ro.user_id
        WHERE ro.id = ?
        LIMIT 1
        `,
        [id]
    );
    return rows[0] || null;
};

export const getOrderDetails = async (orderId) => {
    const [rows] = await pool.query(
        `
        SELECT rod.*, rm.name AS menu_name, rm.category, rm.image
        FROM restaurant_order_details rod
        INNER JOIN restaurant_menus rm ON rm.id = rod.menu_id
        WHERE rod.restaurant_order_id = ?
        ORDER BY rod.id ASC
        `,
        [orderId]
    );
    return rows;
};

export const getOrdersByUser = async (userId) => {
    const [rows] = await pool.query(
        `
        SELECT *
        FROM restaurant_orders
        WHERE user_id = ?
        ORDER BY created_at DESC
        `,
        [userId]
    );
    return rows;
};

export const getAllOrders = async () => {
    const [rows] = await pool.query(
        `
        SELECT ro.*, u.full_name, u.email
        FROM restaurant_orders ro
        INNER JOIN users u ON u.id = ro.user_id
        ORDER BY ro.created_at DESC
        `
    );
    return rows;
};

export const updateOrderStatus = async (id, status) => {
    await pool.query(
        `UPDATE restaurant_orders SET order_status = ? WHERE id = ?`,
        [status, id]
    );
};

export const findOrderByCode = async (orderCode) => {
    const [rows] = await pool.query(
        `SELECT * FROM restaurant_orders WHERE order_code = ? LIMIT 1`,
        [orderCode]
    );
    return rows[0] || null;
};
