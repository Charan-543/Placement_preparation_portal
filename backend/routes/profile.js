const express = require("express");
const router = express.Router();

const Student = require("../models/student");
const authenticateStudent = require("../middleware/auth");

// ==========================================
// GET STUDENT PROFILE FROM MONGODB
// ==========================================

router.get("/profile", authenticateStudent, async (req, res) => {
    try {
        const student = await Student.findById(req.studentId)
            .select("-password");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student profile not found."
            });
        }

        res.json({
            success: true,
            profile: {
                id: student._id,
                name: student.name,
                email: student.email,
                college: student.college,
                branch: student.branch,
                course: student.course,
                year: student.year
            }
        });

    } catch (error) {
        console.error("Profile Fetch Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch student profile."
        });
    }
});


// ==========================================
// UPDATE STUDENT PROFILE IN MONGODB
// ==========================================

router.put("/profile", authenticateStudent, async (req, res) => {
    try {
        const {
            name,
            email,
            college,
            branch,
            year
        } = req.body;

        // Validate required fields
        if (!name || !name.trim() || !email || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Check whether another student uses this email
        const existingStudent = await Student.findOne({
            email: cleanEmail,
            _id: { $ne: req.studentId }
        });

        if (existingStudent) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        // Update only the authenticated student's profile
        const updatedStudent = await Student.findByIdAndUpdate(
            req.studentId,
            {
                name: name.trim(),
                email: cleanEmail,
                college: college ? college.trim() : "",
                branch: branch ? branch.trim() : "",
                year: year ? year.trim() : "3rd Year"
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedStudent) {
            return res.status(404).json({
                success: false,
                message: "Student profile not found."
            });
        }

        res.json({
            success: true,
            message: "Profile updated successfully.",
            profile: {
                id: updatedStudent._id,
                name: updatedStudent.name,
                email: updatedStudent.email,
                college: updatedStudent.college,
                branch: updatedStudent.branch,
                course: updatedStudent.course,
                year: updatedStudent.year
            }
        });

    } catch (error) {
        console.error("Profile Update Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update student profile."
        });
    }
});

module.exports = router;