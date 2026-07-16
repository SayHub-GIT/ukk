import {
    getRoomTypesService,
    getRoomTypeService,
    createRoomTypeService,
    updateRoomTypeService,
    deleteRoomTypeService
} from "../services/roomTypeService.js";

export const getAll = async (req,res)=>{

    try{

        const result=
        await getRoomTypesService();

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
        await getRoomTypeService(req.params.id);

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

export const create = async (req,res)=>{

    try{

        const result =
        await createRoomTypeService(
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

export const update = async (req,res)=>{

    try{

        const result =
        await updateRoomTypeService(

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
        await deleteRoomTypeService(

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