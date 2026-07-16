import pool from "../config/database.js";

export const getDashboardStatistics = async () => {

    const [[booking]] = await pool.query(`
        SELECT
            COUNT(*) AS total_booking,

            SUM(booking_status='pending') AS pending_booking,

            SUM(booking_status='confirmed') AS confirmed_booking,

            SUM(booking_status='checked_in') AS checked_in,

            SUM(booking_status='checked_out') AS checked_out,

            SUM(booking_status='cancelled') AS cancelled_booking
        FROM bookings
    `);

    const [[room]] = await pool.query(`
        SELECT
            COUNT(*) AS total_room,

            SUM(room_status='available') AS available_room,

            SUM(room_status='occupied') AS occupied_room,

            SUM(room_status='maintenance') AS maintenance_room
        FROM rooms
    `);

    const [[customer]] = await pool.query(`
        SELECT
            COUNT(*) AS total_customer
        FROM guests
    `);

    const [[payment]] = await pool.query(`
        SELECT
            IFNULL(SUM(amount),0) AS revenue
        FROM payments
        WHERE payment_status='paid'
    `);

    // Restaurant revenue - using order_status 'paid' (set by payment webhook)
    const [[restaurantPayment]] = await pool.query(`
        SELECT
            IFNULL(SUM(total_price),0) AS revenue
        FROM restaurant_orders
        WHERE order_status='paid'
    `);

    // Revenue by time period
    const today = new Date().toISOString().slice(0, 10);
    const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
    const firstDayOfYear = new Date(new Date().getFullYear(), 0, 1).toISOString().slice(0, 10);

    const [[revenueToday]] = await pool.query(`
        SELECT
            IFNULL(SUM(amount),0) AS revenue
        FROM payments
        WHERE payment_status='paid' AND DATE(created_at) = ?
    `, [today]);

    const [[revenueMonth]] = await pool.query(`
        SELECT
            IFNULL(SUM(amount),0) AS revenue
        FROM payments
        WHERE payment_status='paid' AND DATE(created_at) >= ?
    `, [firstDayOfMonth]);

    const [[revenueYear]] = await pool.query(`
        SELECT
            IFNULL(SUM(amount),0) AS revenue
        FROM payments
        WHERE payment_status='paid' AND DATE(created_at) >= ?
    `, [firstDayOfYear]);

    // Restaurant revenue by time period
    const [[restaurantRevenueToday]] = await pool.query(`
        SELECT
            IFNULL(SUM(total_price),0) AS revenue
        FROM restaurant_orders
        WHERE order_status='paid' AND DATE(created_at) = ?
    `, [today]);

    const [[restaurantRevenueMonth]] = await pool.query(`
        SELECT
            IFNULL(SUM(total_price),0) AS revenue
        FROM restaurant_orders
        WHERE order_status='paid' AND DATE(created_at) >= ?
    `, [firstDayOfMonth]);

    const [[restaurantRevenueYear]] = await pool.query(`
        SELECT
            IFNULL(SUM(total_price),0) AS revenue
        FROM restaurant_orders
        WHERE order_status='paid' AND DATE(created_at) >= ?
    `, [firstDayOfYear]);

    // Total restaurant orders
    const [[restaurantOrders]] = await pool.query(`
        SELECT
            COUNT(*) AS total_orders
        FROM restaurant_orders
    `);

    // Guest with active bookings - join with guests to get user_id
    const [[activeGuests]] = await pool.query(`
        SELECT
            COUNT(DISTINCT g.user_id) AS active_guests
        FROM bookings b
        INNER JOIN guests g ON g.id = b.guest_id
        WHERE b.booking_status IN ('confirmed', 'checked_in', 'checked_out')
    `);

    // New guests this month - using users table
    const [[newGuestsMonth]] = await pool.query(`
        SELECT
            COUNT(*) AS new_guests
        FROM users
        WHERE role = 'customer' AND DATE(created_at) >= ?
    `, [firstDayOfMonth]);

    return {
        booking,
        room,
        customer,
        payment,
        restaurant: {
            revenue: Number(restaurantPayment.revenue) || 0,
            revenue_today: Number(restaurantRevenueToday.revenue) || 0,
            revenue_month: Number(restaurantRevenueMonth.revenue) || 0,
            revenue_year: Number(restaurantRevenueYear.revenue) || 0,
            total_orders: restaurantOrders.total_orders
        },
        revenue: {
            today: Number(revenueToday.revenue) || 0,
            month: Number(revenueMonth.revenue) || 0,
            year: Number(revenueYear.revenue) || 0
        },
        guest: {
            active: activeGuests.active_guests,
            new_this_month: newGuestsMonth.new_guests
        }
    };

};