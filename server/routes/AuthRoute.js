import express from "express";
import {
    googleAuthInitiate,
    googleAuthCallback,
    googleDirectLogin,
    facebookDirectLogin
} from "../controllers/AuthController.js";

const authRouter = express.Router();

// 1. Google OAuth 2.0 (Passport Flow)
authRouter.get("/google", googleAuthInitiate);
authRouter.get("/google/callback", googleAuthCallback);

// 2. Direct Social Login (Google & Facebook)
authRouter.post("/google-login", googleDirectLogin);
authRouter.post("/facebook-login", facebookDirectLogin);

export default authRouter;
