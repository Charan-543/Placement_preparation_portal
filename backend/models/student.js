const mongoose = require("mongoose");

// ==========================================
// STUDENT DATABASE MODEL
// ==========================================

const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    course: {
        type: String,
        default: "B.Tech CSE"
    },

    year: {
        type: String,
        default: "3rd Year"
    },

    // Profile information
    college: {
        type: String,
        default: ""
    },

    branch: {
        type: String,
        default: ""
    }

}, {
    timestamps: true
});

// ==========================================
// CREATE STUDENT MODEL
// ==========================================

const Student = mongoose.model("Student", studentSchema);

module.exports = Student;