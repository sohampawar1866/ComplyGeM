import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

const isPlaceholder = (value) => {
    const normalized = String(value || "").trim().toLowerCase();
    return !normalized
        || normalized.startsWith("your_")
        || normalized.includes("your_google")
        || normalized.includes("<client")
        || normalized.includes("<secret")
        || normalized.includes("<project");
};

const isGoogleOAuthConfigured = () =>
    !isPlaceholder(process.env.GOOGLE_CLIENT_ID)
    && !isPlaceholder(process.env.GOOGLE_CLIENT_SECRET);

const configurePassport = () => {
    if (!isGoogleOAuthConfigured()) {
        console.warn("[WARN] Google OAuth credentials not found. Google sign-in strategy disabled (email/password auth active).");
        return;
    }

    passport.use(
        new GoogleStrategy(
            {
                clientID: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:8000/api/v1/auth/google/callback",
            },

            async (accessToken, refreshToken, profile, done) => {
                try {
                    return done(null, profile);
                } catch (error) {
                    return done(error, null);
                }
            }
        )
    );
};

export { configurePassport, isGoogleOAuthConfigured };
export default passport;
