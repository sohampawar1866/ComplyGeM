import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

const configurePassport = () => {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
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

export { configurePassport };
export default passport;