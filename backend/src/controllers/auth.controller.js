import { z } from "zod";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import crypto from "crypto";
import {
    sendVerificationEmail,
    sendPasswordResetEmail,
} from "../services/email.service.js";


const generateAccessAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId);

        if (!user) {
            throw new ApiError(404, "User not found");
        }

        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;

        await user.save({
            validateBeforeSave: false,
        });

        return {
            accessToken,
            refreshToken,
        };
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }

        console.error(
            "Error while generating access and refresh tokens:",
            error
        );

        throw new ApiError(
            500,
            "Something went wrong while generating access and refresh tokens"
        );
    }
};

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
                .email("Invalid email address")
                .transform((value) => value.toLowerCase()),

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

    // Generate secure email verification token
    const verificationCode = crypto.randomBytes(32).toString("hex");

    // Token valid for 15 minutes
    const verificationCodeExpiry = new Date(
        Date.now() + 15 * 60 * 1000
    );

    const user = await User.create({
        companyName,
        email,
        password,
        role: "BIDDER",
        authProvider: "local",
        isVerified: false,
        verificationCode,
        verificationCodeExpiry,
    });

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken -verificationCode -verificationCodeExpiry -forgotPasswordToken -forgotPasswordExpiry"
    );

    if (!createdUser) {
        throw new ApiError(
            500,
            "Something went wrong while creating bidder account"
        );
    }

    // Verification link handled by backend
    const verificationUrl =
        `${process.env.BACKEND_URL}/api/v1/auth/bidder/verify-email` +
        `?token=${verificationCode}&email=${encodeURIComponent(email)}`;

    try {
        await sendVerificationEmail({
            email,
            name: companyName,
            verificationUrl,
        });
    } catch (error) {
        // Remove user if verification email could not be sent
        await User.findByIdAndDelete(user._id);

        throw new ApiError(
            500,
            "Account could not be created because verification email could not be sent"
        );
    }

    return res.status(201).json(
        new ApiResponse(
            201,
            {
                user: createdUser,
            },
            "Bidder registered successfully. Please verify your email."
        )
    );
});

const verifyBidderEmail = asyncHandler(async (req, res) => {
    const { token, email } = req.query;

    if (!token || !email) {
        throw new ApiError(
            400,
            "Verification token and email are required"
        );
    }

    const user = await User.findOne({
        email: email.toLowerCase(),
        verificationCode: token,
    });

    if (!user) {
        throw new ApiError(
            400,
            "Invalid or expired verification link"
        );
    }

    if (
        !user.verificationCodeExpiry ||
        user.verificationCodeExpiry < new Date()
    ) {
        throw new ApiError(
            400,
            "Verification link has expired"
        );
    }

    if (user.isVerified) {
        return res.redirect(
            `${process.env.CORS_ORIGIN}/bidder/login?verified=already`
        );
    }

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpiry = undefined;

    await user.save({
        validateBeforeSave: false,
    });

    return res.redirect(
        `${process.env.CORS_ORIGIN}/bidder/login?verified=true`
    );
});

const forgotPassword = asyncHandler(async (req, res) => {
    const forgotPasswordSchema = z.object({
        email: z
            .string()
            .trim()
            .email("Invalid email address")
            .transform((value) => value.toLowerCase()),
    });

    const validatedData = forgotPasswordSchema.safeParse(req.body);

    if (!validatedData.success) {
        throw new ApiError(
            400,
            "Validation failed",
            validatedData.error.issues
        );
    }

    const { email } = validatedData.data;

    const user = await User.findOne({ email });

    // Security: don't reveal whether account exists
    if (!user) {
        return res.status(200).json(
            new ApiResponse(
                200,
                null,
                "If an account exists with this email, a password reset link has been sent."
            )
        );
    }

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Valid for 15 minutes
    const resetTokenExpiry = new Date(
        Date.now() + 15 * 60 * 1000
    );

    user.forgotPasswordToken = resetToken;
    user.forgotPasswordExpiry = resetTokenExpiry;

    await user.save({
        validateBeforeSave: false,
    });

    const resetUrl =
        `${process.env.BACKEND_URL}/api/v1/auth/reset-password` +
        `?token=${resetToken}&email=${encodeURIComponent(email)}`;

    try {
        await sendPasswordResetEmail({
            email,
            name: user.name || user.companyName,
            resetUrl,
        });
    } catch (error) {
        // Clean up token if email could not be sent
        user.forgotPasswordToken = undefined;
        user.forgotPasswordExpiry = undefined;

        await user.save({
            validateBeforeSave: false,
        });

        throw new ApiError(
            500,
            "Password reset email could not be sent"
        );
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "If an account exists with this email, a password reset link has been sent."
        )
    );
});

const resetPassword = asyncHandler(async (req, res) => {
    const resetPasswordSchema = z
        .object({
            token: z.string().min(1, "Reset token is required"),

            email: z
                .string()
                .trim()
                .email("Invalid email address")
                .transform((value) => value.toLowerCase()),

            password: z
                .string()
                .min(6, "Password must be at least 6 characters"),

            confirmPassword: z
                .string()
                .min(1, "Confirm password is required"),
        })
        .refine(
            (data) => data.password === data.confirmPassword,
            {
                message: "Passwords do not match",
                path: ["confirmPassword"],
            }
        );

    const validatedData = resetPasswordSchema.safeParse(req.body);

    if (!validatedData.success) {
        throw new ApiError(
            400,
            "Validation failed",
            validatedData.error.issues
        );
    }

    const {
        token,
        email,
        password,
    } = validatedData.data;

    const user = await User.findOne({
        email,
        forgotPasswordToken: token,
    });

    if (!user) {
        throw new ApiError(
            400,
            "Invalid or expired password reset link"
        );
    }

    if (
        !user.forgotPasswordExpiry ||
        user.forgotPasswordExpiry < new Date()
    ) {
        throw new ApiError(
            400,
            "Password reset link has expired"
        );
    }

    user.password = password;

    // Token becomes unusable after successful reset
    user.forgotPasswordToken = undefined;
    user.forgotPasswordExpiry = undefined;

    await user.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Password reset successfully"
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

    const { accessToken, refreshToken } =
    await generateAccessAndRefreshToken(user._id);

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

const registerOfficer = asyncHandler(async (req, res) => {
    const officerSchema = z
        .object({
            name: z
                .string()
                .trim()
                .min(1, "Name is required"),

            email: z
                .string()
                .trim()
                .email("Invalid email address")
                .transform((value) => value.toLowerCase()),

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

    const validatedData = officerSchema.safeParse(req.body);

    if (!validatedData.success) {
        throw new ApiError(
            400,
            "Validation failed",
            validatedData.error.issues
        );
    }

    const { name, email, password } = validatedData.data;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new ApiError(
            409,
            "An account with this email already exists"
        );
    }

    // Generate secure email verification token
    const verificationCode = crypto.randomBytes(32).toString("hex");

    // Token valid for 15 minutes
    const verificationCodeExpiry = new Date(
        Date.now() + 15 * 60 * 1000
    );

    const user = await User.create({
        name,
        email,
        password,
        role: "PROCUREMENT_OFFICER",
        authProvider: "local",
        isVerified: false,
        verificationCode,
        verificationCodeExpiry,
    });

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken -verificationCode -verificationCodeExpiry -forgotPasswordToken -forgotPasswordExpiry"
    );

    if (!createdUser) {
        throw new ApiError(
            500,
            "Something went wrong while creating officer account"
        );
    }

    const verificationUrl =
        `${process.env.BACKEND_URL}/api/v1/auth/officer/verify-email` +
        `?token=${verificationCode}&email=${encodeURIComponent(email)}`;

    try {
        await sendVerificationEmail({
            email,
            name,
            verificationUrl,
        });
    } catch (error) {
        await User.findByIdAndDelete(user._id);

        throw new ApiError(
            500,
            "Account could not be created because verification email could not be sent"
        );
    }

    return res.status(201).json(
        new ApiResponse(
            201,
            {
                user: createdUser,
            },
            "Officer registered successfully. Please verify your email."
        )
    );
});

const verifyOfficerEmail = asyncHandler(async (req, res) => {
    const { token, email } = req.query;

    if (!token || !email) {
        throw new ApiError(
            400,
            "Verification token and email are required"
        );
    }

    const user = await User.findOne({
        email: email.toLowerCase(),
        verificationCode: token,
        role: "PROCUREMENT_OFFICER",
        authProvider: "local",
    });

    if (!user) {
        throw new ApiError(
            400,
            "Invalid or expired verification link"
        );
    }

    if (
        !user.verificationCodeExpiry ||
        user.verificationCodeExpiry < new Date()
    ) {
        throw new ApiError(
            400,
            "Verification link has expired"
        );
    }

    if (user.isVerified) {
        return res.redirect(
            `${process.env.CORS_ORIGIN}/officer/login?verified=already`
        );
    }

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpiry = undefined;

    await user.save({
        validateBeforeSave: false,
    });

    return res.redirect(
        `${process.env.CORS_ORIGIN}/officer/login?verified=true`
    );
});

const loginOfficer = asyncHandler(async (req, res) => {
    const officerSchema = z.object({
        email: z
            .string()
            .trim()
            .email("Invalid email address"),

        password: z
            .string()
            .min(1, "Password is required"),
    });

    const validatedData = officerSchema.safeParse(req.body);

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

    // Make sure this login endpoint is for officers and administrators
    if (user.role !== "PROCUREMENT_OFFICER" && user.role !== "ADMIN") {
        throw new ApiError(
            403,
            "Access denied"
        );
    }

    // Officer normal login must use local authentication
    if (!user.password) {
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

    // Email verification required before login
    if (!user.isVerified) {
        throw new ApiError(
            403,
            "Please verify your email before logging in"
        );
    }

    const { accessToken, refreshToken } =
        await generateAccessAndRefreshToken(user._id);

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -verificationCode -verificationCodeExpiry -forgotPasswordToken -forgotPasswordExpiry"
    );

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite:
            process.env.NODE_ENV === "production"
                ? "none"
                : "lax",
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
                "Officer logged in successfully"
            )
        );
});

const setOfficerPassword = asyncHandler(async (req, res) => {
    const passwordSchema = z
        .object({
            password: z
                .string()
                .min(6, "Password must be at least 6 characters"),

            confirmPassword: z
                .string()
                .min(1, "Confirm password is required"),
        })
        .refine(
            (data) => data.password === data.confirmPassword,
            {
                message: "Passwords do not match",
                path: ["confirmPassword"],
            }
        );

    const validatedData = passwordSchema.safeParse(req.body);

    if (!validatedData.success) {
        throw new ApiError(
            400,
            "Validation failed",
            validatedData.error.issues
        );
    }

    const { password } = validatedData.data;

    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // Only Google authenticated officers can use this endpoint
    if (
        user.role !== "PROCUREMENT_OFFICER" ||
        user.authProvider !== "google"
    ) {
        throw new ApiError(
            403,
            "Password setup is available only for Google authenticated officers"
        );
    }

    // Password should only be set once during Google registration
    if (user.password) {
        throw new ApiError(
            400,
            "Password has already been set"
        );
    }

    user.password = password;

    await user.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Password set successfully"
        )
    );
});

const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(
            200,
            {
                user: req.user,
            },
            "Current user fetched successfully"
        )
    );
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(
            401,
            "Refresh token is required"
        );
    }

    let decodedToken;

    try {
        decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );
    } catch (error) {
        throw new ApiError(
            401,
            "Invalid or expired refresh token"
        );
    }

    const user = await User.findById(decodedToken._id);

    if (!user) {
        throw new ApiError(
            401,
            "Invalid refresh token"
        );
    }

    if (
        !user.refreshToken ||
        user.refreshToken !== incomingRefreshToken
    ) {
        throw new ApiError(
            401,
            "Refresh token is invalid or has already been used"
        );
    }

    const { accessToken, refreshToken } =
        await generateAccessAndRefreshToken(user._id);

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite:
            process.env.NODE_ENV === "production"
                ? "none"
                : "lax",
    };

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(
            new ApiResponse(
                200,
                null,
                "Access token refreshed successfully"
            )
        );
});

export {
    registerBidder,
    loginBidder,
    registerOfficer,
    loginOfficer,
    setOfficerPassword,
    verifyBidderEmail,
    verifyOfficerEmail,
    logoutUser,
    getCurrentUser,
    refreshAccessToken,
    resetPassword,
    forgotPassword,
};