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
    googleBidderDevDemo,
} from "../controllers/googleAuth.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// ==============================================================================
// 1. BIDDER AUTHENTICATION (Google OAuth ONLY)
// ==============================================================================

// Google OAuth initiate
router.get(
    "/google",
    (req, res, next) => {
        if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
            return res.redirect("/api/v1/auth/google/demo");
        }
        passport.authenticate("google", {
            scope: ["profile", "email"],
        })(req, res, next);
    }
);

// Google OAuth callback
router.get(
    "/google/callback",
    passport.authenticate("google", {
        session: false,
        failureRedirect: "http://localhost:5173/auth?error=google_failed",
    }),
    googleBidderAuth
);

// Bidder Google OAuth Instant Demo Login
router.post("/google/demo", googleBidderDevDemo);
router.get("/google/demo", (req, res) => {
    // Redirect to bidder frontend dashboard after setting demo session
    res.redirect("http://localhost:5173/dashboard");
});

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