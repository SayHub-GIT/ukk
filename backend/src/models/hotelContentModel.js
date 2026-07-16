import pool from "../config/database.js";

export const getAllHotelContents = async () => {

    const [rows] = await pool.query(

        `
        SELECT *
        FROM hotel_contents
        ORDER BY id ASC
        `

    );

    return rows;

};

export const getHotelContentById = async(id)=>{

    const [rows]=await pool.query(

        `
        SELECT *
        FROM hotel_contents
        WHERE id=?
        LIMIT 1
        `,

        [id]

    );

    return rows[0]||null;

};

export const getHotelContentByKey = async(key)=>{

    const [rows]=await pool.query(

        `
        SELECT *
        FROM hotel_contents
        WHERE content_key=?
        LIMIT 1
        `,

        [key]

    );

    return rows[0]||null;

};

export const createHotelContent=async(data)=>{

    const [result]=await pool.query(

        `
        INSERT INTO hotel_contents
        (

            content_key,

            title,

            subtitle,

            content,

            image,

            button_text,

            button_link,

            is_active

        )

        VALUES

        (

            ?,?,?,?,?,?,?,?

        )

        `,

        [

            data.content_key,

            data.title,

            data.subtitle,

            data.content,

            data.image,

            data.button_text,

            data.button_link,

            data.is_active

        ]

    );

    return result.insertId;

};

export const updateHotelContent=async(id,data)=>{

    await pool.query(

        `
        UPDATE hotel_contents

        SET

            content_key=?,

            title=?,

            subtitle=?,

            content=?,

            image=?,

            button_text=?,

            button_link=?,

            is_active=?

        WHERE id=?

        `,

        [

            data.content_key,

            data.title,

            data.subtitle,

            data.content,

            data.image,

            data.button_text,

            data.button_link,

            data.is_active,

            id

        ]

    );

};

export const deleteHotelContent=async(id)=>{

    await pool.query(

        `
        DELETE
        FROM hotel_contents
        WHERE id=?
        `,

        [id]

    );

};