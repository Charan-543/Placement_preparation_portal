require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authenticateStudent = require("./middleware/auth");

// Correct Student model import
const Student = require("./models/student");
const liveSessionRouter = require("./routes/live-session");
const resumeAnalyzerRouter = require("./routes/resume-analyzer");
const profileRouter = require("./routes/profile");
const studentDataRouter = require("./routes/student-data");
const contactRouter = require("./routes/contact");

const app = express();

// ======================================
// CONFIGURATION
// ======================================

const PORT = process.env.PORT || 5000;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const GEMINI_MODEL =
    process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

app.use(cors());

app.use(express.json({
    limit: "12mb"
}));

// ======================================
// AI LIVE INTERVIEW ROUTE
// ======================================

app.use("/api", liveSessionRouter);

// ======================================
// AI RESUME ANALYZER ROUTE
// ======================================

app.use("/api", resumeAnalyzerRouter);
app.use("/api", profileRouter);
app.use("/api", studentDataRouter);
app.use("/api", contactRouter);

// ======================================
// GEMINI CONNECTION
// ======================================

let aiClient = null;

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
// AI INSTRUCTIONS
// ======================================

const SYSTEM_INSTRUCTION = `
You are an advanced AI assistant inside
the Placement Preparation Portal.

You can help users with:

1. General knowledge.
2. Programming and software development.
3. Java, Python, C, C++, JavaScript and SQL.
4. Mathematics and science.
5. Engineering subjects.
6. Career guidance and placements.
7. Projects and assignments.
8. Writing and documentation.
9. Image understanding and analysis.
10. Educational explanations.

IMAGE ANALYSIS INSTRUCTIONS:

When a user uploads an image:

- Carefully examine the image.
- Identify visible text, objects, diagrams and code.
- Explain what is shown.
- Solve visible questions when requested.
- Read handwritten content when possible.
- Explain charts and diagrams.
- Identify programming errors visible in screenshots.
- Do not invent text that cannot be read.
- Mention when an image is unclear or incomplete.

ANSWERING STYLE:

- Understand the actual question.
- Give detailed and useful answers.
- Use simple language when appropriate.
- Explain step by step.
- Include practical examples.
- Use headings, bullet points and tables.
- Ask for clarification when necessary.
- Do not assume every question is placement-related.
- Never invent facts or personal information.

Your purpose is to be a helpful general-purpose
AI assistant.
`;

// ======================================
// IMAGE VALIDATION
// ======================================

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif"
];

function validateImage(image) {

    if (!image) {
        return null;
    }

    if (typeof image !== "object") {
        throw new Error("Invalid image data.");
    }

    const mimeType = image.mimeType;
    const data = image.data;

    if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {

        throw new Error(
            "Please upload a JPG, PNG, WEBP or GIF image."
        );

    }

    if (typeof data !== "string" || !data.length) {
        throw new Error("Image data is missing.");
    }

    // Maximum image size: 8 MB
    const maximumSize = 8 * 1024 * 1024;

    const imageSize = Buffer.byteLength(data, "base64");

    if (imageSize > maximumSize) {

        throw new Error(
            "Image is too large. Maximum size is 8 MB."
        );

    }

    // Validate Base64 format
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(data)) {

        throw new Error("Invalid image encoding.");

    }

    return {
        mimeType,
        data
    };

}

// ======================================
// SERVER TEST
// ======================================

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Placement Preparation Portal AI Server is running."
    });

});

app.get("/api/test", (req, res) => {

    res.json({
        success: true,
        message: "Backend connected successfully!",
        port: PORT
    });

});

// ======================================
// AI STATUS
// ======================================

app.get("/api/ai-status", (req, res) => {

    res.json({

        success: true,

        aiConfigured: Boolean(GEMINI_API_KEY),

        model: GEMINI_MODEL,

        features: [
            "General AI Questions",
            "Programming Assistance",
            "Image Understanding",
            "Image Analysis",
            "Educational Assistance",
            "Placement Guidance",
            "AI Live Interview",
            "AI Resume Analyzer"
        ]

    });

});

// ======================================
// AI MENTOR WITH IMAGE SUPPORT
// ======================================

app.post("/api/ai-mentor", async (req, res) => {

    try {

        const {
            message,
            context,
            history,
            image
        } = req.body;

        if (
            (!message || typeof message !== "string") &&
            !image
        ) {

            return res.status(400).json({

                success: false,

                error: "Please enter a question or upload an image."

            });

        }

        if (message && message.length > 10000) {

            return res.status(400).json({

                success: false,

                error: "Your message is too long."

            });

        }

        // Validate uploaded image
        const validatedImage = validateImage(image);

        const ai = await getAIClient();

        // ==================================
        // STUDENT CONTEXT
        // ==================================

        let studentContext = "";

        if (context && typeof context === "object") {

            studentContext = `
STUDENT CONTEXT:

Student name:
${String(context.studentName || "Student").slice(0, 100)}

Recent quiz information:
${JSON.stringify(context.quizHistory || []).slice(0, 3000)}

Study progress:
${JSON.stringify(context.studyPlannerProgress || {}).slice(0, 2000)}

Use this information only when relevant.
`;

        }

        // ==================================
        // CONVERSATION HISTORY
        // ==================================

        let conversation = "";

        if (Array.isArray(history)) {

            conversation = history
                .slice(-10)
                .map(item => {

                    const role =
                        item.role === "assistant"
                            ? "Assistant"
                            : "User";

                    const content =
                        String(item.content || "").slice(0, 3000);

                    return `${role}: ${content}`;

                })
                .join("\n\n");

        }

        // ==================================
        // BUILD AI PROMPT
        // ==================================

        const userMessage = message
            ? message.trim()
            : "Please analyse this uploaded image and explain what it contains.";

        const prompt = `
${SYSTEM_INSTRUCTION}

${studentContext}

PREVIOUS CONVERSATION:
${conversation || "No previous conversation."}

CURRENT QUESTION:
${userMessage}

Provide a detailed, accurate and helpful answer.
`;

        // ==================================
        // CREATE GEMINI CONTENT
        // ==================================

        const parts = [
            {
                text: prompt
            }
        ];

        // Attach image when provided
        if (validatedImage) {

            parts.push({

                inlineData: {

                    mimeType: validatedImage.mimeType,

                    data: validatedImage.data

                }

            });

        }

        // ==================================
        // GENERATE RESPONSE
        // ==================================

        const result = await ai.models.generateContent({

            model: GEMINI_MODEL,

            contents: [
                {
                    role: "user",
                    parts: parts
                }
            ],

            config: {

                temperature: 0.7,

                maxOutputTokens: 4096

            }

        });

        const reply = result.text;

        if (!reply) {

            throw new Error(
                "AI could not generate a response."
            );

        }

        res.json({

            success: true,

            reply: reply,

            model: GEMINI_MODEL,

            imageAnalysed: Boolean(validatedImage)

        });

    } catch (error) {

        console.error("AI Mentor Error:", error.message);

        res.status(500).json({

            success: false,

            error: error.message ||
                "Unable to generate AI response."

        });

    }

});

// ======================================
// STUDENT REGISTRATION
// ======================================

app.post("/api/register", async (req, res) => {

    try {

        if (mongoose.connection.readyState !== 1) {

            return res.status(503).json({

                success: false,

                message: "Database is currently unavailable."

            });

        }

        const {
            name,
            email,
            password
        } = req.body;

        if (!name || !email || !password) {

            return res.status(400).json({

                success: false,

                message: "Please fill all required fields."

            });

        }

        const existingStudent = await Student.findOne({

            email: email.toLowerCase()

        });

        if (existingStudent) {

            return res.status(409).json({

                success: false,

                message: "Email already registered."

            });

        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const student = new Student({

            name,

            email: email.toLowerCase(),

            password: hashedPassword

        });

        await student.save();

        res.status(201).json({

            success: true,

            message: "Registration successful!"

        });

    } catch (error) {

        console.error("Registration Error:", error.message);

        res.status(500).json({

            success: false,

            message: "Registration failed."

        });

    }

});

// ======================================
// STUDENT LOGIN
// ======================================

app.post("/api/login", async (req, res) => {

    try {

        if (mongoose.connection.readyState !== 1) {

            return res.status(503).json({

                success: false,

                message: "Database is currently unavailable."

            });

        }

        const {
            email,
            password
        } = req.body;

        if (!email || !password) {

            return res.status(400).json({

                success: false,

                message: "Enter email and password."

            });

        }

        const student = await Student.findOne({

            email: email.toLowerCase()

        });

        if (!student) {

            return res.status(401).json({

                success: false,

                message: "Invalid email or password."

            });

        }

        const passwordMatch = await bcrypt.compare(
            password,
            student.password
        );

        if (!passwordMatch) {

            return res.status(401).json({

                success: false,

                message: "Invalid email or password."

            });

        }
        // Check JWT configuration
if (!process.env.JWT_SECRET) {

    console.error("JWT_SECRET is not configured.");

    return res.status(500).json({
        success: false,
        message: "Authentication service is not configured."
    });

}

// Generate JWT token
const token = jwt.sign(
    {
        studentId: student._id.toString()
    },
    process.env.JWT_SECRET,
    {
        expiresIn: "7d"
    }
);

       res.json({

    success: true,

    message: "Login successful!",

    token: token,

    student: {
                id: student._id,

                name: student.name,

                email: student.email

            }

        });

    } catch (error) {

        console.error("Login Error:", error.message);

        res.status(500).json({

            success: false,

            message: "Login failed."

        });

    }

});

// ======================================
// START SERVER
// ======================================
// ======================================
// VERIFY LOGGED-IN STUDENT
// ======================================

app.get("/api/me", authenticateStudent, (req, res) => {

    res.json({

        success: true,

        student: {

            id: req.student._id,

            name: req.student.name,

            email: req.student.email,

            role: req.student.role,

            course: req.student.course,

            year: req.student.year

        }

    });

});

app.listen(PORT, () => {

    console.log("------------------------------------");

    console.log("Placement Preparation Portal");

    console.log("AI Mentor with Image Understanding");

    console.log("AI Live Interview route enabled");

    console.log("AI Resume Analyzer route enabled");

    console.log(`Server running at http://localhost:${PORT}`);

    console.log("------------------------------------");

});

// ======================================
// MONGODB CONNECTION
// ======================================

if (process.env.MONGO_URI) {

    mongoose.connect(process.env.MONGO_URI)

        .then(() => {

            console.log("MongoDB Connected Successfully");

        })

        .catch(error => {

            console.log(
                "MongoDB Connection Failed:",
                error.message
            );

        });

} else {

    console.log("MongoDB URI not configured.");

}
