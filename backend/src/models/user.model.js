import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            trim: true,
            required: function () {
                return this.role === "PROCUREMENT_OFFICER";
            },
        },

        companyName: {
            type: String,
            trim: true,
            required: function () {
                return this.role === "BIDDER";
            },
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true,
        },

        authProvider: {
            type: String,
            enum: ["local", "google"],
            default: "local",
        },

        password: {
            type: String,
            required: function () {
                return this.authProvider === "local";
            },
            minlength: 6,
        },

        role: {
            type: String,
            enum: ["BIDDER", "PROCUREMENT_OFFICER", "ADMIN", "SUPERADMIN"],
            required: true,
        },

        officer_department: {
            type: String,
            trim: true,
        },

        officer_designation: {
            type: String,
            trim: true,
        },

        company_name: {
            type: String,
            trim: true,
        },

        pan_number: {
            type: String,
            trim: true,
        },

        gstin: {
            type: String,
            trim: true,
        },

        phone: {
            type: String,
            trim: true,
        },

        googleId: {
            type: String,
            unique: true,
            sparse: true,
            index: true,
        },

        isVerified: {
            type: Boolean,
            default: false,
        },

        isEmailVerified: {
            type: Boolean,
            default: false,
        },

        verificationCode: {
            type: String,
        },

        verificationCodeExpiry: {
            type: Date,
        },

        refreshToken: {
            type: String,
        },

        forgotPasswordToken: {
            type: String,
        },

        forgotPasswordExpiry: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

userSchema.pre("save", async function () {
    if (this.isVerified && !this.isEmailVerified) this.isEmailVerified = true;
    if (this.isEmailVerified && !this.isVerified) this.isVerified = true;
    if (this.companyName && !this.company_name) this.company_name = this.companyName;
    if (this.company_name && !this.companyName) this.companyName = this.company_name;

    if (!this.password) {
        return;
    }

    if (!this.isModified("password")) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            name: this.name,
            companyName: this.companyName,
            role: this.role,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
        }
    );
};

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
        }
    );
};

const User = mongoose.model("User", userSchema);

export default User;