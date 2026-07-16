import multer from "multer";
import path from "path";
import fs from "fs";

const storage = (folder) => {

    return multer.diskStorage({

        destination(req, file, cb) {

            const uploadPath = `src/uploads/${folder}`;

            if (!fs.existsSync(uploadPath)) {

                fs.mkdirSync(uploadPath, {

                    recursive: true

                });

            }

            cb(null, uploadPath);

        },

        filename(req, file, cb) {

            const ext = path.extname(file.originalname);

            cb(

                null,

                Date.now() + "-" + Math.round(Math.random() * 9999) + ext

            );

        }

    });

};

const imageFilter = (req, file, cb) => {

    const allow = [

        "image/png",

        "image/jpeg",

        "image/jpg",

        "image/webp"

    ];

    if (!allow.includes(file.mimetype)) {

        return cb(

            new Error("Format gambar tidak didukung.")

        );

    }

    cb(null, true);

};

export const uploadRoomType = multer({

    storage: storage("roomtypes"),

    fileFilter: imageFilter,

    limits: {

        fileSize: 2 * 1024 * 1024

    }

});

export const uploadFacility = multer({

    storage: storage("facilities"),

    fileFilter: imageFilter,

    limits: {

        fileSize: 2 * 1024 * 1024

    }

});

export const uploadRestaurant = multer({

    storage: storage("restaurant"),

    fileFilter: imageFilter,

    limits: {

        fileSize: 2 * 1024 * 1024

    }

});

export const uploadHotel = multer({

    storage: storage("hotel"),

    fileFilter: imageFilter,

    limits: {

        fileSize: 2 * 1024 * 1024

    }

});