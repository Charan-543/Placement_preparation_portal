// ==============================================
// PLACEMENT PREPARATION PORTAL
// CENTRAL STUDENT DATA API
// ==============================================

const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const StudentData = require("../models/studentdata");
const authenticateStudent = require("../middleware/auth");

// ==============================================
// ALLOWED DATA CATEGORIES
// ==============================================

const ALLOWED_CATEGORIES = [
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
];

// ==============================================
// VALIDATE CATEGORY
// ==============================================

function validateCategory(category) {
    return ALLOWED_CATEGORIES.includes(category);
}

// ==============================================
// GET STUDENT DATA
// GET /api/data/:category
// ==============================================

router.get(
    "/data/:category",
    authenticateStudent,
    async (req, res) => {

        try {

            const { category } = req.params;

            if (!validateCategory(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid data category."
                });
            }

            const records = await StudentData.find({
                studentId: req.studentId,
                category: category
            })
                .sort({ updatedAt: -1 })
                .lean();

            return res.json({
                success: true,
                category,
                count: records.length,
                records: records.map(record => ({
                    recordId: record.recordId,
                    data: record.data,
                    createdAt: record.createdAt,
                    updatedAt: record.updatedAt
                }))
            });

        } catch (error) {

            console.error("Student Data Fetch Error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch student data."
            });

        }

    }
);

// ==============================================
// SAVE OR UPDATE STUDENT DATA
// PUT /api/data/:category/:recordId
// ==============================================

router.put(
    "/data/:category/:recordId",
    authenticateStudent,
    async (req, res) => {

        try {

            const { category, recordId } = req.params;
            const { data } = req.body;

            if (!validateCategory(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid data category."
                });
            }

            if (
                !recordId ||
                recordId.length > 100 ||
                !/^[a-zA-Z0-9_-]+$/.test(recordId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid record identifier."
                });
            }

            if (
                data === null ||
                typeof data !== "object" ||
                Array.isArray(data)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Data must be a valid JSON object."
                });
            }

            // Limit each record to approximately 50 KB.
            const dataSize = Buffer.byteLength(
                JSON.stringify(data),
                "utf8"
            );

            if (dataSize > 50 * 1024) {
                return res.status(413).json({
                    success: false,
                    message: "Record is too large. Maximum size is 50 KB."
                });
            }

            const record = await StudentData.findOneAndUpdate(

                {
                    studentId: req.studentId,
                    category,
                    recordId
                },

                {
                    $set: {
                        data
                    },

                    $setOnInsert: {
                        studentId: new mongoose.Types.ObjectId(
                            req.studentId
                        ),
                        category,
                        recordId
                    }

                },

                {
                    new: true,
                    upsert: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }

            );

            return res.json({
                success: true,
                message: "Student data saved successfully.",
                record: {
                    recordId: record.recordId,
                    category: record.category,
                    data: record.data,
                    createdAt: record.createdAt,
                    updatedAt: record.updatedAt
                }
            });

        } catch (error) {

            console.error("Student Data Save Error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to save student data."
            });

        }

    }
);

// ==============================================
// DELETE STUDENT DATA
// DELETE /api/data/:category/:recordId
// ==============================================

router.delete(
    "/data/:category/:recordId",
    authenticateStudent,
    async (req, res) => {

        try {

            const { category, recordId } = req.params;

            if (!validateCategory(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid data category."
                });
            }

            if (
                !recordId ||
                recordId.length > 100 ||
                !/^[a-zA-Z0-9_-]+$/.test(recordId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid record identifier."
                });
            }

            const deletedRecord = await StudentData.findOneAndDelete({
                studentId: req.studentId,
                category,
                recordId
            });

            if (!deletedRecord) {
                return res.status(404).json({
                    success: false,
                    message: "Record not found."
                });
            }

            return res.json({
                success: true,
                message: "Student data deleted successfully."
            });

        } catch (error) {

            console.error("Student Data Delete Error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to delete student data."
            });

        }

    }
);

module.exports = router;