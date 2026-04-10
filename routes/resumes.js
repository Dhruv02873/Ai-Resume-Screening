const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const auth = require("../middleware/auth");
const Student = require("../models/Student");
const Job = require("../models/Job");
const { parseResume, calculateATSScore } = require("../services/resumeParser");

// Ensure uploads directory exists
const uploadDir = path.join(process.cwd(), "uploads", "resumes");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("Created uploads directory:", uploadDir);
}

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = "uploads/resumes";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(
      null,
      Date.now() +
        "-" +
        Math.random().toString(36).substring(7) +
        path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// Upload and parse resume
router.post("/upload", auth, upload.single("resume"), async (req, res) => {
  try {
    console.log("Starting resume upload process...");
    console.log("User ID:", req.user.userId);

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    console.log("File uploaded successfully:", {
      filename: req.file.filename,
      path: req.file.path,
      size: req.file.size,
    });

    // Read the uploaded file
    const fileBuffer = fs.readFileSync(req.file.path);
    console.log("File read successfully, size:", fileBuffer.length);

    // Parse the resume
    console.log("Starting resume parsing...");
    const resumeData = await parseResume(fileBuffer);
    console.log("Resume parsed successfully");

    // Find the student
    const student = await Student.findOne({ userId: req.user.userId });
    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    // Update student profile with resume data
    console.log("Updating student profile...");
    await student.updateFromResume(resumeData);
    console.log("Student profile updated successfully");

    // Update resume URL
    student.resumeUrl = req.file.path;
    await student.save();

    res.json({
      message: "Resume uploaded and parsed successfully",
      resumeData,
    });
  } catch (error) {
    console.error("Error in resume upload:", error);
    res.status(500).json({
      message: "Error processing resume",
      error: error.message,
    });

    // Clean up uploaded file if there was an error
    if (req.file) {
      fs.unlink(req.file.path, (unlinkError) => {
        if (unlinkError) {
          console.error("Error deleting file:", unlinkError);
        }
      });
    }
  }
});

// Calculate ATS score for a job
router.post("/calculate-score/:jobId", auth, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only students can calculate ATS scores",
        error: "UNAUTHORIZED_ROLE",
      });
    }

    const student = await Student.findOne({ userId: req.user.userId });
    if (!student) {
      return res.status(404).json({
        message: "Student profile not found",
        error: "PROFILE_NOT_FOUND",
      });
    }

    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({
        message: "Job not found",
        error: "JOB_NOT_FOUND",
      });
    }

    const score = await calculateATSScore(student, job);
    student.atsScore = score;
    await student.save();

    res.json({ score });
  } catch (error) {
    console.error("ATS score calculation error:", error);
    res.status(500).json({
      message: "Error calculating ATS score",
      error: error.message,
    });
  }
});

module.exports = router;
