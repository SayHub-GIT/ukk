import midtransClient from "midtrans-client";
import snap from "../config/midtrans.js";
import {
    createPayment,
    getPaymentByBooking,
    getAllPayments,
    updatePaymentStatus,
    getPaymentsByUser,
    getPaymentById,
    getPaymentByInvoice,
    getPendingPayments
} from "../models/paymentModel.js";

import { updateOrderStatus } from "../models/restaurantOrderModel.js";
import { reduceMenuStockService } from "./restaurantOrderService.js";

import {
    getBookingById,
    updateBookingStatus,
    updateRoomStatusByBooking
} from "../models/bookingModel.js";
import { env } from "../config/env.js";

const coreApi = new midtransClient.CoreApi({
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY
});

export const createPaymentService = async (
    bookingId,
    paymentMethod,
    userId
) => {
    const booking = await getBookingById(bookingId);

    if (!booking) {
        return {
            success: false,
            status: 404,
            message: "Booking tidak ditemukan."
        };
    }

    if (
        userId &&
        booking.user_id &&
        Number(booking.user_id) !== Number(userId)
    ) {
        return {
            success: false,
            status: 404,
            message: "Booking tidak ditemukan."
        };
    }

    let payment = await getPaymentByBooking(bookingId);

    if (!payment) {
        const invoice = "INV-" + booking.booking_code;

        const id = await createPayment({
            booking_id: bookingId,
            invoice_number: invoice,
            payment_method: paymentMethod || "midtrans_snap",
            amount: booking.total_price
        });

        payment = await getPaymentById(id);
    }

    if (payment.payment_status === "paid") {
        return {
            success: false,
            status: 409,
            message: "Payment sudah dibayar."
        };
    }

    const transaction = await snap.createTransaction({
        transaction_details: {
            order_id: payment.invoice_number,
            gross_amount: Number(payment.amount)
        },
        customer_details: {
            first_name: booking.full_name,
            email: booking.email
        },
        callbacks: {
            finish: `${env.FRONTEND_URL}/payments/result?status=success`,
            error: `${env.FRONTEND_URL}/payments/result?status=failed`,
            pending: `${env.FRONTEND_URL}/payments/result?status=pending`
        }
    }).catch((err) => {
        console.error("Midtrans error:", err.message);
        return null;
    });

    if (!transaction?.token) {
        return {
            success: false,
            status: 502,
            message: "Payment gateway tidak tersedia. Periksa konfigurasi Midtrans server key.",
        };
    }

    return {
        success: true,
        status: 200,
        message: "Checkout payment siap.",
        data: {
            id: payment.id,
            invoice: payment.invoice_number,
            snap_token: transaction.token,
            redirect_url: transaction.redirect_url
        }
    };
};

export const getMyPaymentsService = async (userId) => {
    const payments = await getPaymentsByUser(userId);

    return {
        success: true,
        status: 200,
        data: payments
    };
};

export const getAllPaymentsService = async () => {
    const payments = await getAllPayments();

    return {
        success: true,
        status: 200,
        data: payments
    };
};


export const notificationService = async (body) => {
    console.log("========== MIDTRANS WEBHOOK ==========");
    console.log("Raw body:", JSON.stringify(body, null, 2));

    const orderId = body.order_id;
    const transactionStatus = body.transaction_status;
    const paymentType = body.payment_type;

    console.log(`Order ID: ${orderId}`);
    console.log(`Transaction Status: ${transactionStatus}`);
    console.log(`Payment Type: ${paymentType}`);

    // Try to find payment by invoice number
    let payment = await getPaymentByInvoice(orderId);

    if (!payment) {
        console.log(`Payment not found by invoice: ${orderId}`);
        // Try to find by removing INV- prefix if present
        const cleanOrderId = orderId?.replace(/^INV-/, "");
        if (cleanOrderId && cleanOrderId !== orderId) {
            console.log(`Trying with cleaned order ID: ${cleanOrderId}`);
            payment = await getPaymentByInvoice(`INV-${cleanOrderId}`);
        }
    }

    if (!payment) {
        console.log(`Payment still not found. Available payments in DB:`);
        // Log all pending payments for debugging
        const allPayments = await getAllPayments();
        const pendingPayments = allPayments.filter(p => p.payment_status === "pending");
        console.log("Pending payments:", pendingPayments.map(p => ({ id: p.id, invoice: p.invoice_number, booking_id: p.booking_id })));
        
        return {
            success: false,
            message: `Payment tidak ditemukan untuk order_id: ${orderId}`
        };
    }

    console.log(`Found payment: id=${payment.id}, invoice=${payment.invoice_number}, current_status=${payment.payment_status}`);

    // Handle settlement/capture - only update payment_status to paid
    if (transactionStatus === "settlement" || transactionStatus === "capture") {
        try {
            await updatePaymentStatus(payment.id, "paid");
            console.log(`Updated payment ${payment.id} to paid`);

            // Update restaurant order status to paid if this is a restaurant payment
            if (payment.restaurant_order_id) {
                await updateOrderStatus(payment.restaurant_order_id, "paid");
                console.log(`Updated restaurant order ${payment.restaurant_order_id} to paid`);
                
                // Reduce stock after successful payment
                await reduceMenuStockService(payment.restaurant_order_id);
                console.log(`Reduced stock for restaurant order ${payment.restaurant_order_id}`);
            }

            // Booking tetap pending — menunggu approval Admin
            // Room status tidak diubah di sini

            return {
                success: true,
                message: "Payment Success"
            };
        } catch (err) {
            console.error("Error updating payment status:", err);
            return {
                success: false,
                message: "Gagal mengupdate status pembayaran"
            };
        }
    }

    // Handle deny/cancel/expire - update to failed
    if (transactionStatus === "deny" || transactionStatus === "cancel" || transactionStatus === "expire") {
        try {
            await updatePaymentStatus(payment.id, "failed");
            console.log(`Updated payment ${payment.id} to failed`);

            // Only update booking status if this is a hotel booking payment
            if (payment.booking_id) {
                await updateBookingStatus(payment.booking_id, "cancelled");
                console.log(`Updated booking ${payment.booking_id} to cancelled`);
            }

            return {
                success: true,
                message: "Payment Failed"
            };
        } catch (err) {
            console.error("Error updating payment status:", err);
            return {
                success: false,
                message: "Gagal mengupdate status pembayaran"
            };
        }
    }

    // For pending or other statuses
    console.log(`Transaction status is: ${transactionStatus} - no action taken`);
    return {
        success: true,
        message: `Payment ${transactionStatus}`
    };
};

// Sync payment status from Midtrans for admin
export const syncPaymentStatusService = async (invoiceNumber) => {
    try {
        // Get status from Midtrans
        const status = await coreApi.transactionStatus(invoiceNumber);
        
        console.log(`Midtrans status for ${invoiceNumber}:`, status);

        // Find payment in database
        const payment = await getPaymentByInvoice(invoiceNumber);
        
        if (!payment) {
            return {
                success: false,
                message: `Payment tidak ditemukan untuk invoice: ${invoiceNumber}`
            };
        }

        // Map Midtrans status to our status
        const transactionStatus = status.transaction_status;
        
        if (transactionStatus === "settlement" || transactionStatus === "capture") {
            await updatePaymentStatus(payment.id, "paid");
            console.log(`Synced payment ${payment.id} to paid`);

            // Update restaurant order status to paid if this is a restaurant payment
            if (payment.restaurant_order_id) {
                await updateOrderStatus(payment.restaurant_order_id, "paid");
                
                // Reduce stock after successful payment
                await reduceMenuStockService(payment.restaurant_order_id);
            }

            return {
                success: true,
                message: "Payment synced to paid",
                data: { ...payment, payment_status: "paid" }
            };
        }

        if (transactionStatus === "deny" || transactionStatus === "cancel" || transactionStatus === "expire") {
            await updatePaymentStatus(payment.id, "failed");
            console.log(`Synced payment ${payment.id} to failed`);

            if (payment.booking_id) {
                await updateBookingStatus(payment.booking_id, "cancelled");
            }

            return {
                success: true,
                message: "Payment synced to failed",
                data: { ...payment, payment_status: "failed" }
            };
        }

        return {
            success: true,
            message: `Payment status is ${transactionStatus}`,
            data: { ...payment, payment_status: transactionStatus }
        };
    } catch (err) {
        console.error("Error syncing payment status:", err.message);
        return {
            success: false,
            message: err.message || "Gagal sync status pembayaran"
        };
    }
};

// Get all pending payments for admin to review
export const getPendingPaymentsService = async () => {
    const payments = await getPendingPayments();

    return {
        success: true,
        status: 200,
        data: payments
    };
};