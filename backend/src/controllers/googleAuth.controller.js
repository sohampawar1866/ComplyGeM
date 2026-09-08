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

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .redirect(`${bidderPortalUrl}/dashboard`);
});

/**
 * Dev / Demo Instant Google Sign-In for Bidders
 * Used for instant evaluations without requiring real Google Cloud OAuth credentials.
 */
const googleBidderDevDemo = asyncHandler(async (req, res) => {
    let user = await User.findOne({ email: "bidder@apexvalves.com" });

    if (!user) {
        user = await User.create({
            name: "Anand Sundaram",
            companyName: "Apex Valves & Automation Ltd.",
            company_name: "Apex Valves & Automation Ltd.",
            email: "bidder@apexvalves.com",
            googleId: "google-demo-apex-12345",
            role: "BIDDER",
            authProvider: "google",
            pan_number: "AAACA1234F",
            gstin: "33AAACA1234F1Z5",
            phone: "+91 98401 23456",
            isVerified: true,
            isEmailVerified: true,
        });
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    };

    res.cookie("accessToken", accessToken, cookieOptions);
    res.cookie("refreshToken", refreshToken, cookieOptions);

    return res.status(200).json({
        statusCode: 200,
        data: {
            user: {
                id: user._id,
                name: user.name,
                company_name: user.companyName || user.company_name,
                email: user.email,
                role: "bidder",
                pan_number: user.pan_number,
                gstin: user.gstin,
                phone: user.phone,
                is_verified: true,
            },
            accessToken,
        },
        message: "Bidder signed in via Google OAuth successfully",
        success: true,
    });
});

export {
    googleBidderAuth,
    googleBidderDevDemo,
};