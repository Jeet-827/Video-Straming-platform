import jwt from "jsonwebtoken";
import {
    generateAccessToken,
    generateRefreshToken
} from "../utils/token.js";

export const getNewAccessToken = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Refresh token required"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_REFRESH_SECRET
        );

        const payload = {
            id: decoded.id,
            email: decoded.email
        };


        const accessToken = generateAccessToken(payload);


        const checkRefreshTime = decoded.exp - Math.floor(Date.now() / 1000);
        if (checkRefreshTime < 15 * 60) {

            const newRefreshToken = generateRefreshToken(payload);

            res.cookie("refreshToken", newRefreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 7 * 60 * 60 * 1000
            });
        }

        return res.status(200).json({
            success: true,
            message: "Token generated",
            accessToken
        });

    } catch (error) {
        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired refresh token"
            });
        }

        console.error("Refresh Token Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};