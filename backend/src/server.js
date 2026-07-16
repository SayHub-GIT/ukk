import dotenv from "dotenv";
import profileRoutes from "./routes/profileRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import roomTypeRoutes from "./routes/roomTypeRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import facilityRoutes from "./routes/facilityRoutes.js";
import hotelContentRoutes from "./routes/hotelContentRoutes.js";
import restaurantMenuRoutes from "./routes/restaurantMenuRoutes.js";
import restaurantOrderRoutes from "./routes/restaurantOrderRoutes.js";
import express from "express";
dotenv.config();

import app from "./app.js";
app.use("/api/room-types", roomTypeRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/facilities", facilityRoutes);
app.use("/api/hotel-contents", hotelContentRoutes);
app.use("/api/restaurant-menus", restaurantMenuRoutes);
app.use("/api/restaurant-orders", restaurantOrderRoutes);
app.use("/uploads", express.static("src/uploads"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
======================================
 Hotel API Running
======================================
 Port : ${PORT}
======================================
`);
});
