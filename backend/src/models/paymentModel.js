import pool from "../config/database.js";

export const createPayment = async (data, connection = pool) => {

    const [result] = await connection.query(

        `
        INSERT INTO payments
        (
            booking_id,
            restaurant_order_id,
            invoice_number,
            payment_method,
            amount,
            payment_status
        )
        VALUES
        (
            ?, ?, ?, ?, ?, 'pending'
        )
        `,

        [

            data.booking_id || null,

            data.restaurant_order_id || null,

            data.invoice_number,

            data.payment_method,

            data.amount

        ]

    );

    return result.insertId;

};

export const getPaymentByBooking = async (bookingId)=>{

    const [rows]=await pool.query(

        `
        SELECT *
        FROM payments
        WHERE booking_id=?
        LIMIT 1
        `,

        [bookingId]

    );

    return rows[0]||null;

};

export const getAllPayments = async()=>{

    const [rows]=await pool.query(

        `
        SELECT

            p.*,

            b.booking_code,

            u.full_name

        FROM payments p

        INNER JOIN bookings b
        ON b.id=p.booking_id

        INNER JOIN guests g
        ON g.id=b.guest_id

        INNER JOIN users u
        ON u.id=g.user_id

        ORDER BY p.created_at DESC

        `

    );

    return rows;

};

export const updatePaymentStatus = async(

    id,

    status

)=>{

    await pool.query(

        `
        UPDATE payments

        SET

            payment_status=?,

            paid_at = CASE WHEN ? = 'paid' THEN NOW() ELSE NULL END

        WHERE id=?

        `,

        [

            status,
            status,

            id

        ]

    );

};

export const getPaymentsByUser = async (userId) => {

    const [rows] = await pool.query(

        `
        SELECT

            p.*,

            b.booking_code,

            r.room_number,

            rt.name AS room_type

        FROM payments p

        INNER JOIN bookings b
            ON b.id = p.booking_id

        INNER JOIN guests g
            ON g.id = b.guest_id

        INNER JOIN rooms r
            ON r.id = b.room_id

        INNER JOIN room_types rt
            ON rt.id = r.room_type_id

        WHERE g.user_id = ?

        ORDER BY p.created_at DESC
        `,

        [userId]

    );

    return rows;

};

export const getPaymentById = async (id) => {

    const [rows] = await pool.query(

        `
        SELECT *
        FROM payments
        WHERE id=?
        LIMIT 1
        `,

        [id]

    );

    return rows[0] || null;

};

export const getPaymentByInvoice = async (invoice) => {

    const [rows] = await pool.query(

        `
        SELECT *
        FROM payments
        WHERE invoice_number=?
        LIMIT 1
        `,

        [invoice]

    );

    return rows[0] || null;

};

// Get all pending payments for admin sync
export const getPendingPayments = async () => {

    const [rows] = await pool.query(

        `
        SELECT
            p.id,
            p.invoice_number,
            p.booking_id,
            p.restaurant_order_id,
            p.amount,
            b.booking_code
        FROM payments p
        LEFT JOIN bookings b ON b.id = p.booking_id
        WHERE p.payment_status = 'pending'
        ORDER BY p.created_at DESC
        `

    );

    return rows;

};