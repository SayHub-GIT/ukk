import {
    getRoomService,
    getRoomsService,
    createRoomService,
    updateRoomService,
    deleteRoomService,
} from "../services/roomService.js";

export const getAll = async (req,res)=>{

    try{

        const result=
        await getRoomsService();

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

};

export const getById = async(req,res)=>{

    try{

        const result=
        await getRoomService(req.params.id);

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

};

export const create = async (req, res) => {

    try {

        const result = await createRoomService(req.body);

        return res.status(result.status).json(result);

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};

export const update = async (req,res)=>{

    try{

        const result = await updateRoomService(

            req.params.id,

            req.body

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

export const destroy = async(req,res)=>{

    try{

        const result =
        await deleteRoomService(

            req.params.id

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