import { z } from "zod";
import User from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";

const registerBidder = asyncHandler(async (req, res) => {
    const bidderSchema = z
        .object({
            companyName: z
                .string()
                .trim()
                .min(1, "Company name is required"),

            email: z
                .string()
                .trim()
                .email("Invalid email address"),

            password: z
                .string()
                .min(6, "Password must be at least 6 characters"),

            confirmPassword: z
                .string()
                .min(1, "Confirm password is required"),
        })
        .refine((data) => data.password === data.confirmPassword, {
            message: "Passwords do not match",
            path: ["confirmPassword"],
        });

    const validatedData = bidderSchema.safeParse(req.body);

    if (!validatedData.success) {
        throw new ApiError(
            400,
            "Validation failed",
            validatedData.error.issues
        );
    }

    const { companyName, email, password } = validatedData.data;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new ApiError(
            409,
            "An account with this email already exists"
        );
    }

    const user = await User.create({
        companyName,
        email,
        password,
        role: "BIDDER",
        authProvider: "local",
    });

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken -verificationCode -forgotPasswordToken"
    );

    if (!createdUser) {
        throw new ApiError(
            500,
            "Something went wrong while creating bidder account"
        );
    }

    return res.status(201).json(
        new ApiResponse(
            201,
            {
                user: createdUser,
            },
            "Bidder registered successfully"
        )
    );
});

const loginBidder = asyncHandler(async (req, res) => {
    const bidderSchema = z.object({
        email: z
            .string()
            .trim()
            .email("Invalid email address"),

        password: z
            .string()
            .min(1, "Password is required"),
    });

    const validatedData = bidderSchema.safeParse(req.body);

    if (!validatedData.success) {
        throw new ApiError(
            400,
            "Validation failed",
            validatedData.error.issues
        );
    }

    const { email, password } = validatedData.data;

    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(
            401,
            "Invalid email or password"
        );
    }

    if (user.role !== "BIDDER") {
        throw new ApiError(
            403,
            "Access denied"
        );
    }

    if (user.authProvider !== "local") {
        throw new ApiError(
            401,
            "Invalid email or password"
        );
    }

    const isPasswordValid = await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(
            401,
            "Invalid email or password"
        );
    }

    if (!user.isVerified) {
        throw new ApiError(
            403,
            "Please verify your email before logging in"
        );
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;

    await user.save({ validateBeforeSave: false });

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -verificationCode -verificationCodeExpiry -forgotPasswordToken -forgotPasswordExpiry"
    );

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    };

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,
                },
                "Bidder logged in successfully"
            )
        );
});

const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1,
            },
        },
        {
            new: true,
        }
    );

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    };

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(
            new ApiResponse(
                200,
                null,
                "User logged out successfully"
            )
        );
});

export {
    registerBidder,
    loginBidder,
    logoutUser,
};