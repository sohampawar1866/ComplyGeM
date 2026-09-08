import http from "http";
import dotenv from "dotenv";
import connectDB from "./db/index.js";
import { app } from "./app.js";
import { configurePassport } from "./config/passport.js";
import { initSocketIO } from "./sockets/socket.gateway.js";
import { initWorkers } from "./jobs/index.js";

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: "./.env" });

configurePassport();

const server = http.createServer(app);
const io = initSocketIO(server);

app.set("io", io);

const startServer = async () => {
    try {
        await connectDB();
        console.log("MongoDB connection established.");
    } catch (err) {
        console.warn(`[WARN] MongoDB not connected (${err.message || err}). Running in offline DB mode...`);
    }

    try {
        await initWorkers();
    } catch (workerErr) {
        console.warn("[WARN] Failed to initialize background workers:", workerErr.message);
    }

    const PORT = process.env.PORT || 8000;
    server.listen(PORT, () => {
        console.log(`ComplyGeM Backend is running at port ${PORT}`);
    });
};

startServer();