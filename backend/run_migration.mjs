import mysql from "mysql2/promise";

const c = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "hotel",
  multipleStatements: true,
});

const sql = `
SET FOREIGN_KEY_CHECKS = 0;

ALTER TABLE restaurant_orders MODIFY booking_id INT NULL;
ALTER TABLE restaurant_orders MODIFY room_id INT NULL;
ALTER TABLE restaurant_orders ADD COLUMN user_id INT NULL AFTER room_id;
ALTER TABLE restaurant_orders ADD COLUMN order_code VARCHAR(30) NULL AFTER id;
ALTER TABLE restaurant_orders MODIFY order_status ENUM('ordered','paid','pending','processing','completed','cancelled') NOT NULL DEFAULT 'ordered';
ALTER TABLE payments MODIFY booking_id INT NULL;
ALTER TABLE payments ADD COLUMN restaurant_order_id INT NULL AFTER booking_id;

SET FOREIGN_KEY_CHECKS = 1;
`;

try {
  await c.query(sql);
  console.log("Migration OK");
} catch (e) {
  console.log("Error:", e.message);
}

await c.end();
