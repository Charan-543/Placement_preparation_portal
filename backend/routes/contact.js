// ==========================================
// PLACEMENT PREPARATION PORTAL
// CONTACT US AND ADMIN MESSAGES API
// ==========================================

const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const authenticateStudent = require("../middleware/auth");
const ContactMessage = require("../models/contactmessage");

// ==========================================
// ADMIN AUTHORIZATION
// ==========================================

function authorizeAdmin(req, res, next) {

    if (!req.student || req.student.role !== "admin") {

        return res.status(403).json({
            success: false,
            message: "Administrator access required."
        });

    }

    next();

}

// ==========================================
// STUDENT: SUBMIT CONTACT MESSAGE
// POST /api/contact
// ==========================================

router.post(
    "/contact",
    authenticateStudent,
    async (req, res) => {

        try {

            if (mongoose.connection.readyState !== 1) {

                return res.status(503).json({
                    success: false,
                    message: "Database is currently unavailable."
                });

            }

            const subject = String(
                req.body.subject || ""
            ).trim();

            const message = String(
                req.body.message || ""
            ).trim();

            if (!subject || !message) {

                return res.status(400).json({
                    success: false,
                    message: "Subject and message are required."
                });

            }

            if (subject.length > 150) {

                return res.status(400).json({
                    success: false,
                    message: "Subject cannot exceed 150 characters."
                });

            }

            if (message.length < 10 || message.length > 5000) {

                return res.status(400).json({
                    success: false,
                    message: "Message must contain 10 to 5000 characters."
                });

            }

            const contactMessage = new ContactMessage({

                studentId: req.student._id,

                studentName: req.student.name,

                studentEmail: req.student.email,

                subject: subject,

                message: message

            });

            await contactMessage.save();

            return res.status(201).json({

                success: true,

                message: "Your message has been submitted successfully.",

                data: {
                    id: contactMessage._id,
                    status: contactMessage.status,
                    createdAt: contactMessage.createdAt
                }

            });

        } catch (error) {

            console.error("Contact Submission Error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to submit your message."
            });

        }

    }
);

// ==========================================
// ADMIN: VIEW ALL CONTACT MESSAGES
// GET /api/admin/messages
// ==========================================

router.get(
    "/admin/messages",
    authenticateStudent,
    authorizeAdmin,
    async (req, res) => {

        try {

            if (mongoose.connection.readyState !== 1) {

                return res.status(503).json({
                    success: false,
                    message: "Database is currently unavailable."
                });

            }

            const messages = await ContactMessage.find()
                .sort({ createdAt: -1 })
                .lean();

            return res.json({

                success: true,

                count: messages.length,

                messages: messages

            });

        } catch (error) {

            console.error("Admin Messages Error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to load contact messages."
            });

        }

    }
);

// ==========================================
// ADMIN: UPDATE MESSAGE STATUS
// PATCH /api/admin/messages/:id/status
// ==========================================

router.patch(
    "/admin/messages/:id/status",
    authenticateStudent,
    authorizeAdmin,
    async (req, res) => {

        try {

            const { id } = req.params;

            const { status } = req.body;

            if (!mongoose.Types.ObjectId.isValid(id)) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid message ID."
                });

            }

            const allowedStatuses = [
                "new",
                "read",
                "replied"
            ];

            if (!allowedStatuses.includes(status)) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid message status."
                });

            }

            const update = {
                status: status
            };

            if (status === "read") {

                update.readAt = new Date();

            }

            const updatedMessage =
                await ContactMessage.findByIdAndUpdate(
                    id,
                    update,
                    {
                        new: true,
                        runValidators: true
                    }
                );

            if (!updatedMessage) {

                return res.status(404).json({
                    success: false,
                    message: "Message not found."
                });

            }

            return res.json({

                success: true,

                message: "Message status updated.",

                data: updatedMessage

            });

        } catch (error) {

            console.error("Status Update Error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to update message status."
            });

        }

    }
);

// ==========================================
// ADMIN: SAVE REPLY
// POST /api/admin/messages/:id/reply
// ==========================================

router.post(
    "/admin/messages/:id/reply",
    authenticateStudent,
    authorizeAdmin,
    async (req, res) => {

        try {

            const { id } = req.params;

            const reply = String(
                req.body.reply || ""
            ).trim();

            if (!mongoose.Types.ObjectId.isValid(id)) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid message ID."
                });

            }

            if (!reply || reply.length > 5000) {

                return res.status(400).json({
                    success: false,
                    message: "Reply must contain 1 to 5000 characters."
                });

            }

            const updatedMessage =
                await ContactMessage.findByIdAndUpdate(
                    id,
                    {
                        adminReply: reply,
                        status: "replied",
                        repliedAt: new Date()
                    },
                    {
                        new: true,
                        runValidators: true
                    }
                );

            if (!updatedMessage) {

                return res.status(404).json({
                    success: false,
                    message: "Message not found."
                });

            }

            return res.json({

                success: true,

                message: "Reply saved successfully.",

                data: updatedMessage

            });

        } catch (error) {

            console.error("Admin Reply Error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to save reply."
            });

        }

    }
);

module.exports = router;