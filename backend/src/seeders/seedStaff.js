import bcrypt from "bcryptjs";
import pool from "../config/database.js";

const seed = async () => {

    const passwordAdmin = await bcrypt.hash("admin321", 10);
    const passwordManager = await bcrypt.hash("manager321", 10);
    const passwordReceptionist = await bcrypt.hash("resepsionis321", 10);

    const users = [

        {
            full_name: "Administrator",
            email: "admin@hotel.com",
            password: passwordAdmin,
            role: "admin"
        },

        {
            full_name: "Manager Hotel",
            email: "manager@hotel.com",
            password: passwordManager,
            role: "manager"
        },

        {
            full_name: "Receptionist",
            email: "receptionist@hotel.com",
            password: passwordReceptionist,
            role: "receptionist"
        }

    ];

    for (const user of users) {

        const [exist] = await pool.query(
            "SELECT id FROM users WHERE email=?",
            [user.email]
        );

        if (exist.length > 0) {

            console.log(user.email + " sudah ada.");
            continue;

        }

        await pool.query(

            `INSERT INTO users
            (
                full_name,
                email,
                password,
                role,
                is_verified
            )
            VALUES (?, ?, ?, ?, 1)`,

            [
                user.full_name,
                user.email,
                user.password,
                user.role
            ]

        );

        console.log(user.email + " berhasil dibuat.");

    }

    process.exit();

};

seed();