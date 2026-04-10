const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Student = require("../models/Student");
const Job = require("../models/Job");

// Get student profile
router.get("/profile", auth, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res
        .status(403)
        .json({ message: "Only students can view their profile" });
    }

    const student = await Student.findOne({ userId: req.user.userId });
    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    // Calculate profile completion percentage
    const totalFields = 7; // name, email, phone, education, skills, experience, projects
    let filledFields = 0;

    if (student.name) filledFields++;
    if (student.email) filledFields++;
    if (student.phone) filledFields++;
    if (student.education && student.education.length > 0) filledFields++;
    if (student.skills && student.skills.length > 0) filledFields++;
    if (student.experience && student.experience.length > 0) filledFields++;
    if (student.projects && student.projects.length > 0) filledFields++;

    const completionPercentage = Math.round((filledFields / totalFields) * 100);

    // Format dates for education and experience
    const formattedStudent = {
      firstName: student.firstName || "",
      lastName: student.lastName || "",
      email: student.email || "",
      phone: student.phone || "",
      profileCompletionPercentage: completionPercentage,
      education:
        student.education?.map((edu) => ({
          institution: edu.institution,
          degree: edu.degree,
          fieldOfStudy: edu.fieldOfStudy,
          startDate: edu.startDate,
          endDate: edu.endDate,
          gpa: edu.gpa,
        })) || [],
      experience:
        student.experience?.map((exp) => ({
          company: exp.company,
          position: exp.position,
          startDate: exp.startDate,
          endDate: exp.endDate,
          description: exp.description,
          location: exp.location,
        })) || [],
      skills: student.skills || [],
      projects: student.projects || [],
    };

    res.json(formattedStudent);
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update student profile
router.put("/profile", auth, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res
        .status(403)
        .json({ message: "Only students can update their profile" });
    }

    const student = await Student.findOne({ userId: req.user.userId });
    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      student._id,
      { $set: req.body },
      { new: true }
    );

    res.json(updatedStudent);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Apply for a job
router.post("/apply/:jobId", auth, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res
        .status(403)
        .json({ message: "Only students can apply for jobs" });
    }

    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.status !== "active") {
      return res.status(400).json({ message: "This job is no longer active" });
    }

    const student = await Student.findOne({ userId: req.user.userId });
    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    // Check if already applied
    const existingApplication = student.applications.find(
      (app) => app.jobId.toString() === req.params.jobId
    );

    if (existingApplication) {
      return res.status(400).json({ message: "Already applied for this job" });
    }

    // Calculate skills match score
    const studentSkills = student.skills.map((skill) => skill.toLowerCase());
    const jobSkills = job.skills.map((skill) => skill.toLowerCase());
    const matchingSkills = jobSkills.filter((skill) =>
      studentSkills.includes(skill)
    );
    const matchScore =
      jobSkills.length > 0
        ? (matchingSkills.length / jobSkills.length) * 100
        : 0;

    // Determine initial status based on match score
    const initialStatus = matchScore >= 70 ? "shortlisted" : "pending";

    // Add application to student profile
    student.applications.push({
      jobId: req.params.jobId,
      status: initialStatus,
      matchScore,
      matchingSkills,
    });

    // Add application to job
    job.applications.push({
      studentId: student._id,
      status: initialStatus,
      matchScore,
      matchingSkills,
    });

    await student.save();
    await job.save();

    res.json({
      message: "Application submitted successfully",
      status: initialStatus,
      matchScore,
      matchingSkills,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get all applications
router.get("/applications", auth, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res
        .status(403)
        .json({ message: "Only students can view their applications" });
    }

    const student = await Student.findOne({ userId: req.user.userId }).populate(
      "applications.jobId"
    );

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    res.json(student.applications);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get recommended jobs based on skills match
router.get("/recommended-jobs", auth, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res
        .status(403)
        .json({ message: "Only students can view recommended jobs" });
    }

    const student = await Student.findOne({ userId: req.user.userId });
    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    // Get student's skills (case-insensitive)
    const studentSkills = student.skills.map((skill) => skill.toLowerCase());

    // Find active jobs and populate recruiter details
    const allJobs = await Job.find({ status: "active" }).populate(
      "recruiterId",
      "companyName"
    );

    // Calculate match score for each job
    const recommendedJobs = allJobs.map((job) => {
      const jobSkills = job.skills.map((skill) => skill.toLowerCase());

      // Calculate number of matching skills
      const matchingSkills = jobSkills.filter((skill) =>
        studentSkills.includes(skill)
      );

      // Calculate match percentage
      const matchScore =
        jobSkills.length > 0
          ? (matchingSkills.length / jobSkills.length) * 100
          : 0;

      return {
        ...job.toObject(),
        matchScore,
        matchingSkills,
      };
    });

    // Sort by match score (highest first) and filter jobs with at least one matching skill
    const sortedJobs = recommendedJobs
      .filter((job) => job.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json(sortedJobs);
  } catch (error) {
    console.error("Recommended jobs error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
