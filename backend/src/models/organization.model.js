import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        code: {
            type: String,
            unique: true,
            uppercase: true,
            trim: true,
            sparse: true,
        },
        department: {
            type: String,
            trim: true,
        },
        contactEmail: {
            type: String,
            lowercase: true,
            trim: true,
        },
        address: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

const Organization = mongoose.model("Organization", organizationSchema);

export default Organization;
