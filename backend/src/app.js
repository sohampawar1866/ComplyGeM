import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import passport from "./config/passport.js";


const app = express();

app.use(
    cors({
        origin: process.env.CORS_ORIGIN || "http://localhost:5173",
        credentials: true,
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

import authRoutes from "./routes/auth.routes.js";

app.use(passport.initialize());

app.use("/api/v1/auth", authRoutes);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "ComplyGeM Backend is running",
    });
});

export { app };