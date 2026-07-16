import {
    createPaymentService,
    getMyPaymentsService,
    getAllPaymentsService,
    notificationService,
    syncPaymentStatusService,
    getPendingPaymentsService
} from "../services/paymentService.js";

export const create = async (req, res) => {

    try {

        const result = await createPaymentService(

            req.body.booking_id,

            req.body.payment_method,

            req.user.id

        );

        return res
            .status(result.status)
            .json(result);

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

export const myPayments = async (req, res) => {

    try {

        const result = await getMyPaymentsService(

            req.user.id

        );

        return res

        .status(result.status)

        .json(result);

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

export const index = async (req, res) => {

    try {

        const result = await getAllPaymentsService();

        return res

            .status(result.status)

            .json(result);

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};


export const notification = async (req, res) => {

    console.log("========== MIDTRANS WEBHOOK ==========");
    console.log(req.body);


    try{

        const result =
        await notificationService(req.body);

        return res
        .status(200)
        .json(result);


    }catch(err){

        console.error(err);


        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        });

    }

};

// Sync payment status from Midtrans (admin only)
export const syncStatus = async (req, res) => {
    try {
        const { invoice } = req.body;
        
        if (!invoice) {
            return res.status(400).json({
                success: false,
                message: "Invoice number required"
            });
        }

        const result = await syncPaymentStatusService(invoice);

        return res.status(result.success ? 200 : 404).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// Get pending payments for admin review
export const pendingPayments = async (req, res) => {
    try {
        const result = await getPendingPaymentsService();

        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};