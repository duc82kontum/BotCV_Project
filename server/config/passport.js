import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/UserModel.js";

const configurePassport = () => {
    const clientID = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const callbackURL = process.env.GOOGLE_CALLBACK_URL || "http://localhost:5000/api/auth/google/callback";

    if (clientID && clientSecret && clientID !== "your_google_client_id_here") {
        passport.use(
            new GoogleStrategy(
                {
                    clientID,
                    clientSecret,
                    callbackURL
                },
                async (accessToken, refreshToken, profile, done) => {
                    try {
                        const email = profile.emails && profile.emails[0]?.value;
                        const name = profile.displayName || `${profile.name?.givenName || ''} ${profile.name?.familyName || ''}`.trim() || 'Google User';
                        const image = profile.photos && profile.photos[0]?.value || '';
                        const googleId = profile.id;

                        if (!email) {
                            return done(new Error("Không tìm thấy email từ tài khoản Google"), null);
                        }

                        // Tìm user trong hệ thống theo email
                        let user = await User.findOne({ email });

                        if (user) {
                            if (!user.googleId) user.googleId = googleId;
                            if (!user.image && image) user.image = image;
                            if (user.authProvider === 'local') user.authProvider = 'google';
                            await user.save();
                        } else {
                            user = new User({
                                name,
                                email,
                                image,
                                googleId,
                                authProvider: 'google',
                                phone: '',
                                role: 'user'
                            });
                            await user.save();
                        }

                        return done(null, user);
                    } catch (error) {
                        return done(error, null);
                    }
                }
            )
        );
        console.log("✅ Google OAuth 2.0 Strategy đã sẵn sàng");
    } else {
        console.log("ℹ️ Google OAuth Passport Strategy: GOOGLE_CLIENT_ID chưa cấu hình trong .env (Hệ thống sẵn sàng hỗ trợ Google Direct Auth)");
    }
};

export default configurePassport;
