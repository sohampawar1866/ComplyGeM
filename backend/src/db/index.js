import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const isProduction = process.env.NODE_ENV === "production";

        const uri = isProduction
            ? process.env.MONGODB_URI           // Atlas in production
            : (process.env.MONGODB_LOCAL_URI    // Local Docker in development
                || "mongodb://127.0.0.1:27017/complygem");

        if (!uri) {
            throw new Error(
                "No MongoDB URI configured. Set MONGODB_URI (production) or MONGODB_LOCAL_URI (development)."
            );
        }

        console.log(`[DB] Connecting to MongoDB (${isProduction ? "Atlas / production" : "local Docker / development"})...`);

        const connectionInstance = await mongoose.connect(
            uri,
            { serverSelectionTimeoutMS: 5000 }
        );

        console.log(
            `[DB] MongoDB connected: ${connectionInstance.connection.host}`
        );
    } catch (error) {
        console.error("MongoDB connection failed:", error.message || error);
        throw error;
    }
};

export default connectDB;