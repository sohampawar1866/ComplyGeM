import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

const configurePassport = () => {
    passport.use(
        new GoogleStrategy(
            {
                clientID: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                callbackURL: process.env.GOOGLE_CALLBACK_URL,
            },

            async (accessToken, refreshToken, profile, done) => {
                try {
                    // Google ne successfully authenticate kar diya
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