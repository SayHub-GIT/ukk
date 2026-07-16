

export const createGuest = async (
  connection,
  {
    userId,
    phone,
    identityNumber,
    gender = "male",
  }
) => {
  const [result] = await connection.query(
    `
      INSERT INTO guests
      (
        user_id,
        phone,
        identity_number,
        gender
      )
      VALUES (?, ?, ?, ?)
    `,
    [
      userId,
      phone,
      identityNumber,
      gender,
    ]
  );

  return result.insertId;
};