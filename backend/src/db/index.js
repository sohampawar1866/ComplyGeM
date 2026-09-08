import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/complygem";
        const connectionInstance = await mongoose.connect(
            uri,
            { serverSelectionTimeoutMS: 2500 }
        );

        console.log(
            `MongoDB connected: ${connectionInstance.connection.host}`
        );
    } catch (error) {
        console.error("MongoDB connection failed:", error.message || error);
        throw error;
    }
};

export default connectDB;