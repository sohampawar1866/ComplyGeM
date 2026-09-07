import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import User from "../models/user.model.js";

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

        throw new ApiError(
            500,
            "Something went wrong while generating tokens"
        );
    }
};

const googleOfficerAuth = asyncHandler(async (req, res) => {
    const profile = req.user;

    if (!profile) {
        throw new ApiError(
            500,
            "Google user profile could not be found"
        );
    }

    const googleId = profile.id;

    const email = profile.emails?.[0]?.value?.toLowerCase();

    const name =
        profile.displayName ||
        [profile.name?.givenName, profile.name?.familyName]
            .filter(Boolean)
            .join(" ");

    if (!email) {
        throw new ApiError(
            400,
            "Google account email could not be retrieved"
        );
    }

    // Google email verification check
    if (profile._json?.email_verified !== true) {
        throw new ApiError(
            401,
            "Google email is not verified"
        );
    }

    // 1. Check Google account using googleId
    let user = await User.findOne({ googleId });

    if (user) {
        // Google authentication is ONLY for officers
        if (
            user.role !== "PROCUREMENT_OFFICER" ||
            user.authProvider !== "google"
        ) {
            throw new ApiError(
                403,
                "Google authentication is available only for procurement officers"
            );
        }
    } else {
        // 2. Check whether this email already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new ApiError(
                409,
                "An account already exists with this email. Please use email and password login."
            );
        }

        // 3. Create new Procurement Officer
        user = await User.create({
            name,
            email,
            googleId,
            role: "PROCUREMENT_OFFICER",
            authProvider: "google",
            isVerified: true,
        });
    }

    // 4. Generate JWT tokens
    const { accessToken, refreshToken } =
        await generateAccessAndRefreshToken(user._id);

    // 5. Cookie options
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite:
            process.env.NODE_ENV === "production"
                ? "none"
                : "lax",
    };

    // 6. Send cookies and redirect frontend
    if (!user.password) {
    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .redirect(
            `${process.env.CORS_ORIGIN}/officer/set-password`
        );
    }

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .redirect(
            `${process.env.CORS_ORIGIN}/officer/dashboard`
        );
});

export {
    googleOfficerAuth,
};