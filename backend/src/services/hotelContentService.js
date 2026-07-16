import{

    getAllHotelContents,
    getHotelContentById,
    getHotelContentByKey,
    createHotelContent,
    updateHotelContent,
    deleteHotelContent

}from "../models/hotelContentModel.js";

export const getHotelContentsService=async()=>{

    return{

        success:true,

        status:200,

        data:await getAllHotelContents()

    };

};

export const getHotelContentService=async(id)=>{

    const data=await getHotelContentById(id);

    if(!data){

        return{

            success:false,

            status:404,

            message:"Content tidak ditemukan."

        };

    }

    return{

        success:true,

        status:200,

        data

    };

};

export const createHotelContentService=async(data)=>{

    const exist=await getHotelContentByKey(

        data.content_key

    );

    if(exist){

        return{

            success:false,

            status:409,

            message:"Content Key sudah digunakan."

        };

    }

    const id=await createHotelContent(data);

    return{

        success:true,

        status:201,

        message:"Content berhasil dibuat.",

        data:{id}

    };

};

export const updateHotelContentService=async(id,data)=>{

    await updateHotelContent(id,data);

    return{

        success:true,

        status:200,

        message:"Content berhasil diupdate."

    };

};

export const deleteHotelContentService=async(id)=>{

    await deleteHotelContent(id);

    return{

        success:true,

        status:200,

        message:"Content berhasil dihapus."

    };

};