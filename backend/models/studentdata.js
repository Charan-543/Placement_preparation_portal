// ==============================================
// PLACEMENT PREPARATION PORTAL
// SHARED STUDENT DATA MODEL
// ==============================================

const mongoose = require("mongoose");

const studentDataSchema = new mongoose.Schema({

    // Authenticated student who owns this record
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true,
        index: true
    },

    // Feature or category
    category: {
        type: String,
        required: true,
        enum: [
            "profile",
            "aptitude",
            "reasoning",
            "coding",
            "interview",
            "ai-mentor",
            "study-planner",
            "study-notes",
            "resume",
            "job-applications",
            "certificates",
            "learning-resources",
            "daily-goals",
            "daily-challenge",
            "attendance",
            "bookmarks",
            "feedback",
            "other"
        ]
    },

    // Unique identifier for an individual record
    recordId: {
        type: String,
        required: true,
        trim: true
    },

    // Actual feature data
    data: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    }

}, {
    timestamps: true
});

// Prevent duplicate records for the same student,
// category and record identifier.
studentDataSchema.index(
    {
        studentId: 1,
        category: 1,
        recordId: 1
    },
    {
        unique: true
    }
);

// Efficient student-specific queries
studentDataSchema.index({
    studentId: 1,
    category: 1,
    updatedAt: -1
});

// Create model
const StudentData = mongoose.model(
    "StudentData",
    studentDataSchema
);

module.exports = StudentData;