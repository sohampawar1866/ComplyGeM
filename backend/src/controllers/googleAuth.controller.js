import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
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

/**
 * Google OAuth Callback for Bidders
 * Authenticates or registers bidder account using Google OAuth 2.0 profile.
 */
const googleBidderAuth = asyncHandler(async (req, res) => {
    const profile = req.user;

    if (!profile) {
        throw new ApiError(500, "Google user profile could not be found");
    }

    const googleId = profile.id;
    const email = profile.emails?.[0]?.value?.toLowerCase();
    const name =
        profile.displayName ||
        [profile.name?.givenName, profile.name?.familyName]
            .filter(Boolean)
            .join(" ") ||
        "CPCL Registered Bidder";

    if (!email) {
        throw new ApiError(400, "Google account email could not be retrieved");
    }

    let user = await User.findOne({ googleId });

    if (!user) {
        // Check if an account already exists with this email
        user = await User.findOne({ email });

        if (user) {
            // Link Google account to existing bidder
            user.googleId = googleId;
            user.authProvider = "google";
            user.isVerified = true;
            user.isEmailVerified = true;
            await user.save({ validateBeforeSave: false });
        } else {
            // Create new Bidder via Google OAuth
            user = await User.create({
                name,
                companyName: name,
                company_name: name,
                email,
                googleId,
                role: "BIDDER",
                authProvider: "google",
                isVerified: true,
                isEmailVerified: true,
            });
        }
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    };

    const bidderPortalUrl = process.env.BIDDER_PORTAL_URL || "http://localhost:5173";
    const rawState = req.query.state || req.authInfo?.state;
    const targetPath = (rawState && typeof rawState === "string" && rawState.startsWith("/"))
        ? rawState
        : "/dashboard";

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .redirect(`${bidderPortalUrl}${targetPath}`);
});

export {
    googleBidderAuth,
};