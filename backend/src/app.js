import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import session from "express-session";
import morgan from "morgan";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use(compression());

app.use(morgan("dev"));

app.use(express.json());

app.use(express.urlencoded({
  extended: true,
}));

app.use(cookieParser());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "aurevia-secret",
    resave: false,
    saveUninitialized: true,
    cookie: {
      sameSite: "lax",
      secure: false,
      maxAge: 1000 * 60 * 15,
    },
  }),
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Hotel Online Booking API",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/payments", paymentRoutes);
export default app;