import { v4 as uuidv4 } from "uuid";
import pool from "../config/database.js";
import { env } from "../config/env.js";
import { validateRegister } from "../validators/authValidator.js";
import { hashPassword } from "../utils/hashPassword.js";
import { 
    findUserByEmail,
    createUser,
    findUserByVerificationToken,
    verifyUserEmail,
  findUserWithPasswordByEmail, }
from "../models/userModel.js";
import {
  createGuest,
} from "../models/guestModel.js";
import sendVerificationEmail from "../utils/email/sendVerificationEmail.js";
import { comparePassword } from "../utils/comparePassword.js";
import { generateToken } from "../utils/generateToken.js";
import { validateLogin } from "../validators/authValidator.js";

export const registerService = async (data) => {
  
  // Validasi
  const validation = validateRegister(data);

  if (!validation.isValid) {
    return {
      success: false,
      status: 422,
      message: "Validasi gagal.",
      errors: validation.errors,
    };
  }

  const {
    full_name,
    email,
    password,
    phone,
    identity_number,
  } = data;

  // Cek email
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    return {
      success: false,
      status: 409,
      message: "Email sudah terdaftar.",
    };
  }

  const hashedPassword = await hashPassword(password);
  const verificationToken = uuidv4();
console.log("=================================");
console.log("REGISTER REQUEST");
console.log("TOKEN :", verificationToken);
console.log("EMAIL :", email);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const userId = await createUser(connection, {
  fullName: full_name,
  email,
  password: hashedPassword,
  verificationToken,
});
    await createGuest(connection, {
      userId,
      phone,
      identityNumber: identity_number,
      gender: data.gender || "male",
    });

    await connection.commit();

    const verificationUrl = `${env.FRONTEND_URL}/verify-email/${verificationToken}`;

    let verificationMessage =
      "Registrasi berhasil. Silakan cek email untuk verifikasi.";

    try {
      await sendVerificationEmail(
        email,
        full_name,
        verificationUrl
      );
      console.log("EMAIL SUCCESS");
    } catch (emailErr) {
    console.error("Verification email failed:", emailErr.message);

    throw new Error("Verification email could not be sent.");
}

    return {
      success: true,
      status: 201,
      message: verificationMessage,
    };
  } catch (err) {
    console.log("EMAIL FAILED");
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

export const verifyEmailService = async (token) => {
console.log("TOKEN DARI URL :", token);
    const user = await findUserByVerificationToken(token);
console.log("HASIL QUERY :", user);
    if (!user) {
        return {
            success: false,
            status: 404,
            message: "Token verifikasi tidak valid."
        };
    }

    const connection = await pool.getConnection();

    try {

        await connection.beginTransaction();

        await verifyUserEmail(connection, user.id);

        await connection.commit();

        return {
            success: true,
            status: 200,
            message: "Email berhasil diverifikasi."
        };

    } catch (err) {

        await connection.rollback();

        throw err;

    } finally {

        connection.release();

    }

};

export const loginService = async (data) => {

  const validation = validateLogin(data);

  if (!validation.isValid) {
    return {
      success: false,
      status: 422,
      message: "Validasi gagal.",
      errors: validation.errors,
    };
  }

  const { email, password } = data;

  const user = await findUserWithPasswordByEmail(email);

  if (!user) {
    return {
      success: false,
      status: 401,
      message: "Email atau password salah.",
    };
  }

  const isMatch = await comparePassword(
    password,
    user.password
  );

  if (!isMatch) {
    return {
      success: false,
      status: 401,
      message: "Email atau password salah.",
    };
  }

  if (!user.email_verified) {
  return {
    success: false,
    status: 403,
    message: "Silakan verifikasi email terlebih dahulu.",
  };
}

  const token = generateToken(user);

  delete user.password;
  delete user.verification_token;
  delete user.reset_password_token;

  return {
    success: true,
    status: 200,
    message: "Login berhasil.",
    token,
    user,
  };
};