import { Router } from "express";
import passport from "../config/passport.js";

import {
    registerOfficer,
    loginOfficer,
    setOfficerPassword,
    verifyOfficerEmail,
    logoutUser,
    getCurrentUser,
    refreshAccessToken,
    forgotPassword,
    resetPassword,
} from "../controllers/auth.controller.js";

import {
    googleBidderAuth,
} from "../controllers/googleAuth.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// ==============================================================================
// 1. BIDDER AUTHENTICATION (Google OAuth 2.0 Exclusively)
// ==============================================================================

// Google OAuth initiate with dynamic redirect state preservation
router.get(
    ["/google", "/officer/google"],
    (req, res, next) => {
        if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
            return res.redirect("http://localhost:5173/auth?error=google_not_configured");
        }
        const state = req.query.redirect ? String(req.query.redirect) : "";
        passport.authenticate("google", {
            scope: ["profile", "email"],
            state,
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
// 2. PROCUREMENT OFFICER AUTHENTICATION
// ==============================================================================

// Officer registration, verification, password set, and login
router.post("/officer/register", registerOfficer);
router.get("/officer/verify-email", verifyOfficerEmail);
router.post("/officer/set-password", verifyJWT, setOfficerPassword);
router.post("/officer/login", loginOfficer);

// ==============================================================================
// 3. COMMON SESSION MANAGEMENT & PASSWORD RECOVERY
// ==============================================================================

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/logout", verifyJWT, logoutUser);
router.get("/me", verifyJWT, getCurrentUser);
router.post("/refresh-token", refreshAccessToken);

export default router;