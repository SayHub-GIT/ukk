import {

    dashboardService

} from "../services/dashboardService.js";

export const dashboard = async (req,res)=>{

    try{

        const result=await dashboardService();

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