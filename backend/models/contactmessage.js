const mongoose = require("mongoose");

const contactMessageSchema = new mongoose.Schema({

    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true,
        index: true
    },

    studentName: {
        type: String,
        required: true,
        trim: true
    },

    studentEmail: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    subject: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },

    message: {
        type: String,
        required: true,
        trim: true,
        minlength: 10,
        maxlength: 5000
    },

    status: {
        type: String,
        enum: ["new", "read", "replied"],
        default: "new",
        index: true
    },

    adminReply: {
        type: String,
        default: "",
        trim: true,
        maxlength: 5000
    },

    repliedAt: {
        type: Date,
        default: null
    },

    readAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

const ContactMessage = mongoose.model(
    "ContactMessage",
    contactMessageSchema
);

module.exports = ContactMessage;