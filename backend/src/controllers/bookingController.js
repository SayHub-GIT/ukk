import { createBookingService, 
    getMyBookingsService,
    getAllBookingsService,
    updateBookingStatusService,
    getBookingByIdService,
  } from "../services/bookingService.js";

export const create = async (req, res) => {

    try {

        const result = await createBookingService(

            req.user.id,

            req.body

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

export const getMine = async(req,res)=>{

    try{

        const result=

        await getMyBookingsService(

            req.user.id

        );

        return res

        .status(result.status)
        .json(result);

    }

    catch(err){

        console.error(err);

        return res.status(500).json({

            success:false,

            message:"Internal Server Error"

        });

    }

}

export const getAll = async (

    req,

    res

) => {

    try {

        const result =

            await getAllBookingsService();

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

export const getById = async (req, res) => {
    try {
        const result = await getBookingByIdService(req.params.id);
        return res.status(result.status).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const updateStatus = async (

    req,

    res

) => {

    try {

        const result =

            await updateBookingStatusService(

                req.params.id,

                req.body.status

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