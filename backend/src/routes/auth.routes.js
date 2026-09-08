import { Router } from "express";
import passport from "../config/passport.js";

import {
    loginOfficer,
    logoutUser,
    getCurrentUser,
    refreshAccessToken,
} from "../controllers/auth.controller.js";

import {
    googleBidderAuth,
} from "../controllers/googleAuth.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// ==============================================================================
// 1. BIDDER AUTHENTICATION (Official Google OAuth 2.0 ONLY)
// ==============================================================================

// Google OAuth initiate
router.get(
    ["/google", "/officer/google"],
    (req, res, next) => {
        if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
            return res.redirect("http://localhost:5173/auth?error=google_not_configured");
        }
        passport.authenticate("google", {
            scope: ["profile", "email"],
        })(req, res, next);
    }
);

// Google OAuth callback (supports both /google/callback and registered /officer/google/callback)
router.get(
    ["/google/callback", "/officer/google/callback"],
    passport.authenticate("google", {
        session: false,
        failureRedirect: "http://localhost:5173/auth?error=google_failed",
    }),
    googleBidderAuth
);

// ==============================================================================
// 2. PROCUREMENT OFFICER AUTHENTICATION (Email/Password Login ONLY - Pre-seeded)
// ==============================================================================

// Officer email/password login
router.post("/officer/login", loginOfficer);

// ==============================================================================
// 3. COMMON SESSION MANAGEMENT
// ==============================================================================

router.post("/logout", verifyJWT, logoutUser);
router.get("/me", verifyJWT, getCurrentUser);
router.post("/refresh-token", refreshAccessToken);

export default router;