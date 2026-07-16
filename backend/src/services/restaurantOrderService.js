import pool from "../config/database.js";
import {
    createOrder,
    createOrderDetail,
    getOrderById,
    getOrderDetails,
    getOrdersByUser,
    getAllOrders,
    updateOrderStatus,
    findOrderByCode,
} from "../models/restaurantOrderModel.js";
import { getRestaurantMenuById, getMenuWithStock, updateMenuStock } from "../models/restaurantMenuModel.js";
import { createPayment, getPaymentById, getPaymentByInvoice, updatePaymentStatus } from "../models/paymentModel.js";
import snap from "../config/midtrans.js";
import { env } from "../config/env.js";

export const createRestaurantOrderService = async (userId, items) => {
    if (!items || items.length === 0) {
        return { success: false, status: 400, message: "Item pesanan kosong." };
    }

    // Validate stock for all items first
    for (const item of items) {
        const menu = await getMenuWithStock(item.menu_id);
        if (!menu) {
            return { success: false, status: 404, message: `Menu ID ${item.menu_id} tidak ditemukan.` };
        }
        if (!menu.is_available) {
            return { success: false, status: 409, message: `Menu ${menu.name} sedang tidak tersedia.` };
        }
        const qty = Math.max(1, Number(item.quantity) || 1);
        if (qty > menu.stock) {
            return { success: false, status: 409, message: `Stok ${menu.name} tidak mencukupi. Tersedia: ${menu.stock}, diminta: ${qty}.` };
        }
    }

    let totalPrice = 0;
    const validatedItems = [];

    for (const item of items) {
        const menu = await getRestaurantMenuById(item.menu_id);
        const qty = Math.max(1, Number(item.quantity) || 1);
        const subtotal = Number(menu.price) * qty;
        totalPrice += subtotal;
        validatedItems.push({ menu, qty, subtotal });
    }

    const orderCode = "RST" + Date.now();
    const connection = await pool.getConnection();
    let orderId;

    try {
        await connection.beginTransaction();

        orderId = await createOrder({
            order_code: orderCode,
            booking_id: null,
            room_id: null,
            user_id: userId,
            total_price: totalPrice,
        }, connection);

        for (const vi of validatedItems) {
            await createOrderDetail({
                restaurant_order_id: orderId,
                menu_id: vi.menu.id,
                quantity: vi.qty,
                price: Number(vi.menu.price),
                subtotal: vi.subtotal,
            }, connection);
        }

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
        message: "Pesanan berhasil dibuat.",
        data: { id: orderId, order_code: orderCode, total_price: totalPrice }
    };
};

export const payRestaurantOrderService = async (orderId, userId) => {
    const order = await getOrderById(orderId);
    if (!order) {
        return { success: false, status: 404, message: "Pesanan tidak ditemukan." };
    }
    if (Number(order.user_id) !== Number(userId)) {
        return { success: false, status: 404, message: "Pesanan tidak ditemukan." };
    }
    if (order.order_status === "paid") {
        return { success: false, status: 409, message: "Pesanan sudah dibayar." };
    }

    const invoice = "INV-" + order.order_code;
    const pid = await createPayment({
        booking_id: null,
        restaurant_order_id: orderId,
        invoice_number: invoice,
        payment_method: "midtrans_snap",
        amount: order.total_price,
    });

    const payment = await getPaymentById(pid);

    const transaction = await snap.createTransaction({
        transaction_details: {
            order_id: payment.invoice_number,
            gross_amount: Number(payment.amount),
        },
        customer_details: {
            first_name: order.full_name,
            email: order.email,
        },
        callbacks: {
            finish: `${env.FRONTEND_URL}/my-restaurant-orders`,
            error: `${env.FRONTEND_URL}/my-restaurant-orders`,
            pending: `${env.FRONTEND_URL}/my-restaurant-orders`,
        }
    }).catch((err) => {
        console.error("Midtrans error:", err.message);
        return null;
    });

    if (!transaction?.token) {
        return {
            success: false,
            status: 502,
            message: "Payment gateway tidak tersedia.",
        };
    }

    return {
        success: true,
        status: 200,
        message: "Pembayaran siap.",
        data: {
            id: payment.id,
            invoice: payment.invoice_number,
            snap_token: transaction.token,
            redirect_url: transaction.redirect_url,
        },
    };
};

export const getMyRestaurantOrdersService = async (userId) => {
    const orders = await getOrdersByUser(userId);
    return { success: true, status: 200, data: orders };
};

export const getRestaurantOrderDetailService = async (orderId, userId) => {
    const order = await getOrderById(orderId);
    if (!order) return { success: false, status: 404, message: "Pesanan tidak ditemukan." };
    if (userId && Number(order.user_id) !== Number(userId)) {
        return { success: false, status: 404, message: "Pesanan tidak ditemukan." };
    }
    const details = await getOrderDetails(orderId);
    return { success: true, status: 200, data: { ...order, items: details } };
};

export const getAllRestaurantOrdersService = async () => {
    const orders = await getAllOrders();
    return { success: true, status: 200, data: orders };
};

// Reduce stock after payment is successful
export const reduceMenuStockService = async (orderId) => {
    const details = await getOrderDetails(orderId);
    
    for (const detail of details) {
        const menu = await getMenuWithStock(detail.menu_id);
        if (menu) {
            const newStock = Math.max(0, menu.stock - detail.quantity);
            await updateMenuStock(detail.menu_id, newStock);
        }
    }
};