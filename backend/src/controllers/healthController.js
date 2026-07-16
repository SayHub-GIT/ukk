
import { success, error } from "../utils/response.js";
import pool from "../config/database.js";

export const databaseHealth = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS database_status");

    return success(
      res,
      "Database connected successfully",
      rows[0]
    );
  } catch (err) {
    console.error(err);

    return error(
      res,
      "Database connection failed",
      500
    );
  }
};