import { Router } from "express";
import passport from "../config/passport.js";

import {
    registerBidder,
    loginBidder,
    registerOfficer,
    loginOfficer,
    setOfficerPassword,
    verifyBidderEmail,
    verifyOfficerEmail,
    forgotPassword,
    resetPassword,
    logoutUser,
    getCurrentUser,
    refreshAccessToken,
} from "../controllers/auth.controller.js";

import { googleOfficerAuth } from "../controllers/googleAuth.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/bidder/register", registerBidder);

router.post("/bidder/login", loginBidder);

router.get(
    "/bidder/verify-email",
    verifyBidderEmail
);

router.post(
    "/forgot-password",
    forgotPassword
);

router.post(
    "/reset-password",
    resetPassword
);

router.post("/officer/register", registerOfficer);

router.post("/officer/login", loginOfficer);

router.get(
    "/officer/google",
    passport.authenticate("google", {
        scope: ["profile", "email"],
    })
);

router.get(
    "/officer/google/callback",
    passport.authenticate("google", {
        session: false,
    }),
    googleOfficerAuth
);

router.post(
    "/officer/set-password",
    verifyJWT,
    setOfficerPassword
);

router.post(
    "/logout",
    verifyJWT,
    logoutUser
);

router.get(
    "/me",
    verifyJWT,
    getCurrentUser
);

router.post(
    "/refresh-token",
    refreshAccessToken
);

router.get(
    "/officer/verify-email",
    verifyOfficerEmail
);

export default router;