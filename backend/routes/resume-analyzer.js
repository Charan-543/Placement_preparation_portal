// ==============================================
// PLACEMENT PREPARATION PORTAL
// AI RESUME ANALYZER
// ==============================================

const express = require("express");
const router = express.Router();

// ==============================================
// CONFIGURATION
// ==============================================

const MAX_FILE_SIZE = 8 * 1024 * 1024;

const GEMINI_MODEL =
    process.env.RESUME_MODEL || "gemini-3.5-flash-lite";

let aiClient = null;

// ==============================================
// GEMINI CONNECTION
// ==============================================

async function getAIClient() {

    if (!process.env.GEMINI_API_KEY) {
        throw new Error("Gemini API key is missing.");
    }

    if (!aiClient) {

        const { GoogleGenAI } = await import("@google/genai");

        aiClient = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

    }

    return aiClient;
}

// ==============================================
// PDF VALIDATION
// ==============================================

function validateResume(resume) {

    if (!resume || typeof resume !== "object") {
        throw new Error("Please upload a PDF resume.");
    }

    if (resume.mimeType !== "application/pdf") {
        throw new Error("Only PDF resumes are supported.");
    }

    if (
        typeof resume.data !== "string" ||
        resume.data.length === 0
    ) {
        throw new Error("Resume file data is missing.");
    }

    const base64Data = resume.data.replace(
        /^data:application\/pdf;base64,/,
        ""
    );

    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64Data)) {
        throw new Error("Invalid PDF file data.");
    }

    const buffer = Buffer.from(base64Data, "base64");

    if (buffer.length === 0) {
        throw new Error("The uploaded PDF is empty.");
    }

    if (buffer.length > MAX_FILE_SIZE) {
        throw new Error("Resume size must not exceed 8 MB.");
    }

    const pdfSignature = buffer
        .subarray(0, 5)
        .toString("ascii");

    if (pdfSignature !== "%PDF-") {
        throw new Error("The uploaded file is not a valid PDF.");
    }

    return buffer.toString("base64");
}

// ==============================================
// AI RESUME ANALYZER API
// ==============================================

router.post("/analyze-resume", async (req, res) => {

    try {

        console.log("AI Resume Analyzer request received.");

        // Validate uploaded resume
        const resumeData = validateResume(req.body.resume);

        // Optional job description
        const jobDescription =
            typeof req.body.jobDescription === "string"
                ? req.body.jobDescription.trim().slice(0, 15000)
                : "";

        // Connect to Gemini
        const ai = await getAIClient();

        // ======================================
        // ANALYSIS INSTRUCTIONS
        // ======================================

        const prompt = `
You are an expert professional resume analyst
and Applicant Tracking System (ATS) evaluator.

Analyze the uploaded PDF resume carefully.

${jobDescription
    ? `TARGET JOB DESCRIPTION:\n${jobDescription}`
    : "No specific job description was provided. Evaluate the resume generally for entry-level job opportunities."}

Provide an honest and useful analysis.

Return ONLY valid JSON using this exact structure:

{
  "atsScore": 75,
  "summary": "A short professional summary of the resume.",
  "skills": [
    "Java",
    "Python",
    "SQL"
  ],
  "strengths": [
    "Strength 1",
    "Strength 2"
  ],
  "improvements": [
    "Improvement 1",
    "Improvement 2"
  ],
  "missingSkills": [
    "Relevant skill 1",
    "Relevant skill 2"
  ],
  "recommendations": [
    "Recommendation 1",
    "Recommendation 2"
  ],
  "interviewQuestions": [
    "Question 1",
    "Question 2",
    "Question 3"
  ]
}

IMPORTANT RULES:

1. atsScore must be an integer from 0 to 100.
2. Do not invent qualifications or experience.
3. Identify skills actually present in the resume.
4. If a job description is provided, compare the resume against it.
5. Identify missing relevant skills honestly.
6. Suggest practical improvements.
7. Generate interview questions based on the resume.
8. If information is unclear, mention that in the summary.
9. Do not guarantee job selection or ATS success.
10. Return valid JSON only. Do not use Markdown code fences.
`;

        // ======================================
        // SEND PDF TO GEMINI
        // ======================================

        const response = await ai.models.generateContent({

            model: GEMINI_MODEL,

            contents: [
                {
                    role: "user",
                    parts: [
                        {
                            text: prompt
                        },
                        {
                            inlineData: {
                                mimeType: "application/pdf",
                                data: resumeData
                            }
                        }
                    ]
                }
            ],

            config: {
                temperature: 0.2,
                responseMimeType: "application/json"
            }

        });

        // ======================================
        // PROCESS GEMINI RESPONSE
        // ======================================

        let responseText = response.text;

        if (!responseText) {
            throw new Error("Gemini returned an empty response.");
        }

        responseText = responseText
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();

        const analysis = JSON.parse(responseText);

        // ======================================
        // VALIDATE ANALYSIS
        // ======================================

        const atsScore = Number(analysis.atsScore);

        if (
            !Number.isFinite(atsScore) ||
            atsScore < 0 ||
            atsScore > 100
        ) {
            throw new Error("Invalid ATS score returned by AI.");
        }

        const result = {

            atsScore: Math.round(atsScore),

            summary:
                typeof analysis.summary === "string"
                    ? analysis.summary
                    : "No summary available.",

            skills:
                Array.isArray(analysis.skills)
                    ? analysis.skills
                    : [],

            strengths:
                Array.isArray(analysis.strengths)
                    ? analysis.strengths
                    : [],

            improvements:
                Array.isArray(analysis.improvements)
                    ? analysis.improvements
                    : [],

            missingSkills:
                Array.isArray(analysis.missingSkills)
                    ? analysis.missingSkills
                    : [],

            recommendations:
                Array.isArray(analysis.recommendations)
                    ? analysis.recommendations
                    : [],

            interviewQuestions:
                Array.isArray(analysis.interviewQuestions)
                    ? analysis.interviewQuestions
                    : []

        };

        // ======================================
        // SUCCESS RESPONSE
        // ======================================

        console.log("Resume analysis completed successfully.");

        return res.status(200).json({

            success: true,

            analysis: result

        });

    } catch (error) {

        console.error(
            "Resume Analyzer Error:",
            error.message
        );

        return res.status(500).json({

            success: false,

            message: "Unable to analyze the resume right now. Please try again."

        });

    }

});

// ==============================================
// EXPORT ROUTER
// ==============================================

module.exports = router;