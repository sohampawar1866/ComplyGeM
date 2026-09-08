import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import passport from "./config/passport.js";

import authRouter from "./routes/auth.routes.js";
import tenderRouter from "./routes/tender.routes.js";
import bidRouter from "./routes/bid.routes.js";
import documentRouter from "./routes/document.routes.js";
import complianceRouter from "./routes/compliance.routes.js";
import adminRouter from "./routes/admin.routes.js";
import dashboardRouter from "./routes/dashboard.routes.js";
import govMockRouter from "./routes/govMock.routes.js";

import { errorHandler } from "./middlewares/error.middleware.js";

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
app.use(passport.initialize());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/tenders", tenderRouter);
app.use("/api/v1/bids", bidRouter);
app.use("/api/v1/documents", documentRouter);
app.use("/api/v1/compliance", complianceRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/dashboard", dashboardRouter);
app.use("/api/v1/gov", govMockRouter);

app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        service: "ComplyGeM Backend REST API",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
    });
});

app.get("/", (req, res) => {
    res.status(200).json({
        message: "ComplyGeM Backend is running",
    });
});

app.use(errorHandler);

export { app };
