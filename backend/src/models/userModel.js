import pool from "../config/database.js";

export const findUserByEmail = async (email) => {
  const [rows] = await pool.query(
    `
      SELECT *
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [email]
  );

  return rows[0] || null;
};

export const verifyUserEmail = async (
  connection,
  userId
) => {
  await connection.query(
    `
      UPDATE users
      SET
        is_verified = true,
        email_verified = true,
        verification_token = NULL
      WHERE id = ?
    `,
    [userId]
  );
};

export const findUserByVerificationToken = async (token) => {
  const [rows] = await pool.query(
    `
      SELECT *
      FROM users
      WHERE verification_token = ?
      LIMIT 1
    `,
    [token]
  );

  return rows[0] || null;
};

export const createUser = async (
  connection,
  {
    fullName,
    email,
    password,
    verificationToken,
  }
) => {
  const [result] = await connection.query(
    `
      INSERT INTO users
      (
        full_name,
        email,
        password,
        role,
        is_verified,
        verification_token
      )
      VALUES (?, ?, ?, 'customer', false, ?)
    `,
    [
      fullName,
      email,
      password,
      verificationToken,
    ]
  );

  return result.insertId;
};

export const findUserWithPasswordByEmail = async (email) => {
  const [rows] = await pool.query(
    `
    SELECT *
    FROM users
    WHERE email=?
    LIMIT 1
    `,
    [email]
  );

  return rows[0] || null;
};