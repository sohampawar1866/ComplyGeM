import { z } from "zod";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";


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
        "-password -refreshToken -verificationCode -verificationCodeExpiry -forgotPasswordToken -forgotPasswordExpiry"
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

    const user = await User.create({
        name,
        email,
        password,
        role: "PROCUREMENT_OFFICER",
        authProvider: "local",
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

    return res.status(201).json(
        new ApiResponse(
            201,
            {
                user: createdUser,
            },
            "Officer registered successfully"
        )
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

    // Make sure this login endpoint is only for officers
    if (user.role !== "PROCUREMENT_OFFICER") {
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
    const incomingRefreshToken = req.cookies?.refreshToken;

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
    logoutUser,
    getCurrentUser,
    refreshAccessToken,
};