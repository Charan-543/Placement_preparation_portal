const express = require("express");

const router = express.Router();

// ======================================
// GEMINI LIVE INTERVIEW MODEL
// ======================================

const LIVE_MODEL = "gemini-3.1-flash-live-preview";

// ======================================
// CREATE TEMPORARY LIVE SESSION TOKEN
// ======================================

router.post("/live-session", async (req, res) => {

    try {

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                success: false,
                message: "Gemini API key is missing."
            });
        }

        const { GoogleGenAI } = await import("@google/genai");

        const ai = new GoogleGenAI({
            apiKey: apiKey,
            httpOptions: {
                apiVersion: "v1alpha"
            }
        });

        const token = await ai.authTokens.create({

            config: {

                uses: 1,

                expireTime: new Date(
                    Date.now() + 30 * 60 * 1000
                ).toISOString(),

                newSessionExpireTime: new Date(
                    Date.now() + 60 * 1000
                ).toISOString(),

                liveConnectConstraints: {

                    model: LIVE_MODEL,

                    config: {

                        responseModalities: ["AUDIO"],

                        sessionResumption: {}

                    }

                }

            }

        });

        if (!token || !token.name) {
            throw new Error("Temporary token generation failed.");
        }

        return res.json({

            success: true,

            token: token.name,

            model: LIVE_MODEL,

            message: "Live Interview session created successfully."

        });

    } catch (error) {

        console.error(
            "Live Interview Error:",
            error.message
        );

        return res.status(500).json({

            success: false,

            message: "Unable to create Live Interview session."

        });

    }

});

module.exports = router;