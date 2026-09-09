import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const uri = process.env.NODE_ENV === "production"
            ? (process.env.MONGODB_URI || process.env.MONGODB_LOCAL_URI)
            : (process.env.MONGODB_LOCAL_URI || process.env.MONGODB_URI)
            || "mongodb://127.0.0.1:27017/complygem";

        console.log(`[DB] Attempting MongoDB connection...`);

        try {
            const connectionInstance = await mongoose.connect(uri, {
                serverSelectionTimeoutMS: 3000,
            });
            console.log(`[DB] MongoDB connected successfully: ${connectionInstance.connection.host}`);
            return;
        } catch (localErr) {
            console.warn(`[DB] Primary connection to ${uri} failed (${localErr.message}). Initiating fallback...`);

            try {
                const { MongoMemoryServer } = await import("mongodb-memory-server");
                const mongod = await MongoMemoryServer.create();
                const memUri = mongod.getUri();

                console.log(`[DB] MongoMemoryServer instance initialized at ${memUri}`);
                const connectionInstance = await mongoose.connect(memUri);
                console.log(`[DB] In-memory MongoDB connected: ${connectionInstance.connection.host}`);

                // Auto-seed in-memory database with default CPCL officers and tenders
                console.log("[DB] Seeding in-memory database with CPCL officers & tenders...");
                const { seedDatabase } = await import("./seedDatabase.js");
                await seedDatabase({ skipConnect: true });
                console.log("[DB] In-memory database successfully seeded!");
            } catch (fallbackErr) {
                console.error("[DB] MongoMemoryServer fallback failed:", fallbackErr.message);
                throw localErr;
            }
        }
    } catch (error) {
        console.error("MongoDB connection failed:", error.message || error);
        throw error;
    }
};

export default connectDB;
