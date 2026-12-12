const express = require("express");

const router = express.Router();

// ======================================
// GEMINI CONFIGURATION
// ======================================

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const GEMINI_MODEL =
    process.env.RESUME_MODEL || "gemini-3.5-flash-lite";

let aiClient = null;

// ======================================
// GEMINI CONNECTION
// ======================================

async function getAIClient() {

    if (!GEMINI_API_KEY) {
        throw new Error("Gemini API key is missing.");
    }

    if (!aiClient) {

        const { GoogleGenAI } = await import("@google/genai");

        aiClient = new GoogleGenAI({
            apiKey: GEMINI_API_KEY
        });

    }

    return aiClient;
}

// ======================================
// SKILL GAP ANALYSIS ROUTE
// ======================================

router.post("/skill-gap", async (req, res) => {

    try {

        const {
            role,
            experience,
            skills,
            goal
        } = req.body;

        // ==================================
        // INPUT VALIDATION
        // ==================================

        if (!role || !experience || !skills) {

            return res.status(400).json({

                success: false,

                error: "Please provide your target role, experience and current skills."

            });

        }

        if (
            typeof role !== "string" ||
            typeof experience !== "string" ||
            typeof skills !== "string" ||
            typeof goal !== "undefined" && typeof goal !== "string"
        ) {

            return res.status(400).json({

                success: false,

                error: "Invalid input format."

            });

        }

        if (
            role.length > 100 ||
            experience.length > 100 ||
            skills.length > 3000 ||
            (goal && goal.length > 1000)
        ) {

            return res.status(400).json({

                success: false,

                error: "Input is too long. Please shorten your information."

            });

        }

        // ==================================
        // CONNECT TO GEMINI
        // ==================================

        const ai = await getAIClient();

        // ==================================
        // BUILD AI PROMPT
        // ==================================

        const prompt = `

You are an expert technical career advisor and placement preparation specialist.

Your task is to analyze a student's current skills and compare them with the skills commonly expected for their target job role.

STUDENT INFORMATION:

Target Job Role:
${role}

Experience Level:
${experience}

Current Skills:
${skills}

Career Goal:
${goal || "Not provided"}

YOUR TASK:

1. Identify the skills the student already possesses.
2. Identify important missing skills for the target role.
3. Estimate a skill match score between 0 and 100.
4. Recommend the most important skills to learn first.
5. Create a practical 30-day learning roadmap.
6. Recommend practical projects that demonstrate job readiness.
7. Give a realistic final recommendation.

IMPORTANT RULES:

- Evaluate skills according to the selected job role.
- Do not assume the student knows skills that were not mentioned.
- Do not give an artificially high match score.
- Distinguish essential skills from optional skills.
- Make recommendations suitable for the student's experience level.
- Keep the learning roadmap practical for a student.
- Divide the 30-day roadmap into four weekly stages.
- Use simple English.
- Do not guarantee employment or placement.
- Return ONLY valid JSON. Do not use Markdown code fences.

RETURN THIS EXACT JSON STRUCTURE:

{
    "matchScore": 50,
    "summary": "Overall skill analysis.",
    "existingSkills": [
        "Skill 1",
        "Skill 2"
    ],
    "missingSkills": [
        "Missing skill 1",
        "Missing skill 2"
    ],
    "prioritySkills": [
        "Important skill 1",
        "Important skill 2"
    ],
    "roadmap": [
        "Week 1: Learning tasks",
        "Week 2: Learning tasks",
        "Week 3: Learning tasks",
        "Week 4: Learning tasks"
    ],
    "projects": [
        "Project recommendation 1",
        "Project recommendation 2"
    ],
    "recommendation": "Final career recommendation."
}

`;

        // ==================================
        // GENERATE GEMINI RESPONSE
        // ==================================

        const result = await ai.models.generateContent({

            model: GEMINI_MODEL,

            contents: prompt,

            config: {

                temperature: 0.3,

                maxOutputTokens: 4096,

                responseMimeType: "application/json"

            }

        });

        const reply = result.text;

        if (!reply) {

            throw new Error(
                "AI could not generate a skill analysis."
            );

        }

        // ==================================
        // PARSE AI RESPONSE
        // ==================================

        let analysis;

        try {

            analysis = JSON.parse(reply);

        } catch (parseError) {

            console.error(
                "Skill Gap JSON Parsing Error:",
                parseError.message
            );

            throw new Error(
                "AI returned an invalid analysis. Please try again."
            );

        }

        // ==================================
        // VALIDATE AI RESULT
        // ==================================

        if (
            typeof analysis.matchScore !== "number" ||
            !Array.isArray(analysis.existingSkills) ||
            !Array.isArray(analysis.missingSkills) ||
            !Array.isArray(analysis.prioritySkills) ||
            !Array.isArray(analysis.roadmap) ||
            !Array.isArray(analysis.projects)
        ) {

            throw new Error(
                "AI returned an incomplete skill analysis. Please try again."
            );

        }

        // ==================================
        // SEND RESULT
        // ==================================

        res.json({

            success: true,

            role: role,

            model: GEMINI_MODEL,

            matchScore: Math.max(
                0,
                Math.min(100, analysis.matchScore)
            ),

            summary: analysis.summary || "",

            existingSkills: analysis.existingSkills,

            missingSkills: analysis.missingSkills,

            prioritySkills: analysis.prioritySkills,

            roadmap: analysis.roadmap,

            projects: analysis.projects,

            recommendation: analysis.recommendation || ""

        });

    } catch (error) {

        console.error(
            "Skill Gap Detector Error:",
            error.message
        );

        res.status(500).json({

            success: false,

            error: error.message ||
                "Unable to analyze your skills."

        });

    }

});

module.exports = router;