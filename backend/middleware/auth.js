// ==========================================
// PLACEMENT PREPARATION PORTAL
// JWT AUTHENTICATION MIDDLEWARE
// ==========================================

const jwt = require("jsonwebtoken");
const Student = require("../models/student");

async function authenticateStudent(req, res, next) {

    try {

        // Check authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {

            return res.status(401).json({
                success: false,
                message: "Authentication required. Please log in."
            });

        }

        // Extract JWT token
        const token = authHeader.split(" ")[1];

        if (!process.env.JWT_SECRET) {

            console.error("JWT_SECRET is not configured.");

            return res.status(500).json({
                success: false,
                message: "Authentication service is not configured."
            });

        }

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Find student in MongoDB
        const student = await Student.findById(decoded.studentId)
            .select("-password");

        if (!student) {

            return res.status(401).json({
                success: false,
                message: "Student account not found."
            });

        }

        // Attach authenticated student
        req.student = student;

        req.studentId = student._id.toString();

        next();

    } catch (error) {

        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError"
        ) {

            return res.status(401).json({
                success: false,
                message: "Invalid or expired login session. Please log in again."
            });

        }

        console.error("Authentication Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Authentication failed."
        });

    }

}

module.exports = authenticateStudent;